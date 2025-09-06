import { Component } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  deleteDoc,
  doc
} from '@angular/fire/firestore';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { Observable } from 'rxjs';
import { MeetingService } from '../services/meeting.service';
interface MeetingFile {
  id: string;
  fileName: string;
  base64: string;
  uploadedAt?: any;
}

@Component({
  selector: 'app-list-meeting-files',
  standalone: true,
  imports: [
    CommonModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule
  ],
  template: `
    <mat-card class="file-list-card">
      <h2>Uploaded Meeting Files</h2>

      <mat-list *ngIf="files$ | async as files; else loadingOrEmpty">
        <mat-list-item *ngFor="let file of files" class="file-item">
          <div class="file-info">
            <strong>{{ file.fileName || 'Unnamed file' }}</strong>
            <span class="upload-time">
              Uploaded on: {{ file.uploadedAt?.toDate() | date:'medium' }}
            </span>
          </div>

          <div class="file-actions">
            <button mat-stroked-button color="primary" (click)="downloadFile(file)">
              Download
            </button>
            <button mat-stroked-button color="warn" (click)="deleteFile(file.id)">
              Delete
            </button>
          </div>
        </mat-list-item>
      </mat-list>

      <ng-template #loadingOrEmpty>
        <p class="info-text">Loading files...</p>
        <p class="info-text" *ngIf="(files$ | async)?.length === 0">No files found.</p>
      </ng-template>
    </mat-card>
  `,
  styles: [`
.file-list-card {
  max-width: 800px;
  margin: 2rem auto;
  padding: 1.5rem;
  width: 100%;
  box-sizing: border-box;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;      /* space inside item */
  margin-bottom: 1rem;       /* space between items */
  border-bottom: 1px solid #eee;
  gap: 1rem;
  flex-wrap: nowrap;
  overflow: visible;
}

.file-info {
  flex-grow: 1;
  min-width: 0;
  overflow:visible;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.file-info strong {
  white-space: nowrap;
  overflow: visible;
  text-overflow: ellipsis;
}

.upload-time {
  font-size: 0.85rem;
  color: gray;
  white-space: nowrap;
}

.file-actions {
  flex: 0 0 auto;
  display: flex;
  gap: 10px;
  white-space: nowrap;
}

.file-actions button {
  min-width: 80px;
}

  `]
})
export class ListMeetingFilesComponent {
  files$: Observable<MeetingFile[]>;

  constructor(private firestore: Firestore,private meetingService: MeetingService) {

    this.files$ = this.meetingService.getUploadedFiles();
  }

  downloadFile(file: MeetingFile) {
    if (!file.base64) {
      alert('No file data available to download.');
      return;
    }

    try {
      const base64Data = file.base64.split(',')[1] || file.base64;
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      const mimeType = file.base64.split(';')[0].split(':')[1] || 'application/octet-stream';
      const blob = new Blob([byteArray], { type: mimeType });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName || 'downloaded_file';
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Error downloading file.');
    }
  }

  async deleteFile(id: string) {
    if (confirm('Are you sure you want to delete this file?')) {
      try {
        const fileRef = doc(this.firestore, 'meeting_files', id);
        await deleteDoc(fileRef);
        alert('File deleted successfully!');
      } catch (error) {
        console.error('Delete failed:', error);
        alert('Failed to delete file.');
      }
    }
  }
}
