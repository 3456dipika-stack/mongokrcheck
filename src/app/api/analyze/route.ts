import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

export async function POST(request: Request) {
  const { uri } = await request.json();

  if (!uri) {
    return NextResponse.json({ error: "URI is required" }, { status: 400 });
  }

  try {
    const url = new URL(uri);
    if (!url.pathname || url.pathname.trim() === "/") {
      return NextResponse.json(
        {
          error:
            "Please include a database name in your connection URI, like: mongodb://.../your-database-name",
        },
        { status: 400 }
      );
    }
  } catch (e) {
    return NextResponse.json(
      { error: "Invalid URI format. Please check your connection string." },
      { status: 400 }
    );
  }

  let client: MongoClient | undefined;

  try {
    client = new MongoClient(uri);
    await client.connect();

    const db = client.db();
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

    const dbStats = await db.stats();

    const report = [
      {
        name: db.databaseName,
        sizeOnDisk: dbStats.storageSize || 0,
        collections: collectionsData,
      },
    ];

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