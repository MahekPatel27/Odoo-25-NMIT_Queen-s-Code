import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { Workspace } from '../models/meeting.model';
import { WorkspaceService } from '../services/workspace.service';
import { Subject, takeUntil } from 'rxjs';
import { WorkspaceDialogComponent } from './workspace-dialog/workspace-dialog.component';

@Component({
  selector: 'app-workspace-management',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './workspace-management.component.html',
  styleUrls: ['./workspace-management.component.scss']
})
export class WorkspaceManagementComponent implements OnInit, OnDestroy {
  workspaces: Workspace[] = [];
  isLoading = true;
  error: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private workspaceService: WorkspaceService,
    private dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadWorkspaces();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadWorkspaces(): void {
    this.isLoading = true;
    this.error = null;

    this.workspaceService.getWorkspaces()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workspaces) => {
          this.workspaces = workspaces;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading workspaces:', error);
          this.error = 'Failed to load workspaces';
          this.isLoading = false;
        }
      });
  }

  openWorkspaceDialog(workspace?: Workspace): void {
    const dialogRef = this.dialog.open(WorkspaceDialogComponent, {
      width: '500px',
      data: { workspace }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadWorkspaces(); // Reload workspaces after dialog closes
      }
    });
  }

  openWorkspace(workspace: Workspace): void {
    this.router.navigate(['/workspace', workspace.id, 'kanban']);
  }

  openDashboard(workspace: Workspace): void {
    this.router.navigate(['/workspace', workspace.id, 'dashboard']);
  }

  getWorkspaceColor(workspace: Workspace): string {
    return workspace.color || '#2196f3';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }
}
