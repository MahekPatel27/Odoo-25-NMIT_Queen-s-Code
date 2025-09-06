import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Workspace } from '../../models/meeting.model';
import { WorkspaceService } from '../../services/workspace.service';
import { Auth } from '@angular/fire/auth';
import { inject } from '@angular/core';

export interface WorkspaceDialogData {
  workspace?: Workspace;
}

@Component({
  selector: 'app-workspace-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    ReactiveFormsModule
  ],
  templateUrl: './workspace-dialog.component.html',
  styleUrls: ['./workspace-dialog.component.scss']
})
export class WorkspaceDialogComponent implements OnInit {
  workspaceForm: FormGroup;
  isEditMode = false;
  private auth = inject(Auth);

  // Predefined colors for workspace
  workspaceColors = [
    '#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0',
    '#00bcd4', '#8bc34a', '#ffc107', '#795548', '#607d8b'
  ];

  constructor(
    private dialogRef: MatDialogRef<WorkspaceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WorkspaceDialogData,
    private fb: FormBuilder,
    private workspaceService: WorkspaceService
  ) {
    this.isEditMode = !!data.workspace;
    this.workspaceForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.workspace) {
      this.populateForm(this.data.workspace);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      color: ['#2196f3', Validators.required],
      members: [[]]
    });
  }

  private populateForm(workspace: Workspace): void {
    this.workspaceForm.patchValue({
      name: workspace.name,
      description: workspace.description,
      color: workspace.color || '#2196f3',
      members: workspace.members || []
    });
  }

  onSave(): void {
    if (this.workspaceForm.valid) {
      const formValue = this.workspaceForm.value;
      const currentUser = this.auth.currentUser;
      
      if (!currentUser) {
        console.error('User not authenticated');
        return;
      }

      const workspaceData: Omit<Workspace, 'id' | 'createdAt'> = {
        name: formValue.name,
        description: formValue.description,
        color: formValue.color,
        createdBy: currentUser.uid,
        members: [currentUser.uid, ...formValue.members]
      };

      if (this.isEditMode && this.data.workspace?.id) {
        // Update existing workspace
        this.workspaceService.updateWorkspace(this.data.workspace.id, workspaceData)
          .then(() => {
            this.dialogRef.close(true);
          })
          .catch(error => {
            console.error('Error updating workspace:', error);
          });
      } else {
        // Create new workspace
        this.workspaceService.createWorkspace(workspaceData)
          .then(() => {
            this.dialogRef.close(true);
          })
          .catch(error => {
            console.error('Error creating workspace:', error);
          });
      }
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  addMember(memberInput: HTMLInputElement): void {
    const value = memberInput.value.trim();
    if (value) {
      const currentMembers = this.workspaceForm.get('members')?.value || [];
      if (!currentMembers.includes(value)) {
        this.workspaceForm.patchValue({
          members: [...currentMembers, value]
        });
      }
      memberInput.value = '';
    }
  }

  removeMember(member: string): void {
    const currentMembers = this.workspaceForm.get('members')?.value || [];
    this.workspaceForm.patchValue({
      members: currentMembers.filter((m: string) => m !== member)
    });
  }

  selectColor(color: string): void {
    this.workspaceForm.patchValue({ color });
  }

  // Separator keys for chip input
  separatorKeysCodes: number[] = [13, 188]; // Enter and comma
}
