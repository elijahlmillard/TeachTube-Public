import * as React from 'react';
import { useState, useEffect } from 'react';
import { Input } from '@fluentui/react-components';
import { SearchRegular, DismissRegular } from '@fluentui/react-icons';
import styles from './searchBar.module.scss';
import SearchOverlay from './searchOverlay';

// ─── Props ────────────────────────────────────────────────────────────────────
interface ISearchBarProps {
  query: string;
  onChange: (query: string) => void;
  onFocus: () => void;
  onClose: () => void;
  isOpen: boolean;
  onPageSelect: (page: string) => void;
}

// ─── Search Bar ───────────────────────────────────────────────────────────────
const SearchBar: React.FC<ISearchBarProps> = ({
  query,
  onChange,
  onFocus,
  onClose,
  isOpen,
  onPageSelect
}) => {

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleClose = () => {
    onChange('');
    onClose();
  };

  // ─── Mobile modal ──────────────────────────────────────────────────────────
  if (isMobile && isOpen) {
    return (
      <div className={styles.mobileModal}>
        <div className={styles.mobileHeader}>
          <Input
            className={styles.mobileInput}
            placeholder="Search for help, guides, videos..."
            value={query}
            onChange={(e) => onChange(e.target.value)}
            contentBefore={<SearchRegular />}
            autoFocus
            size="large"
          />
          <button className={styles.mobileClose} onClick={handleClose}>
            <DismissRegular />
          </button>
        </div>
        <div className={styles.mobileResults}>
          <SearchOverlay
            query={query}
            onPageSelect={(p) => {
              handleClose();
              onPageSelect(p);
            }}
            onClose={handleClose}
          />
        </div>
      </div>
    );
  }

  // ─── Desktop inline ────────────────────────────────────────────────────────
  return (
    <div className={styles.searchWrapper}>
      <Input
        className={styles.searchInput}
        placeholder="Search for help, guides, videos..."
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => {
          onFocus();
          setTimeout(() => {
            const el = document.querySelector('[class*="searchWrapper"]');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 300);
        }}
        contentBefore={<SearchRegular />}
        contentAfter={
          isOpen ? (
            <DismissRegular
              className={styles.closeIcon}
              onClick={onClose}
            />
          ) : undefined
        }
        size="large"
      />

      {isOpen && (
        <SearchOverlay
          query={query}
          onPageSelect={onPageSelect}
          onClose={onClose}
        />
      )}
    </div>
  );
};

export default SearchBar;