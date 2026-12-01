import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountService } from '../../../core/account/account.service';
import { CreateProjectComponent } from './create-project.component';

describe('CreateProjectComponent', () => {
  let fixture: ComponentFixture<CreateProjectComponent>;
  const accountService = {
    createProject: vi.fn()
  };

  beforeEach(async () => {
    accountService.createProject.mockReset();
    TestBed.configureTestingModule({
      imports: [CreateProjectComponent],
      providers: [
        provideRouter([]),
        { provide: AccountService, useValue: accountService }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(CreateProjectComponent);
    fixture.detectChanges();
  });

  it('creates a project and displays a success message', () => {
    accountService.createProject.mockReturnValue(
      of({ id: 'project-1', name: 'Water API', isActive: true })
    );
    const component = fixture.componentInstance;
    component.projectName = '  Water API  ';

    component.createProject();

    expect(accountService.createProject).toHaveBeenCalledWith({
      name: 'Water API'
    });
    expect(component.successMessage).toBe('Water API has been created.');
    expect(component.projectName).toBe('');
  });

  it('does not submit an empty project name', () => {
    fixture.componentInstance.createProject();

    expect(accountService.createProject).not.toHaveBeenCalled();
    expect(fixture.componentInstance.errorMessage).toBe(
      'Enter a project name.'
    );
  });

  it('does not submit a project name longer than 200 characters', () => {
    fixture.componentInstance.projectName = 'P'.repeat(201);

    fixture.componentInstance.createProject();

    expect(accountService.createProject).not.toHaveBeenCalled();
    expect(fixture.componentInstance.errorMessage).toBe(
      'Project names must be 200 characters or fewer.'
    );
  });

  it('does not submit the form again while a create request is in progress', () => {
    const response = new Subject<{ id: string; name: string; isActive: boolean }>();
    accountService.createProject.mockReturnValue(response);
    fixture.componentInstance.projectName = 'Water API';

    fixture.componentInstance.createProject();
    fixture.componentInstance.createProject();

    expect(accountService.createProject).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.saving).toBe(true);

    response.next({ id: 'project-1', name: 'Water API', isActive: true });
    expect(fixture.componentInstance.saving).toBe(false);
  });

  it('shows the backend validation message when project creation fails', () => {
    accountService.createProject.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        error: { detail: 'A project with this name already exists.' }
      }))
    );
    fixture.componentInstance.projectName = 'Water API';

    fixture.componentInstance.createProject();

    expect(fixture.componentInstance.errorMessage).toBe(
      'A project with this name already exists.'
    );
  });

  it('shows a fallback error when the response has no validation detail', () => {
    accountService.createProject.mockReturnValue(
      throwError(() => new Error('Network failed'))
    );
    fixture.componentInstance.projectName = 'Water API';

    fixture.componentInstance.createProject();

    expect(fixture.componentInstance.errorMessage).toBe(
      'The project could not be created. Try again later.'
    );
    expect(fixture.componentInstance.saving).toBe(false);
  });
});
