
import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AskAiComponent } from './ask-ai/ask-ai.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'signup', loadComponent: () => import('./auth/signup/signup.component').then(m => m.SignupComponent) },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  
  // Main dashboard redirects to workspaces
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./workspace-management/workspace-management.component').then(m => m.WorkspaceManagementComponent)
  },

  // Workspace routes
  {
    path: 'workspace/:id/kanban',
    canActivate: [AuthGuard],
    loadComponent: () => import('./workspace-view/workspace-view.component').then(m => m.WorkspaceViewComponent)
  },
  {
    path: 'workspace/:id/dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./workspace-view/workspace-view.component').then(m => m.WorkspaceViewComponent)
  },

  // Legacy meeting routes (kept for backward compatibility)
  {
    path: 'upload-meeting-file',
    canActivate: [AuthGuard],
    loadComponent: () => import('./upload-meeting-file/upload-meeting-file.component').then(m => m.UploadMeetingFileComponent)
  },
  {
    path: 'upload-meeting',
    loadComponent: () => import('./upload-meeting/upload-meeting.component').then(m => m.UploadMeetingComponent),
  },
  { path: 'ask-ai', component: AskAiComponent },
  {
    path: 'list-meeting-files',
    canActivate: [AuthGuard],
    loadComponent: () => import('./list-meeting-files/list-meeting-files.component').then(m => m.ListMeetingFilesComponent)
  },
  {
    path: 'meetings',
    canActivate: [AuthGuard],
    loadComponent: () => import('./meetings/meeting-list.component').then(m => m.MeetingListComponent)
  },
  {
    path: 'add-meeting',
    canActivate: [AuthGuard],
    loadComponent: () => import('./meetings/add-meeting.component').then(m => m.AddMeetingComponent)
  },
  {
    path: 'edit-meeting/:id',
    canActivate: [AuthGuard],
    loadComponent: () => import('./meetings/edit-meeting.component').then(m => m.EditMeetingComponent)
  },

  { path: '**', redirectTo: 'dashboard' }
];
