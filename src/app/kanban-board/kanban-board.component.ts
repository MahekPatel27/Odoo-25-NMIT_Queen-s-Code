import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Task, Workspace } from '../models/meeting.model';
import { WorkspaceService } from '../services/workspace.service';
import { Subject, takeUntil } from 'rxjs';
import { TaskDialogComponent } from './task-dialog/task-dialog.component';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    DragDropModule
  ],
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.scss']
})
export class KanbanBoardComponent implements OnInit, OnDestroy {
  @Input() workspaceId!: string;
  @Input() workspace!: Workspace;

  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  doneTasks: Task[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private workspaceService: WorkspaceService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTasks(): void {
    this.workspaceService.getTasksByWorkspace(this.workspaceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.todoTasks = tasks.filter(task => task.status === 'todo');
        this.inProgressTasks = tasks.filter(task => task.status === 'in-progress');
        this.doneTasks = tasks.filter(task => task.status === 'done');
      });
  }

  onTaskDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      // Reorder within same column
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Move between columns
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update task status based on new column
      const task = event.container.data[event.currentIndex];
      const newStatus = this.getStatusFromContainerId(event.container.id);
      
      if (task.id && task.status !== newStatus) {
        this.workspaceService.updateTaskStatus(task.id, newStatus).catch(error => {
          console.error('Error updating task status:', error);
          // Revert the move on error
          transferArrayItem(
            event.container.data,
            event.previousContainer.data,
            event.currentIndex,
            event.previousIndex
          );
        });
      }
    }
  }

  private getStatusFromContainerId(containerId: string): Task['status'] {
    switch (containerId) {
      case 'todo-container':
        return 'todo';
      case 'in-progress-container':
        return 'in-progress';
      case 'done-container':
        return 'done';
      default:
        return 'todo';
    }
  }

  openTaskDialog(task?: Task): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '500px',
      data: { 
        task, 
        workspaceId: this.workspaceId,
        workspace: this.workspace
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks(); // Reload tasks after dialog closes
      }
    });
  }

  getPriorityColor(priority: Task['priority']): string {
    switch (priority) {
      case 'high':
        return 'warn';
      case 'medium':
        return 'accent';
      case 'low':
        return 'primary';
      default:
        return 'primary';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  isOverdue(task: Task): boolean {
    return new Date(task.dueDate) < new Date() && task.status !== 'done';
  }
}
