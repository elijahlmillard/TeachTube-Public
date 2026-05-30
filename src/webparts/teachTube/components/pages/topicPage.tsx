import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Title2, Body1, Button, Caption1 } from '@fluentui/react-components';
import { ArrowLeftRegular } from '@fluentui/react-icons';
import styles from './topicPage.module.scss';
import { IContentItem } from '../../models/IContentItem';
import { ContentService } from '../../services/contentService';
import { SPFxContext } from '../../context/SPFxContext';

interface ITopicPageProps {
  topic: string;
  onBack: () => void;
  onPageSelect: (page: string) => void;
}

const TopicPage: React.FC<ITopicPageProps> = ({ topic, onBack, onPageSelect }) => {
  const context = useContext(SPFxContext);
  const [allItems, setAllItems] = useState<IContentItem[]>([]);

  useEffect(() => {
    const load = async (): Promise<void> => {
      const data = await ContentService.getAll(context);
      setAllItems(data);
    };
    load().catch(console.error);
  }, [topic]);

  // Filter items by category (category maps to topic in the nav)
  const items = allItems.filter(item =>
    item.category.toLowerCase() === topic.toLowerCase()
  );

  return (
    <div className={styles.topicPage}>

      <div className={styles.header}>
        <Button
          appearance="subtle"
          icon={<ArrowLeftRegular />}
          onClick={onBack}
          style={{ color: '#FFFFFF' }}
        >
          Back
        </Button>
        <Title2 style={{ color: '#FFFFFF' }}>{topic}</Title2>
        <Body1 style={{ color: 'rgba(255,255,255,0.75)' }} className={styles.subtitle}>
          {items.length} resource{items.length !== 1 ? 's' : ''} available
        </Body1>
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <Body1>No resources found in this category yet.</Body1>
        </div>
      ) : (
        <div className={styles.grid}>
          {items.map(item => (
            <button
              key={item.id}
              className={styles.pageCard}
              onClick={() => onPageSelect(item.title)}
            >
              <span className={styles.pageTitle}>{item.title}</span>
              <Caption1 className={styles.pageCount}>
                {item.contentType}
              </Caption1>
            </button>
          ))}
        </div>
      )}

    </div>
  );
};

export default TopicPage;