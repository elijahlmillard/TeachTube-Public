import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Body1, Caption1, Subtitle2, Spinner } from '@fluentui/react-components';
import { SearchRegular, SparkleRegular } from '@fluentui/react-icons';
import styles from './searchOverlay.module.scss';
import { IContentItem } from '../../models/IContentItem';
import useDebounce from '../../hooks/useDebounce';
import { ContentService } from '../../services/contentService';
import { SPFxContext } from '../../context/SPFxContext';

// ─── API KEY ──────────────────────────────────────────────────────────────────
// KCPS has a no-AI policy. Cohere is disabled by default.
// To enable: set cohereApiKey via browser console or SharePoint tenant property.
// If empty, AI suggestions are skipped and keyword search continues normally.
const COHERE_API_KEY = (window as any).__TeachTubeConfig?.cohereApiKey || '';

interface ISearchOverlayProps {
  query: string;
  onPageSelect: (page: string) => void;
  onClose: () => void;
}

const SearchOverlay: React.FC<ISearchOverlayProps> = ({
  query,
  onPageSelect,
  onClose
}) => {
  const context = useContext(SPFxContext);

  const [allItems, setAllItems] = useState<IContentItem[]>([]);
  const [aiResults, setAiResults] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);

  const debouncedQuery = useDebounce(query, 400);

  // Load all content on mount
  useEffect(() => {
    const load = async (): Promise<void> => {
      const data = await ContentService.getAll(context);
      setAllItems(data);
    };
    load().catch(console.error);
  }, []);

  // ─── Keyword results — instant ────────────────────────────────────────────
  // Searches title, category, description
  // Returns unique titles (each content item is its own page now)
  const matchingItems = query.length > 0
    ? allItems.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const matchingTitles = Array.from(new Set(matchingItems.map(i => i.title)));

  // ─── Cohere rerank + search logging ──────────────────────────────────────
  useEffect(() => {
    if (debouncedQuery.length < 3) {
      setAiResults([]);
      return;
    }

    // Log search to Dataverse
    ContentService.logSearch(debouncedQuery, matchingTitles.length, context).catch(console.error);

    if (!COHERE_API_KEY) {
      setAiResults([]);
      return;
    }

    const fetchAiSuggestions = async (): Promise<void> => {
      setAiLoading(true);
      setAiError(false);

      try {
        const uniquePages = Array.from(
          new Set(allItems.map(item => `${item.title} - ${item.category}: ${item.description || ''}`))
        );

        const response = await fetch('https://api.cohere.com/v2/rerank', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${COHERE_API_KEY}`
          },
          body: JSON.stringify({
            model: 'rerank-v3.5',
            query: debouncedQuery,
            documents: uniquePages,
            top_n: 3
          })
        });

        const data = await response.json();

        const suggested = (data.results || [])
          .filter((r: any) => r.relevance_score > 0.1)
          .map((r: any) => {
            const fullLabel: string = uniquePages[r.index];
            return fullLabel.split(' - ')[0];
          })
          .filter((p: string) => !matchingTitles.includes(p));

        if (suggested.length === 0 && matchingTitles.length === 0) {
          const fallback = allItems.find(item =>
            item.category.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
            item.title.toLowerCase().includes(debouncedQuery.toLowerCase())
          );
          setAiResults(fallback ? [fallback.title] : []);
        } else {
          setAiResults(suggested);
        }

      } catch (err) {
        console.error('Cohere rerank error:', err);
        setAiError(true);
      } finally {
        setAiLoading(false);
      }
    };

    fetchAiSuggestions().catch(console.error);
  }, [debouncedQuery]);

  return (
    <>
      <div
        className={styles.backdrop}
        onClick={onClose}
        style={{ display: window.innerWidth < 1024 ? 'none' : 'block' }}
      />

      <div className={styles.overlay}>

        {/* Empty state */}
        {query.length === 0 && (
          <div className={styles.emptyState}>
            <SearchRegular className={styles.emptyIcon} />
            <Body1>Start typing to search for resources</Body1>
          </div>
        )}

        {/* Keyword results */}
        {matchingTitles.length > 0 && (
          <div className={styles.section}>
            <Caption1 className={styles.sectionLabel}>RESULTS</Caption1>
            {matchingTitles.map(title => {
              const item = allItems.find(d => d.title === title);
              return (
                <div
                  key={title}
                  className={styles.resultItem}
                  onClick={() => { onPageSelect(title); onClose(); }}
                >
                  {item?.thumbnailUrl && (
                    <img
                      src={item.thumbnailUrl}
                      alt={title}
                      className={styles.resultThumbnail}
                    />
                  )}
                  <div className={styles.resultContent}>
                    <Subtitle2 className={styles.resultTitle}>{title}</Subtitle2>
                    <div className={styles.resultMeta}>
                      <Caption1 className={styles.badge}>{item?.category}</Caption1>
                      <Caption1 className={styles.badge}>{item?.contentType}</Caption1>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* No results */}
        {query.length > 0 && matchingTitles.length === 0 && !aiLoading && aiResults.length === 0 && (
          <div className={styles.emptyState}>
            <Body1>No results found for &quot;{query}&quot;</Body1>
            <Caption1>Try a different search term</Caption1>
          </div>
        )}

        {/* AI loading */}
        {aiLoading && (
          <div className={styles.aiSection}>
            <div className={styles.aiHeader}>
              <SparkleRegular className={styles.sparkle} />
              <Caption1 className={styles.sectionLabel}>AI SUGGESTED</Caption1>
            </div>
            <div className={styles.aiLoading}>
              <Spinner size="tiny" />
              <Caption1>Finding relevant pages...</Caption1>
            </div>
          </div>
        )}

        {/* AI results */}
        {!aiLoading && aiResults.length > 0 && (
          <div className={styles.aiSection}>
            <div className={styles.aiHeader}>
              <SparkleRegular className={styles.sparkle} />
              <Caption1 className={styles.sectionLabel}>AI SUGGESTED</Caption1>
            </div>
            {aiResults.map(title => {
              const item = allItems.find(d => d.title === title);
              return (
                <div
                  key={title}
                  className={styles.resultItem}
                  onClick={() => { onPageSelect(title); onClose(); }}
                >
                  {item?.thumbnailUrl && (
                    <img
                      src={item.thumbnailUrl}
                      alt={title}
                      className={styles.resultThumbnail}
                    />
                  )}
                  <div className={styles.resultContent}>
                    <Subtitle2 className={styles.resultTitle}>{title}</Subtitle2>
                    <div className={styles.resultMeta}>
                      <Caption1 className={styles.badge}>{item?.category}</Caption1>
                      <Caption1 className={styles.badge}>{item?.contentType}</Caption1>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* AI error */}
        {!aiLoading && aiError && (
          <div className={styles.aiSection}>
            <Caption1 className={styles.errorText}>AI suggestions unavailable</Caption1>
          </div>
        )}

      </div>
    </>
  );
};

export default SearchOverlay;