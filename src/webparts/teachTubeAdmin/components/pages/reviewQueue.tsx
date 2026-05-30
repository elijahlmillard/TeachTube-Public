import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './reviewQueue.module.scss';
import { IAdminContentItem } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IReviewQueueProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
}

const REQUIRED_FIELDS = [
  { key: 'title', label: 'Title' },
  { key: 'contentType', label: 'Content type' },
  { key: 'departmentOwner', label: 'Department owner' },
  { key: 'category', label: 'Category' },
  { key: 'fileSource', label: 'File source' },
  { key: 'contentLink', label: 'Content link' },
  { key: 'nextReviewDate', label: 'Next review date' },
];

const checkGovernance = (item: IAdminContentItem) => {
  const checks: { label: string; passed: boolean }[] = REQUIRED_FIELDS.map(f => ({
    label: f.label,
    passed: !!(item as any)[f.key]
  }));
  checks.push({ label: 'At least one audience', passed: item.audiences.length > 0 });
  checks.push({ label: 'At least one topic', passed: item.topics.length > 0 });
  return checks;
};

const ReviewQueue: React.FC<IReviewQueueProps> = ({ onNavigate }) => {
  const context = useContext(SPFxContext);
  const [queueItems, setQueueItems] = useState<IAdminContentItem[]>([]);

  useEffect(() => {
    void AdminContentService.getAllContent(context).then(data => {
      setQueueItems(data.filter(i => i.status === 'Draft' || i.status === 'In Review'));
    });
  }, []);

  const handleReview = (item: IAdminContentItem) => {
  onNavigate('uploadContent', item);
};

  return (
    <div className={styles.reviewQueue}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Review Queue</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      {/* Subheader */}
      <div className={styles.subHeader}>
        <h2 className={styles.subTitle}>Items waiting on governance</h2>
        <p className={styles.subDesc}>This queue shows which records are incomplete, which are ready, and what still needs attention before visibility is allowed.</p>
      </div>

      {/* Queue Items */}
      <div className={styles.queueList}>
        {queueItems.map(item => {
          const checks = checkGovernance(item);
          const allPassed = checks.every(c => c.passed);

          return (
            <div key={item.id} className={styles.queueCard}>
              <div className={styles.queueCardHeader}>
                <div className={styles.queueCardLeft}>
                  <h3 className={styles.queueTitle}>{item.title}</h3>
                  <div className={styles.queueMeta}>
                    <span className={`${styles.readyBadge} ${allPassed ? styles.readyGreen : styles.readyAmber}`}>
                      {allPassed ? 'Ready' : 'Incomplete'}
                    </span>
                    <span className={`${styles.statusBadge} ${item.status === 'In Review' ? styles.statusInReview : styles.statusDraft}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className={styles.queueDesc}>{item.description}</p>
                  <div className={styles.tagRow}>
                    {item.topics.map(t => (
                      <span key={t} className={styles.tag}>{t}</span>
                    ))}
                    {item.audiences.map(a => (
                      <span key={a} className={`${styles.tag} ${styles.tagBlue}`}>{a}</span>
                    ))}
                    <span className={styles.tag}>{item.departmentOwner}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    className={styles.btnReview}
                    onClick={() => handleReview(item)}
                  >
                    Review Record
                  </button>
                </div>
              </div>

              {/* Governance Checklist */}
              <div className={`${styles.checklistBox} ${allPassed ? styles.checklistGreen : styles.checklistAmber}`}>
                <div className={styles.checklistTitle}>
                  {allPassed ? '✓ Ready to publish' : '⚠ Needs attention'}
                </div>
                <div className={styles.checklistSub}>
                  {allPassed
                    ? 'All required metadata and relationships are complete.'
                    : 'The following fields need to be completed before this record can move forward.'}
                </div>
                <div className={styles.checklistGrid}>
                  {checks.map(check => (
                    <div
                      key={check.label}
                      className={`${styles.checkItem} ${check.passed ? styles.checkPassed : styles.checkFailed}`}
                    >
                      {check.passed ? '✓' : '⚠'} {check.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {queueItems.length === 0 && (
          <div className={styles.empty}>No items waiting on governance.</div>
        )}
      </div>

    </div>
  );
};

export default ReviewQueue;