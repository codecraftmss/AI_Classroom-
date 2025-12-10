# 🧪 Quick Testing Guide

## Prerequisites
- Backend running on http://localhost:8000
- Frontend running on http://localhost:3001 (or 3000)
- Admin account created (admin/admin123)

---

## 📝 Step-by-Step Testing

### Step 1: Create a Test Assignment (As Admin)

1. Go to **http://localhost:8000/admin/**
2. Login with:
   - Username: `admin`
   - Password: `admin123`

3. Click **"Assignments"** → **"Add Assignment"**
4. Fill in:
   - **Title**: Python Programming Assignment
   - **Description**: Submit your Python code with proper documentation
   - **Created by**: admin (select from dropdown)
   - **Due date**: (select a future date, e.g., tomorrow)
   - **Allowed file types**: `["pdf", "py", "docx", "txt"]`
   - **Max file size**: `10485760` (10MB)

5. Click **"Save"**

---

### Step 2: Register a Student Account

1. Go to **http://localhost:3001/register**
2. Fill in:
   - **First Name**: John
   - **Last Name**: Doe
   - **Username**: johndoe
   - **Email**: john@student.com
   - **Password**: Password123
   - **Confirm Password**: Password123
   - **Role**: Student (should be selected by default)

3. Click **"Create Account"**
4. You should be redirected to the student dashboard

---

### Step 3: View Assignments

1. From the dashboard, click **"View Assignments"** or navigate to `/student/assignments`
2. You should see the assignment you created
3. Notice the status badge (should show "Pending")
4. Click on the assignment card

---

### Step 4: Submit an Assignment

1. On the assignment detail page, you'll see:
   - Assignment title and description
   - Due date alert
   - Allowed file types
   - File upload area

2. **Create a test file**:
   - Create a simple text file named `test.txt`
   - Add some content with intentional errors:
     ```
     This is a test submision with some speling mistakes.
     The grammer is not very good in this sentance.
     ```

3. **Upload the file**:
   - Drag and drop the file OR click to browse
   - You should see the file name and size
   - Click **"Submit Assignment"**

4. Wait for success message
5. You should see "Submitted Successfully" status

---

### Step 5: View Submissions

1. Navigate to **"My Submissions"** (`/student/submissions`)
2. You should see your submitted assignment
3. Notice:
   - File name and size
   - Submission date
   - Status badge
   - No AI score yet (not analyzed)

4. Click on the submission

---

### Step 6: Run AI Analysis

1. On the submission detail page, click **"🤖 Run AI Analysis"**
2. Wait for the analysis to complete (may take a few seconds)
3. The page will refresh and show:
   - **Overall Score** (e.g., 65/100)
   - **Score Breakdown**:
     - Spelling score
     - Grammar score
     - Formatting score
     - Wording score
   - **Issues Found** (with severity levels)
   - **Suggestions** for improvement

---

### Step 7: Use Voice Assistant

1. On the same page, scroll to the **"AI Voice Assistant"** panel
2. Click **"Read Feedback Aloud"**
3. Your browser should read the feedback using text-to-speech
4. Try the **Quick Questions**:
   - "What is my score?"
   - "How is my spelling?"
   - "What can I improve?"

5. Or type your own question in the text area

---

### Step 8: Test Filtering

1. Go back to **Assignments List** (`/student/assignments`)
2. Test the filter tabs:
   - **All** - shows all assignments
   - **Pending** - shows unsubmitted assignments
   - **Submitted** - shows submitted assignments

3. Go to **Submissions List** (`/student/submissions`)
4. Test the filter tabs:
   - **All** - shows all submissions
   - **Graded** - shows graded submissions
   - **AI Analyzed** - shows analyzed submissions

---

### Step 9: Test Navigation

1. Click on the **Sidebar** links:
   - Dashboard
   - Assignments
   - My Submissions
   - AI Assistant

2. Test the **Back** buttons on detail pages

3. Test the **Topbar**:
   - Search bar (visual only for now)
   - Notification icon
   - User profile dropdown

---

### Step 10: Test AI Assistant Page

1. Navigate to **"AI Assistant"** from the sidebar
2. Select your submission from the list
3. View the AI feedback
4. Use the voice assistant features
5. Ask questions about your feedback

---

## ✅ Expected Results

### Dashboard
- ✅ Shows correct statistics
- ✅ Displays upcoming assignments
- ✅ Quick action links work

### Assignments
- ✅ List shows all assignments
- ✅ Filters work correctly
- ✅ Status badges are accurate
- ✅ Detail page shows all info
- ✅ File upload works
- ✅ Submission succeeds

### Submissions
- ✅ List shows all submissions
- ✅ Filters work correctly
- ✅ AI analysis runs successfully
- ✅ Feedback displays correctly
- ✅ Voice assistant works
- ✅ Scores are calculated

### Voice Assistant
- ✅ Text-to-speech works
- ✅ Q&A responds correctly
- ✅ Quick questions work
- ✅ Can stop/pause speech

---

## 🐛 Common Issues & Solutions

### Issue: "Registration failed"
**Solution**: Backend CORS is already fixed. Make sure backend is running.

### Issue: "Failed to load assignments"
**Solution**: 
1. Check if backend is running
2. Create an assignment in admin panel first
3. Check browser console for errors

### Issue: "File upload fails"
**Solution**:
1. Check file size (max 10MB)
2. Check file type (must be in allowed types)
3. Check browser console for errors

### Issue: "AI analysis fails"
**Solution**:
1. Make sure the file has text content
2. Check backend logs for errors
3. Try with a simple text file first

### Issue: "Voice doesn't work"
**Solution**:
1. Check browser compatibility (Chrome/Edge recommended)
2. Allow microphone permissions if prompted
3. Check browser console for errors

---

## 📊 Test Checklist

- [ ] Register student account
- [ ] Login successfully
- [ ] View dashboard
- [ ] Browse assignments
- [ ] Filter assignments
- [ ] View assignment detail
- [ ] Upload file
- [ ] Submit assignment
- [ ] View submissions list
- [ ] Filter submissions
- [ ] View submission detail
- [ ] Run AI analysis
- [ ] View AI feedback
- [ ] Use voice assistant
- [ ] Ask questions
- [ ] Test navigation
- [ ] Test all sidebar links
- [ ] Logout and login again

---

## 🎯 Advanced Testing

### Test Multiple Submissions
1. Create 2-3 more assignments in admin
2. Submit different file types (PDF, DOCX, TXT)
3. Run AI analysis on each
4. Compare scores

### Test Similarity Detection
1. Create 2 student accounts
2. Submit similar content
3. Check similarity scores (backend feature)

### Test Edge Cases
1. Try uploading a very large file (should fail)
2. Try uploading wrong file type (should fail)
3. Try submitting after deadline (should still work but show overdue)
4. Try accessing other student's submissions (should fail)

---

## 📸 Screenshots to Verify

Take screenshots of:
1. ✅ Dashboard with stats
2. ✅ Assignments list
3. ✅ Assignment detail page
4. ✅ File upload interface
5. ✅ Submissions list
6. ✅ AI feedback panel
7. ✅ Voice assistant panel
8. ✅ Similarity badge

---

## 🎉 Success!

If all tests pass, you have a fully functional AI Classroom system for students!

**Next Steps:**
- Implement teacher pages
- Add more AI features
- Deploy to production

---

**Happy Testing! 🚀**
