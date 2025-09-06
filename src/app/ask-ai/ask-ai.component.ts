import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ActivatedRoute } from '@angular/router';
import { MeetingService } from '../services/meeting.service';
import { Task } from '../models/meeting.model';

@Component({
  selector: 'app-ask-ai',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './ask-ai.component.html',
  styleUrls: ['./ask-ai.component.scss']
})
export class AskAiComponent implements OnInit {
  @Input() transcript: string = '';
  form: FormGroup;
  taskForm: FormGroup;
  answer = '';
  loading = false;
  meetingId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private meetingService: MeetingService
  ) {
    this.form = this.fb.group({
      question: ['', Validators.required]
    });

    this.taskForm = this.fb.group({
      task: ['', Validators.required],
      assignedTo: ['', Validators.required],
      dueDate: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.meetingId = this.route.snapshot.paramMap.get('id');
  }

  submit() {
    const question = this.form.value.question?.trim();
    if (!question || !this.transcript) return;

    this.loading = true;
    this.answer = '';

    this.http.post<any>('http://localhost:3000/ask-ai', {
      transcript: this.transcript,
      question: question
    }).subscribe({
      next: (res) => {
        this.answer = res.answer || 'No answer received.';
        this.loading = false;
      },
      error: (err) => {
        alert('Failed to get answer from AI: ' + (err.error?.error || err.message));
        this.loading = false;
      }
    });
  }

  async assignTask() {
    if (!this.meetingId || this.taskForm.invalid) return;

    const { task, assignedTo, dueDate } = this.taskForm.value;

    const newTask: Task = {
      task,
      assignedTo,
      dueDate: new Date(dueDate).toISOString(),
      status: 'pending'
    };
  try {
    this.meetingService.assignTask(this.meetingId, newTask);
    console.log('Task added successfully');
  } catch (err: any) {
    console.error('Error adding task:', err);
  }
}

}
