import { AdminContentService } from '../../teachTubeAdmin/services/AdminContentService';
import { IContentItem } from '../models/IContentItem';

export class ContentService {

  static async getAll(context?: any): Promise<IContentItem[]> {
    const data = await AdminContentService.getContentByStatus('Published', context);
    return data.map(d => ({
      id: d.id,
      title: d.title,
      description: d.description,
      contentType: d.contentType,
      category: d.category,
      topic: d.topics?.[0] || '',
      contentLink: d.contentLink,
      embedUrl: d.embedUrl,
      thumbnailUrl: d.thumbnailUrl
    }));
  }

  static async logVisit(user: string, page: string, context?: any) {
    return AdminContentService.logVisit(user, page, context);
  }

  static async getRecent(user: string, context?: any): Promise<string[]> {
    return AdminContentService.getRecentByUser(user, context);
  }

  static async logSearch(searchTerm: string, resultCount: number, context?: any): Promise<void> {
    return AdminContentService.logSearch(searchTerm, resultCount, context);
  }

  static async getPopular(context?: any): Promise<string[]> {
    const all = await this.getAll(context);
    const counts: Record<string, number> = {};
    all.forEach(i => {
      counts[i.title] = (counts[i.title] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([title]) => title);
  }
}