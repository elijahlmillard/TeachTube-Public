import * as React from 'react';
import styles from './layout.module.scss';
import Sidebar from './sidebar';
import { PageView } from '../TeachTube';

// ─── Props ────────────────────────────────────────────────────────────────────
interface ILayoutProps {
  children: React.ReactNode;
  onHomeNav: () => void;
  onPageSelect: (page: string) => void;
  onBackToTopic: () => void;
  currentView: PageView;
  selectedTopic: string;
}

// ─── Layout ───────────────────────────────────────────────────────────────────
// Shell — passes view state down to sidebar so it can show contextual nav
const Layout: React.FC<ILayoutProps> = ({
  children,
  onHomeNav,
  onPageSelect,
  onBackToTopic,
  currentView,
  selectedTopic
}) => {
  return (
    <div className={styles.shell}>
      <Sidebar
        onHomeNav={onHomeNav}
        onPageSelect={onPageSelect}
        onBackToTopic={onBackToTopic}
        currentView={currentView}
        selectedTopic={selectedTopic}
      />
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
};

export default Layout;