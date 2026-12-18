import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { Article } from '../../../domain/models/article.model';
import { BlogContentService } from '../../../infrastructure/blog-content.service';
import { BlogService } from '../../../infrastructure/blog.service';
import { BlogPostComponent } from './blog-post.component';

function article(slug: string, title: string): Article {
  return {
    slug,
    title,
    description: `Description ${title}`,
    date: '2026-12-01',
    author: 'Sara Ounissi',
    lang: 'fr',
    alternate: `${slug}-en`,
    tags: ['angular'],
    readingMinutes: 5,
    featured: false,
    contentHtml: `<p>${title}</p>`,
    toc: [],
    cover: null,
    ogImage: null,
    highlight: null,
  };
}

const ARTICLES = [article('article-a', 'Article A'), article('article-b', 'Article B')];

/**
 * La carte « À lire aussi » mène vers la même route `blog/:slug` : le routeur
 * réutilise le composant. L'article affiché doit suivre le nouveau slug.
 */
describe('BlogPostComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'fr/blog/:slug', component: BlogPostComponent },
          { path: 'fr/blog', children: [] },
        ]),
        provideTranslateService({ fallbackLang: 'fr' }),
        {
          provide: BlogContentService,
          useValue: {
            getContent: (_lang: string, slug: string) => {
              const found = ARTICLES.find((item) => item.slug === slug);
              return found ? { contentHtml: found.contentHtml, toc: found.toc } : undefined;
            },
          },
        },
        {
          provide: BlogService,
          useValue: {
            getArticle: (_lang: string, slug: string) =>
              ARTICLES.find((item) => item.slug === slug),
            getRelated: (slug: string) => ARTICLES.filter((item) => item.slug !== slug),
          },
        },
      ],
    });
  });

  it('affiche le nouvel article quand on passe d’un article à un autre', async () => {
    // Arrange
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/fr/blog/article-a');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Article A');

    // Act
    await harness.navigateByUrl('/fr/blog/article-b');

    // Assert
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Article B');
    expect(TestBed.inject(Title).getTitle()).toContain('Article B');
    const jsonLd = document.head.querySelector('script[data-blog-jsonld]')?.textContent ?? '';
    expect(jsonLd).toContain('/fr/blog/article-b');
  });
});
