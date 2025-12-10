# 🚀 Quick Start Guide

## Automated Setup (Recommended)

### Windows
```powershell
# Run the setup script
.\setup.ps1
```

This will automatically:
- Check Python and Node.js installations
- Set up Python virtual environment
- Install all backend dependencies
- Run database migrations
- Install all frontend dependencies
- Prompt for superuser creation

## Manual Setup

### Backend

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate virtual environment (Windows)
venv\Scripts\activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Run migrations
python manage.py makemigrations
python manage.py migrate

# 6. Create superuser
python manage.py createsuperuser

# 7. Start server
python manage.py runserver
```

### Frontend

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

## Running the Application

### Option 1: Two Terminals

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate  # Windows
python manage.py runserver
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Option 2: Using the Run Script

Create a `run.ps1` file:
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\Activate.ps1; python manage.py runserver"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
```

Then run:
```powershell
.\run.ps1
```

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin

## First Steps

### 1. Create Test Accounts

**Student Account:**
- Go to http://localhost:3000/register
- Select "Student" role
- Fill in details
- Register

**Teacher Account:**
- Go to http://localhost:3000/register
- Select "Teacher" role
- Fill in details
- Register

### 2. Create an Assignment (Teacher)

1. Login as teacher
2. Go to Dashboard → Assignments
3. Click "Create Assignment"
4. Fill in:
   - Title: "Python Programming Assignment"
   - Description: "Submit your Python code"
   - Due Date: (select a future date)
   - Allowed file types: pdf, py, docx
5. Click "Create"

### 3. Submit Assignment (Student)

1. Login as student
2. Go to Dashboard → Assignments
3. Select the assignment
4. Upload a file (PDF, DOCX, or code file)
5. Click "Submit"

### 4. Run AI Analysis

1. After submission, click "Run AI Analysis"
2. Wait for analysis to complete
3. View feedback scores and suggestions

### 5. Use Voice Assistant

1. Go to AI Assistant page
2. Select your submission
3. Click "Read Feedback Aloud"
4. Ask questions about your feedback

### 6. Review Submission (Teacher)

1. Login as teacher
2. Go to Assignment → Submissions
3. View student submission
4. Check AI analysis
5. Add comments and grade
6. Approve/Reject

## Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
# Kill the process using port 8000
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Or run on different port:
python manage.py runserver 8001
```

**Database errors:**
```bash
# Delete db.sqlite3 and re-run migrations
rm db.sqlite3
python manage.py makemigrations
python manage.py migrate
```

**Module not found:**
```bash
# Ensure virtual environment is activated
venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Issues

**Port 3000 already in use:**
```bash
# The Vite dev server will automatically try port 3001
# Or kill the process:
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**npm install fails:**
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**API connection errors:**
- Ensure backend is running on port 8000
- Check CORS settings in backend/ai_classroom_backend/settings.py
- Verify proxy settings in frontend/vite.config.js

## Testing the System

### Test AI Analysis

1. Create a test document with intentional errors:
   - Spelling mistakes
   - Grammar issues
   - Poor formatting
2. Submit as student
3. Run AI analysis
4. Verify feedback is accurate

### Test Similarity Detection

1. Create 2+ student accounts
2. Submit similar documents
3. As teacher, run "Compute Similarity"
4. Check similarity percentages

### Test Voice Assistant

1. Submit and analyze an assignment
2. Go to AI Assistant
3. Test "Read Aloud" feature
4. Try asking questions
5. Use quick question buttons

## Development Tips

### Backend Development

```bash
# Create new app
python manage.py startapp app_name

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Shell
python manage.py shell
```

### Frontend Development

```bash
# Install new package
npm install package-name

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Next Steps

1. ✅ Complete the setup
2. ✅ Create test accounts
3. ✅ Test core features
4. 📝 Implement remaining pages (assignments list, submission detail)
5. 👨‍🏫 Complete teacher dashboard
6. 🎨 Customize UI/UX to your preference
7. 🚀 Deploy to production

## Need Help?

- Check the main README.md
- Review backend/README.md for API details
- Review frontend/README.md for component details
- Open an issue on GitHub

---

**Happy Coding! 🎓**
