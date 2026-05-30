import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './analytics.module.scss';
import { IAdminContentItem, IFeedbackItem, ISearchLog } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IAnalyticsProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
}

const Analytics: React.FC<IAnalyticsProps> = () => {
  const context = useContext(SPFxContext);

  const [contentItems, setContentItems] = useState<IAdminContentItem[]>([]);
  const [feedback, setFeedback] = useState<IFeedbackItem[]>([]);
  const [searchLogs, setSearchLogs] = useState<ISearchLog[]>([]);

  useEffect(() => {
    void AdminContentService.getAllContent(context).then(setContentItems);
    void AdminContentService.getFeedback(context).then(setFeedback);
    void AdminContentService.getSearchLogs(context).then(setSearchLogs);
  }, []);

  // ── Stat calculations — all derived from live Dataverse data ──────────────
  const totalSearches = searchLogs.length;

  const averageRating = feedback.length > 0
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : '0.0';

  const lowRatingCount = feedback.filter(f => f.rating <= 3).length;

  // ── Content status breakdown — live from Dataverse ────────────────────────
  const statusBreakdown = [
    { label: 'Draft', count: contentItems.filter(i => i.status === 'Draft').length, color: '#9ca3af' },
    { label: 'In Review', count: contentItems.filter(i => i.status === 'In Review').length, color: '#f5c842' },
    { label: 'Published', count: contentItems.filter(i => i.status === 'Published').length, color: '#059669' },
    { label: 'Archived', count: contentItems.filter(i => i.status === 'Archived').length, color: '#dc2626' },
  ];

  // ── Top searches — derived from search log ────────────────────────────────
  // Groups by search term and counts occurrences, sorted by frequency
  const searchTermCounts = searchLogs.reduce((acc: Record<string, number>, s) => {
    acc[s.searchTerm] = (acc[s.searchTerm] || 0) + 1;
    return acc;
  }, {});
  const topSearches = Object.entries(searchTermCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([term, count]) => ({ term, count }));

  // ── Most active audience — derived from content items ─────────────────────
  // Counts how many content items target each audience
  const audienceCounts = contentItems.reduce((acc: Record<string, number>, item) => {
    item.audiences.forEach(a => { acc[a] = (acc[a] || 0) + 1; });
    return acc;
  }, {});
  const mostActiveAudience = Object.entries(audienceCounts)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || '—';

  // ── Most viewed topics — derived from content items ───────────────────────
  // Counts how many content items cover each topic, shown as percentage of max
  const topicCounts = contentItems.reduce((acc: Record<string, number>, item) => {
    item.topics.forEach(t => { acc[t] = (acc[t] || 0) + 1; });
    return acc;
  }, {});
  const maxTopicCount = Math.max(...Object.values(topicCounts), 1);
  const topTopics = Object.entries(topicCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([name, count]) => ({ name, percent: Math.round((count / maxTopicCount) * 100) }));

  // ── Highest rated content — derived from feedback ─────────────────────────
  // Groups feedback by content title, calculates average rating per item
  const ratingsByContent = feedback.reduce((acc: Record<string, number[]>, f) => {
    if (!acc[f.contentTitle]) acc[f.contentTitle] = [];
    acc[f.contentTitle].push(f.rating);
    return acc;
  }, {});
  const highestRated = Object.entries(ratingsByContent)
    .map(([title, ratings]) => ({
      title,
      rating: (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1),
      ratings: ratings.length
    }))
    .sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))
    .slice(0, 3);

  // ── Content quality watchlist — low rated items from feedback ─────────────
  const watchlist = feedback
    .filter(f => f.rating <= 3)
    .map(f => ({
      title: f.contentTitle,
      rating: f.rating,
      count: 1,
      comment: f.comment
    }));

  // ── Rating distribution — derived from feedback ───────────────────────────
  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: feedback.filter(f => f.rating === star).length
  }));
  const maxRating = Math.max(...ratingDist.map(r => r.count), 1);

  // ── Failed searches — from search log ────────────────────────────────────
  const failedSearches = searchLogs.filter(s => s.resultCount === 0);

  // ── Low rating feedback with comments ────────────────────────────────────
  const lowRatingFeedback = feedback.filter(f => f.rating <= 3 && f.comment);

  const getRatingColor = (star: number) => {
    if (star >= 4) return '#059669';
    if (star === 3) return '#f5c842';
    return '#dc2626';
  };

  return (
    <div className={styles.analytics}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Analytics</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      {/* Leadership Insights */}
      <div className={styles.insightsHeader}>
        <h2 className={styles.insightsTitle}>Leadership insights</h2>
        <p className={styles.insightsSub}>Monitor platform usage, engagement, and publishing activity from a single view.</p>
      </div>

      {/* Top Stat Cards */}
      <div className={styles.statRow}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total searches logged</div>
          <div className={styles.statNum}>{totalSearches.toLocaleString()}</div>
          <div className={styles.statSub}>Employee search activity</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Average rating</div>
          <div className={styles.statNum}>{averageRating} / 5</div>
          <div className={styles.statSub}>Content quality signal</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Low-rating feedback</div>
          <div className={styles.statNum}>{lowRatingCount}</div>
          <div className={styles.statSub}>3-star and below submissions</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Most covered audience</div>
          <div className={`${styles.statNum} ${styles.statNumSm}`}>{mostActiveAudience}</div>
          <div className={styles.statSub}>Most targeted in content catalog</div>
        </div>
      </div>

      {/* Top Searches + Most Viewed Topics */}
      <div className={styles.midRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Top searches</h2>
          <p className={styles.cardSub}>Shows what employees are looking for most often.</p>
          {topSearches.length === 0 ? (
            <div className={styles.empty}>No search data yet.</div>
          ) : (
            <div className={styles.searchList}>
              {topSearches.map((s, idx) => (
                <div key={s.term} className={styles.searchItem}>
                  <div className={styles.searchRank}>{idx + 1}</div>
                  <div className={styles.searchTerm}>{s.term}</div>
                  <div className={styles.searchCount}>{s.count}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Most covered topics</h2>
          <p className={styles.cardSub}>Highlights which topics have the most content in the catalog.</p>
          {topTopics.length === 0 ? (
            <div className={styles.empty}>No topic data yet.</div>
          ) : (
            <div className={styles.barList}>
              {topTopics.map(t => (
                <div key={t.name} className={styles.barItem}>
                  <div className={styles.barLabel}>
                    <span>{t.name}</span>
                    <span>{t.percent}%</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width: `${t.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content Status Breakdown */}
      <div className={styles.midRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Content status breakdown</h2>
          <p className={styles.cardSub}>Gives leadership a clear snapshot of the publishing pipeline.</p>
          <div className={styles.statusList}>
            {statusBreakdown.map(s => (
              <div key={s.label} className={styles.statusItem}>
                <span className={styles.statusLabel}>{s.label}</span>
                <span className={styles.statusCount} style={{
                  background: s.color === '#9ca3af' ? '#f3f4f6' :
                    s.color === '#f5c842' ? '#fef3c7' :
                    s.color === '#059669' ? '#d1fae5' : '#fee2e2',
                  color: s.color
                }}>
                  {s.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Highest Rated */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Highest rated content</h2>
          <p className={styles.cardSub}>Shows which resources are earning the strongest quality feedback from employees.</p>
          {highestRated.length === 0 ? (
            <div className={styles.empty}>No ratings yet.</div>
          ) : (
            <div className={styles.ratedList}>
              {highestRated.map((item, idx) => (
                <div key={item.title} className={styles.ratedItem}>
                  <div className={styles.ratedTitle}>{idx + 1}. {item.title}</div>
                  <div className={styles.ratedMeta}>{item.ratings} rating{item.ratings !== 1 ? 's' : ''} submitted</div>
                  <div className={styles.ratedScore} style={{ background: '#d1fae5', color: '#065f46' }}>
                    {item.rating} / 5
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quality Watchlist + Rating Distribution */}
      <div className={styles.midRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Content quality watchlist</h2>
          <p className={styles.cardSub}>Highlights lower-rated resources that may need revision or stronger support content.</p>
          {watchlist.length === 0 ? (
            <div className={styles.empty}>No low-rating feedback yet.</div>
          ) : (
            <div className={styles.watchList}>
              {watchlist.map((item, idx) => (
                <div key={idx} className={styles.watchItem}>
                  <div className={styles.watchInfo}>
                    <div className={styles.watchTitle}>{item.title}</div>
                    <div className={styles.watchComment}>
                      {item.count} low-rating feedback {item.count === 1 ? 'entry' : 'entries'} linked to this content.
                    </div>
                  </div>
                  <div className={styles.watchScore} style={{ background: '#fee2e2', color: '#dc2626' }}>
                    {item.rating}.0 / 5
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Rating distribution</h2>
          <p className={styles.cardSub}>Gives leadership a quick quality read across all submitted ratings.</p>
          <div className={styles.distList}>
            {ratingDist.map(r => (
              <div key={r.star} className={styles.distItem}>
                <span className={styles.distLabel}>{r.star} {r.star === 1 ? 'star' : 'stars'}</span>
                <div className={styles.distTrack}>
                  <div
                    className={styles.distFill}
                    style={{
                      width: `${(r.count / maxRating) * 100}%`,
                      background: getRatingColor(r.star)
                    }}
                  />
                </div>
                <span className={styles.distCount}>{r.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Rating Feedback Signals */}
      <div className={styles.midRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Low-rating feedback signals</h2>
          <p className={styles.cardSub}>Written comments from staff on lower-rated content.</p>
          {lowRatingFeedback.length === 0 ? (
            <div className={styles.empty}>No written feedback yet.</div>
          ) : (
            <div className={styles.signalList}>
              {lowRatingFeedback.map(f => (
                <div key={f.id} className={styles.signalItem}>
                  <div className={styles.signalInfo}>
                    <div className={styles.signalTitle}>{f.contentTitle}</div>
                    <div className={styles.signalComment}>{f.comment}</div>
                  </div>
                  <div className={styles.signalScore} style={{ background: '#fee2e2', color: '#dc2626' }}>
                    {f.rating} / 5
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Failed Search Terms */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Unmatched search terms</h2>
          <p className={styles.cardSub}>These terms returned no results. Use this list to identify content gaps.</p>
          {failedSearches.length === 0 ? (
            <div className={styles.empty}>No unmatched searches yet.</div>
          ) : (
            <div className={styles.failedList}>
              {failedSearches.map(s => (
                <div key={s.id} className={styles.failedItem}>
                  <div className={styles.failedTerm}>"{s.searchTerm}"</div>
                  <div className={styles.failedMeta}>
                    0 results · searched {new Date(s.searchedOn).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Analytics;