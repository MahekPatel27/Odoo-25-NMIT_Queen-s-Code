import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MeetingService } from '../services/meeting.service';
import { Meeting } from '../models/meeting.model';

@Component({
  selector: 'app-edit-meeting',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  template: `
    <mat-card class="edit-meeting-card">
      <h2>Edit Meeting</h2>
      <form [formGroup]="meetingForm" (ngSubmit)="updateMeeting()">
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" />
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Date</mat-label>
          <input matInput type="date" formControlName="date" />
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Time</mat-label>
          <input matInput type="time" formControlName="time" />
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Duration</mat-label>
          <input matInput formControlName="duration" />
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description"></textarea>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Participants (comma-separated emails)</mat-label>
          <input matInput formControlName="participants" />
        </mat-form-field>

        <button mat-raised-button color="primary" type="submit" [disabled]="meetingForm.invalid">
          Update Meeting
        </button>
      </form>
    </mat-card>
  `,
  styles: [`
   :host {
    display: block;
    min-height: 100vh;
    background: linear-gradient(to right, #f3e5f5, #e1f5fe);
    padding: 2rem;
  }
  .edit-meeting-card {
    background-color: #ffffff;
    padding: 2rem;
    max-width: 600px;
    margin: auto;
    border-radius: 12px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1);
    animation: fadeInZoom 0.5s ease-in-out;
  }
  h2 {
    text-align: center;
    color: #5a2a83;
    margin-bottom: 1.5rem;
    font-size: 1.8rem;
    font-weight: 700;
  }
  .full-width {
    width: 100%;
    margin-bottom: 1.2rem;
  }
  button {
    transition: background-color 0.3s ease, transform 0.3s ease;
  }
  button:hover {
    transform: scale(1.03);
  }
  @keyframes fadeInZoom {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
  }
  `]
})
export class EditMeetingComponent implements OnInit {
  meetingForm!: FormGroup;
  meetingId!: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private meetingService: MeetingService
  ) {}

  ngOnInit(): void {
    this.meetingId = this.route.snapshot.paramMap.get('id')!;
    this.meetingService.getMeetingById(this.meetingId).subscribe(meeting => {
      if (meeting) {
        this.meetingForm = this.fb.group({
          title: [meeting.title, Validators.required],
          date: [meeting.date, Validators.required],
          time: [meeting.time, Validators.required],
          duration: [meeting.duration, Validators.required],
          description: [meeting.description || ''],
          participants: [meeting.participants?.join(', ') || '']
        });
      } else {
        this.snackBar.open('Meeting not found', 'Close', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      }
    });
  }

  updateMeeting(): void {
    if (this.meetingForm.invalid) {
      this.snackBar.open('Please fill all required fields correctly', 'Close', { duration: 3000 });
      return;
    }

    const updatedMeeting: Meeting = {
      id: this.meetingId,
      ...this.meetingForm.value,
      participants: this.meetingForm.value.participants
        ? this.meetingForm.value.participants.split(',').map((email: string) => email.trim())
        : [],
      transcript: '', // Keep or update depending on your backend logic
      createdBy: '',  // Optional: Not changed during update
    };

    this.meetingService.updateMeeting(this.meetingId, updatedMeeting).then(() => {
      this.snackBar.open('Meeting updated successfully', 'Close', { duration: 3000 });
      this.router.navigate(['/dashboard']);
    }).catch(err => {
      this.snackBar.open('Error updating meeting: ' + err.message, 'Close', { duration: 3000 });
    });
  }
}
