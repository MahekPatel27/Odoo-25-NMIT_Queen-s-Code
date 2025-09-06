// meeting.service.ts
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  doc,
  deleteDoc,
  updateDoc,
  getDoc,
  DocumentReference,
  CollectionReference,
  docData,
  arrayUnion,
  query,
  where
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Meeting, Task } from '../models/meeting.model';
import { Injectable } from '@angular/core';
import { inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { user } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class MeetingService {
  addTaskToMeeting(meetingId: string, arg1: { task: string; dueDate: Date; completed: boolean; }) {
    throw new Error('Method not implemented.');
  }
  private meetingsRef: CollectionReference;
  private meetingFilesRef: CollectionReference;
private auth = inject(Auth);

  constructor(private firestore: Firestore) {
    this.meetingsRef = collection(this.firestore, 'meetings');
    this.meetingFilesRef = collection(this.firestore, 'meeting_files');
  }

  async addMeeting(meeting: Meeting): Promise<DocumentReference> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    return addDoc(this.meetingsRef, {
      ...meeting,
      uid: currentUser.uid,           // ✅ store uid
      createdAt: new Date()
    });
  }

    getMeetings(): Observable<Meeting[]> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const q = query(this.meetingsRef, where('uid', '==', currentUser.uid));
    return collectionData(q, { idField: 'id' }) as Observable<Meeting[]>;
  }

  deleteMeeting(id: string): Promise<void> {
    const meetingDocRef = doc(this.firestore, `meetings/${id}`);
    return deleteDoc(meetingDocRef);
  }

  // ✅ Get uploaded meeting files (base64-based)
   getUploadedFiles(): Observable<any[]> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const q = query(this.meetingFilesRef, where('uid', '==', currentUser.uid));
    return collectionData(q, { idField: 'id' }) as Observable<any[]>;
  }
   getMeetingById(id: string): Observable<Meeting | undefined> {
    const meetingDocRef = doc(this.firestore, `meetings/${id}`);
    return docData(meetingDocRef, { idField: 'id' }) as Observable<Meeting | undefined>;
  }

  updateMeeting(id: string, meeting: Meeting): Promise<void> {
    const meetingDocRef = doc(this.firestore, `meetings/${id}`);
    return updateDoc(meetingDocRef, {
      title: meeting.title,
      date: meeting.date,
      time: meeting.time,
      duration: meeting.duration,
      description: meeting.description || '',
      participants: meeting.participants || [],

    });
  }
  assignTask(meetingId: string, task: Task): Promise<void> {
  const meetingRef = doc(this.firestore, 'meetings', meetingId);
  return updateDoc(meetingRef, {
    tasks: arrayUnion(task)
  });
}


}
