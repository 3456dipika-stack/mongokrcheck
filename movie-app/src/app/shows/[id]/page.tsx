'use client';

import { useEffect, useState } from 'react';
import { getShowDetails } from '../lib/api';
import { Show } from '../lib/api';
import styles from './page.module.css';
import Link from 'next/link';
import Image from 'next/image';

export default function ShowDetails({ params }: { params: { id: string } }) {
  const [show, setShow] = useState<Show | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchShowDetails() {
      try {
        const show = await getShowDetails(params.id);
        setShow(show);
      } catch {
        setError('Failed to fetch show details');
      } finally {
        setLoading(false);
      }
    }

    fetchShowDetails();
  }, [params.id]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!show) {
    return <p>Show not found</p>;
  }

  return (
    <div className={styles.container}>
      <Link href="/">Back to Home</Link>
      <h1 className={styles.title}>{show.name}</h1>
      <div className={styles.details}>
        <Image
          src={show.image?.medium || ''}
          alt={show.name}
          className={styles.poster}
          width={200}
          height={300}
        />
        <div
          className={styles.summary}
          dangerouslySetInnerHTML={{ __html: show.summary }}
        />
      </div>
    </div>
  );
}
