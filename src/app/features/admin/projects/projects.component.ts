import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectOption } from '../../../core/account/account.models';
import { AccountService } from '../../../core/account/account.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './projects.component.html'
})
export class ProjectsComponent implements OnInit {
  private readonly accountService = inject(AccountService);
  private readonly cdr = inject(ChangeDetectorRef);

  projects: ProjectOption[] = [];
  loading = true;
  loadFailed = false;

  ngOnInit(): void {
    this.accountService.getAdminProjects().subscribe({
      next: projects => {
        this.projects = projects;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.loadFailed = true;
        this.cdr.detectChanges();
      }
    });
  }
}
