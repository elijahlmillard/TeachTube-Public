import * as React from 'react';
import styles from './faqButton.module.scss';

// ─── Props ────────────────────────────────────────────────────────────────────
interface IFAQButtonProps {
  label: string;
  onSelect: (topic: string) => void;
}

// ─── FAQ Button ───────────────────────────────────────────────────────────────
// Individual quick-access topic button
// Owns: nothing — fires onSelect up to FAQBucket
const FAQButton: React.FC<IFAQButtonProps> = ({ label, onSelect }) => {
  return (
    <button
      className={styles.faqButton}
      onClick={() => onSelect(label)}
    >
      {label}
    </button>
  );
};

export default FAQButton;