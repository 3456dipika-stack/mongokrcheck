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
            const stats = await db.collection(collection.name).stats();
            return {
              name: collection.name,
              count: stats.count,
              avgObjSize: stats.avgObjSize,
              storageSize: stats.storageSize,
              totalIndexSize: stats.totalIndexSize,
              indexes: stats.indexDetails ? Object.keys(stats.indexDetails) : [],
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