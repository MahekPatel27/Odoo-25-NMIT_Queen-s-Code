import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { AskAiComponent } from '../ask-ai/ask-ai.component';

@Component({
  selector: 'app-upload-meeting',
  standalone: true,
  imports: [CommonModule, AskAiComponent],
  styles: [`
    .upload-wrapper {
      max-width: 700px;
      margin: 2rem auto;
      padding: 2rem;
      background: #f0f4ff;
      border-radius: 16px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease-in-out;
      font-family: 'Segoe UI', sans-serif;
    }

    h2 {
      text-align: center;
      color: #3f51b5;
      margin-bottom: 1.5rem;
    }

    input[type="file"] {
      display: none;
    }

    .file-label {
      display: inline-block;
      padding: 10px 20px;
      background-color: #3f51b5;
      color: white;
      border-radius: 30px;
      cursor: pointer;
      margin-bottom: 1rem;
      transition: background-color 0.3s ease;
    }

    .file-label:hover {
      background-color: #303f9f;
    }

    .upload-btn {
      display: block;
      width: 100%;
      padding: 10px;
      background-color: #4caf50;
      color: white;
      border: none;
      border-radius: 30px;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }

    .upload-btn:hover {
      background-color: #388e3c;
    }

    .status, .summary-block, .action-items {
      margin-top: 1.5rem;
      animation: fadeIn 0.5s ease-in;
    }
.file-name {
  font-size: 0.95rem;
  color: #444;
  margin-bottom: 1rem;
  font-weight: 500;
  animation: fadeIn 0.3s ease-in;
  text-align: center;
}

    .status {
      font-style: italic;
      color: #555;
    }

    h3 {
      color: #1e88e5;
    }

    ul {
      padding-left: 20px;
    }

    li {
      margin-bottom: 0.5rem;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
  template: `
    <div class="upload-wrapper">
      <h2>📤 Upload Meeting Transcript (.txt)</h2>

      <label for="fileUpload" class="file-label">Choose File</label>
      <input id="fileUpload" type="file" (change)="onFileChange($event)" accept=".txt" />
<div *ngIf="file" class="file-name">📄 {{ file.name }}</div>

      <button class="upload-btn" (click)="submit()" [disabled]="!file || uploading">
        {{ uploading ? 'Uploading...' : 'Upload & Summarize' }}
      </button>

      <div class="status" *ngIf="uploading">Uploading and processing...</div>

      <div class="summary-block" *ngIf="summary">
        <h3>📄 Summary:</h3>
        <p>{{ summary }}</p>
      </div>

      <div class="action-items" *ngIf="actionItems.length">
        <h3>✅ Action Items:</h3>
        <ul>
          <li *ngFor="let item of actionItems">{{ item }}</li>
        </ul>
      </div>

      <app-ask-ai *ngIf="fullTranscript" [transcript]="fullTranscript" />
    </div>
  `
})
export class UploadMeetingComponent {
  file: File | null = null;
  summary = '';
  actionItems: string[] = [];
  uploading = false;
  fullTranscript = '';

  constructor(private http: HttpClient) {}

  onFileChange(event: any) {
    this.file = event.target.files[0] ?? null;
  }

  submit() {
    if (!this.file) return;

    const formData = new FormData();
    formData.append('meetingFile', this.file);

    this.uploading = true;
    this.summary = '';
    this.actionItems = [];
    this.fullTranscript = '';

    this.http.post<any>('http://localhost:3000/upload-meeting', formData).subscribe({
      next: (res) => {
        this.summary = res.summary;
        this.actionItems = res.actionItems || [];
        this.fullTranscript = res.fullTranscript || '';
        this.uploading = false;
      },
      error: (err) => {
        alert('Upload failed: ' + (err.error?.error || err.message));
        this.uploading = false;
      }
    });
  }
}
