import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import AIAssistant from './pages/student/AIAssistant';
import AssignmentsList from './pages/student/AssignmentsList';
import AssignmentDetail from './pages/student/AssignmentDetail';
import SubmissionsList from './pages/student/SubmissionsList';
import SubmissionDetail from './pages/student/SubmissionDetail';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user?.role !== requiredRole) {
        const redirectPath = user?.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard';
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuthStore();

    if (isAuthenticated) {
        const redirectPath = user?.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard';
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <PublicRoute>
                            <Register />
                        </PublicRoute>
                    }
                />

                {/* Student Routes */}
                <Route
                    path="/student/dashboard"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/student/assignments"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <AssignmentsList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/student/assignments/:id"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <AssignmentDetail />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/student/submissions"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <SubmissionsList />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/student/submissions/:id"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <SubmissionDetail />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/student/ai-assistant"
                    element={
                        <ProtectedRoute requiredRole="STUDENT">
                            <AIAssistant />
                        </ProtectedRoute>
                    }
                />

                {/* Teacher Routes - Placeholder for now */}
                <Route
                    path="/teacher/dashboard"
                    element={
                        <ProtectedRoute requiredRole="TEACHER">
                            <div className="flex items-center justify-center h-screen">
                                <div className="text-center">
                                    <h1 className="text-3xl font-bold mb-4">Teacher Dashboard</h1>
                                    <p className="text-gray-600">Coming soon...</p>
                                </div>
                            </div>
                        </ProtectedRoute>
                    }
                />

                {/* Default Route */}
                <Route path="/" element={<Navigate to="/login" replace />} />

                {/* 404 Route */}
                <Route
                    path="*"
                    element={
                        <div className="flex items-center justify-center h-screen bg-slate-50">
                            <div className="text-center">
                                <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                                <p className="text-xl text-gray-600 mb-6">Page not found</p>
                                <a href="/" className="btn-primary">
                                    Go Home
                                </a>
                            </div>
                        </div>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
