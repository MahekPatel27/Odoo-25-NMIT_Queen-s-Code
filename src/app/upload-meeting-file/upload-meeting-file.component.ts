import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, doc, setDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-upload-meeting-file',
  templateUrl: './upload-meeting-file.component.html',
  styleUrls: ['./upload-meeting-file.component.scss'],
   imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatSnackBarModule
  ]
})
export class UploadMeetingFileComponent {
  selectedFileBase64: string | null = null;
  fileName: string | null = null;
  isUploading = false;

  constructor(
    private firestore: Firestore,
     private auth: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    this.fileName = file.name;

    const reader = new FileReader();
    reader.onload = () => {
      this.selectedFileBase64 = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async uploadFile() {
    if (!this.selectedFileBase64 || !this.fileName) {
      this.snackBar.open('No file selected', 'Close', { duration: 3000 });
      return;
    }
 const user = this.auth.currentUser;
  if (!user) {
    this.snackBar.open('User not authenticated', 'Close', { duration: 3000 });
    return;
  }
    this.isUploading = true;
    try {
      const fileDoc = doc(this.firestore, 'meeting_files', Date.now().toString());
      await setDoc(fileDoc, {
        fileName: this.fileName,
        base64: this.selectedFileBase64,
        uploadedAt: new Date(),
          uid: user.uid  
      });

      this.snackBar.open('File uploaded successfully!', 'Close', { duration: 3000 });
      this.router.navigate(['/dashboard']);
    } catch (error) {
      console.error('Upload failed:', error);
      this.snackBar.open('Upload failed. Please check console.', 'Close', { duration: 4000 });
    } finally {
      this.isUploading = false;
    }
  }
}
