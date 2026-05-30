import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './dashboard.module.scss';
import { IAdminContentItem, IActivityLog } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IDashboardProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
}

const Dashboard: React.FC<IDashboardProps> = ({ onNavigate }) => {
  const context = useContext(SPFxContext);

  const [items, setItems] = useState<IAdminContentItem[]>([]);
  const [activityLog, setActivityLog] = useState<IActivityLog[]>([]);

  useEffect(() => {
    void AdminContentService.getAllContent(context).then(data => setItems(data));
    void AdminContentService.getActivityLog(context).then(data => setActivityLog(data));
  }, []);

  const total = items.length;
  const draft = items.filter(i => i.status === 'Draft').length;
  const inReview = items.filter(i => i.status === 'In Review').length;
  const published = items.filter(i => i.status === 'Published').length;
  const archived = items.filter(i => i.status === 'Archived').length;

  const reviewDates = items
    .filter(i => i.status === 'Published' || i.status === 'In Review')
    .sort((a, b) => new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime())
    .slice(0, 3);

  return (
    <div className={styles.dashboard}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Admin Dashboard</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className={styles.statRow}>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>Total content</span>
            <span className={`${styles.statIcon} ${styles.iconGray}`}>📄</span>
          </div>
          <div className={styles.statNum}>{total}</div>
          <div className={styles.statSub}>All catalog records</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>Draft</span>
            <span className={`${styles.statIcon} ${styles.iconGray}`}>📋</span>
          </div>
          <div className={styles.statNum}>{draft}</div>
          <div className={styles.statSub}>Still being prepared</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>In review</span>
            <span className={`${styles.statIcon} ${styles.iconAmber}`}>🕐</span>
          </div>
          <div className={styles.statNum}>{inReview}</div>
          <div className={styles.statSub}>Waiting on approval</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>Published</span>
            <span className={`${styles.statIcon} ${styles.iconGreen}`}>✓</span>
          </div>
          <div className={styles.statNum}>{published}</div>
          <div className={styles.statSub}>Visible to employees</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <span className={styles.statLabel}>Archived</span>
            <span className={`${styles.statIcon} ${styles.iconRed}`}>🗄</span>
          </div>
          <div className={styles.statNum}>{archived}</div>
          <div className={styles.statSub}>Retired from view</div>
        </div>
      </div>

      {/* How it works + Recent Activity */}
      <div className={styles.midRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>How the admin side works</h2>
          <p className={styles.cardSub}>Administrators upload content, classify it with controlled terms, validate the record, and move only trusted content into visibility.</p>
          <div className={styles.stepsRow}>
            <div className={styles.step}>
              <div className={styles.stepIcon}>↑</div>
              <div className={styles.stepName}>Upload</div>
              <div className={styles.stepDesc}>Add a file link and complete the core record details.</div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepIcon}>≡</div>
              <div className={styles.stepName}>Classify</div>
              <div className={styles.stepDesc}>Assign category, topic, audience, and supporting terms.</div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepIcon}>◎</div>
              <div className={styles.stepName}>Validate</div>
              <div className={styles.stepDesc}>The system checks whether governance requirements are complete.</div>
            </div>
            <div className={styles.step}>
              <div className={styles.stepIcon}>✓</div>
              <div className={styles.stepName}>Publish</div>
              <div className={styles.stepDesc}>Only complete records move into employee visibility.</div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>🔔 Recent activity</h2>
          <div className={styles.activityList}>
            {activityLog.map(log => (
              <div key={log.id} className={styles.activityItem}>
                <div className={styles.activityText}>"{log.contentTitle}" {log.action}.</div>
                <div className={styles.activityMeta}>
                  <span>{log.performedBy}</span>
                  <span>{new Date(log.performedOn).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions + Review Dates */}
      <div className={styles.bottomRow}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>⊞ Quick actions</h2>
          <div className={styles.quickActions}>
            <button className={styles.btnPrimary} onClick={() => onNavigate('uploadContent')}>
              Upload a new content item
            </button>
            <button className={styles.btnSecondary} onClick={() => onNavigate('taxonomyManager')}>
              Manage controlled terms
            </button>
            <button className={styles.btnSecondary} onClick={() => onNavigate('reviewQueue')}>
              Review records awaiting approval
            </button>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>🗓 Review dates coming up</h2>
          <div className={styles.reviewList}>
            {reviewDates.map(item => (
              <div key={item.id} className={styles.reviewItem}>
                <div className={styles.reviewInfo}>
                  <div className={styles.reviewTitle}>{item.title}</div>
                  <div className={styles.reviewOwner}>{item.departmentOwner}</div>
                </div>
                <div className={styles.reviewDate}>{item.nextReviewDate}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;