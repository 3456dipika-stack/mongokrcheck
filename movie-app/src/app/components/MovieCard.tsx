import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../styles/MovieCard.module.css';

interface MovieCardProps {
  id: number;
  poster: string;
  title: string;
  rating: number;
}

const MovieCard: React.FC<MovieCardProps> = ({ id, poster, title, rating }) => {
  return (
    <Link href={`/shows/${id}`} className={styles.card}>
      <Image
        src={poster}
        alt={title}
        className={styles.poster}
        width={200}
        height={300}
      />
      <div className={styles.info}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.rating}>{rating}</p>
      </div>
    </Link>
  );
};

export default MovieCard;
