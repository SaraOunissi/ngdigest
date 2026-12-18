import { Injectable } from '@angular/core';

import { ArticleContent } from '../domain/models/article.model';
import { BLOG_CONTENT } from './blog-content.generated';

/**
 * Article bodies (HTML and table of contents) generated at build time.
 * Only the lazy-loaded article page injects this service, which keeps the
 * bodies out of the initial bundle.
 */
@Injectable({ providedIn: 'root' })
export class BlogContentService {
  getContent(lang: 'fr' | 'en', slug: string): ArticleContent | undefined {
    return BLOG_CONTENT[`${lang}/${slug}`];
  }
}
