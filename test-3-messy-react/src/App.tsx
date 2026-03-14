import { useState } from 'react';
import { IssuesPage } from './pages/IssuesPage';
import { BeforeAfterPage } from './pages/BeforeAfterPage';
import styles from './App.module.css';

type Tab = 'issues' | 'diff';

export default function App() {
  const [tab, setTab] = useState<Tab>('issues');

  return (
    <div className={styles.layout}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
                <path d="M10 2L2 7v6l8 5 8-5V7L10 2z" stroke="#58a6ff" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" fill="#58a6ff" />
              </svg>
            </div>
            <div>
              <div className={styles.logoTitle}>Problem 3 — Messy React</div>
              <div className={styles.logoSub}>Code review · 10 issues found &amp; fixed</div>
            </div>
          </div>

          <nav className={styles.tabs}>
            <button
              className={`${styles.tab} ${tab === 'issues' ? styles.tabActive : ''}`}
              onClick={() => setTab('issues')}
            >
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
                <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Issues
            </button>
            <button
              className={`${styles.tab} ${tab === 'diff' ? styles.tabActive : ''}`}
              onClick={() => setTab('diff')}
            >
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                <rect x="2" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.3" />
                <rect x="9" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              Before / After
            </button>
          </nav>
        </div>
      </header>

      {/* Body */}
      <main className={styles.main}>
        {tab === 'issues' ? <IssuesPage /> : <BeforeAfterPage />}
      </main>
    </div>
  );
}
