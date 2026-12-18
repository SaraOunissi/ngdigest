import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SeoService } from '@core/services/seo.service';
import { LanguageService } from '@core/services/language.service';
import { SourcesHttpRepository } from '@features/sources/infrastructure/repositories/sources-http.repository';

const SEO_TITLES: Record<'fr' | 'en', string> = {
  fr: 'À propos | NgDigest',
  en: 'About | NgDigest',
};

const SEO_DESCRIPTIONS: Record<'fr' | 'en', string> = {
  fr: 'NgDigest est une plateforme de veille Angular qui agrège les meilleurs articles et ressources de la communauté.',
  en: 'NgDigest is an Angular tech watch platform that aggregates the best articles and resources from the community.',
};

@Component({
  selector: 'app-about',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent implements OnInit {
  private readonly seoService = inject(SeoService);
  private readonly languageService = inject(LanguageService);
  private readonly sourcesRepository = inject(SourcesHttpRepository);
  private readonly destroyRef = inject(DestroyRef);

  readonly trustedSourceCount = signal<number>(0);

  constructor() {
    effect(() => {
      const lang = this.languageService.lang();
      this.seoService.updateMeta(SEO_TITLES[lang], SEO_DESCRIPTIONS[lang], lang);
    });
  }

  ngOnInit(): void {
    this.sourcesRepository.getSources().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (domains) => this.trustedSourceCount.set(domains.length),
      // The count is decorative: keep 0 and log, never break the page.
      error: (error: unknown) => console.error('[About] trusted sources count unavailable', error),
    });
  }
}
