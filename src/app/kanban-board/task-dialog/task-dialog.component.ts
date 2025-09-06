import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Task, Workspace } from '../../models/meeting.model';
import { WorkspaceService } from '../../services/workspace.service';
import { Auth } from '@angular/fire/auth';
import { inject } from '@angular/core';

export interface TaskDialogData {
  task?: Task;
  workspaceId: string;
  workspace: Workspace;
}

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    ReactiveFormsModule
  ],
  templateUrl: './task-dialog.component.html',
  styleUrls: ['./task-dialog.component.scss']
})
export class TaskDialogComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode = false;
  private auth = inject(Auth);

  constructor(
    private dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskDialogData,
    private fb: FormBuilder,
    private workspaceService: WorkspaceService
  ) {
    this.isEditMode = !!data.task;
    this.taskForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.task) {
      this.populateForm(this.data.task);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      assignedTo: ['', Validators.required],
      dueDate: ['', Validators.required],
      priority: ['medium', Validators.required],
      status: ['todo', Validators.required],
      tags: [[]]
    });
  }

  private populateForm(task: Task): void {
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo,
      dueDate: new Date(task.dueDate).toISOString().split('T')[0],
      priority: task.priority,
      status: task.status,
      tags: task.tags || []
    });
  }

  onSave(): void {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;
      const currentUser = this.auth.currentUser;
      
      if (!currentUser) {
        console.error('User not authenticated');
        return;
      }

      const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        title: formValue.title,
        description: formValue.description,
        assignedTo: formValue.assignedTo,
        assignedBy: currentUser.uid,
        dueDate: new Date(formValue.dueDate),
        status: formValue.status,
        priority: formValue.priority,
        workspaceId: this.data.workspaceId,
        meetingId: this.data.task?.meetingId,
        tags: formValue.tags || []
      };

      if (this.isEditMode && this.data.task?.id) {
        // Update existing task
        this.workspaceService.updateTask(this.data.task.id, taskData)
          .then(() => {
            this.dialogRef.close(true);
          })
          .catch(error => {
            console.error('Error updating task:', error);
          });
      } else {
        // Create new task
        this.workspaceService.createTask(taskData)
          .then(() => {
            this.dialogRef.close(true);
          })
          .catch(error => {
            console.error('Error creating task:', error);
          });
      }
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  addTag(tagInput: HTMLInputElement): void {
    const value = tagInput.value.trim();
    if (value) {
      const currentTags = this.taskForm.get('tags')?.value || [];
      if (!currentTags.includes(value)) {
        this.taskForm.patchValue({
          tags: [...currentTags, value]
        });
      }
      tagInput.value = '';
    }
  }

  removeTag(tag: string): void {
    const currentTags = this.taskForm.get('tags')?.value || [];
    this.taskForm.patchValue({
      tags: currentTags.filter((t: string) => t !== tag)
    });
  }

  get workspaceMembers(): string[] {
    return this.data.workspace.members || [];
  }

  // Separator keys for chip input
  separatorKeysCodes: number[] = [13, 188]; // Enter and comma
}
