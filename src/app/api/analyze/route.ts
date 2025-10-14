import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

export async function POST(request: Request) {
  const { uri } = await request.json();

  if (!uri) {
    return NextResponse.json({ error: "URI is required" }, { status: 400 });
  }

  let client: MongoClient | undefined;

  try {
    client = new MongoClient(uri);
    await client.connect();

    const adminDb = client.db().admin();
    const { databases } = await adminDb.listDatabases();

    const report = await Promise.all(
      databases.map(async (dbInfo) => {
        const db = client!.db(dbInfo.name);
        const collections = await db.listCollections().toArray();
        const collectionsData = await Promise.all(
          collections.map(async (collection) => {
            const statsCursor = await db.collection(collection.name).aggregate([{ $collStats: { storageStats: {} } }]);
            const stats = await statsCursor.next();
            const indexDetails = await db.collection(collection.name).indexes();

            return {
              name: collection.name,
              count: stats?.storageStats?.count || 0,
              avgObjSize: stats?.storageStats?.avgObjSize || 0,
              storageSize: stats?.storageStats?.size || 0,
              totalIndexSize: stats?.storageStats?.totalIndexSize || 0,
              indexes: indexDetails.map(index => index.name),
            };
          })
        );
        return {
          name: dbInfo.name,
          sizeOnDisk: dbInfo.sizeOnDisk,
          collections: collectionsData,
        };
      })
    );

    return NextResponse.json(report);
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to connect to the database: ${message}` },
      { status: 500 }
    );
  } finally {
    if (client) {
      await client.close();
    }
  }
}