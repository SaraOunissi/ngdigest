import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SeoService } from './seo.service';

function jsonLdIds(doc: Document): string[] {
  return Array.from(doc.head.querySelectorAll('script[type="application/ld+json"]')).map(
    (script) => script.id
  );
}

describe('SeoService', () => {
  let seoService: SeoService;
  let doc: Document;

  beforeEach(() => {
    seoService = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
    doc.head
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((script) => script.remove());
  });

  it('retire les données structurées de la page précédente au changement de page', () => {
    // Arrange : la page Entretien a posé sa FAQPage.
    seoService.updateMeta('Entretien', 'Questions', 'fr');
    seoService.setJsonLd('qa-jsonld', { '@type': 'FAQPage' });

    // Act : la page Veille, sans données structurées, met à jour ses métadonnées.
    seoService.updateMeta('Veille', 'Articles', 'fr');

    // Assert
    expect(jsonLdIds(doc)).toEqual([]);
  });

  it('garde les données structurées posées par la page courante', () => {
    // Act
    seoService.updateMeta('Outils', 'Outils', 'fr');
    seoService.setJsonLd('tools-hub-jsonld', { '@type': 'CollectionPage' });

    // Assert
    expect(jsonLdIds(doc)).toEqual(['tools-hub-jsonld']);
  });

  it('ne touche pas aux données structurées qui n’appartiennent à aucune page', () => {
    // Arrange : un script global (index.html, par exemple).
    const site = doc.createElement('script');
    site.type = 'application/ld+json';
    site.id = 'site-jsonld';
    doc.head.appendChild(site);

    // Act
    seoService.updateMeta('Accueil', 'Accueil', 'fr');

    // Assert
    expect(jsonLdIds(doc)).toEqual(['site-jsonld']);
  });
});
