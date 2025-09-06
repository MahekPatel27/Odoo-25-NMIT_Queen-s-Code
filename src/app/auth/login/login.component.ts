import { Component, OnInit } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { Auth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from '@angular/fire/auth';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
  ],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
  template: `
    <div class="container">
      <mat-card class="login-card" @fadeIn>
        <h2>Login</h2>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="fill" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" />
            <mat-error *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
              Please enter a valid email
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill" class="full-width">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" />
            <mat-error *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
              Password is required
            </mat-error>
          </mat-form-field>

          <button mat-raised-button color="primary" type="submit" [disabled]="loginForm.invalid">
            Login
          </button>
        </form>

        <button mat-stroked-button color="primary" type="button" (click)="loginWithGoogle()" class="google-login-btn">
          <mat-icon svgIcon="google"></mat-icon> Continue with Google
        </button>

        <p class="links">
          <a routerLink="/forgot-password">Forgot Password?</a> |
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
    .login-card {
      width: 100%;
      max-width: 400px;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
      color: #333;
      background-color: #fff;
      transition: transform 0.3s ease;
    }
    .login-card:hover {
      transform: scale(1.03);
      box-shadow: 0 25px 50px rgba(0,0,0,0.3);
    }
    h2 {
      text-align: center;
      margin-bottom: 1.5rem;
      font-weight: 700;
      color: #5a2a83;
      letter-spacing: 1.2px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 1.2rem;
    }
    button {
      width: 100%;
      padding: 0.7rem;
      font-size: 1.1rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      transition: background-color 0.3s ease;
    }
    button:hover:not(:disabled) {
      background-color: #4b1d6b;
    }
    .links {
      margin-top: 1rem;
      text-align: center;
      font-size: 0.9rem;
      color: #555;
    }
    .links a {
      color: #764ba2;
      text-decoration: none;
      font-weight: 600;
      transition: color 0.3s ease;
    }
    .links a:hover {
      color: #667eea;
      text-decoration: underline;
    }
    .google-login-btn {
      margin-top: 1rem;
      margin-bottom: 1rem;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
    }
  `]
})
export class LoginComponent implements OnInit {

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
  });
ngOnInit(): void {
  onAuthStateChanged(this.auth, (user: any) => {
    if (user) {
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    }
  });
}


constructor(private auth: Auth, private router: Router, private snackBar: MatSnackBar) {}
loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  signInWithPopup(this.auth, provider)
    .then(() => this.router.navigate(['/dashboard']))
    .catch(error => {
      console.error('Google login error:', error);
      let message = 'Google login failed.';

      if (error.code === 'auth/popup-closed-by-user') {
        message = 'Google login popup was closed before completing.';
      } else if (error.code === 'auth/cancelled-popup-request') {
        message = 'Cancelled because another popup is already open.';
      }

      this.snackBar.open(message, 'Close', { duration: 3000 });
    });
}

  onSubmit() {
  if (this.loginForm.invalid) return;

  const { email, password } = this.loginForm.value;
  signInWithEmailAndPassword(this.auth, email!, password!)
    .then(() => this.router.navigate(['/dashboard']))
    .catch(error => {
      console.error('Login error:', error);
      let message = 'An error occurred during login.';

      if (error.code === 'auth/user-not-found') {
        message = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Invalid email address.';
      }

      this.snackBar.open(message, 'Close', { duration: 3000 });
    });
}

}
