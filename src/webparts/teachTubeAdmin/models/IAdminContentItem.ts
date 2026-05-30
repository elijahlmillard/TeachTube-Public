export type ContentStatus = 'Draft' | 'In Review' | 'Published' | 'Archived';
export type ContentType = 'Video' | 'Guide' | 'FAQ' | 'Form Template' | 'Policy & Procedures' | 'Document';
export type FileSource = 'SharePoint' | 'Stream' | 'External';

export interface IAdminContentItem {
  id: string;
  title: string;
  description: string;
  contentType: ContentType;
  departmentOwner: string;
  fileSource: FileSource;
  contentLink: string;
  embedUrl: string;
  thumbnailUrl: string;
  nextReviewDate: string;
  status: ContentStatus;
  category: string;
  topics: string[];
  subtopics: string[];
  audiences: string[];
  tags: string[];
  reviewer: string;
  createdBy: string;
  createdOn: string;
  modifiedOn: string;
}

export interface ITaxonomyTerm {
  id: string;
  name: string;
  status: 'Active' | 'Retired';
}

export interface IActivityLog {
  id: string;
  action: string;
  contentTitle: string;
  performedBy: string;
  performedOn: string;
}

export interface IFeedbackItem {
  id: string;
  contentId: string;
  contentTitle: string;
  rating: number;
  comment: string;
  submittedBy: string;
  submittedOn: string;
}

export interface ISearchLog {
  id: string;
  searchTerm: string;
  resultCount: number;
  searchedOn: string;
}