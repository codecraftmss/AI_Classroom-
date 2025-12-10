# AI Classroom Backend

Django REST Framework backend for the AI-powered assignment management system.

## Features

- **User Authentication**: JWT-based authentication with role support (Student/Teacher)
- **Assignment Management**: Teachers can create and manage assignments
- **File Upload**: Support for PDF, DOCX, PPTX, images, and more
- **AI Analysis**: 
  - Spelling and grammar checking
  - Formatting analysis
  - Wording quality assessment
  - Code quality detection
- **Plagiarism Detection**: TF-IDF based similarity checking
- **Review System**: Teachers can grade and provide feedback

## Setup Instructions

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt

# Download spaCy language model (optional, for advanced NLP)
python -m spacy download en_core_web_sm

# Download NLTK data (optional)
python -m nltk.downloader punkt stopwords
```

### 3. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create Superuser

```bash
python manage.py createsuperuser
```

### 5. Run Development Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login and get JWT tokens
- `GET /api/auth/me/` - Get current user info
- `POST /api/auth/token/refresh/` - Refresh access token

### Assignments
- `GET /api/assignments/` - List assignments
- `POST /api/assignments/` - Create assignment (teacher only)
- `GET /api/assignments/{id}/` - Get assignment details
- `GET /api/assignments/{id}/submissions/` - List submissions (teacher only)
- `POST /api/assignments/{id}/submit/` - Submit assignment (student only)

### Submissions
- `GET /api/submissions/` - List user's submissions
- `GET /api/submissions/{id}/` - Get submission details
- `POST /api/submissions/{id}/analyze/` - Run AI analysis
- `GET /api/submissions/{id}/analysis/` - Get AI analysis results
- `GET /api/submissions/{id}/similarity/` - Get similarity results
- `POST /api/submissions/{id}/review/` - Submit review (teacher only)

### Similarity
- `POST /api/assignments/{id}/similarity/` - Compute similarity for all submissions

### Dashboard
- `GET /api/dashboard/stats/` - Get dashboard statistics

## Environment Variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
```

## Project Structure

```
backend/
├── ai_classroom_backend/   # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── assignments_app/        # Main application
│   ├── ai/                 # AI modules
│   │   ├── text_extraction.py
│   │   ├── analysis.py
│   │   └── similarity.py
│   ├── migrations/
│   ├── models.py
│   ├── serializers.py
│   ├── views.py
│   ├── urls.py
│   └── admin.py
├── media/                  # Uploaded files
├── manage.py
└── requirements.txt
```

## Testing

Access the Django admin panel at `http://localhost:8000/admin/`

Use tools like Postman or curl to test API endpoints.

## Notes

- File uploads are limited to 10MB by default
- Supported file types: PDF, DOC, DOCX, PPT, PPTX, JPG, PNG, TXT
- OCR for handwritten images is not yet implemented (placeholder)
- AI analysis uses offline libraries (TextBlob, scikit-learn)
- For production, update SECRET_KEY and set DEBUG=False
