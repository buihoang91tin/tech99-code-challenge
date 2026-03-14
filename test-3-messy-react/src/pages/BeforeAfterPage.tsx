import { useState } from 'react';
import { MESSY_CODE, CLEAN_CODE } from '../data/code';
import { CodeBlock } from '../components/CodeBlock';
import styles from './BeforeAfterPage.module.css';

type View = 'split' | 'before' | 'after';

export function BeforeAfterPage() {
  const [view, setView] = useState<View>('split');

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <div className={styles.viewToggle}>
          {(['split', 'before', 'after'] as View[]).map(v => (
            <button
              key={v}
              className={`${styles.viewBtn} ${view === v ? styles.active : ''}`}
              onClick={() => setView(v)}
            >
              {v === 'split' ? '⊟ Split' : v === 'before' ? '✕ Before' : '✓ After'}
            </button>
          ))}
        </div>
        <div className={styles.legend}>
          <span className={styles.legendBad}>❌ Problems annotated inline</span>
          <span className={styles.legendGood}>✅ Fixes annotated inline</span>
        </div>
      </div>

      <div className={`${styles.grid} ${styles[view]}`}>
        {view !== 'after' && (
          <div className={styles.panel}>
            <div className={`${styles.panelHeader} ${styles.panelBad}`}>
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                <circle cx="8" cy="8" r="7" stroke="#ff7b72" strokeWidth="1.4" />
                <path d="M5 5l6 6M11 5L5 11" stroke="#ff7b72" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              Before — messy code
              <span className={styles.issueCount}>10 issues</span>
            </div>
            <CodeBlock code={MESSY_CODE} fontSize={12} />
          </div>
        )}

        {view === 'split' && <div className={styles.splitDivider} />}

        {view !== 'before' && (
          <div className={styles.panel}>
            <div className={`${styles.panelHeader} ${styles.panelGood}`}>
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                <circle cx="8" cy="8" r="7" stroke="#3fb950" strokeWidth="1.4" />
                <path d="M5 8l2.5 2.5 4-4" stroke="#3fb950" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              After — refactored
              <span className={styles.fixCount}>all fixed</span>
            </div>
            <CodeBlock code={CLEAN_CODE} fontSize={12} />
          </div>
        )}
      </div>
    </div>
  );
}
