import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './taxonomyManager.module.scss';
import { IAdminContentItem, ITaxonomyTerm } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface ITaxonomyManagerProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
}

type TaxonomyTab = 'Categories' | 'Topics' | 'Subtopics' | 'Audiences' | 'Department Owners' | 'Tags';

const tableMap: Record<TaxonomyTab, string> = {
  'Categories': 'tt_categoryterms',
  'Topics': 'tt_topicterms',
  'Subtopics': 'tt_subtopicterms',
  'Audiences': 'tt_audienceterms',
  'Department Owners': 'tt_departmentowners',
  'Tags': 'tt_tagterms'
};

const TaxonomyManager: React.FC<ITaxonomyManagerProps> = () => {
  const context = useContext(SPFxContext);

  const [activeTab, setActiveTab] = useState<TaxonomyTab>('Categories');
  const [newTerm, setNewTerm] = useState('');
  const [categories, setCategories] = useState<ITaxonomyTerm[]>([]);
  const [topics, setTopics] = useState<ITaxonomyTerm[]>([]);
  const [subtopics, setSubtopics] = useState<ITaxonomyTerm[]>([]);
  const [audiences, setAudiences] = useState<ITaxonomyTerm[]>([]);
  const [departmentOwners, setDepartmentOwners] = useState<ITaxonomyTerm[]>([]);
  const [tags, setTags] = useState<ITaxonomyTerm[]>([]);

  const singularMap: Record<TaxonomyTab, string> = {
    'Categories': 'category',
    'Topics': 'topic',
    'Subtopics': 'subtopic',
    'Audiences': 'audience',
    'Department Owners': 'department owner',
    'Tags': 'tag'
  };

  const tabs: TaxonomyTab[] = ['Categories', 'Topics', 'Subtopics', 'Audiences', 'Department Owners', 'Tags'];

  useEffect(() => {
    void AdminContentService.getCategories(context).then(setCategories);
    void AdminContentService.getTopics(context).then(setTopics);
    void AdminContentService.getSubtopics(context).then(setSubtopics);
    void AdminContentService.getAudiences(context).then(setAudiences);
    void AdminContentService.getDepartmentOwners(context).then(setDepartmentOwners);
    void AdminContentService.getTags(context).then(setTags);
  }, []);

  const getTerms = (): ITaxonomyTerm[] => {
    switch (activeTab) {
      case 'Categories': return categories;
      case 'Topics': return topics;
      case 'Subtopics': return subtopics;
      case 'Audiences': return audiences;
      case 'Department Owners': return departmentOwners;
      case 'Tags': return tags;
      default: return categories;
    }
  };

  const setTerms = (tab: TaxonomyTab, updater: (prev: ITaxonomyTerm[]) => ITaxonomyTerm[]) => {
    switch (tab) {
      case 'Categories': setCategories(updater); break;
      case 'Topics': setTopics(updater); break;
      case 'Subtopics': setSubtopics(updater); break;
      case 'Audiences': setAudiences(updater); break;
      case 'Department Owners': setDepartmentOwners(updater); break;
      case 'Tags': setTags(updater); break;
    }
  };

  const handleAdd = async () => {
    if (!newTerm.trim()) return;
    const exists = getTerms().some(t => t.name.toLowerCase() === newTerm.trim().toLowerCase());
    if (exists) {
      alert(`"${newTerm.trim()}" already exists in ${activeTab}.`);
      return;
    }
    await AdminContentService.addTerm(tableMap[activeTab], newTerm, context);
    setTerms(activeTab, prev => [...prev, {
      id: Date.now().toString(),
      name: newTerm,
      status: 'Active'
    }]);
    setNewTerm('');
  };

  const handleDelete = async (term: ITaxonomyTerm) => {
    await AdminContentService.deleteTerm(tableMap[activeTab], term.id, context);
    setTerms(activeTab, prev => prev.filter(t => t.id !== term.id));
  };

  //handle retire is currently just a UI change, but will eventually call an API to mark the term as retired and require a replacement if in use
  // const handleRetire = async (term: ITaxonomyTerm) => {
  //   await AdminContentService.retireTerm(tableMap[activeTab], term.id, context);
  //   setTerms(activeTab, prev => prev.map(t =>
  //     t.id === term.id ? { ...t, status: 'Retired' } : t
  //   ));
  // };

  return (
    <div className={styles.taxonomyManager}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Taxonomy Manager</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {tabs.map(tab => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className={styles.mainRow}>

        {/* Manage Terms */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Manage controlled terms</h2>
          <p className={styles.cardSub}>Administrators can add, edit, retire, or safely remove controlled terms without breaking the employee-facing experience.</p>

          <div className={styles.addRow}>
            <input
              className={styles.input}
              type="text"
              placeholder={`Add a new ${singularMap[activeTab]}`}
              value={newTerm}
              onChange={e => setNewTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
            <button className={styles.btnAdd} onClick={handleAdd}>+ Add</button>
          </div>

          <div className={styles.termList}>
            {getTerms().map(term => (
              <div key={term.id} className={styles.termItem}>
                <div className={styles.termInfo}>
                  <div className={styles.termName}>{term.name}</div>
                  <div className={styles.termStatus}>{term.status}</div>
                </div>
                <div className={styles.termActions}>
                  <button className={styles.btnIcon} onClick={() => handleDelete(term)}>🗑</button>
                  {/* Reinstate retire button when functionality is added */}
                  {/* <button className={styles.btnRetire} onClick={() => handleRetire(term)}>Retire</button> */}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.infoBox}>
            <h3 className={styles.infoTitle}>Why taxonomy matters</h3>
            <p className={styles.infoItem}><strong>Search quality:</strong> controlled terms keep filters clean and results consistent.</p>
            <p className={styles.infoItem}><strong>Ownership:</strong> department owners stay governed the same way classification stays governed.</p>
            <p className={styles.infoItem}><strong>Governance:</strong> administrators can evolve language without allowing free-text sprawl.</p>
          </div>
        </div>

        {/* Safe Removal */}
        <div className={styles.safeCard}>
          <h2 className={styles.cardTitle}>Safe removal controls</h2>
          <p className={styles.cardSub}>Delete removes an unused term. If a term is already in use, the system will require a replacement term before removal so existing content stays classified.</p>
        </div>

      </div>
    </div>
  );
};

export default TaxonomyManager;