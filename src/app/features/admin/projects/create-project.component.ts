import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AccountService } from '../../../core/account/account.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-project.component.html'
})
export class CreateProjectComponent {
  private readonly accountService = inject(AccountService);
  private readonly cdr = inject(ChangeDetectorRef);

  projectName = '';
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  createProject(): void {
    const name = this.projectName.trim();
    this.errorMessage = null;
    this.successMessage = null;

    if (!name) {
      this.errorMessage = 'Enter a project name.';
      return;
    }

    if (name.length > 200) {
      this.errorMessage = 'Project names must be 200 characters or fewer.';
      return;
    }

    if (this.saving) {
      return;
    }

    this.saving = true;
    this.accountService.createProject({ name }).subscribe({
      next: project => {
        this.projectName = '';
        this.successMessage = `${project.name} has been created.`;
        this.saving = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage = this.getErrorMessage(error);
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail;
      if (typeof detail === 'string') {
        return detail;
      }
    }

    return 'The project could not be created. Try again later.';
  }
}
