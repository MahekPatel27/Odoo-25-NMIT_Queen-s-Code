// import { Component, Input } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatDatepickerModule } from '@angular/material/datepicker';
// import { MatNativeDateModule } from '@angular/material/core';
// import { MatButtonModule } from '@angular/material/button';
// import { MeetingService } from '../services/meeting.service';

// @Component({
//   selector: 'app-assign-task',
//   standalone: true,
//   imports: [
//     CommonModule,
//     FormsModule,
//     MatFormFieldModule,
//     MatInputModule,
//     MatDatepickerModule,
//     MatNativeDateModule,
//     MatButtonModule,
//   ],
//   template: `
//     <div class="p-4 border rounded-xl shadow-md bg-white mt-4">
//       <h3 class="text-lg font-semibold mb-3">Assign Task</h3>

//       <mat-form-field class="w-full mb-3" appearance="outline">
//         <mat-label>Task Description</mat-label>
//         <input matInput [(ngModel)]="taskDescription" placeholder="Enter action item" />
//       </mat-form-field>

//       <mat-form-field class="w-full mb-3" appearance="outline">
//         <mat-label>Deadline</mat-label>
//         <input matInput [matDatepicker]="picker" [(ngModel)]="dueDate" />
//         <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
//         <mat-datepicker #picker></mat-datepicker>
//       </mat-form-field>

//       <button mat-raised-button color="primary" (click)="assignTask()" [disabled]="!taskDescription || !dueDate">
//         Save Task
//       </button>
//     </div>
//   `,
// })
// export class AssignTaskComponent {
//   @Input() meetingId = '';
//   taskDescription = '';
//   dueDate: Date | null = null;

//   constructor(private meetingService: MeetingService) {}

//   assignTask() {
//     if (!this.meetingId || !this.taskDescription || !this.dueDate) return;
//     this.meetingService.addTaskToMeeting(this.meetingId, {
//       task: this.taskDescription,
//       dueDate: this.dueDate,
//       completed: false,
//     });
//     this.taskDescription = '';
//     this.dueDate = null;
//     alert('✅ Task assigned!');
//   }
// }
