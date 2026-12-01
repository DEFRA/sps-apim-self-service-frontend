import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountService } from '../../../../core/account/account.service';
import { ManageAccessComponent } from './manage-access.component';

afterEach(() => vi.restoreAllMocks());

describe('ManageAccessComponent', () => {
  let fixture: ComponentFixture<ManageAccessComponent>;
  let component: ManageAccessComponent;
  let userId: string | null;
  let account: {
    getUserAccess: ReturnType<typeof vi.fn>;
    updateUserAccess: ReturnType<typeof vi.fn>;
    reissueActivation: ReturnType<typeof vi.fn>;
    unlockUser: ReturnType<typeof vi.fn>;
  };

  const access = {
    userId: 'user-id',
    displayName: 'Test User',
    email: 'test@example.com',
    status: 'Active',
    isLocked: false,
    role: 'API Developer',
    projectIds: ['project-1'],
    projects: [
      { id: 'project-1', name: 'Water', isActive: true },
      { id: 'project-2', name: 'Air', isActive: true }
    ],
    history: []
  };

  beforeEach(async () => {
    userId = 'user-id';
    account = {
      getUserAccess: vi.fn(() => of(access)),
      updateUserAccess: vi.fn(() => of(undefined)),
      reissueActivation: vi.fn(() => of({})),
      unlockUser: vi.fn(() => of(undefined))
    };
    TestBed.configureTestingModule({
      imports: [ManageAccessComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => userId } } }
        },
        { provide: AccountService, useValue: account }
      ]
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(ManageAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the user, role, project choices and existing project assignment', () => {
    expect(component.loading).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Manage access');
    expect(fixture.nativeElement.textContent).toContain('test@example.com');
    expect(fixture.nativeElement.textContent).toContain('Water');
    expect(fixture.nativeElement.textContent).toContain('Air');
    expect(component.isProjectSelected('project-1')).toBe(true);
    expect(component.isProjectSelected('project-2')).toBe(false);
  });

  it('requires a reason before submitting changes', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));
    fixture.detectChanges();

    expect(account.updateUserAccess).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain(
      'Enter a reason for changing this user’s access.'
    );
  });

  it('saves access with no project assignments when none are selected', () => {
    component.selectedRole = 'API Maintainer';
    component.selectedStatus = 'Disabled';
    component.selectedProjectIds = [];
    component.reason = 'Access reviewed';
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    expect(account.updateUserAccess).toHaveBeenCalledWith('user-id', {
      role: 'API Maintainer',
      projectIds: [],
      status: 'Disabled',
      reason: 'Access reviewed'
    });
    expect(component.successMessage).toBe('User access has been updated.');
  });

  it('shows an error when saving access fails', () => {
    account.updateUserAccess.mockReturnValue(
      throwError(() => new Error('Unavailable'))
    );
    component.reason = 'Access reviewed';
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));
    fixture.detectChanges();

    expect(component.errorMessage).toBe('User access could not be updated. Try again.');
    expect(fixture.nativeElement.textContent).toContain(
      'User access could not be updated. Try again.'
    );
  });

  it('updates project selections when checkboxes are toggled', () => {
    (fixture.nativeElement.querySelector('#project-project-2') as HTMLInputElement).click();
    (fixture.nativeElement.querySelector('#project-project-1') as HTMLInputElement).click();

    expect(component.selectedProjectIds).toEqual(['project-2']);
    expect(component.isProjectSelected('project-2')).toBe(true);
    expect(component.isProjectSelected('project-1')).toBe(false);
    (fixture.nativeElement.querySelector('#status-disabled') as HTMLInputElement).click();
    expect(component.selectedStatus).toBe('Disabled');
  });

  it('shows pending activation actions and reports a failed reissue', () => {
    account.getUserAccess.mockReturnValue(of({
      ...access,
      status: 'PendingActivation'
    }));
    fixture.destroy();
    fixture = TestBed.createComponent(ManageAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isPendingActivation).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Reissue activation email');

    account.reissueActivation.mockReturnValue(
      throwError(() => new Error('Unavailable'))
    );
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(component.actionInProgress).toBe(false);
    expect(component.errorMessage).toBe(
      'The activation email could not be reissued. Try again.'
    );
  });

  it('unlocks a locked account and reloads the updated access details', () => {
    account.getUserAccess.mockReturnValue(of({
      ...access,
      status: 'Locked',
      isLocked: true
    }));
    account.getUserAccess.mockClear();
    fixture.destroy();
    fixture = TestBed.createComponent(ManageAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(account.unlockUser).toHaveBeenCalledWith('user-id');
    expect(component.successMessage).toBe('The account has been unlocked.');
    expect(account.getUserAccess).toHaveBeenCalledTimes(2);
  });

  it('shows the load error when the route has no user ID', () => {
    userId = null;
    account.getUserAccess.mockClear();
    fixture.destroy();
    fixture = TestBed.createComponent(ManageAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.loading).toBe(false);
    expect(component.loadError).toBe(true);
    expect(fixture.nativeElement.textContent).toContain(
      'User access could not be loaded'
    );
    expect(account.getUserAccess).not.toHaveBeenCalled();
  });

  it('converts audit action codes to readable labels', () => {
    expect(component.displayAction('ACCOUNT_CREATED')).toBe('Account created');
    expect(component.displayAction('USER_ACCESS_UPDATED')).toBe('Access updated');
    expect(component.displayAction('ACCOUNT_ENABLED')).toBe('Account enabled');
    expect(component.displayAction('ACCOUNT_DISABLED')).toBe('Account disabled');
    expect(component.displayAction('ACCOUNT_UNLOCKED')).toBe('Account unlocked');
    expect(component.displayAction('ACTIVATION_ISSUED')).toBe(
      'Activation email issued'
    );
    expect(component.displayAction('NEW_ACTION_KIND')).toBe('new action kind');
  });
});
