import * as React from 'react';
import { useState, useEffect, useContext } from 'react';
import { AdminPage } from '../app';
import styles from './uploadContent.module.scss';
import { ITaxonomyTerm, IAdminContentItem, ContentStatus, ContentType, FileSource } from '../../models/IAdminContentItem';
import { AdminContentService } from '../../services/AdminContentService';
import { SPFxContext } from '../../context/SPFxContext';

interface IUploadContentProps {
  onNavigate: (page: AdminPage, item?: IAdminContentItem) => void;
  editItem?: IAdminContentItem | null;
}

// ── Auto-derive embed URL and thumbnail from a pasted link ──────────────────
const deriveEmbedData = (url: string): { embedUrl: string; thumbnailUrl: string } => {
  // YouTube watch URL
  const ytWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  if (ytWatch) {
    return {
      embedUrl: `https://www.youtube.com/embed/${ytWatch[1]}`,
      thumbnailUrl: `https://img.youtube.com/vi/${ytWatch[1]}/hqdefault.jpg`
    };
  }

  // YouTube embed URL already
  const ytEmbed = url.match(/youtube\.com\/embed\/([^?&\s]+)/);
  if (ytEmbed) {
    return {
      embedUrl: url,
      thumbnailUrl: `https://img.youtube.com/vi/${ytEmbed[1]}/hqdefault.jpg`
    };
  }

  // SharePoint embed URL (already has embed.aspx)
  if (url.includes('sharepoint.com') && url.includes('embed.aspx')) {
    return { embedUrl: url, thumbnailUrl: '' };
  }

  // SharePoint file or Stream URL — can't auto-derive embed
  if (url.includes('sharepoint.com') || url.includes('microsoft.com')) {
    return { embedUrl: '', thumbnailUrl: '' };
  }

  return { embedUrl: '', thumbnailUrl: '' };
};

const UploadContent: React.FC<IUploadContentProps> = ({ onNavigate, editItem }) => {
  const context = useContext(SPFxContext);

  const [categories, setCategories] = useState<ITaxonomyTerm[]>([]);
  const [topics, setTopics] = useState<ITaxonomyTerm[]>([]);
  const [subtopics, setSubtopics] = useState<ITaxonomyTerm[]>([]);
  const [audiences, setAudiences] = useState<ITaxonomyTerm[]>([]);
  const [tags, setTags] = useState<ITaxonomyTerm[]>([]);
  const [departmentOwners, setDepartmentOwners] = useState<ITaxonomyTerm[]>([]);

  const [form, setForm] = useState({
    title: '',
    contentType: 'Video' as ContentType,
    description: '',
    departmentOwner: '',
    fileSource: 'SharePoint' as FileSource,
    nextReviewDate: '',
    status: 'Draft' as ContentStatus,
    contentLink: '',
    embedUrl: '',
    thumbnailUrl: '',
    category: '',
    topics: [] as string[],
    subtopics: [] as string[],
    audiences: [] as string[],
    tags: [] as string[],
    reviewerNotes: ''
  });

  useEffect(() => {
    void AdminContentService.getCategories(context).then(setCategories);
    void AdminContentService.getTopics(context).then(setTopics);
    void AdminContentService.getSubtopics(context).then(setSubtopics);
    void AdminContentService.getAudiences(context).then(setAudiences);
    void AdminContentService.getTags(context).then(setTags);
    void AdminContentService.getDepartmentOwners(context).then(setDepartmentOwners);
  }, []);

  useEffect(() => {
    if (editItem) {
      setForm({
        title: editItem.title,
        contentType: editItem.contentType,
        description: editItem.description,
        departmentOwner: editItem.departmentOwner,
        fileSource: editItem.fileSource,
        nextReviewDate: editItem.nextReviewDate,
        status: editItem.status,
        contentLink: editItem.contentLink,
        embedUrl: editItem.embedUrl || '',
        thumbnailUrl: editItem.thumbnailUrl || '',
        category: editItem.category,
        topics: editItem.topics || [],
        subtopics: editItem.subtopics || [],
        audiences: editItem.audiences || [],
        tags: editItem.tags || [],
        reviewerNotes: ''
      });
    }
  }, [editItem]);

  const getGovernanceCheck = () => ({
  title: !!form.title,
  contentType: !!form.contentType,
  departmentOwner: !!form.departmentOwner,
  category: !!form.category,
  fileSource: !!form.fileSource,
  contentLink: !!form.contentLink,
  atLeastOneTopic: form.topics.length > 0,
  atLeastOneAudience: form.audiences.length > 0
});

  const governance = getGovernanceCheck();
  const isReadyToPublish = Object.values(governance).every(v => v === true);
  const failingFields = Object.entries(governance).filter(([, v]) => !v).map(([k]) => k);

  const handleTextChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleContentLinkChange = (url: string) => {
    handleTextChange('contentLink', url);
    const derived = deriveEmbedData(url);
    if (derived.embedUrl) handleTextChange('embedUrl', derived.embedUrl);
    if (derived.thumbnailUrl) handleTextChange('thumbnailUrl', derived.thumbnailUrl);
  };

  const toggleArrayField = (field: 'topics' | 'subtopics' | 'audiences' | 'tags', value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(v => v !== value)
        : [...prev[field], value]
    }));
  };

  const isValidReviewDate = (): boolean => {
  if (!form.nextReviewDate) return true;
  return new Date(form.nextReviewDate) > new Date();
};

  const handleSaveDraft = async () => {
    if (!isValidReviewDate()) { alert('Next review date must be a future date.'); return; }
    if (editItem) {
      await AdminContentService.updateContent(editItem.id, { ...form, status: 'Draft' }, context);
      await AdminContentService.logActivity('updated draft', form.title, 'KCPS Content Admin', context);
    } else {
      await AdminContentService.createContent({ ...form, status: 'Draft' }, context);
      await AdminContentService.logActivity('saved as draft', form.title, 'KCPS Content Admin', context);
    }
    alert('Draft saved successfully.');
  };

  const handleSendToReview = async () => {
    if (!isValidReviewDate()) { alert('Next review date must be a future date.'); return; }
    if (!isReadyToPublish) {
      alert('Please complete all required fields before sending to review.');
      return;
    }
    if (editItem) {
      await AdminContentService.updateContent(editItem.id, { ...form, status: 'In Review' }, context);
    } else {
      await AdminContentService.createContent({ ...form, status: 'In Review' }, context);
    }
    await AdminContentService.logActivity('moved to In Review', form.title, 'KCPS Content Admin', context);
    alert('Record sent to review.');
  };

  const handlePublish = async () => {
    if (!isValidReviewDate()) { alert('Next review date must be a future date.'); return; }
    if (!isReadyToPublish) {
      alert('Governance requirements not met. Complete all required fields first.');
      return;
    }
    if (editItem) {
      await AdminContentService.updateContent(editItem.id, { ...form, status: 'Published' }, context);
    } else {
      await AdminContentService.createContent({ ...form, status: 'Published' }, context);
    }
    await AdminContentService.logActivity('published', form.title, 'KCPS Content Admin', context);
    alert('Content published successfully.');
  };

  return (
    <div className={styles.uploadContent}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.eyebrow}>KCPS District Employee Knowledge Hub</div>
          <h1 className={styles.title}>Upload Content</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>Signed in as KCPS Content Admin</span>
          <span className={styles.badgeBlue}>Internal Admin</span>
          <span className={styles.badgeAmber}>Governed Content</span>
        </div>
      </div>

      <div className={styles.formLayout}>
        <div className={styles.formMain}>

          {/* Content Details */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Content details</h2>
              <span className={styles.governedBadge}>Governed Record</span>
            </div>
            <p className={styles.cardSub}>Complete the required details to classify, route, and publish the record.</p>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>Title <span className={styles.required}>*</span></label>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Example: Reset Your KCPS Password"
                  value={form.title}
                  onChange={e => handleTextChange('title', e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Content type <span className={styles.required}>*</span></label>
                <select className={styles.select} value={form.contentType} onChange={e => handleTextChange('contentType', e.target.value)}>
                  <option>Video</option>
                  <option>Document</option>
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Short description</label>
              <textarea
                className={styles.textarea}
                placeholder="A short summary of what the content helps employees do."
                value={form.description}
                onChange={e => handleTextChange('description', e.target.value)}
              />
              <div className={styles.fieldHint}>This supports catalog clarity, search relevance, and content understanding.</div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>Department owner <span className={styles.required}>*</span></label>
                <select className={styles.select} value={form.departmentOwner} onChange={e => handleTextChange('departmentOwner', e.target.value)}>
                  <option value="">Select a department owner</option>
                  {departmentOwners.map(d => <option key={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>File source <span className={styles.required}>*</span></label>
                <select className={styles.select} value={form.fileSource} onChange={e => handleTextChange('fileSource', e.target.value)}>
                  <option>SharePoint</option>
                  <option>Stream</option>
                  <option>External</option>
                </select>
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>Next review date <span className={styles.required}>*</span></label>
                <input
                  className={styles.input}
                  type="date"
                  value={form.nextReviewDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => handleTextChange('nextReviewDate', e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Current status</label>
                <select className={styles.select} value={form.status} onChange={e => handleTextChange('status', e.target.value)}>
                  <option>Draft</option>
                  <option>In Review</option>
                  <option>Published</option>
                  <option>Archived</option>
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Content link <span className={styles.required}>*</span></label>
              <input
                className={styles.input}
                type="text"
                placeholder="Paste a YouTube, SharePoint, or Stream link"
                value={form.contentLink}
                onChange={e => handleContentLinkChange(e.target.value)}
              />
              <div className={styles.fieldHint}>
                YouTube links are converted to embed format automatically. For SharePoint Stream videos, paste the embed URL from the Share &gt; Embed option instead of the file link.
              </div>
            </div>

            {/* Embed URL — shown so admin can verify or manually override */}
            <div className={styles.field}>
              <label className={styles.label}>Embed URL</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Auto-populated from content link, or paste manually"
                value={form.embedUrl}
                onChange={e => handleTextChange('embedUrl', e.target.value)}
              />
              <div className={styles.fieldHint}>
                For SharePoint Stream: go to the video &gt; Share &gt; Embed &gt; copy the src URL from the embed code and paste it here.
              </div>
            </div>

            {/* Thumbnail URL — shown so admin can verify or manually override */}
            <div className={styles.field}>
              <label className={styles.label}>Thumbnail URL</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Auto-populated for YouTube, or paste manually"
                value={form.thumbnailUrl}
                onChange={e => handleTextChange('thumbnailUrl', e.target.value)}
              />
              <div className={styles.fieldHint}>Optional. Used in search results and content cards.</div>
            </div>

          </div>

          {/* Classification */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Classification</h2>
            <p className={styles.cardSub}>Controlled terms keep the employee experience clean, searchable, and consistent.</p>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label className={styles.label}>Main category <span className={styles.required}>*</span></label>
                <select className={styles.select} value={form.category} onChange={e => handleTextChange('category', e.target.value)}>
                  <option value="">Select a category</option>
                  {categories.map(c => <option key={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Reviewer</label>
                <input className={styles.input} type="text" value="Assigned automatically" disabled />
                <div className={styles.fieldHint}>Review ownership follows the department managing the content.</div>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>What is this about? <span className={styles.required}>*</span></label>
              <div className={styles.tagRow}>
                {topics.map(t => (
                  <button
                    key={t.id}
                    className={`${styles.tagBtn} ${form.topics.includes(t.name) ? styles.tagBtnActive : ''}`}
                    onClick={() => toggleArrayField('topics', t.name)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <div className={styles.fieldHint}>At least one topic is required before the record can move forward.</div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Subtopics</label>
              <div className={styles.tagRow}>
                {subtopics.map(s => (
                  <button
                    key={s.id}
                    className={`${styles.tagBtn} ${form.subtopics.includes(s.name) ? styles.tagBtnActive : ''}`}
                    onClick={() => toggleArrayField('subtopics', s.name)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <div className={styles.fieldHint}>Use subtopics to increase specificity where the content needs tighter classification.</div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Who is this for? <span className={styles.required}>*</span></label>
              <div className={styles.tagRow}>
                {audiences.map(a => (
                  <button
                    key={a.id}
                    className={`${styles.tagBtn} ${form.audiences.includes(a.name) ? styles.tagBtnActive : ''}`}
                    onClick={() => toggleArrayField('audiences', a.name)}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
              <div className={styles.fieldHint}>At least one audience is required before the record can move forward.</div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Tags</label>
              <div className={styles.tagRow}>
                {tags.map(t => (
                  <button
                    key={t.id}
                    className={`${styles.tagBtn} ${form.tags.includes(t.name) ? styles.tagBtnActive : ''}`}
                    onClick={() => toggleArrayField('tags', t.name)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <div className={styles.fieldHint}>Use tags to support search helpers and content grouping without creating taxonomy sprawl.</div>
            </div>
          </div>

          {/* Approval Notes */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Approval notes</h2>
            <div className={styles.field}>
              <label className={styles.label}>Reviewer notes</label>
              <textarea
                className={styles.textarea}
                placeholder="Add guidance, corrections, or approval notes here."
                value={form.reviewerNotes}
                onChange={e => handleTextChange('reviewerNotes', e.target.value)}
              />
            </div>
          </div>

        </div>

        {/* Sidebar Panel */}
        <div className={styles.formSidebar}>

          {/* Governance Check */}
          <div className={`${styles.card} ${isReadyToPublish ? styles.cardGreen : styles.cardRed}`}>
            <h3 className={styles.govCheckTitle}>
              {isReadyToPublish ? '✓ Ready to publish' : '⚠ Governance check'}
            </h3>
            <p className={styles.govCheckSub}>
              {isReadyToPublish
                ? 'All required metadata and relationships are complete.'
                : 'This record cannot move forward until every required field and relationship is complete.'}
            </p>
            <div className={styles.govList}>
              {Object.entries(governance).map(([key, passed]) => (
                <div key={key} className={`${styles.govItem} ${passed ? styles.govPassed : styles.govFailed}`}>
                  {passed ? '✓' : '⚠'} {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                </div>
              ))}
            </div>
            {!isReadyToPublish && (
              <div className={styles.govWarning}>
                Publish blocked: {failingFields.join(', ')}.
              </div>
            )}
          </div>

          {/* Record Actions */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Record actions</h3>
            <p className={styles.actionDesc}><strong>Save Draft:</strong> keep working without exposing the content to anyone.</p>
            <p className={styles.actionDesc}><strong>Send to Review:</strong> move the record into review only when the governance requirements are met.</p>
            <p className={styles.actionDesc}><strong>Publish Content:</strong> release the record only when the system confirms it is complete.</p>
            <div className={styles.actionButtons}>
              <button className={styles.btnDraft} onClick={handleSaveDraft}>Save Draft</button>
              <button className={styles.btnReview} onClick={handleSendToReview}>Send to Review</button>
              <button className={`${styles.btnPublish} ${!isReadyToPublish ? styles.btnDisabled : ''}`} onClick={handlePublish}>Publish Content</button>
              <button className={styles.btnClear} onClick={() => onNavigate('dashboard')}>Clear Form</button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UploadContent;