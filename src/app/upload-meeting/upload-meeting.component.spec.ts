import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-upload-meeting',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule],
  template: `
    <form [formGroup]="uploadForm" (ngSubmit)="onSubmit()" enctype="multipart/form-data">
      <input type="file" (change)="onFileSelected($event)" accept=".txt" required />
      <button mat-raised-button color="primary" type="submit" [disabled]="!selectedFile || loading">
        {{ loading ? 'Uploading...' : 'Upload' }}
      </button>
    </form>

    <div *ngIf="error" style="color:red; margin-top:10px;">{{ error }}</div>

    <div *ngIf="summary" style="margin-top:20px;">
      <h3>Summary:</h3>
      <p>{{ summary }}</p>

      <h4>Action Items:</h4>
      <ul>
        <li *ngFor="let item of actionItems">{{ item }}</li>
      </ul>
    </div>
  `
})
export class UploadMeetingComponent {
  uploadForm: FormGroup;
  selectedFile: File | null = null;
  summary: string = '';
  actionItems: string[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient, private fb: FormBuilder) {
    this.uploadForm = this.fb.group({});
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.selectedFile = input.files[0];
      this.summary = '';
      this.actionItems = [];
      this.error = '';
    }
  }

  onSubmit() {
    if (!this.selectedFile) return;

    this.loading = true;
    this.error = '';
    this.summary = '';
    this.actionItems = [];

    const formData = new FormData();
    formData.append('meetingFile', this.selectedFile);

    this.http.post<any>('http://localhost:3000/upload-meeting', formData).subscribe({
      next: (res) => {
        this.loading = false;
        this.summary = res.summary || 'No summary found.';
        this.actionItems = res.actionItems || [];
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Upload failed. Please try again.';
        console.error('Upload error:', err);
      }
    });
  }
}
