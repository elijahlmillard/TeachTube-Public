// ─── IContentItem ─────────────────────────────────────────────────────────────
// Frontend model aligned with AdminContentService

export interface IContentItem {
  id: string;
  title: string;
  description: string;
  contentType: string;

  category: string;
  topic: string;

  contentLink?: string;
  embedUrl: string;
  thumbnailUrl: string;

  status?: string;

  fileUrl?: string;

  // Optional legacy field (only if you still reference it somewhere)
  page?: string;
}