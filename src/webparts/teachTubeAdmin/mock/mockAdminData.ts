import { IAdminContentItem, ITaxonomyTerm, IActivityLog, IFeedbackItem, ISearchLog } from '../models/IAdminContentItem';

export const mockContentItems: IAdminContentItem[] = [
  {
    id: '0001',
    title: 'Reset Your KCPS Password',
    description: 'Step by step guide for resetting your KCPS account password.',
    contentType: 'FAQ',
    departmentOwner: 'IT Service Desk',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-06-01',
    status: 'Published',
    category: 'IT Help',
    topics: ['Password Reset'],
    subtopics: ['Account Access'],
    audiences: ['All Employees'],
    tags: ['Microsoft 365', 'Security', 'Self Service'],
    reviewer: 'IT Service Desk',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-01-15',
    modifiedOn: '2026-03-01'
  },
  {
    id: '0002',
    title: 'Mandatory Annual Compliance Training',
    description: 'Required district compliance training overview and instructions.',
    contentType: 'Video',
    departmentOwner: 'Compliance Office',
    fileSource: 'Stream',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-07-01',
    status: 'In Review',
    category: 'Compliance',
    topics: ['Annual Training'],
    subtopics: [],
    audiences: ['All Employees'],
    tags: ['Required', 'District Standard'],
    reviewer: 'Compliance Office',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-02-01',
    modifiedOn: '2026-04-01'
  },
  {
    id: '0003',
    title: 'Request Time Off in Frontline',
    description: 'Step by step guide for requesting time off correctly.',
    contentType: 'Guide',
    departmentOwner: 'Human Resources',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-08-01',
    status: 'Draft',
    category: 'HR & Employee Services',
    topics: ['Time Off'],
    subtopics: ['Leave Requests'],
    audiences: ['All Employees', 'HR'],
    tags: ['Self Service'],
    reviewer: 'Human Resources',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-02-15',
    modifiedOn: '2026-04-10'
  },
  {
    id: '0004',
    title: 'Substitute Onboarding Overview',
    description: 'Orientation packet for new substitute teachers.',
    contentType: 'Video',
    departmentOwner: 'Teaching & Learning',
    fileSource: 'Stream',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-06-15',
    status: 'Published',
    category: 'Onboarding',
    topics: ['Substitute Onboarding'],
    subtopics: ['New Hire Steps'],
    audiences: ['New Hires', 'Teachers'],
    tags: ['District Standard'],
    reviewer: 'Teaching & Learning',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-01-20',
    modifiedOn: '2026-03-15'
  },
  {
    id: '0005',
    title: 'Leadership Coaching Toolkit',
    description: 'Resources and frameworks for district leadership development.',
    contentType: 'Guide',
    departmentOwner: 'Operations',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-09-01',
    status: 'Published',
    category: 'Leadership',
    topics: ['Team Leadership'],
    subtopics: ['Coaching'],
    audiences: ['Principals'],
    tags: ['District Standard'],
    reviewer: 'Operations',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-01-25',
    modifiedOn: '2026-03-20'
  },
  {
    id: '0006',
    title: 'Benefits Enrollment Checklist',
    description: 'Complete checklist for enrolling in KCPS employee benefits.',
    contentType: 'Form Template',
    departmentOwner: 'Human Resources',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-06-30',
    status: 'Published',
    category: 'HR & Employee Services',
    topics: ['Annual Training'],
    subtopics: [],
    audiences: ['All Employees'],
    tags: ['Required'],
    reviewer: 'Human Resources',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-02-01',
    modifiedOn: '2026-04-01'
  },
  {
    id: '0007',
    title: 'Security Basics Refresher',
    description: 'Annual security awareness refresher for all district staff.',
    contentType: 'Policy & Procedures',
    departmentOwner: 'Compliance Office',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-05-01',
    status: 'Archived',
    category: 'Compliance',
    topics: ['Annual Training'],
    subtopics: ['Security Basics'],
    audiences: ['All Employees'],
    tags: ['Security', 'Required'],
    reviewer: 'Compliance Office',
    createdBy: 'KCPS Content Admin',
    createdOn: '2025-06-01',
    modifiedOn: '2025-12-01'
  },
  {
    id: '0008',
    title: 'Password Self-Service Walkthrough',
    description: 'Step by step walkthrough for self-service password recovery.',
    contentType: 'Guide',
    departmentOwner: 'IT Service Desk',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-06-12',
    status: 'In Review',
    category: 'IT Help',
    topics: ['Password Reset'],
    subtopics: ['Account Access'],
    audiences: ['All Employees', 'IT'],
    tags: ['Microsoft 365', 'Self Service'],
    reviewer: 'IT Service Desk',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-02-10',
    modifiedOn: '2026-04-15'
  },
  {
    id: '0009',
    title: 'New Hire Orientation Packet',
    description: 'Orientation packet containing key onboarding links and day one tasks.',
    contentType: 'Guide',
    departmentOwner: 'Teaching & Learning',
    fileSource: 'SharePoint',
    contentLink: 'https://leresolutions.sharepoint.com/sites/TeachTube',
    embedUrl: '',
    thumbnailUrl: '',
    nextReviewDate: '2026-06-30',
    status: 'Draft',
    category: 'Onboarding',
    topics: ['Substitute Onboarding'],
    subtopics: ['New Hire Steps'],
    audiences: ['New Hires'],
    tags: ['District Standard'],
    reviewer: 'Teaching & Learning',
    createdBy: 'KCPS Content Admin',
    createdOn: '2026-03-01',
    modifiedOn: '2026-04-20'
  }
];

export const mockCategories: ITaxonomyTerm[] = [
  { id: 'c001', name: 'Onboarding', status: 'Active' },
  { id: 'c002', name: 'Compliance', status: 'Active' },
  { id: 'c003', name: 'IT Help', status: 'Active' },
  { id: 'c004', name: 'HR & Employee Services', status: 'Active' },
  { id: 'c005', name: 'Leadership', status: 'Active' }
];

export const mockTopics: ITaxonomyTerm[] = [
  { id: 't001', name: 'Password Reset', status: 'Active' },
  { id: 't002', name: 'Annual Training', status: 'Active' },
  { id: 't003', name: 'Time Off', status: 'Active' },
  { id: 't004', name: 'Substitute Onboarding', status: 'Active' },
  { id: 't005', name: 'Team Leadership', status: 'Active' }
];

export const mockSubtopics: ITaxonomyTerm[] = [
  { id: 's001', name: 'Account Access', status: 'Active' },
  { id: 's002', name: 'Security Basics', status: 'Active' },
  { id: 's003', name: 'Leave Requests', status: 'Active' },
  { id: 's004', name: 'New Hire Steps', status: 'Active' },
  { id: 's005', name: 'Coaching', status: 'Active' }
];

export const mockAudiences: ITaxonomyTerm[] = [
  { id: 'a001', name: 'All Employees', status: 'Active' },
  { id: 'a002', name: 'Teachers', status: 'Active' },
  { id: 'a003', name: 'Principals', status: 'Active' },
  { id: 'a004', name: 'HR', status: 'Active' },
  { id: 'a005', name: 'IT', status: 'Active' },
  { id: 'a006', name: 'New Hires', status: 'Active' }
];

export const mockTags: ITaxonomyTerm[] = [
  { id: 'tg001', name: 'Microsoft 365', status: 'Active' },
  { id: 'tg002', name: 'Security', status: 'Active' },
  { id: 'tg003', name: 'Required', status: 'Active' },
  { id: 'tg004', name: 'Self Service', status: 'Active' },
  { id: 'tg005', name: 'District Standard', status: 'Active' }
];

export const mockDepartmentOwners: ITaxonomyTerm[] = [
  { id: 'd001', name: 'IT Service Desk', status: 'Active' },
  { id: 'd002', name: 'Compliance Office', status: 'Active' },
  { id: 'd003', name: 'Human Resources', status: 'Active' },
  { id: 'd004', name: 'Teaching & Learning', status: 'Active' },
  { id: 'd005', name: 'Operations', status: 'Active' }
];

export const mockActivityLog: IActivityLog[] = [
  {
    id: 'l001',
    action: 'moved to In Review',
    contentTitle: 'Mandatory Annual Compliance Training',
    performedBy: 'KCPS Content Admin',
    performedOn: '2026-05-13T15:12:00'
  },
  {
    id: 'l002',
    action: 'published',
    contentTitle: 'Reset Your KCPS Password',
    performedBy: 'KCPS Content Admin',
    performedOn: '2026-05-13T11:05:00'
  },
  {
    id: 'l003',
    action: 'added to controlled terms',
    contentTitle: 'Substitute Onboarding',
    performedBy: 'KCPS Content Admin',
    performedOn: '2026-05-12T16:22:00'
  }
];

export const mockFeedback: IFeedbackItem[] = [
  {
    id: 'f001',
    contentId: '0001',
    contentTitle: 'Reset Your KCPS Password',
    rating: 5,
    comment: '',
    submittedBy: 'staff@kcps.org',
    submittedOn: '2026-05-10'
  },
  {
    id: 'f002',
    contentId: '0006',
    contentTitle: 'Benefits Enrollment Checklist',
    rating: 2,
    comment: 'Needed clearer enrollment deadline language.',
    submittedBy: 'staff2@kcps.org',
    submittedOn: '2026-05-11'
  },
  {
    id: 'f003',
    contentId: '0009',
    contentTitle: 'New Hire Orientation Packet',
    rating: 2,
    comment: 'Still missing some key links for new hires.',
    submittedBy: 'staff3@kcps.org',
    submittedOn: '2026-05-12'
  }
];

export const mockSearchLogs: ISearchLog[] = [
  { id: 'sl001', searchTerm: 'passcode', resultCount: 0, searchedOn: '2026-05-10' },
  { id: 'sl002', searchTerm: 'vacation days', resultCount: 0, searchedOn: '2026-05-11' },
  { id: 'sl003', searchTerm: 'sick leave', resultCount: 1, searchedOn: '2026-05-11' },
  { id: 'sl004', searchTerm: 'direct deposit', resultCount: 0, searchedOn: '2026-05-12' },
  { id: 'sl005', searchTerm: 'print badge', resultCount: 0, searchedOn: '2026-05-13' }
];