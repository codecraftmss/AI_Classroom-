# 📁 Complete Project Structure

```
ai-classroom/
│
├── 📄 README.md                          # Main project documentation
├── 📄 QUICKSTART.md                      # Quick start guide
├── 📄 IMPLEMENTATION_SUMMARY.md          # What's been built
├── 📄 .gitignore                         # Git ignore rules
├── 📄 setup.ps1                          # Automated setup script
│
├── 📁 backend/                           # Django Backend
│   ├── 📄 manage.py                      # Django management script
│   ├── 📄 requirements.txt               # Python dependencies
│   ├── 📄 README.md                      # Backend documentation
│   │
│   ├── 📁 ai_classroom_backend/          # Django Project
│   │   ├── 📄 __init__.py
│   │   ├── 📄 settings.py                # Django settings (CORS, JWT, DB)
│   │   ├── 📄 urls.py                    # Main URL configuration
│   │   ├── 📄 wsgi.py                    # WSGI config
│   │   └── 📄 asgi.py                    # ASGI config
│   │
│   ├── 📁 assignments_app/               # Main Application
│   │   ├── 📄 __init__.py
│   │   ├── 📄 apps.py                    # App configuration
│   │   ├── 📄 models.py                  # Database models (6 models)
│   │   ├── 📄 serializers.py             # DRF serializers
│   │   ├── 📄 views.py                   # API views and viewsets
│   │   ├── 📄 urls.py                    # App URL routing
│   │   ├── 📄 admin.py                   # Admin panel config
│   │   │
│   │   ├── 📁 ai/                        # AI Modules
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 text_extraction.py     # PDF, DOCX, PPTX extraction
│   │   │   ├── 📄 analysis.py            # NLP analysis engine
│   │   │   └── 📄 similarity.py          # Plagiarism detection
│   │   │
│   │   └── 📁 migrations/                # Database migrations
│   │       └── 📄 __init__.py
│   │
│   └── 📁 media/                         # Uploaded files
│       └── 📁 submissions/               # Student submissions
│
└── 📁 frontend/                          # React Frontend
    ├── 📄 package.json                   # Node dependencies
    ├── 📄 vite.config.js                 # Vite configuration
    ├── 📄 tailwind.config.js             # Tailwind CSS config
    ├── 📄 postcss.config.js              # PostCSS config
    ├── 📄 index.html                     # HTML entry point
    ├── 📄 README.md                      # Frontend documentation
    │
    └── 📁 src/                           # Source code
        ├── 📄 main.jsx                   # React entry point
        ├── 📄 App.jsx                    # Main app with routing
        │
        ├── 📁 components/                # Reusable Components
        │   ├── 📁 Layout/
        │   │   ├── 📄 Sidebar.jsx        # Navigation sidebar
        │   │   ├── 📄 Topbar.jsx         # Top navigation bar
        │   │   └── 📄 DashboardLayout.jsx # Layout wrapper
        │   │
        │   ├── 📄 DashboardCard.jsx      # Stat card component
        │   ├── 📄 FileUploadBox.jsx      # Drag-and-drop upload
        │   ├── 📄 AiFeedbackPanel.jsx    # AI results display
        │   ├── 📄 VoiceAssistantPanel.jsx # Voice features
        │   └── 📄 SimilarityBadge.jsx    # Similarity indicator
        │
        ├── 📁 pages/                     # Page Components
        │   ├── 📄 Login.jsx              # Login page
        │   ├── 📄 Register.jsx           # Registration page
        │   │
        │   ├── 📁 student/               # Student Pages
        │   │   ├── 📄 StudentDashboard.jsx # Student dashboard
        │   │   └── 📄 AIAssistant.jsx    # AI voice assistant
        │   │
        │   └── 📁 teacher/               # Teacher Pages
        │       └── (to be implemented)
        │
        ├── 📁 services/                  # API Services
        │   ├── 📄 api.js                 # Axios API client
        │   └── 📄 voiceAssistant.js      # Web Speech API
        │
        ├── 📁 store/                     # State Management
        │   └── 📄 authStore.js           # Zustand auth store
        │
        ├── 📁 hooks/                     # Custom React Hooks
        │   └── (empty - for future use)
        │
        └── 📁 styles/                    # Global Styles
            └── 📄 index.css              # Tailwind + custom CSS
```

## 📊 File Statistics

### Backend
- **Total Files**: 15
  - Python files: 12
  - Configuration: 3

### Frontend
- **Total Files**: 17
  - JSX components: 10
  - Services: 2
  - Configuration: 5

### Documentation
- **Total Files**: 5
  - README files: 4
  - Scripts: 1

### **Grand Total: 37 files**

## 🎯 Key Directories Explained

### Backend

#### `ai_classroom_backend/`
Django project configuration with settings for:
- Database (SQLite)
- CORS (for React frontend)
- JWT authentication
- File uploads
- REST Framework

#### `assignments_app/`
Main application containing:
- **Models**: User, Assignment, Submission, AiAnalysis, SimilarityResult, Review
- **Views**: API endpoints for all operations
- **Serializers**: Data transformation for API
- **Admin**: Django admin panel configuration

#### `assignments_app/ai/`
AI modules for:
- **Text Extraction**: PDF, DOCX, PPTX, images
- **Analysis**: Spelling, grammar, formatting, wording, code
- **Similarity**: TF-IDF cosine similarity

### Frontend

#### `src/components/`
Reusable UI components:
- **Layout**: Sidebar, Topbar, DashboardLayout
- **Cards**: DashboardCard for stats
- **Upload**: FileUploadBox with drag-and-drop
- **AI**: AiFeedbackPanel, VoiceAssistantPanel
- **Badges**: SimilarityBadge

#### `src/pages/`
Page components organized by role:
- **Auth**: Login, Register
- **Student**: Dashboard, AI Assistant, (more to add)
- **Teacher**: (to be implemented)

#### `src/services/`
API and utility services:
- **api.js**: Axios client with interceptors
- **voiceAssistant.js**: Web Speech API wrapper

#### `src/store/`
State management:
- **authStore.js**: Zustand store for authentication

## 🔗 How Files Connect

### Authentication Flow
```
Login.jsx → api.js → Django views.py → authStore.js → App.jsx (routing)
```

### File Upload Flow
```
FileUploadBox.jsx → api.js → Django views.py → models.py (Submission)
```

### AI Analysis Flow
```
Student submits → API call → views.py → ai/text_extraction.py → 
ai/analysis.py → models.py (AiAnalysis) → AiFeedbackPanel.jsx
```

### Voice Assistant Flow
```
AIAssistant.jsx → VoiceAssistantPanel.jsx → voiceAssistant.js → 
Web Speech API (browser)
```

## 📦 Dependencies

### Backend (requirements.txt)
- Django 4.2.7
- djangorestframework 3.14.0
- djangorestframework-simplejwt 5.3.0
- django-cors-headers 4.3.0
- PyPDF2 3.0.1
- python-docx 1.1.0
- python-pptx 0.6.23
- textblob 0.17.1
- spacy 3.7.2
- scikit-learn 1.3.2

### Frontend (package.json)
- react 18.2.0
- react-dom 18.2.0
- react-router-dom 6.20.0
- axios 1.6.2
- zustand 4.4.7
- tailwindcss 3.3.6
- vite 5.0.8

## 🎨 Design System

### Colors (Tailwind Config)
- **Primary**: Purple shades (#8b5cf6)
- **Accent**: Pink shades (#d946ef)
- **Success**: Green
- **Warning**: Yellow
- **Danger**: Red

### Components (CSS Classes)
- `.btn-primary` - Gradient button
- `.btn-secondary` - Outlined button
- `.card` - White card with shadow
- `.input-field` - Form input
- `.badge` - Status badge
- `.gradient-bg` - Purple-pink gradient
- `.gradient-text` - Gradient text

## 🚀 Entry Points

### Backend
```bash
python manage.py runserver
→ Starts Django at http://localhost:8000
→ API at http://localhost:8000/api/
→ Admin at http://localhost:8000/admin/
```

### Frontend
```bash
npm run dev
→ Starts Vite at http://localhost:3000
→ Proxies API calls to backend
```

## 📝 Configuration Files

### Backend
- `settings.py` - Django configuration
- `requirements.txt` - Python packages
- `manage.py` - Django CLI

### Frontend
- `vite.config.js` - Dev server + proxy
- `tailwind.config.js` - Design tokens
- `postcss.config.js` - CSS processing
- `package.json` - Node packages

## 🔐 Security

### Backend
- JWT tokens in HTTP headers
- CORS whitelist
- File type validation
- Size limits
- SQL injection protection (ORM)

### Frontend
- Token storage in localStorage
- Axios interceptors
- Protected routes
- Role-based access
- XSS prevention

---

This structure provides a **clean, scalable foundation** for the AI Classroom system! 🎓
