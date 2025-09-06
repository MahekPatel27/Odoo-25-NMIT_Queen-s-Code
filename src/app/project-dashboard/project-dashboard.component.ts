import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjectDashboard as ProjectDashboardModel, Activity, Workspace } from '../models/meeting.model';
import { WorkspaceService } from '../services/workspace.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatListModule,
    MatChipsModule,
    MatButtonModule,
    MatTabsModule,
    MatGridListModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './project-dashboard.component.html',
  styleUrls: ['./project-dashboard.component.scss']
})
export class ProjectDashboardComponent implements OnInit, OnDestroy {
  @Input() workspaceId!: string;
  @Input() workspace!: Workspace;

  dashboard: ProjectDashboardModel | null = null;
  isLoading = true;
  error: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(private workspaceService: WorkspaceService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboard(): void {
    this.isLoading = true;
    this.error = null;

    this.workspaceService.getProjectDashboard(this.workspaceId)
      .then(dashboard => {
        this.dashboard = dashboard;
        this.isLoading = false;
      })
      .catch(error => {
        console.error('Error loading dashboard:', error);
        this.error = 'Failed to load dashboard data';
        this.isLoading = false;
      });
  }

  refreshDashboard(): void {
    this.loadDashboard();
  }

  getActivityIcon(type: Activity['type']): string {
    switch (type) {
      case 'task_created':
        return 'add_task';
      case 'task_updated':
        return 'edit';
      case 'task_completed':
        return 'check_circle';
      case 'meeting_created':
        return 'event';
      default:
        return 'info';
    }
  }

  getActivityColor(type: Activity['type']): string {
    switch (type) {
      case 'task_created':
        return 'primary';
      case 'task_updated':
        return 'accent';
      case 'task_completed':
        return 'warn';
      case 'meeting_created':
        return 'primary';
      default:
        return 'primary';
    }
  }

  formatTimestamp(timestamp: Date): string {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days}d ago`;
    }
  }

  getProgressColor(percentage: number): string {
    if (percentage >= 80) return 'warn'; // Green
    if (percentage >= 60) return 'accent'; // Yellow
    return 'primary'; // Red
  }
}
