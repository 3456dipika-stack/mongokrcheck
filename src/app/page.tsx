"use client";

import { useState } from "react";

interface CollectionReport {
  name: string;
  count: number;
  avgObjSize: number;
  storageSize: number;
  totalIndexSize: number;
  indexes: string[];
}

interface DbReport {
  name: string;
  sizeOnDisk: number;
  collections: CollectionReport[];
}

const ReportDisplay = ({ report }: { report: DbReport[] }) => {
  return (
    <div className="mt-8 w-full max-w-4xl">
      <h2 className="text-2xl font-bold mb-4 text-center">Analysis Report</h2>
      <div className="space-y-6">
        {report.map((db) => (
          <div key={db.name} className="p-4 border rounded-lg shadow-md bg-white">
            <h3 className="text-xl font-semibold text-blue-600">{db.name}</h3>
            <p className="text-sm text-gray-600">
              Size on disk: {(db.sizeOnDisk / 1024 / 1024).toFixed(2)} MB
            </p>
            <div className="mt-4 space-y-4">
              {db.collections.map((collection) => (
                <div key={collection.name} className="p-3 bg-gray-50 rounded">
                  <h4 className="text-lg font-medium text-gray-800">{collection.name}</h4>
                  <ul className="list-disc list-inside mt-2 text-sm text-gray-700">
                    <li>Documents: {collection.count}</li>
                    <li>
                      Average Document Size: {collection.avgObjSize?.toFixed(2)}{" "}
                      bytes
                    </li>
                    <li>
                      Storage Size:{" "}
                      {(collection.storageSize / 1024).toFixed(2)} KB
                    </li>
                    <li>
                      Total Index Size:{" "}
                      {(collection.totalIndexSize / 1024).toFixed(2)} KB
                    </li>
                    <li>Indexes: {collection.indexes.join(", ")}</li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Loader = () => (
  <div className="flex justify-center items-center mt-8">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
  </div>
);

export default function Home() {
  const [uri, setUri] = useState("");
  const [report, setReport] = useState<DbReport[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uri }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error || "Something went wrong");
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUri("");
    setReport(null);
    setError("");
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-8 sm:p-12 md:p-24 bg-gray-100">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl font-bold mb-8 text-gray-800">MongoDB Analyzer</h1>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            placeholder="Enter your MongoDB URI"
            className="flex-grow p-3 border rounded text-black shadow-sm focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !uri}
            className="bg-blue-500 text-white p-3 rounded shadow-md disabled:bg-gray-400 hover:bg-blue-600 transition-colors"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>
          <button
            onClick={handleClear}
            className="bg-gray-500 text-white p-3 rounded shadow-md hover:bg-gray-600 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
      {loading && <Loader />}
      {error && (
        <div className="mt-6 w-full max-w-2xl bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      )}
      {report && <ReportDisplay report={report} />}
    </main>
  );
}