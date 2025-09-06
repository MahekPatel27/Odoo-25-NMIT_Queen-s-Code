// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { sendPasswordResetEmail } from 'firebase/auth';
@Injectable({ providedIn: 'root' })
export class AuthService {
  isGoogleLoginInProgress = false;

  constructor(private auth: Auth, private router: Router) {}

  signup(email: string, password: string): Promise<any> {
    return createUserWithEmailAndPassword(this.auth, email, password);
  }
resetPassword(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }
  async loginWithGoogle(): Promise<void> {
    if (this.isGoogleLoginInProgress) return;
    this.isGoogleLoginInProgress = true;

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(this.auth, provider);
      console.log('Google login successful:', result.user);
      await this.router.navigate(['/dashboard']);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('User closed the Google sign-in popup.');
      } else if (error.code === 'auth/cancelled-popup-request') {
        console.log('Popup request was cancelled because another popup is already open.');
      } else {
        console.error('Google login error:', error);
      }
    } finally {
      this.isGoogleLoginInProgress = false;
    }
  }
}
