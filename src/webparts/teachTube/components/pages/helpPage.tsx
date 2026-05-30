import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Title2, Caption1, Body1, Button } from '@fluentui/react-components';
import { ArrowLeftRegular } from '@fluentui/react-icons';
import styles from './helpPage.module.scss';
import SearchBar from '../search/searchBar';
import { IContentItem } from '../../models/IContentItem';
import FeedbackForm from '../resources/feedbackForm';
import { ContentService } from '../../services/contentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IHelpPageProps {
  page: string;
  topic: string;
  onBack: () => void;
  onPageSelect: (page: string) => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

const HelpPage: React.FC<IHelpPageProps> = ({
  page,
  topic,
  onBack,
  onPageSelect,
  onSearchChange,
  searchQuery
}) => {
  const context = useContext(SPFxContext);

  const [item, setItem] = useState<IContentItem | undefined>(undefined);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        const data = await ContentService.getAll(context);
        const match = data.find(
          d => d.title.toLowerCase() === page.toLowerCase()
        );
        setItem(match);
      } catch (err) {
        console.error('HelpPage load failed:', err);
      } finally {
        setLoading(false);
      }
    };

    load().catch(console.error);

    if (context?.pageContext?.user?.email) {
      ContentService.logVisit(
        context.pageContext.user.email,
        page,
        context
      ).catch(console.error);
    }
  }, [page, context]);

  const isVideo =
    item?.contentType &&
    String(item.contentType).toLowerCase() === 'video';

  return (
    <div className={styles.helpPage}>
      {/* Search Bar */}
      <div className={styles.searchSection}>
        <SearchBar
          query={searchQuery}
          onChange={onSearchChange}
          onFocus={() => setSearchOpen(true)}
          onClose={() => setSearchOpen(false)}
          isOpen={searchOpen}
          onPageSelect={(p: string) => {
            setSearchOpen(false);
            onPageSelect(p);
          }}
        />
      </div>

      {/* Header */}
      <div className={styles.header}>
        <Button
          appearance="subtle"
          icon={<ArrowLeftRegular />}
          onClick={onBack}
          style={{ color: '#FFFFFF' }}
        >
          Back to {topic}
        </Button>
        <Title2 style={{ color: '#FFFFFF' }}>{page}</Title2>
      </div>

      {loading && (
        <Body1 style={{ color: '#FFFFFF' }}>Loading...</Body1>
      )}

      {!loading && !item && (
        <div className={styles.unavailable}>
          <Caption1>Resource not found</Caption1>
        </div>
      )}

      {!loading && item && (
        <>
          {/* Video embed */}
          {isVideo && item.embedUrl && (
            <div className={styles.videoSection}>
              <div className={styles.singleTabLabel}>
                <Caption1 className={styles.tabLabel}>
                  {item.title}
                </Caption1>
              </div>
              <div className={styles.videoWrapper}>
                <iframe
                  src={item.embedUrl}
                  title={item.title}
                  className={styles.videoEmbed}
                  allowFullScreen
                  allow="autoplay; fullscreen; encrypted-media"
                />
              </div>
            </div>
          )}

          {/* Document / Guide / FAQ embed or link */}
          {!isVideo && (
            <div className={styles.videoSection}>
              <div className={styles.singleTabLabel}>
                <Caption1 className={styles.tabLabel}>
                  {item.title}
                </Caption1>
              </div>

              {item.embedUrl ? (
                <div className={styles.pdfWrapper}>
                  <iframe
                    src={item.embedUrl}
                    title={item.title}
                    className={styles.pdfEmbed}
                    allowFullScreen
                    allow="autoplay; fullscreen; encrypted-media"
                  />
                </div>
              ) : item.contentLink ? (
                <div style={{ padding: '1.5rem' }}>
                  <a
                    href={item.contentLink}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.downloadBtn}
                  >
                    Open {String(item.contentType)}
                  </a>
                </div>
              ) : (
                <div className={styles.unavailable}>
                  <Caption1>No resource link available</Caption1>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          {item.description && (
            <div className={styles.transcriptSection}>
              <div className={styles.sectionHeader}>
                <Caption1 className={styles.sectionLabel}>
                  ABOUT THIS RESOURCE
                </Caption1>
              </div>
              <div className={styles.transcriptScroll}>
                <Body1 className={styles.transcriptText}>
                  {item.description}
                </Body1>
              </div>
            </div>
          )}

          {/* Feedback */}
          <FeedbackForm page={page} />
        </>
      )}
    </div>
  );
};

export default HelpPage;