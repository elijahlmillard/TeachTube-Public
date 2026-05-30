import { IAdminContentItem, ITaxonomyTerm, IActivityLog, IFeedbackItem, ISearchLog } from '../models/IAdminContentItem';
import {
  mockContentItems,
  mockCategories,
  mockTopics,
  mockSubtopics,
  mockAudiences,
  mockTags,
  mockDepartmentOwners,
  mockActivityLog,
  mockFeedback,
  mockSearchLogs
} from '../mock/mockAdminData';

// ─── AdminContentService ──────────────────────────────────────────────────────
// Single data access layer for TeachTube Admin Portal (admin facing web part).
// Automatically uses live Dataverse when context and dataverseUrl are available.
// Falls back to mock data when either is missing — nothing breaks either way.
//
// ─── ENVIRONMENT VARIABLES ───────────────────────────────────────────────────
// For local dev — set in browser console:
//   localStorage.setItem('dataverseUrl', 'https://org93c5b219.crm.dynamics.com');
//
// For production — set via SharePoint tenant property:
//   Set-PnPStorageEntity -Key "dataverseUrl" -Value "https://org93c5b219.crm.dynamics.com"
//
// Falls back to window.__TeachTubeConfig if neither is set.
//
// ─── DATAVERSE COLUMN NAMING ─────────────────────────────────────────────────
// Dataverse normalizes all custom column names to lowercase in API responses.
// So tt_Status in Power Apps becomes tt_status in OData queries.
// All field references and filters in this file use lowercase.
//
// ─── STATUS CHOICE VALUES ────────────────────────────────────────────────────
// tt_status is a Choice column — Dataverse stores integers, not strings:
//   126880000 = Active / Draft
//   126880001 = Retired / In Review
//   126880002 = Published
//   126880003 = Archived
//
// ─── PERMISSIONS REQUIRED ────────────────────────────────────────────────────
// Approve in SharePoint Admin Center -> API Access:
//   - Microsoft Graph: Files.Read.All
//   - Microsoft Graph: Sites.Read.All
//   - Dataverse: user_impersonation
//
// ─── DATAVERSE SCHEMA ────────────────────────────────────────────────────────
// Publisher prefix: tt
// Environment: https://org93c5b219.crm.dynamics.com
//
// Tables and collection names:
//   tt_contentitems          → Content Items (primary)
//   tt_contentitemtopics     → Content Item Topics (junction)
//   tt_contentitemaudiences  → Content Item Audiences (junction)
//   tt_contentitemtags       → Content Item Tags (junction)
//   tt_categoryterms         → Category Terms (taxonomy)
//   tt_topicterms            → Topic Terms (taxonomy)
//   tt_subtopicterms         → Subtopic Terms (taxonomy)
//   tt_audienceterms         → Audience Terms (taxonomy)
//   tt_tagterms              → Tag Terms (taxonomy)
//   tt_departmentowners      → Department Owner Terms (taxonomy)
//   tt_feedbackitems         → Feedback Items
//   tt_searchlogs            → Search Logs
//   tt_activitylogs          → Activity Logs
//   tt_userhistories         → User History
// ─────────────────────────────────────────────────────────────────────────────

// ── Status integer values ────────────────────────────────────────────────────

const STATUS_ACTIVE = 126880000;
const STATUS_RETIRED = 126880001;

const CONTENT_STATUS_MAP: Record<number, IAdminContentItem['status']> = {
  126880000: 'Draft',
  126880001: 'In Review',
  126880002: 'Published',
  126880003: 'Archived'
};

const CONTENT_STATUS_REVERSE: Record<IAdminContentItem['status'], number> = {
  'Draft': 126880000,
  'In Review': 126880001,
  'Published': 126880002,
  'Archived': 126880003
};

const CONTENT_TYPE_REVERSE: Record<IAdminContentItem['contentType'], number> = {
  'Video': 126880000,
  'Document': 126880001,
  'Guide': 126880002,
  'FAQ': 126880003,
  'Form Template': 126880004,
  'Policy & Procedures': 126880005
};

const CONTENT_TYPE_MAP: Record<number, IAdminContentItem['contentType']> = {
  126880000: 'Video',
  126880001: 'Document',
  126880002: 'Guide',
  126880003: 'FAQ',
  126880004: 'Form Template',
  126880005: 'Policy & Procedures'
};

const FILE_SOURCE_REVERSE: Record<IAdminContentItem['fileSource'], number> = {
  'SharePoint': 126880000,
  'Stream': 126880001,
  'External': 126880002
};

const FILE_SOURCE_MAP: Record<number, IAdminContentItem['fileSource']> = {
  126880000: 'SharePoint',
  126880001: 'Stream',
  126880002: 'External'
};

// ── Internal helpers ─────────────────────────────────────────────────────────

const DATAVERSE_URL = (): string =>
  (window as any).__TeachTubeConfig?.dataverseUrl ||
  localStorage.getItem('dataverseUrl') ||
  '';

const getToken = async (context: any): Promise<string> => {
  const provider = await context.aadTokenProviderFactory.getTokenProvider();
  return provider.getToken(DATAVERSE_URL());
};

const headers = (token: string) => ({
  'Authorization': `Bearer ${token}`,
  'OData-Version': '4.0',
  'OData-MaxVersion': '4.0',
  'Accept': 'application/json',
  'Content-Type': 'application/json'
});

// Maps a raw Dataverse Content Item record to IAdminContentItem
const mapContentItem = (d: any): IAdminContentItem => ({
  id: d.tt_contentitemid,
  title: d.tt_title || '',
  description: d.tt_description || '',
  contentType: CONTENT_TYPE_MAP[typeof d.tt_contenttype === 'object' ? d.tt_contenttype?.Value : d.tt_contenttype] || 'Video',
  departmentOwner: d.tt_departmentowner || '',
  fileSource: FILE_SOURCE_MAP[typeof d.tt_filesource === 'object' ? d.tt_filesource?.Value : d.tt_filesource] || 'SharePoint',
  contentLink: d.tt_contentlink || '',
  embedUrl: d.tt_embedurl || '',
  thumbnailUrl: d.tt_thumbnailurl || '',
  nextReviewDate: d.tt_nextreviewdate || '',
  status: CONTENT_STATUS_MAP[typeof d.tt_status === 'object' ? d.tt_status?.Value : d.tt_status] || 'Draft',
  category: d.tt_category || '',
  topics: [],
  subtopics: [],
  audiences: [],
  tags: [],
  reviewer: d.tt_reviewer || '',
  createdBy: d._createdby_value || '',
  createdOn: d.createdon || '',
  modifiedOn: d.modifiedon || ''
});

// Maps a raw Dataverse taxonomy term to ITaxonomyTerm
const mapTerm = (d: any): ITaxonomyTerm => ({
  id: d.tt_categorytermid ||
      d.tt_topictermid ||
      d.tt_subtopictermid ||
      d.tt_audiencetermid ||
      d.tt_tagtermid ||
      d.tt_departmentownerid || '',
  name: d.tt_name || '',
  status: d.tt_status === STATUS_RETIRED ? 'Retired' : 'Active'
});



// ─────────────────────────────────────────────────────────────────────────────

export class AdminContentService {

  // ── Content Items ─────────────────────────────────────────────────────────

  static async getAllContent(context?: any): Promise<IAdminContentItem[]> {
    if (!context || !DATAVERSE_URL()) return mockContentItems;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems?$orderby=createdon desc`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapContentItem);
    } catch (e) {
      console.error('getAllContent failed — falling back to mock:', e);
      return mockContentItems;
    }
  }

  static async getContentByStatus(status: string, context?: any): Promise<IAdminContentItem[]> {
    if (!context || !DATAVERSE_URL()) {
      return mockContentItems.filter(i => i.status === status);
    }
    try {
      const token = await getToken(context);
      const statusInt = CONTENT_STATUS_REVERSE[status as IAdminContentItem['status']];
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems?$filter=tt_status eq ${statusInt}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapContentItem);
    } catch (e) {
      return mockContentItems.filter(i => i.status === status);
    }
  }

  static async createContent(item: Partial<IAdminContentItem>, context?: any): Promise<void> {
  if (!context || !DATAVERSE_URL()) {
    console.log('Mock createContent:', item);
    return;
  }
  try {
    const token = await getToken(context);
    const body = {
      tt_title: item.title,
      tt_description: item.description,
      tt_contenttype: item.contentType ? CONTENT_TYPE_REVERSE[item.contentType] : undefined,
      tt_category: item.category,
      tt_departmentowner: item.departmentOwner,
      tt_filesource: item.fileSource ? FILE_SOURCE_REVERSE[item.fileSource] : undefined,
      tt_contentlink: item.contentLink,
      tt_embedurl: item.embedUrl,
      tt_thumbnailurl: item.thumbnailUrl,
      tt_nextreviewdate: item.nextReviewDate || null,
      tt_status: item.status ? CONTENT_STATUS_REVERSE[item.status] : STATUS_ACTIVE,
      tt_reviewer: item.reviewer
    };
    await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems`, {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify(body)
    });
  } catch (e) {
    console.error('createContent failed:', e);
  }
}

  static async updateContent(id: string, item: Partial<IAdminContentItem>, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock updateContent:', id, item);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems(${id})`, {
        method: 'PATCH',
        headers: headers(token),
        body: JSON.stringify({
  tt_title: item.title,
  tt_description: item.description,
  tt_contenttype: item.contentType ? CONTENT_TYPE_REVERSE[item.contentType] : undefined,
  tt_category: item.category,
  tt_departmentowner: item.departmentOwner,
  tt_filesource: item.fileSource ? FILE_SOURCE_REVERSE[item.fileSource] : undefined,
  tt_contentlink: item.contentLink,
  tt_embedurl: item.embedUrl,
  tt_thumbnailurl: item.thumbnailUrl,
  tt_nextreviewdate: item.nextReviewDate || null,
  tt_status: item.status ? CONTENT_STATUS_REVERSE[item.status] : undefined,
  tt_reviewer: item.reviewer
})
      });
    } catch (e) {
      console.error('updateContent failed:', e);
    }
  }

  static async archiveContent(id: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock archiveContent:', id);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems(${id})`, {
        method: 'PATCH',
        headers: headers(token),
        body: JSON.stringify({ tt_status: CONTENT_STATUS_REVERSE['Archived'] })
      });
    } catch (e) {
      console.error('archiveContent failed:', e);
    }
  }

  static async deleteContent(id: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock deleteContent:', id);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_contentitems(${id})`, {
        method: 'DELETE',
        headers: headers(token)
      });
    } catch (e) {
      console.error('deleteContent failed:', e);
    }
  }

  // ── Taxonomy ──────────────────────────────────────────────────────────────

  static async getCategories(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockCategories;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_categoryterms?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockCategories; }
  }

  static async getTopics(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockTopics;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_topicterms?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockTopics; }
  }

  static async getSubtopics(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockSubtopics;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_subtopicterms?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockSubtopics; }
  }

  static async getAudiences(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockAudiences;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_audienceterms?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockAudiences; }
  }

  static async getTags(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockTags;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_tagterms?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockTags; }
  }

  static async getDepartmentOwners(context?: any): Promise<ITaxonomyTerm[]> {
    if (!context || !DATAVERSE_URL()) return mockDepartmentOwners;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_departmentowners?$filter=tt_status eq ${STATUS_ACTIVE}`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map(mapTerm);
    } catch (e) { return mockDepartmentOwners; }
  }

  static async addTerm(table: string, name: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock addTerm:', table, name);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/${table}`, {
        method: 'POST',
        headers: headers(token),
        body: JSON.stringify({ tt_name: name, tt_status: STATUS_ACTIVE })
      });
    } catch (e) {
      console.error('addTerm failed:', e);
    }
  }

  static async retireTerm(table: string, id: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock retireTerm:', table, id);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/${table}(${id})`, {
        method: 'PATCH',
        headers: headers(token),
        body: JSON.stringify({ tt_status: STATUS_RETIRED })
      });
    } catch (e) {
      console.error('retireTerm failed:', e);
    }
  }

  static async deleteTerm(table: string, id: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock deleteTerm:', table, id);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/${table}(${id})`, {
        method: 'DELETE',
        headers: headers(token)
      });
    } catch (e) {
      console.error('deleteTerm failed:', e);
    }
  }

  // ── Activity Log ──────────────────────────────────────────────────────────

  static async getActivityLog(context?: any): Promise<IActivityLog[]> {
    if (!context || !DATAVERSE_URL()) return mockActivityLog;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_activitylogs?$orderby=tt_performedon desc&$top=10`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map((d: any) => ({
        id: d.tt_activitylogid,
        action: d.tt_action || '',
        contentTitle: d.tt_contenttitle || '',
        performedBy: d.tt_performedby || '',
        performedOn: d.tt_performedon || ''
      }));
    } catch (e) { return mockActivityLog; }
  }

  static async logActivity(
    action: string,
    contentTitle: string,
    performedBy: string,
    context?: any
  ): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock logActivity:', action, contentTitle);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_activitylogs`, {
        method: 'POST',
        headers: headers(token),
        body: JSON.stringify({
          tt_action: action,
          tt_contenttitle: contentTitle,
          tt_performedby: performedBy,
          tt_performedon: new Date().toISOString()
        })
      });
    } catch (e) {
      console.error('logActivity failed:', e);
    }
  }

  // ── Feedback ──────────────────────────────────────────────────────────────

  static async getFeedback(context?: any): Promise<IFeedbackItem[]> {
    if (!context || !DATAVERSE_URL()) return mockFeedback;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_feedbackitems?$orderby=tt_submittedon desc`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map((d: any) => ({
        id: d.tt_feedbackitemid,
        contentId: d.tt_contentitem || '',
        contentTitle: d.tt_contenttitle || '',
        rating: d.tt_rating || 0,
        comment: d.tt_comment || '',
        submittedBy: d.tt_submittedby || '',
        submittedOn: d.tt_submittedon || ''
      }));
    } catch (e) { return mockFeedback; }
  }

  static async getLowRatingFeedback(context?: any): Promise<IFeedbackItem[]> {
    const all = await AdminContentService.getFeedback(context);
    return all.filter((f: IFeedbackItem) => f.rating <= 3);
  }

  // ── Search Logs ───────────────────────────────────────────────────────────

  static async getSearchLogs(context?: any): Promise<ISearchLog[]> {
    if (!context || !DATAVERSE_URL()) return mockSearchLogs;
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_searchlogs?$orderby=tt_searchedon desc`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map((d: any) => ({
        id: d.tt_searchlogid,
        searchTerm: d.tt_searchterm || '',
        resultCount: d.tt_resultcount || 0,
        searchedOn: d.tt_searchedon || ''
      }));
    } catch (e) { return mockSearchLogs; }
  }

  static async getFailedSearches(context?: any): Promise<ISearchLog[]> {
    const all = await AdminContentService.getSearchLogs(context);
    return all.filter((s: ISearchLog) => s.resultCount === 0);
  }

  static async logSearch(
    searchTerm: string,
    resultCount: number,
    context?: any
  ): Promise<void> {
    if (resultCount >= 3) return;
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock logSearch:', searchTerm, resultCount);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_searchlogs`, {
        method: 'POST',
        headers: headers(token),
        body: JSON.stringify({
          tt_searchterm: searchTerm,
          tt_resultcount: resultCount,
          tt_searchedon: new Date().toISOString()
        })
      });
    } catch (e) {
      console.error('logSearch failed:', e);
    }
  }

  // ── User History ──────────────────────────────────────────────────────────

  static async logVisit(userId: string, page: string, context?: any): Promise<void> {
    if (!context || !DATAVERSE_URL()) {
      console.log('Mock logVisit:', userId, page);
      return;
    }
    try {
      const token = await getToken(context);
      await fetch(`${DATAVERSE_URL()}/api/data/v9.2/tt_userhistories`, {
        method: 'POST',
        headers: headers(token),
        body: JSON.stringify({
          tt_userid: userId,
          tt_pagevisited: page,
          tt_visitedon: new Date().toISOString()
        })
      });
    } catch (e) {
      console.error('logVisit failed:', e);
    }
  }

  static async getRecentByUser(userId: string, context?: any): Promise<string[]> {
    if (!context || !DATAVERSE_URL()) return [];
    try {
      const token = await getToken(context);
      const response = await fetch(
        `${DATAVERSE_URL()}/api/data/v9.2/tt_userhistories` +
        `?$filter=tt_userid eq '${userId}'` +
        `&$orderby=tt_visitedon desc&$top=5&$select=tt_pagevisited`,
        { headers: headers(token) }
      );
      const data = await response.json();
      return data.value.map((d: any) => d.tt_pagevisited);
    } catch (e) {
      console.error('getRecentByUser failed:', e);
      return [];
    }
  }
}