import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Notification } from '../models/meeting.model';
import { WorkspaceService } from './workspace.service';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private auth = inject(Auth);
  private workspaceService = inject(WorkspaceService);
  
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);

  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor() {
    this.loadNotifications();
  }

  private loadNotifications(): void {
    this.workspaceService.getNotifications().subscribe(notifications => {
      this.notificationsSubject.next(notifications);
      const unreadCount = notifications.filter(n => !n.read).length;
      this.unreadCountSubject.next(unreadCount);
    });
  }

  async markAsRead(notificationId: string): Promise<void> {
    await this.workspaceService.markNotificationAsRead(notificationId);
    this.loadNotifications(); // Reload to update counts
  }

  async markAllAsRead(): Promise<void> {
    await this.workspaceService.markAllNotificationsAsRead();
    this.loadNotifications(); // Reload to update counts
  }

  getNotifications(): Observable<Notification[]> {
    return this.notifications$;
  }

  getUnreadCount(): Observable<number> {
    return this.unreadCount$;
  }

  // Show browser notification if permission is granted
  async showBrowserNotification(title: string, options?: NotificationOptions): Promise<void> {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, options);
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(title, options);
      }
    }
  }

  // Request notification permission
  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }
}

