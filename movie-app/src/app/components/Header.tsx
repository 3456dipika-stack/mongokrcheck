import React from 'react';
import Link from 'next/link';
import styles from '../styles/Header.module.css';

const Header = () => {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Link href="/">MovieTime</Link>
      </div>
      <nav className={styles.nav}>
        <ul>
          <li><Link href="/">Home</Link></li>
          <li><Link href="/movies">Movies</Link></li>
          <li><Link href="/tv-shows">TV Shows</Link></li>
        </ul>
      </nav>
      <div className={styles.search}>
        <input type="text" placeholder="Search..." />
      </div>
    </header>
  );
};

export default Header;
