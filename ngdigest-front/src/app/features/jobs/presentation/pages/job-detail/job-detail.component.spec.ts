import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { GetJobsUseCase } from '../../../application/use-cases/get-jobs.use-case';
import { Job } from '../../../domain/models/job.model';
import { JobDetailComponent } from './job-detail.component';

function job(slug: string, title: string): Job {
  return {
    slug,
    title,
    company: 'Acme',
    companyLogo: '',
    type: 'CDI',
    remote: '100',
    zone: 'FR',
    location: null,
    language: 'fr',
    salary: null,
    tjm: null,
    stack: ['Angular'],
    url: 'https://example.com',
    scannedAt: '2026-12-18',
    status: 'active',
    tags: ['angular'],
    editorialHook: '',
    editorialNote: '',
  } as Job;
}

const JOBS = [job('offre-a', 'Offre A'), job('offre-b', 'Offre B')];

/**
 * Une offre similaire mène vers la même route `jobs/:slug` : le routeur réutilise
 * le composant. La page doit suivre le nouveau slug sans rechargement.
 */
describe('JobDetailComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'fr/jobs/:slug', component: JobDetailComponent },
          { path: 'fr/jobs', children: [] },
        ]),
        provideTranslateService({ fallbackLang: 'fr' }),
        {
          provide: GetJobsUseCase,
          useValue: {
            executeBySlug: (slug: string) => JOBS.find((item) => item.slug === slug),
            executeSimilar: (slug: string) => JOBS.filter((item) => item.slug !== slug),
          },
        },
      ],
    });
  });

  it('affiche la nouvelle offre quand on passe d’une offre à une autre', async () => {
    // Arrange
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/fr/jobs/offre-a');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Offre A');

    // Act
    await harness.navigateByUrl('/fr/jobs/offre-b');

    // Assert
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Offre B');
    expect(TestBed.inject(Title).getTitle()).toContain('Offre B');
  });
});
