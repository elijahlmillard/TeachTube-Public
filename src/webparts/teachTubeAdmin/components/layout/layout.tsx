import * as React from 'react';
import { AdminPage } from '../app';
import { IAdminContentItem } from '../../models/IAdminContentItem';
import Sidebar from './sidebar';
import Dashboard from '../pages/dashboard';
import UploadContent from '../pages/uploadContent';
import ContentLibrary from '../pages/contentLibrary';
import TaxonomyManager from '../pages/taxonomyManager';
import ReviewQueue from '../pages/reviewQueue';
import Analytics from '../pages/analytics';
import styles from './layout.module.scss';

interface ILayoutProps {
  currentPage: AdminPage;
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
  editItem: IAdminContentItem | null;
}

const Layout: React.FC<ILayoutProps> = ({ currentPage, onNavigate, editItem }) => {

  const renderPage = (): JSX.Element => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard onNavigate={onNavigate} />;
      case 'uploadContent': return <UploadContent onNavigate={onNavigate} editItem={editItem} />;
      case 'contentLibrary': return <ContentLibrary onNavigate={onNavigate} />;
      case 'taxonomyManager': return <TaxonomyManager onNavigate={onNavigate} />;
      case 'reviewQueue': return <ReviewQueue onNavigate={onNavigate} />;
      case 'analytics': return <Analytics onNavigate={onNavigate} />;
      default: return <Dashboard onNavigate={onNavigate} />;
    }
  };

  return (
    <div className={styles.shell}>
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} />
      <main className={styles.main}>
        <div className={styles.content}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default Layout;