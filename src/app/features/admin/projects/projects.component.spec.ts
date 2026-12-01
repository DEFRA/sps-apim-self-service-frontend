import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectOption } from '../../../core/account/account.models';
import { AccountService } from '../../../core/account/account.service';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let fixture: ComponentFixture<ProjectsComponent>;
  let projectsResponse: Subject<ProjectOption[]>;
  const accountService = {
    getAdminProjects: vi.fn()
  };

  beforeEach(async () => {
    projectsResponse = new Subject<ProjectOption[]>();
    accountService.getAdminProjects.mockReset();
    accountService.getAdminProjects.mockReturnValue(projectsResponse);
    TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [
        provideRouter([]),
        { provide: AccountService, useValue: accountService }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
  });

  it('shows a loading state while projects are being retrieved', () => {
    expect(fixture.componentInstance.loading).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Loading projects...');
    expect(accountService.getAdminProjects).toHaveBeenCalledOnce();
  });

  it('displays active and inactive projects returned by the admin API', () => {
    projectsResponse.next([
      { id: 'project-1', name: 'Water API', isActive: true },
      { id: 'project-2', name: 'Legacy API', isActive: false }
    ]);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Water API');
    expect(text).toContain('Legacy API');
    expect(text).toContain('Active');
    expect(text).toContain('Inactive');
    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.loadFailed).toBe(false);
  });

  it('shows the empty state when no projects exist', () => {
    projectsResponse.next([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('There are no projects yet.');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('shows an error when projects cannot be loaded', () => {
    projectsResponse.error(new Error('Request failed'));
    fixture.detectChanges();

    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.loadFailed).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'Projects could not be loaded. Try again later.'
    );
  });

  it('provides a link to create a project', () => {
    const link: HTMLAnchorElement =
      fixture.nativeElement.querySelector('a[href="/admin/projects/new"]');

    expect(link).not.toBeNull();
    expect(link.textContent).toContain('Create a project');
  });
});
