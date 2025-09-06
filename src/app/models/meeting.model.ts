export interface Task {
  id?: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  dueDate: Date;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  workspaceId: string;
  meetingId?: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

export interface Workspace {
  id?: string;
  name: string;
  description: string;
  createdBy: string;
  members: string[];
  createdAt: Date;
  color?: string;
}

export interface Notification {
  id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'task_assigned' | 'task_completed' | 'meeting_created' | 'general';
  read: boolean;
  createdAt: Date;
  taskId?: string;
  meetingId?: string;
}

export interface Meeting {
  id?: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  description: string;
  participants: string[];
  createdBy: string;
  transcript: string;
  tasks?: Task[];
  workspaceId: string;
  summary?: string;
  actionItems?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDashboard {
  workspaceId: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  completionPercentage: number;
  recentActivity: Activity[];
}

export interface Activity {
  id?: string;
  type: 'task_created' | 'task_updated' | 'task_completed' | 'meeting_created';
  description: string;
  userId: string;
  userName: string;
  timestamp: Date;
  taskId?: string;
  meetingId?: string;
}
