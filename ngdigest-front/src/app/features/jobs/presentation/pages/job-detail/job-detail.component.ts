import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';

import { LanguageService } from '@core/services/language.service';
import { SeoService } from '@core/services/seo.service';
import { environment } from '../../../../../../environments/environment';
import { GetJobsUseCase } from '../../../application/use-cases/get-jobs.use-case';
import { Job } from '../../../domain/models/job.model';
import { resolveJobCompensation } from '../../../domain/models/job-compensation';
import { jobSeoDescription, jobSeoTitle } from './job-detail-seo';

const BASE_URL = environment.baseUrl;

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './job-detail.component.html',
  styleUrl: './job-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobDetailComponent {
  protected readonly languageService = inject(LanguageService);
  private readonly seoService = inject(SeoService);
  private readonly getJobs = inject(GetJobsUseCase);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /**
   * Slug of the page, as a signal. The router reuses this component when one
   * article (or job) links to another, so the slug must be read reactively:
   * the route snapshot would keep the first slug forever.
   */
  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('slug') ?? '' },
  );
  private readonly doc = inject(DOCUMENT);

  protected readonly currentJob = signal<Job | null>(null);
  protected readonly similarJobs = computed<readonly Job[]>(() => {
    const job = this.currentJob();
    return job ? this.getJobs.executeSimilar(job.slug) : [];
  });

  constructor() {
    effect(() => {
      const lang = this.languageService.lang();
      const slug = this.slug();
      const job = this.getJobs.executeBySlug(slug);

      if (!job) {
        this.router.navigate(['/', lang, 'jobs']);
        return;
      }

      this.currentJob.set(job);

      this.seoService.updateMeta(jobSeoTitle(job, lang), jobSeoDescription(job, lang), lang);
      this.injectJsonLd(job);
    });
  }

  protected formatDate(isoDate: string): string {
    const lang = this.languageService.lang();
    return new Date(isoDate).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  protected compensationLabel(job: Job): string {
    return resolveJobCompensation(job, this.languageService.lang()).label;
  }

  protected editorialNoteFor(job: Job): string {
    return this.languageService.lang() === 'en' && job.editorialNoteEn
      ? job.editorialNoteEn
      : job.editorialNote;
  }

  protected locationFor(job: Job): string | null {
    return this.languageService.lang() === 'en' && job.locationEn
      ? job.locationEn
      : job.location;
  }

  protected compensationKindKey(job: Job): string {
    return `jobs.fact.${resolveJobCompensation(job, this.languageService.lang()).kind}`;
  }

  protected remoteLabelKey(remote: Job['remote']): string {
    switch (remote) {
      case '100':
        return 'jobs.badge.remote100';
      case 'hybride':
        return 'jobs.badge.hybrid';
      default:
        return 'jobs.badge.onsite';
    }
  }

  protected initials(company: string): string {
    return company.trim().charAt(0).toUpperCase();
  }

  private injectJsonLd(job: Job): void {
    const selector = 'script[data-job-jsonld]';
    const existing = this.doc.head.querySelector(selector);
    if (existing) existing.remove();

    const script = this.doc.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-job-jsonld', '');
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description: job.editorialNote || job.editorialHook,
      datePosted: job.scannedAt,
      employmentType: job.type === 'CDI' ? 'FULL_TIME' : 'CONTRACTOR',
      hiringOrganization: {
        '@type': 'Organization',
        name: job.company,
      },
      jobLocationType: job.remote === '100' ? 'TELECOMMUTE' : undefined,
      applicantLocationRequirements:
        job.zone === 'FR' || job.zone === 'EU'
          ? {
              '@type': 'Country',
              name: job.zone === 'FR' ? 'France' : 'European Union',
            }
          : undefined,
      url: `${BASE_URL}/${this.languageService.lang()}/jobs/${job.slug}`,
      directApply: false,
    });
    this.doc.head.appendChild(script);
  }
}
