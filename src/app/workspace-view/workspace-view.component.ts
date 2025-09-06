import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Workspace } from '../models/meeting.model';
import { WorkspaceService } from '../services/workspace.service';
import { NotificationService } from '../services/notification.service';
import { Subject, takeUntil } from 'rxjs';
import { KanbanBoardComponent } from '../kanban-board/kanban-board.component';
import { ProjectDashboardComponent } from '../project-dashboard/project-dashboard.component';
import { NotificationPanelComponent } from '../notification-panel/notification-panel.component';

@Component({
  selector: 'app-workspace-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatMenuModule,
    MatBadgeModule,
    MatProgressSpinnerModule,
    KanbanBoardComponent,
    ProjectDashboardComponent,
    NotificationPanelComponent
  ],
  templateUrl: './workspace-view.component.html',
  styleUrls: ['./workspace-view.component.scss']
})
export class WorkspaceViewComponent implements OnInit, OnDestroy {
  workspaceId: string = '';
  workspace: Workspace | null = null;
  currentView: 'kanban' | 'dashboard' = 'kanban';
  isLoading = true;
  error: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private workspaceService: WorkspaceService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.workspaceId = params['id'];
      this.loadWorkspace();
    });

    this.route.url.pipe(takeUntil(this.destroy$)).subscribe(urlSegments => {
      const lastSegment = urlSegments[urlSegments.length - 1]?.path;
      if (lastSegment === 'dashboard') {
        this.currentView = 'dashboard';
      } else {
        this.currentView = 'kanban';
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadWorkspace(): void {
    if (!this.workspaceId) return;

    this.isLoading = true;
    this.error = null;

    this.workspaceService.getWorkspaceById(this.workspaceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workspace) => {
          if (workspace) {
            this.workspace = workspace;
            this.isLoading = false;
          } else {
            this.error = 'Workspace not found';
            this.isLoading = false;
          }
        },
        error: (error) => {
          console.error('Error loading workspace:', error);
          this.error = 'Failed to load workspace';
          this.isLoading = false;
        }
      });
  }

  switchView(view: 'kanban' | 'dashboard'): void {
    this.currentView = view;
    this.router.navigate(['/workspace', this.workspaceId, view]);
  }

  goBackToWorkspaces(): void {
    this.router.navigate(['/dashboard']);
  }

  getWorkspaceColor(): string {
    return this.workspace?.color || '#2196f3';
  }
}
