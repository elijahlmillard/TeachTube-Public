import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Caption1, Body1Strong } from '@fluentui/react-components';
import {
  HomeRegular,
  ClockRegular,
  FireRegular,
  ArrowLeftRegular,
} from '@fluentui/react-icons';
import styles from './sidebar.module.scss';
import { PageView } from '../TeachTube';
import { ContentService } from '../../services/contentService';
import { SPFxContext } from '../../context/SPFxContext';

// ─── Props ────────────────────────────────────────────────────────────────────
interface ISidebarProps {
  onHomeNav: () => void;
  onPageSelect: (page: string) => void;
  onBackToTopic: () => void;
  currentView: PageView;
  selectedTopic: string;
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
// Always visible — shows contextual back button when on help page
const Sidebar: React.FC<ISidebarProps> = ({
  onHomeNav,
  onPageSelect,
  onBackToTopic,
  currentView,
  selectedTopic
}) => {

  const context = useContext(SPFxContext);
  const userEmail = context?.pageContext?.user?.email;

  const [recent, setRecent] = useState<string[]>([]);
  const [popular, setPopular] = useState<string[]>([]);

  // ── Load Recent + Popular ────────────────────────────────────────────────
  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        if (userEmail) {
          const recentData = await ContentService.getRecent(userEmail, context);
          setRecent(recentData || []);
        } else {
          setRecent([]);
        }

        const popularData = await ContentService.getPopular(context);
        setPopular(popularData || []);

      } catch (err) {
        console.error('Sidebar load failed:', err);
        setRecent([]);
        setPopular([]);
      }
    };

    load().catch(console.error);
  }, [context, userEmail]);

  return (
    <aside className={`${styles.sidebar} ${currentView === 'page' ? styles.sidebarHiddenMobile : ''}`}>

      {/* Brand */}
      <div className={styles.brand}>
        <img
          src={require('../../assets/teachTubeLogo.png')}
          alt="TeachTube"
          className={styles.logo}
        />
      </div>

      {/* Main Nav */}
      <nav className={styles.nav}>
        <button className={styles.navItem} onClick={onHomeNav}>
          <HomeRegular className={styles.navIcon} />
          <Body1Strong>Home</Body1Strong>
        </button>

        {/* Back to topic — only visible on help page */}
        {currentView === 'page' && selectedTopic && (
          <button className={styles.navItemBack} onClick={onBackToTopic}>
            <ArrowLeftRegular className={styles.navIcon} />
            <Body1Strong>Back to {selectedTopic}</Body1Strong>
          </button>
        )}
      </nav>

      <div className={styles.divider} />

      {/* Recent */}
      {recent.length > 0 && (
        <>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <ClockRegular className={styles.sectionIcon} />
              <Caption1 className={styles.sectionLabel}>RECENT</Caption1>
            </div>

            <div className={styles.itemList}>
              {recent.map((page, index) => (
                <button
                  key={`${page}-${index}`}
                  className={styles.listItem}
                  onClick={() => onPageSelect(page)}
                >
                  <Caption1>{page}</Caption1>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.divider} />
        </>
      )}

      {/* Popular */}
      {popular.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <FireRegular className={styles.sectionIcon} />
            <Caption1 className={styles.sectionLabel}>POPULAR</Caption1>
          </div>

          <div className={styles.itemList}>
            {popular.map((page, index) => (
              <button
                key={`${page}-${index}`}
                className={styles.listItem}
                onClick={() => onPageSelect(page)}
              >
                <Caption1>{page}</Caption1>
              </button>
            ))}
          </div>
        </div>
      )}

    </aside>
  );
};

export default Sidebar;