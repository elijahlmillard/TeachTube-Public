import * as React from 'react';
import { AdminPage } from '../app';
import styles from './sidebar.module.scss';

interface ISidebarProps {
  currentPage: AdminPage;
  onNavigate: (page: AdminPage) => void;
}

const navItems: { id: AdminPage; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⊞' },
  { id: 'uploadContent', label: 'Upload Content', icon: '↑' },
  { id: 'contentLibrary', label: 'Content Library', icon: '○' },
  { id: 'taxonomyManager', label: 'Taxonomy Manager', icon: '≡' },
  { id: 'reviewQueue', label: 'Review Queue', icon: '◎' },
  { id: 'analytics', label: 'Analytics', icon: '▐' },
];

const Sidebar: React.FC<ISidebarProps> = ({ currentPage, onNavigate }) => {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.brandBadge}>KCPS</div>
        <div className={styles.brandTitle}>TeachTube<br />Admin</div>
        <div className={styles.brandSub}>Simple upload. Structured classify. Governed publish.</div>
      </div>

      <nav className={styles.nav}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${currentPage === item.id ? styles.navItemActive : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className={styles.govBox}>
        <div className={styles.govLabel}>Governance rule</div>
        <div className={styles.govText}>Nothing becomes visible until the record exists, the metadata is complete, and the status is Published.</div>
      </div>
    </aside>
  );
};

export default Sidebar;