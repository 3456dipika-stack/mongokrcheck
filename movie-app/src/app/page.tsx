'use client';

import { useEffect, useState } from 'react';
import { getShows, searchShows, Show } from './lib/api';
import MovieCard from './components/MovieCard';
import styles from './page.module.css';

export default function Home() {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    async function fetchShows() {
      try {
        const shows = await getShows();
        setShows(shows);
      } catch {
        setError('Failed to fetch shows');
      } finally {
        setLoading(false);
      }
    }

    fetchShows();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError(null);

    try {
      const shows = await searchShows(query);
      setShows(shows);
    } catch {
      setError('Failed to search shows');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <main className={styles.main}>
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a show..."
          className={styles.searchInput}
        />
        <button type="submit" className={styles.searchButton}>
          Search
        </button>
      </form>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className={styles.grid}>
          {shows.map((show) => (
            <MovieCard
              key={show.id}
              id={show.id}
              poster={show.image?.medium || ''}
              title={show.name}
              rating={show.rating?.average || 0}
            />
          ))}
        </div>
      )}
    </main>
  );
}
