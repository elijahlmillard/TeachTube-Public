import * as React from 'react';
import { Caption1, Subtitle2 } from '@fluentui/react-components';
import {
  DocumentRegular,
  VideoRegular,
  QuestionCircleRegular
} from '@fluentui/react-icons';
import styles from './resourceCard.module.scss';
import { IContentItem } from '../../models/IContentItem';

interface IResourceCardProps {
  item: IContentItem;
}

const getIcon = (contentType: string) => {
  switch (contentType.toLowerCase()) {
    case 'video': return <VideoRegular className={styles.icon} />;
    case 'document': return <DocumentRegular className={styles.icon} />;
    default: return <QuestionCircleRegular className={styles.icon} />;
  }
};

const ResourceCard: React.FC<IResourceCardProps> = ({ item }) => {
  return (
    <a className={styles.card} href={item.contentLink} target="_blank" rel="noreferrer">
      <div className={styles.iconWrapper}>
        {getIcon(item.contentType)}
      </div>
      <div className={styles.content}>
        <Subtitle2 className={styles.title}>{item.title}</Subtitle2>
        <div className={styles.badges}>
          <Caption1 className={styles.badge}>{item.category}</Caption1>
          <Caption1 className={styles.badge}>{item.contentType}</Caption1>
        </div>
      </div>
      {item.thumbnailUrl && (
        <img src={item.thumbnailUrl} alt={item.title} className={styles.thumbnail} />
      )}
    </a>
  );
};

export default ResourceCard;