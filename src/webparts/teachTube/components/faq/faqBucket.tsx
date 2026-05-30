import * as React from 'react';
import { Caption1 } from '@fluentui/react-components';
import styles from './faqBucket.module.scss';
import FAQButton from './faqButton';

// ─── Props ────────────────────────────────────────────────────────────────────
interface IFAQBucketProps {
  label: string;
  items: { id: string; label: string }[];
  onSelect: (topic: string) => void;
}

// ─── FAQ Bucket ───────────────────────────────────────────────────────────────
// Groups related FAQ buttons under a labeled section
// TODO: wire items to ContentService — fetch from cr87b_faqs filtered by bucket
const FAQBucket: React.FC<IFAQBucketProps> = ({ label, items, onSelect }) => {
  return (
    <div className={styles.bucket}>
      <Caption1 className={styles.bucketLabel}>{label}</Caption1>
      <div className={styles.buttons}>
        {items.map(item => (
          <FAQButton
            key={item.id}
            label={item.label}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
};

export default FAQBucket;