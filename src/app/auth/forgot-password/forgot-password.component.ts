import { Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router,RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { trigger, style, animate, transition } from '@angular/animations';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    RouterModule,
  ],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
      transition(':leave', [
        animate('500ms ease-in', style({ opacity: 0, transform: 'translateY(20px)' })),
      ]),
    ]),
  ],
  template: `
    <div class="container" [@fadeInOut]>
      <mat-card>
        <h2>Reset Password</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="fill" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" placeholder="Enter your email" />
            <mat-error *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              Valid email is required
            </mat-error>
          </mat-form-field>

          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
            Send Reset Link
          </button>
        </form>
        <p class="links">
          <a routerLink="/login">Back to Login</a> |
          <a routerLink="/signup">Create Account</a>
        </p>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #667eea, #764ba2);
      padding: 1rem;
    }
    mat-card {
      width: 400px;
      padding: 2rem;
      border-radius: 15px;
      box-shadow: 0 15px 25px rgba(0,0,0,0.3);
      color: #fff;
      background: #3f51b5cc;
      transition: box-shadow 0.3s ease-in-out;
    }
    mat-card:hover {
      box-shadow: 0 20px 30px rgba(0,0,0,0.5);
    }
    h2 {
      text-align: center;
      margin-bottom: 1.5rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: #ffd700;
    }
    .full-width {
      width: 100%;
    }
    button {
      width: 100%;
      margin-top: 1rem;
      font-weight: 600;
      letter-spacing: 1.2px;
      transition: background-color 0.3s ease;
    }
    button:hover {
      background-color: #ffca28;
      color: #3f51b5;
    }
    .links {
      margin-top: 1rem;
      text-align: center;
      font-size: 0.9rem;
      color: #e0e0e0;
    }
    .links a {
      color: #ffd700;
      text-decoration: none;
      font-weight: 600;
      transition: color 0.3s ease;
    }
    .links a:hover {
      color: #ffca28;
      text-decoration: underline;
    }
  `]
})
export class ForgotPasswordComponent {
  form;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async onSubmit() {
    if (this.form.valid) {
      const email = this.form.value.email!;
      try {
        await this.auth.resetPassword(email);
        this.snackBar.open('Password reset email sent', 'Close', { duration: 3000 });
        this.router.navigate(['/login']);
      } catch (error) {
        this.snackBar.open('Failed to send reset email', 'Close', { duration: 3000 });
      }
    }
  }
}
