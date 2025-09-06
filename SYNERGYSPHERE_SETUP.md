# SynergySphere MVP - Setup Instructions

## Overview
SynergySphere is an AI-powered meeting tracker and project management system that extends the original AI Meeting Tracker with advanced features including:

- **Kanban-style task boards** with drag-and-drop functionality
- **Project dashboards** with progress visualization
- **Real-time notifications** and updates
- **Workspace management** for team collaboration
- **Auto-task creation** from meeting action items
- **Responsive design** for mobile and desktop

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project with Firestore enabled
- OpenAI API key (optional, for enhanced AI features)

## Installation

### 1. Backend Setup

```bash
cd ai-meeting-backend
npm install
```

Create a `.env` file in the `ai-meeting-backend` directory:

```env
PORT=3000
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Frontend Setup

```bash
cd ..
npm install
```

### 3. Firebase Configuration

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Enable Authentication (Email/Password)
4. Update `src/environments/environment.ts` with your Firebase config:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
  }
};
```

### 4. Firestore Security Rules

Update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /meetings/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
    }
    
    match /meeting_files/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
    }
    
    // Workspace access for members
    match /workspaces/{document} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.createdBy || 
         request.auth.uid in resource.data.members);
    }
    
    // Task access for workspace members
    match /tasks/{document} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.assignedTo || 
         request.auth.uid == resource.data.assignedBy ||
         request.auth.uid in get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.members);
    }
    
    // Notifications for the user
    match /notifications/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Activities for workspace members
    match /activities/{document} {
      allow read, write: if request.auth != null && 
        request.auth.uid in get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.members;
    }
  }
}
```

## Running the Application

### 1. Start the Backend Server

```bash
cd ai-meeting-backend
npm start
```

The backend will run on `http://localhost:3000`

### 2. Start the Frontend Development Server

```bash
cd ..
ng serve
```

The frontend will run on `http://localhost:4200`

## Features Overview

### Workspace Management
- Create and manage multiple workspaces
- Add team members to workspaces
- Color-coded workspace organization

### Kanban Task Board
- Drag-and-drop task management
- Three columns: To Do, In Progress, Done
- Task assignment and priority levels
- Due date tracking with overdue indicators

### Project Dashboard
- Visual progress tracking
- Task distribution charts
- Completion percentage metrics
- Recent activity feed

### AI Meeting Integration
- Upload meeting transcripts (.txt files)
- AI-powered summary generation
- Automatic action item extraction
- Auto-creation of tasks from action items

### Real-time Notifications
- In-app notification panel
- Browser notifications (with permission)
- Real-time updates via Socket.io

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface

## API Endpoints

### Backend Endpoints

- `POST /upload-meeting` - Upload and process meeting transcript
- `POST /ask-ai` - Ask questions about meeting content
- `POST /create-tasks-from-action-items` - Create tasks from action items
- `GET /health` - Health check endpoint

### Socket.io Events

- `meeting_processed` - When a meeting is processed
- `tasks_created` - When new tasks are created
- `join_workspace` - Join a workspace for real-time updates
- `leave_workspace` - Leave a workspace

## Development

### Project Structure

```
ai-meeting-tracker/
├── src/app/
│   ├── kanban-board/          # Kanban board component
│   ├── project-dashboard/     # Project dashboard component
│   ├── workspace-management/  # Workspace management
│   ├── workspace-view/        # Workspace view container
│   ├── notification-panel/    # Notification system
│   ├── services/              # Angular services
│   └── models/                # TypeScript interfaces
├── ai-meeting-backend/        # Node.js backend
│   ├── server.mjs            # Main server file
│   └── package.json          # Backend dependencies
└── README.md
```

### Key Technologies

- **Frontend**: Angular 19, Angular Material, CDK Drag & Drop
- **Backend**: Node.js, Express, Socket.io
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **AI**: OpenAI GPT-4 (optional)

## Troubleshooting

### Common Issues

1. **Firebase connection errors**: Check your Firebase configuration
2. **CORS errors**: Ensure backend is running on port 3000
3. **Socket.io connection issues**: Check network connectivity
4. **Build errors**: Run `npm install` in both frontend and backend directories

### Debug Mode

Enable debug logging by setting `console.log` statements in the browser console or backend logs.

## Production Deployment

### Frontend (Angular)
```bash
ng build --configuration production
```

### Backend (Node.js)
```bash
cd ai-meeting-backend
npm install --production
```

### Environment Variables
Set production environment variables for:
- Firebase configuration
- OpenAI API key
- Port configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please check the troubleshooting section or create an issue in the repository.

