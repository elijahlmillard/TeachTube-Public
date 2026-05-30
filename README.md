# TeachTube

**A SharePoint Framework (SPFx) employee knowledge hub built for Kansas City Public Schools.**

> *Simple to use. Simple to manage. Simple to trust.*

TeachTube gives district staff searchable, governed access to IT guides, training videos, HR documents, and other resources — all without leaving SharePoint. Content is managed through a companion admin portal and stored in Microsoft Dataverse.

---

## Overview

TeachTube is two web parts in a single `.sppkg` package:

- **TeachTube** — the staff-facing knowledge hub
- **TeachTube Admin** — the content management portal for administrators

Both are built with React + TypeScript on SharePoint Framework and connect to a Microsoft Dataverse backend via the OData v9.2 API.

---

## Stack

- SharePoint Framework (SPFx) v1.18+
- React + TypeScript
- Fluent UI v9
- Microsoft Dataverse (Power Platform)
- OData REST API
- SCSS Modules
- Azure Active Directory (AAD token authentication)

---

## Features

**Staff side**
- Browse content by category
- Search across titles, categories, and descriptions
- View embedded videos (YouTube + SharePoint Stream) and documents inline
- Recent and Popular sidebar sections powered by live visit history
- Star rating feedback form posted to Dataverse
- Optional Cohere AI semantic reranking (disabled by default)

**Admin side**
- Governed publishing workflow: Draft → In Review → Published
- Upload Content form with YouTube embed URL auto-derivation
- Content Library with filter, edit, archive, and delete
- Taxonomy Manager for controlled vocabulary (categories, topics, subtopics, audiences, department owners, tags)
- Review Queue with per-record governance checklist
- Analytics dashboard: search trends, feedback ratings, content gaps, status breakdown

---

## Architecture

```
TeachTubeAdminWebPart.ts
  └── TeachTubeAdmin.tsx (SPFxContext.Provider)
        └── App.tsx (page state + editItem state)
              └── Layout.tsx
                    ├── Dashboard
                    ├── UploadContent
                    ├── ContentLibrary
                    ├── TaxonomyManager
                    ├── ReviewQueue
                    └── Analytics

TeachTubeWebPart.ts
  └── TeachTube.tsx (SPFxContext.Provider)
        └── Layout.tsx (sidebar)
              ├── HomePage
              ├── TopicPage
              └── HelpPage
```

Both web parts share a single service layer. `ContentService.ts` on the staff side delegates to `AdminContentService.ts`, filtering for Published-only records.

---

## Configuration

TeachTube reads the Dataverse environment URL from a SharePoint tenant storage entity at startup. Set it once and both web parts pick it up automatically.

**To set the storage entity (PnP PowerShell):**
```powershell
Connect-PnPOnline -Url "https://your-tenant.sharepoint.com/sites/your-appcatalog" -UseWebLogin
Set-PnPStorageEntity -Key "dataverseUrl" -Value "https://your-dataverse-environment.crm.dynamics.com" -Scope Tenant
```

**To verify:**
```
https://your-tenant.sharepoint.com/sites/your-appcatalog/_api/web/GetStorageEntity('dataverseUrl')
```

**For local dev**, set in browser console:
```javascript
localStorage.setItem('dataverseUrl', 'https://your-dataverse-environment.crm.dynamics.com');
```

If neither is set, the app falls back to mock data gracefully.

---

## Dataverse Schema

14 custom tables under publisher prefix `tt`:

| Table | Purpose |
|---|---|
| `tt_contentitems` | Primary content catalog |
| `tt_contentitemtopics` | Junction: content ↔ topics |
| `tt_contentitemaudiences` | Junction: content ↔ audiences |
| `tt_contentitemtags` | Junction: content ↔ tags |
| `tt_categoryterms` | Controlled categories |
| `tt_topicterms` | Controlled topics |
| `tt_subtopicterms` | Controlled subtopics |
| `tt_audienceterms` | Controlled audiences |
| `tt_tagterms` | Controlled tags |
| `tt_departmentowners` | Controlled department owners |
| `tt_feedbackitems` | Staff feedback |
| `tt_searchlogs` | Search activity |
| `tt_activitylogs` | Admin action history |
| `tt_userhistories` | Per-user page visits |

**Choice column integer values:**

Content status: Draft=`126880000`, In Review=`126880001`, Published=`126880002`, Archived=`126880003`

Content type: Video=`126880000`, Document=`126880001`, Guide=`126880002`, FAQ=`126880003`, Form Template=`126880004`, Policy & Procedures=`126880005`

File source: SharePoint=`126880000`, Stream=`126880001`, External=`126880002`

---

## API Permissions Required

Approve in SharePoint Admin Center → API Access:

| API | Permission |
|---|---|
| Dataverse | `user_impersonation` |
| Microsoft Graph | `Files.Read.All` |
| Microsoft Graph | `Sites.Read.All` |

---

## Build & Deploy

```bash
npm install
gulp bundle --ship
gulp package-solution --ship
```

Upload `sharepoint/solution/TeachTube.sppkg` to your SharePoint App Catalog and deploy tenant-wide.

---

## Key Design Decisions

**Single service layer** — `AdminContentService.ts` handles all Dataverse reads and writes. The staff-side `ContentService.ts` is a thin delegation layer that filters for Published records only. One place to update if the schema changes.

**Mock data fallback** — if Dataverse is unreachable or the URL is not configured, both web parts fall back to sample data automatically. Nothing breaks.

**Navigation by title** — the staff side passes content item titles between pages rather than IDs. Human-readable and stable as long as titles don't change in Dataverse.

**Choice columns as integers** — Dataverse stores Choice columns as integers. `CONTENT_TYPE_REVERSE`, `FILE_SOURCE_REVERSE`, and `CONTENT_STATUS_REVERSE` maps in `AdminContentService.ts` handle translation in both directions.

**React Context for SPFx** — SPFx context (needed for AAD token acquisition) is passed via `React.createContext` to avoid prop drilling. Each web part has its own `SPFxContext.ts`.

---

## Known Pending Items

- `feedbackForm.tsx` — the `tt_ContentItem` lookup field is not populated on submit (requires the content item GUID). Rating, comment, submitter, and timestamp are captured correctly.
- Dataverse security currently scoped to an individual admin account — should be migrated to a security group before full district rollout.
- Power Automate review reminder flow requires Premium license for Dataverse triggers.

---

## Built By

Elijah Millard — [github.com/elijahlmillard](https://github.com/elijahlmillard)

Capstone project at i.c.stars Kansas City Cycle 06, deployed to Kansas City Public Schools via Tricom IT Consulting, May 2026.