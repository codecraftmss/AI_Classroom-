# AI Classroom Frontend

React + Vite + Tailwind CSS frontend for the AI-powered assignment management system.

## Features

- **Modern UI/UX**: Beautiful, responsive design with Tailwind CSS
- **Role-Based Access**: Separate dashboards for students and teachers
- **File Upload**: Drag-and-drop file upload with validation
- **AI Feedback**: Visual display of AI analysis results
- **Voice Assistant**: Web Speech API integration for audio feedback
- **Real-time Updates**: Live status tracking for assignments and submissions

## Tech Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **Zustand**: Lightweight state management
- **Axios**: HTTP client for API calls
- **Web Speech API**: Browser-native voice synthesis

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

The Vite config already includes proxy settings for the Django backend.
Make sure the backend is running on `http://localhost:8000`.

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── Layout/          # Layout components (Sidebar, Topbar)
│   │   ├── DashboardCard.jsx
│   │   ├── FileUploadBox.jsx
│   │   ├── AiFeedbackPanel.jsx
│   │   ├── VoiceAssistantPanel.jsx
│   │   └── SimilarityBadge.jsx
│   ├── pages/               # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── student/         # Student pages
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── AIAssistant.jsx
│   │   └── teacher/         # Teacher pages (to be implemented)
│   ├── services/            # API and utility services
│   │   ├── api.js           # Axios API client
│   │   └── voiceAssistant.js # Web Speech API wrapper
│   ├── store/               # State management
│   │   └── authStore.js     # Zustand auth store
│   ├── styles/              # Global styles
│   │   └── index.css        # Tailwind + custom CSS
│   ├── App.jsx              # Main app component with routing
│   └── main.jsx             # React entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Available Routes

### Public Routes
- `/login` - Login page
- `/register` - Registration page

### Student Routes
- `/student/dashboard` - Student dashboard
- `/student/assignments` - View assignments (to be implemented)
- `/student/submissions` - View submissions (to be implemented)
- `/student/ai-assistant` - AI voice assistant

### Teacher Routes
- `/teacher/dashboard` - Teacher dashboard (to be implemented)
- `/teacher/assignments` - Manage assignments (to be implemented)
- `/teacher/submissions` - Review submissions (to be implemented)

## Key Features

### Authentication
- JWT-based authentication
- Role-based access control (Student/Teacher)
- Persistent login with Zustand + localStorage

### File Upload
- Drag-and-drop interface
- File type validation
- Size limit checking (10MB default)
- Visual feedback

### AI Feedback
- Score visualization with color coding
- Issue categorization by severity
- Actionable suggestions
- Word count and document stats

### Voice Assistant
- Text-to-speech for feedback
- Interactive Q&A
- Quick question buttons
- Browser-native Web Speech API

## Customization

### Colors
Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  primary: { ... },  // Purple shades
  accent: { ... },   // Pink shades
}
```

### API Endpoint
Edit `src/services/api.js` to change the backend URL:

```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Web Speech API support required for voice features
- ES6+ JavaScript support required

## Development Tips

- Use React DevTools for debugging
- Check browser console for API errors
- Ensure backend is running before starting frontend
- Use `npm run lint` to check code quality

## TODO

- Implement remaining student pages (assignments list, submission detail)
- Implement all teacher pages
- Add real-time notifications
- Enhance voice assistant with more AI capabilities
- Add dark mode support
- Implement file preview for submissions
- Add progress tracking animations
