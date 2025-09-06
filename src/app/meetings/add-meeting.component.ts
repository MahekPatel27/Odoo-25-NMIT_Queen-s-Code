import { Component } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ValidatorFn,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MeetingService } from '../services/meeting.service';
import { Auth } from '@angular/fire/auth';
import { Meeting } from '../models/meeting.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-meeting',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  template: `
    <mat-card class="add-meeting-card">
      <h2>Schedule a Meeting</h2>
      <form [formGroup]="meetingForm" (ngSubmit)="submitMeeting()">
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" />
          <mat-error *ngIf="meetingForm.controls['title'].invalid && meetingForm.controls['title'].touched">
            Title is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Date</mat-label>
          <input matInput type="date" formControlName="date" />
          <mat-error *ngIf="meetingForm.controls['date'].hasError('required') && meetingForm.controls['date'].touched">
            Date is required
          </mat-error>
          <mat-error *ngIf="meetingForm.controls['date'].hasError('pastDate')">
            Date must not be in the past
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Time</mat-label>
          <input matInput type="time" formControlName="time" />
          <mat-error *ngIf="meetingForm.controls['time'].invalid && meetingForm.controls['time'].touched">
            Time is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Duration (e.g. 30 mins)</mat-label>
          <input matInput formControlName="duration" />
          <mat-error *ngIf="meetingForm.controls['duration'].invalid && meetingForm.controls['duration'].touched">
            Duration is required
          </mat-error>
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
          Add Meeting
        </button>
      </form>
    </mat-card>
  `,
  styles: [`
    :host {
    display: block;
    min-height: 100vh;
    background: linear-gradient(to right, #e3f2fd, #ede7f6);
    padding: 2rem;
  }
  .add-meeting-card {
    background-color: #ffffff;
    padding: 2rem;
    max-width: 600px;
    margin: auto;
    border-radius: 12px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1);
    animation: slideUpFade 0.6s ease-out;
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
    margin-top: 1rem;
    transition: background-color 0.3s ease, transform 0.3s ease;
  }
  button:hover {
    transform: scale(1.02);
  }
  @keyframes slideUpFade {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  `]
})
export class AddMeetingComponent {
  meetingForm = new FormGroup({
    title: new FormControl('', Validators.required),
    date: new FormControl('', [Validators.required, this.futureDateValidator()]),
    time: new FormControl('', Validators.required),
    duration: new FormControl('', Validators.required),
    description: new FormControl(''),
    participants: new FormControl(''),
  });

  constructor(
    private meetingService: MeetingService,
    private snackBar: MatSnackBar,
    private auth: Auth,
    private router: Router
  ) {}


  futureDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const inputDate = new Date(control.value);
      const today = new Date();
      if (isNaN(inputDate.getTime())) return null;

      inputDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      return inputDate < today ? { pastDate: true } : null;
    };
  }

  submitMeeting() {
    if (this.meetingForm.invalid) {
      this.snackBar.open('Please fill all required fields correctly', 'Close', { duration: 3000 });
      return;
    }

    const { title, date, time, duration, description, participants } = this.meetingForm.value;

    const meeting: Meeting = {
      title: title!,
      date: date!,
      time: time!,
      duration: duration!,
      description: description || '',
      participants: participants
        ? participants.split(',').map(email => email.trim())
        : [],
      createdBy: this.auth.currentUser?.email || 'unknown',
      transcript: '',
    };

    this.meetingService.addMeeting(meeting)
      .then(() => {
        this.snackBar.open('Meeting added successfully', 'Close', { duration: 3000 });
        this.meetingForm.reset();
        this.router.navigate(['/dashboard']);
      })
      .catch(error => {
        this.snackBar.open('Error adding meeting: ' + error.message, 'Close', { duration: 3000 });
      });
  }
}
