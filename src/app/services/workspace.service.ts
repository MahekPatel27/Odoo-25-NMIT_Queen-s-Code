import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, collectionData, doc, deleteDoc, updateDoc, getDoc, DocumentReference, CollectionReference, docData, query, where, orderBy } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Workspace, Task, Notification, ProjectDashboard, Activity } from '../models/meeting.model';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  private workspacesRef: CollectionReference;
  private tasksRef: CollectionReference;
  private notificationsRef: CollectionReference;
  private activitiesRef: CollectionReference;
  private auth = inject(Auth);

  constructor(private firestore: Firestore) {
    this.workspacesRef = collection(this.firestore, 'workspaces');
    this.tasksRef = collection(this.firestore, 'tasks');
    this.notificationsRef = collection(this.firestore, 'notifications');
    this.activitiesRef = collection(this.firestore, 'activities');
  }

  // Workspace Management
  async createWorkspace(workspace: Omit<Workspace, 'id' | 'createdAt'>): Promise<DocumentReference> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    return addDoc(this.workspacesRef, {
      ...workspace,
      createdBy: currentUser.uid,
      members: [currentUser.uid, ...workspace.members],
      createdAt: new Date()
    });
  }

  getWorkspaces(): Observable<Workspace[]> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const q = query(
      this.workspacesRef, 
      where('members', 'array-contains', currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Workspace[]>;
  }

  getWorkspaceById(id: string): Observable<Workspace | undefined> {
    const workspaceDocRef = doc(this.firestore, `workspaces/${id}`);
    return docData(workspaceDocRef, { idField: 'id' }) as Observable<Workspace | undefined>;
  }

  async updateWorkspace(id: string, workspace: Partial<Workspace>): Promise<void> {
    const workspaceDocRef = doc(this.firestore, `workspaces/${id}`);
    return updateDoc(workspaceDocRef, {
      ...workspace,
      updatedAt: new Date()
    });
  }

  async deleteWorkspace(id: string): Promise<void> {
    const workspaceDocRef = doc(this.firestore, `workspaces/${id}`);
    return deleteDoc(workspaceDocRef);
  }

  // Task Management
  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<DocumentReference> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const newTask = {
      ...task,
      assignedBy: currentUser.uid,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const taskRef = await addDoc(this.tasksRef, newTask);
    
    // Create notification for assigned user
    await this.createNotification({
      userId: task.assignedTo,
      title: 'New Task Assigned',
      message: `You have been assigned a new task: ${task.title}`,
      type: 'task_assigned',
      read: false,
      createdAt: new Date(),
      taskId: taskRef.id
    });

    // Create activity
    await this.createActivity({
      type: 'task_created',
      description: `Created task: ${task.title}`,
      userId: currentUser.uid,
      userName: currentUser.displayName || currentUser.email || 'Unknown User',
      timestamp: new Date(),
      taskId: taskRef.id
    });

    return taskRef;
  }

  getTasksByWorkspace(workspaceId: string): Observable<Task[]> {
    const q = query(
      this.tasksRef,
      where('workspaceId', '==', workspaceId),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Task[]>;
  }

  getTasksByUser(userId: string): Observable<Task[]> {
    const q = query(
      this.tasksRef,
      where('assignedTo', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Task[]>;
  }

  async updateTaskStatus(taskId: string, status: Task['status']): Promise<void> {
    const taskDocRef = doc(this.firestore, `tasks/${taskId}`);
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    await updateDoc(taskDocRef, {
      status,
      updatedAt: new Date()
    });

    // Create activity
    await this.createActivity({
      type: 'task_updated',
      description: `Updated task status to: ${status}`,
      userId: currentUser.uid,
      userName: currentUser.displayName || currentUser.email || 'Unknown User',
      timestamp: new Date(),
      taskId
    });

    // If task is completed, create notification
    if (status === 'done') {
      const taskDoc = await getDoc(taskDocRef);
      const taskData = taskDoc.data() as Task;
      
      await this.createNotification({
        userId: taskData.assignedBy,
        title: 'Task Completed',
        message: `Task "${taskData.title}" has been completed`,
        type: 'task_completed',
        read: false,
        createdAt: new Date(),
        taskId
      });

      await this.createActivity({
        type: 'task_completed',
        description: `Completed task: ${taskData.title}`,
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email || 'Unknown User',
        timestamp: new Date(),
        taskId
      });
    }
  }

  async updateTask(taskId: string, task: Partial<Task>): Promise<void> {
    const taskDocRef = doc(this.firestore, `tasks/${taskId}`);
    return updateDoc(taskDocRef, {
      ...task,
      updatedAt: new Date()
    });
  }

  async deleteTask(taskId: string): Promise<void> {
    const taskDocRef = doc(this.firestore, `tasks/${taskId}`);
    return deleteDoc(taskDocRef);
  }

  // Notification Management
  async createNotification(notification: Omit<Notification, 'id'>): Promise<DocumentReference> {
    return addDoc(this.notificationsRef, notification);
  }

  getNotifications(): Observable<Notification[]> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const q = query(
      this.notificationsRef,
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Notification[]>;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const notificationDocRef = doc(this.firestore, `notifications/${notificationId}`);
    return updateDoc(notificationDocRef, { read: true });
  }

  async markAllNotificationsAsRead(): Promise<void> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const notifications = await this.getNotifications().toPromise();
    if (notifications) {
      const unreadNotifications = notifications.filter(n => !n.read);
      const updatePromises = unreadNotifications.map(n => 
        updateDoc(doc(this.firestore, `notifications/${n.id}`), { read: true })
      );
      await Promise.all(updatePromises);
    }
  }

  // Activity Management
  async createActivity(activity: Omit<Activity, 'id'>): Promise<DocumentReference> {
    return addDoc(this.activitiesRef, activity);
  }

  getActivitiesByWorkspace(workspaceId: string): Observable<Activity[]> {
    const q = query(
      this.activitiesRef,
      where('workspaceId', '==', workspaceId),
      orderBy('timestamp', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Activity[]>;
  }

  // Dashboard Data
  async getProjectDashboard(workspaceId: string): Promise<ProjectDashboard> {
    const tasks = await this.getTasksByWorkspace(workspaceId).toPromise();
    const activities = await this.getActivitiesByWorkspace(workspaceId).toPromise();

    if (!tasks || !activities) {
      throw new Error('Failed to fetch dashboard data');
    }

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const todoTasks = tasks.filter(t => t.status === 'todo').length;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      workspaceId,
      totalTasks,
      completedTasks,
      inProgressTasks,
      todoTasks,
      completionPercentage,
      recentActivity: activities.slice(0, 10) // Last 10 activities
    };
  }

  // Auto-create tasks from meeting action items
  async createTasksFromActionItems(meetingId: string, workspaceId: string, actionItems: string[]): Promise<void> {
    const currentUser = this.auth.currentUser;
    if (!currentUser) throw new Error('User not authenticated');

    const taskPromises = actionItems.map(async (actionItem, index) => {
      const task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        title: actionItem,
        description: `Auto-generated from meeting action item`,
        assignedTo: currentUser.uid, // Default to meeting creator
        assignedBy: currentUser.uid,
        dueDate: new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)), // 7 days from now
        status: 'todo',
        priority: 'medium',
        workspaceId,
        meetingId,
        tags: ['auto-generated', 'meeting-action']
      };

      return this.createTask(task);
    });

    await Promise.all(taskPromises);
  }
}

