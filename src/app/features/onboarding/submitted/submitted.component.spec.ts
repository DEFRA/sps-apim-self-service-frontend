import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';
import { OnboardingService } from '../../../core/onboarding/onboarding.service';
import { SubmittedComponent } from './submitted.component';

describe('SubmittedComponent', () => {
  let fixture: ComponentFixture<SubmittedComponent>;
  let getRequest: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getRequest = vi.fn(() => of({
      id: '8f3198ae-e35f-42f3-b6bb-8c30d98fc118',
      apiName: 'BNG',
      apiDisplayName: 'BNG API',
      apiVersion: 'v1.0',
      status: 'Submitted',
      updatedAtUtc: '2026-11-30T12:00:00Z'
    }));

    await TestBed.configureTestingModule({
      imports: [SubmittedComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({
                requestId: '8f3198ae-e35f-42f3-b6bb-8c30d98fc118'
              })
            }
          }
        },
        {
          provide: OnboardingService,
          useValue: { getRequest }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubmittedComponent);
    fixture.detectChanges();
  });

  it('shows a confirmation and a reference for the submitted request', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'API onboarding request submitted'
    );
    expect(fixture.nativeElement.textContent).toContain('API-8F3198');
    expect(fixture.nativeElement.textContent).toContain('BNG API');
    expect(fixture.nativeElement.textContent).toContain('Platform Engineering');
  });
});
