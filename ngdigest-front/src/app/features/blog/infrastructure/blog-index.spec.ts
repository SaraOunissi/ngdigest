import { BLOG_CONTENT } from './blog-content.generated';
import { BLOG_INDEX } from './blog-index.generated';

/**
 * L'index du blog part dans le bundle initial (menu, liste) : il ne doit jamais
 * porter le corps des articles, qui vit dans blog-content (page article seule).
 */
describe('Index et contenu du blog générés', () => {
  it('l’index ne contient pas le corps des articles', () => {
    for (const article of BLOG_INDEX) {
      expect(Object.keys(article)).not.toContain('contentHtml');
      expect(Object.keys(article)).not.toContain('toc');
    }
  });

  it('chaque article de l’index a son contenu, et inversement', () => {
    const indexed = BLOG_INDEX.map((article) => `${article.lang}/${article.slug}`).sort();
    expect(Object.keys(BLOG_CONTENT).sort()).toEqual(indexed);
  });
});
