import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Title2, Body1 } from '@fluentui/react-components';
import styles from './homePage.module.scss';
import SearchBar from '../search/searchBar';
import FAQBucket from '../faq/faqBucket';
import { ContentService } from '../../services/contentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IHomePageProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onTopicSelect: (topic: string) => void;
  onPageSelect: (page: string) => void;
  userDisplayName: string;
}

const HomePage: React.FC<IHomePageProps> = ({
  searchQuery,
  onSearchChange,
  onTopicSelect,
  onPageSelect,
  userDisplayName
}) => {
  const context = useContext(SPFxContext);

  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        const data = await ContentService.getAll(context);
        const unique = Array.from(
          new Set(
            data
              .map((item: { category: string }) => item.category)
              .filter((c: string): c is string => !!c?.trim())
          )
        ) as string[];
        setCategories(unique);
      } finally {
        setLoading(false);
      }
    };
    load().catch(console.error);
  }, [context]);

  const categoryItems = categories.map((c, i) => ({
    id: String(i),
    label: c
  }));

  return (
    <div className={styles.homePage}>

      <div className={styles.header}>
        <Title2 style={{ color: '#FFFFFF', fontSize: '1.75rem', fontWeight: 700 }}>
          Welcome, {userDisplayName}
        </Title2>
        <Body1 style={{ color: 'rgba(255,255,255,0.85)' }}>
          What do you need help with today?
        </Body1>
      </div>

      <SearchBar
        query={searchQuery}
        onChange={onSearchChange}
        onFocus={() => setSearchOpen(true)}
        onClose={() => setSearchOpen(false)}
        isOpen={searchOpen}
        onPageSelect={(page: string) => {
          setSearchOpen(false);
          onPageSelect(page);
        }}
      />

      {!searchOpen && (
        <div className={styles.buckets}>
          {loading ? (
            <Body1 style={{ color: '#FFFFFF' }}>Loading...</Body1>
          ) : categoryItems.length === 0 ? (
            <Body1 style={{ color: '#FFFFFF' }}>No content available yet.</Body1>
          ) : (
            <FAQBucket
              label="Browse Topics"
              items={categoryItems}
              onSelect={onTopicSelect}
            />
          )}
        </div>
      )}

    </div>
  );
};

export default HomePage;