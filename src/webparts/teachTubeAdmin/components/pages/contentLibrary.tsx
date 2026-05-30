import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './contentLibrary.module.scss';
import { IAdminContentItem, ContentStatus } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IContentLibraryProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
}

const ContentLibrary: React.FC<IContentLibraryProps> = ({ onNavigate }) => {
  const context = useContext(SPFxContext);

  const [items, setItems] = useState<IAdminContentItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContentStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    void AdminContentService.getAllContent(context).then(data => setItems(data));
  }, []);

  const categories = ['All', ...Array.from(new Set(items.map(i => i.category)))];

  const filtered = items.filter(item => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.topics.join(' ').toLowerCase().includes(search.toLowerCase()) ||
      item.departmentOwner.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusClass = (status: ContentStatus) => {
    switch (status) {
      case 'Published': return styles.statusPublished;
      case 'In Review': return styles.statusInReview;
      case 'Draft': return styles.statusDraft;
      case 'Archived': return styles.statusArchived;
      default: return '';
    }
  };

  const getTypeClass = (type: string) => {
    switch (type) {
      case 'Video': return styles.typeVideo;
      case 'Guide': return styles.typeGuide;
      case 'FAQ': return styles.typeFaq;
      case 'Form Template': return styles.typeForm;
      case 'Policy & Procedures': return styles.typePolicy;
      default: return styles.typeGuide;
    }
  };

  const handleArchive = async (item: IAdminContentItem) => {
    await AdminContentService.archiveContent(item.id, context);
    await AdminContentService.logActivity('archived', item.title, 'KCPS Content Admin', context);
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, status: 'Archived' } : i));
  };

  const handleDelete = async (item: IAdminContentItem) => {
    await AdminContentService.deleteContent(item.id, context);
    await AdminContentService.logActivity('deleted', item.title, 'KCPS Content Admin', context);
    setItems(prev => prev.filter(i => i.id !== item.id));
  };

  return (
    <div className={styles.contentLibrary}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Content Library</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search by title, topic, department, or description"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className={styles.select}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as ContentStatus | 'All')}
        >
          <option value="All">All</option>
          <option>Draft</option>
          <option>In Review</option>
          <option>Published</option>
          <option>Archived</option>
        </select>
        <select
          className={styles.select}
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Title</th>
              <th className={styles.th}>Type</th>
              <th className={styles.th}>Category</th>
              <th className={styles.th}>Owner</th>
              <th className={styles.th}>Status</th>
              <th className={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} className={styles.tr}>
                <td className={styles.td}>
                  <span className={styles.itemTitle}>{item.title}</span>
                </td>
                <td className={styles.td}>
                  <span className={`${styles.typeBadge} ${getTypeClass(item.contentType)}`}>
                    {item.contentType}
                  </span>
                </td>
                <td className={styles.td}>{item.category}</td>
                <td className={styles.td}>{item.departmentOwner}</td>
                <td className={styles.td}>
                  <span className={`${styles.statusBadge} ${getStatusClass(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td className={styles.td}>
                  <div className={styles.actions}>
                    <button
                      className={styles.btnEdit}
                      onClick={() => onNavigate('uploadContent', item)}
                    >
                      Edit
                    </button>
                    {item.status !== 'Archived' && (
                      <button
                        className={styles.btnArchive}
                        onClick={() => handleArchive(item)}
                      >
                        Archive
                      </button>
                    )}
                    <button
                      className={styles.btnDelete}
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className={styles.empty}>No content items match your search.</div>
        )}
      </div>

    </div>
  );
};

export default ContentLibrary;