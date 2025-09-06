import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { Meeting } from '../models/meeting.model';
import { MeetingService } from '../services/meeting.service';

@Component({
  selector: 'app-meeting-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  template: `
    <mat-card class="meeting-list-card">
      <h2>Scheduled Meetings</h2>

      <ng-container *ngIf="meetings$ | async as meetings; else loading">
        <div *ngIf="meetings.length > 0; else noMeetings">
          <div class="meeting-item" *ngFor="let meeting of meetings">
            <h3>{{ meeting.title }}</h3>
            <p><strong>Date:</strong> {{ meeting.date }} | <strong>Time:</strong> {{ meeting.time }}</p>
            <p><strong>Duration:</strong> {{ meeting.duration }}</p>
            <p><strong>Participants:</strong> {{ meeting.participants?.join(', ') || 'N/A' }}</p>
            <p><strong>Created by:</strong> {{ meeting.createdBy }}</p>
            <p *ngIf="meeting.description"><strong>Description:</strong> {{ meeting.description }}</p>

            <div class="meeting-actions">
              <button mat-icon-button color="primary" (click)="editMeeting(meeting.id)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-raised-button color="warn" (click)="deleteMeeting(meeting.id)">
                <mat-icon>delete</mat-icon> Delete
              </button>
            </div>
          </div>
        </div>
        <ng-template #noMeetings><p>No meetings scheduled.</p></ng-template>
      </ng-container>

      <ng-template #loading><p>Loading meetings...</p></ng-template>
    </mat-card>
  `,
  styles: [`
    :host {
    display: block;
    min-height: 100vh;
    background: linear-gradient(135deg, #fce4ec, #e3f2fd);
    padding: 2rem;
  }
  .meeting-list-card {
    background-color: #ffffff;
    padding: 2rem;
    max-width: 900px;
    margin: auto;
    border-radius: 12px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1);
    animation: listFadeIn 0.5s ease-in-out;
  }
  h2 {
    text-align: center;
    color: #5a2a83;
    margin-bottom: 2rem;
    font-size: 1.8rem;
    font-weight: 700;
  }
  .meeting-item {
    padding: 1rem;
    margin-bottom: 1rem;
    border-radius: 8px;
    background: #f9f9f9;
    transition: box-shadow 0.3s ease;
  }
  .meeting-item:hover {
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }
  .meeting-actions {
    display: flex;
    gap: 10px;
    margin-top: 0.8rem;
  }
  @keyframes listFadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  `]
})
export class MeetingListComponent implements OnInit {
  meetings$!: Observable<Meeting[]>;

  constructor(
    private meetingService: MeetingService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.meetings$ = this.meetingService.getMeetings();
  }

  editMeeting(id: string | undefined) {

    if (!id) {
      this.snackBar.open('Meeting ID is missing', 'Close', { duration: 3000 });
      return;
    }
    this.router.navigate(['/edit-meeting', id]);
  }

  deleteMeeting(id: string | undefined) {
    if (!id) {
      this.snackBar.open('Meeting ID is missing', 'Close', { duration: 3000 });
      return;
    }
    if (confirm('Are you sure you want to delete this meeting?')) {
      this.meetingService.deleteMeeting(id)
        .then(() => {
          this.snackBar.open('Meeting deleted successfully', 'Close', { duration: 3000 });
        })
        .catch(err => {
          this.snackBar.open('Error deleting meeting: ' + err.message, 'Close', { duration: 4000 });
        });
    }
  }
}
