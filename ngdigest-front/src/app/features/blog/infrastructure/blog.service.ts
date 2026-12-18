import { Injectable } from '@angular/core';

import { ArticleSummary } from '../domain/models/article.model';
import { BLOG_INDEX } from './blog-index.generated';

/**
 * Provides the blog index (articles without their body) built from Markdown at
 * build time. The menu injects this service, so it stays light: article bodies
 * live in BlogContentService, loaded only with the article page.
 */
@Injectable({ providedIn: 'root' })
export class BlogService {
  /**
   * Returns all articles for the given language, sorted newest-first.
   */
  getArticles(lang: 'fr' | 'en'): ArticleSummary[] {
    return BLOG_INDEX.filter((article) => article.lang === lang).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  /**
   * Returns a single article by language and slug, or undefined if not found.
   */
  getArticle(lang: 'fr' | 'en', slug: string): ArticleSummary | undefined {
    return BLOG_INDEX.find((article) => article.lang === lang && article.slug === slug);
  }

  /**
   * Returns the featured article for the given language: the one flagged
   * `featured: true`, or the most recent one when none is pinned.
   */
  getFeatured(lang: 'fr' | 'en'): ArticleSummary | undefined {
    const articles = this.getArticles(lang);
    return articles.find((article) => article.featured) ?? articles[0];
  }

  /**
   * Returns up to `count` related articles in the same language, ranked by the
   * number of shared tags (most-shared first), excluding the article itself.
   */
  getRelated(slug: string, lang: 'fr' | 'en', count = 2): ArticleSummary[] {
    const current = this.getArticle(lang, slug);
    if (!current) return [];

    const currentTags = new Set(current.tags);

    return this.getArticles(lang)
      .filter((article) => article.slug !== slug)
      .map((article) => ({
        article,
        sharedTags: article.tags.filter((tag) => currentTags.has(tag)).length,
      }))
      .sort((a, b) => b.sharedTags - a.sharedTags)
      .slice(0, count)
      .map((entry) => entry.article);
  }
}
