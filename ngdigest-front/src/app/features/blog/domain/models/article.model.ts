/** A single entry of an article's table of contents (built from `##` headings). */
export interface TocEntry {
  readonly id: string;
  readonly text: string;
}

/** Big editorial figure used on the "featured" card placeholder visual. */
export interface ArticleHighlight {
  readonly value: string;
  readonly label: string;
}

/**
 * Represents a blog article loaded from a Markdown file at build time.
 * This is a pure domain model — no Angular imports.
 */
export interface Article {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  /** ISO date string, e.g. "2026-03-26" */
  readonly date: string;
  readonly author: string;
  readonly tags: readonly string[];
  readonly lang: 'fr' | 'en';
  /** Slug of the same article in the other language. */
  readonly alternate: string;
  /** Pre-rendered HTML content (generated at build time). */
  readonly contentHtml: string;
  /** Estimated reading time in minutes (computed at build time). */
  readonly readingMinutes: number;
  /** Table of contents extracted from the `##` headings. */
  readonly toc: readonly TocEntry[];
  /** Cover image path, or null to fall back to the striped placeholder. */
  readonly cover: string | null;
  /** Image de partage 1200×630 (`/assets/images/og/blog/<lang>/<slug>.png`), null si absente. */
  readonly ogImage: string | null;
  /** Big editorial figure for the featured-card placeholder, or null. */
  readonly highlight: ArticleHighlight | null;
  /** When true, pins this article as the featured one on the blog list. */
  readonly featured: boolean;
}

/**
 * Article without its body: what the blog list, the menu and the related cards
 * need. Kept apart from the content so the initial bundle never ships the
 * articles' HTML (see blog-index.generated.ts / blog-content.generated.ts).
 */
export type ArticleSummary = Omit<Article, 'contentHtml' | 'toc'>;

/** Body of an article, loaded only by the article page. */
export type ArticleContent = Pick<Article, 'contentHtml' | 'toc'>;
