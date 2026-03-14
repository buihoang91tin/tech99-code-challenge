import { useState, useMemo, useCallback } from 'react';
import { ISSUES } from '../data/issues';
import { SeverityBadge } from '../components/SeverityBadge';
import { CodeBlock } from '../components/CodeBlock';
import styles from './IssuesPage.module.css';

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

export function IssuesPage() {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');

  // ISSUES is a module-level constant — counts never change, computed once
  const counts = useMemo(() => ({
    error:   ISSUES.filter(i => i.severity === 'error').length,
    warning: ISSUES.filter(i => i.severity === 'warning').length,
    info:    ISSUES.filter(i => i.severity === 'info').length,
  }), []);

  // Re-sort/filter only when the active filter tab changes
  const visible = useMemo(() =>
    ISSUES
      .filter(i => filter === 'all' || i.severity === filter)
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]),
    [filter],
  );

  const toggle = useCallback(
    (id: number) => setExpanded(prev => (prev === id ? null : id)),
    [],
  );

  return (
    <div className={styles.page}>
      {/* Stats bar */}
      <div className={styles.stats}>
        <div className={styles.statItem} style={{ '--c': '#ff7b72' } as React.CSSProperties}>
          <span className={styles.statNum}>{counts.error}</span>
          <span className={styles.statLabel}>Bugs</span>
        </div>
        <div className={styles.statItem} style={{ '--c': '#e3b341' } as React.CSSProperties}>
          <span className={styles.statNum}>{counts.warning}</span>
          <span className={styles.statLabel}>Warnings</span>
        </div>
        <div className={styles.statItem} style={{ '--c': '#58a6ff' } as React.CSSProperties}>
          <span className={styles.statNum}>{counts.info}</span>
          <span className={styles.statLabel}>Info</span>
        </div>
        <div className={styles.statItem} style={{ '--c': '#3fb950' } as React.CSSProperties}>
          <span className={styles.statNum}>{ISSUES.length}</span>
          <span className={styles.statLabel}>Total</span>
        </div>
      </div>

      {/* Filter tabs */}
      <div className={styles.filters}>
        {(['all', 'error', 'warning', 'info'] as const).map(f => (
          <button
            key={f}
            className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All issues' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Issue list */}
      <div className={styles.list}>
        {visible.map(issue => {
          const isOpen = expanded === issue.id;
          return (
            <div key={issue.id} className={`${styles.card} ${isOpen ? styles.cardOpen : ''}`}>
              <button className={styles.cardHeader} onClick={() => toggle(issue.id)}>
                <span className={styles.issueNum}>#{issue.id}</span>
                <SeverityBadge severity={issue.severity} />
                <span className={styles.issueTitle}>{issue.title}</span>
                <svg
                  className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                  viewBox="0 0 16 16" fill="none" width="16" height="16"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>

              {isOpen && (
                <div className={styles.cardBody}>
                  <p className={styles.description}>{issue.description}</p>

                  <div className={styles.codeGrid}>
                    <div className={styles.codeSection}>
                      <div className={styles.codeLabel} style={{ color: '#ff7b72' }}>
                        <span>✕</span> Before (problem)
                      </div>
                      <CodeBlock code={issue.badCode} />
                    </div>
                    <div className={styles.codeSection}>
                      <div className={styles.codeLabel} style={{ color: '#3fb950' }}>
                        <span>✓</span> After (fix)
                      </div>
                      <CodeBlock code={issue.goodCode} />
                    </div>
                  </div>

                  <div className={styles.explanation}>
                    <strong>Fix: </strong>{issue.explanation}
                  </div>

                  <div className={styles.prevention}>
                    <div className={styles.preventionHeader}>
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                        <path d="M8 1.5L2 4v4c0 3.3 2.5 5.7 6 6.5 3.5-.8 6-3.2 6-6.5V4L8 1.5z"
                          stroke="var(--success)" strokeWidth="1.4" strokeLinejoin="round" />
                        <path d="M5.5 8l2 2 3-3" stroke="var(--success)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      How to prevent this in practice
                    </div>
                    <div className={styles.preventionBody}>
                      <span className={styles.preventionTool}>{issue.prevention.tool}</span>
                      {issue.prevention.rule && (
                        <code className={styles.preventionRule}>{issue.prevention.rule}</code>
                      )}
                      <p className={styles.preventionTip}>{issue.prevention.tip}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
