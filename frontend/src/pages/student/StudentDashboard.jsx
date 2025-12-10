import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import { dashboardAPI, assignmentAPI } from '../../services/api';

const StudentDashboard = () => {
    const [stats, setStats] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, assignmentsRes] = await Promise.all([
                dashboardAPI.getStats(),
                assignmentAPI.getAll()
            ]);

            setStats(statsRes.data);
            setAssignments(assignmentsRes.data.slice(0, 5)); // Show latest 5
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getDaysUntilDue = (dueDate) => {
        const now = new Date();
        const due = new Date(dueDate);
        const diffTime = due - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading dashboard...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                    <p className="text-gray-600">Welcome back! Here's your learning progress</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardCard
                        title="Total Assignments"
                        value={stats?.total_assignments || 0}
                        icon="📚"
                        color="primary"
                    />
                    <DashboardCard
                        title="Submitted"
                        value={stats?.submitted || 0}
                        icon="✅"
                        color="green"
                    />
                    <DashboardCard
                        title="Pending"
                        value={stats?.pending || 0}
                        icon="⏳"
                        color="orange"
                    />
                    <DashboardCard
                        title="Average Grade"
                        value={`${stats?.average_grade || 0}%`}
                        icon="⭐"
                        color="blue"
                    />
                </div>

                {/* Featured Banner */}
                <div className="gradient-bg rounded-2xl p-8 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold mb-2">Sharpen Your Skills With</h2>
                            <h3 className="text-3xl font-bold mb-4">Professional Online Courses</h3>
                            <p className="text-white/90 mb-6">
                                Continue your journey and achieve your learning goals
                            </p>
                            <Link to="/student/assignments" className="inline-block px-6 py-3 bg-white text-primary-600 rounded-xl font-semibold hover:shadow-lg transition-all">
                                View Assignments →
                            </Link>
                        </div>
                        <div className="hidden lg:block">
                            <div className="w-64 h-64 bg-white/10 rounded-full backdrop-blur-sm"></div>
                        </div>
                    </div>
                </div>

                {/* Upcoming Assignments */}
                <div className="card">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Upcoming Assignments</h2>
                        <Link to="/student/assignments" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                            See All →
                        </Link>
                    </div>

                    {assignments.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">📝</div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Assignments Yet</h3>
                            <p className="text-gray-600">Check back later for new assignments</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {assignments.map((assignment) => {
                                const daysUntilDue = getDaysUntilDue(assignment.due_date);
                                const isOverdue = daysUntilDue < 0;
                                const isDueSoon = daysUntilDue <= 3 && daysUntilDue >= 0;

                                return (
                                    <Link
                                        key={assignment.id}
                                        to={`/student/assignments/${assignment.id}`}
                                        className="block p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900 mb-1">{assignment.title}</h3>
                                                <p className="text-sm text-gray-600 line-clamp-1">{assignment.description}</p>
                                            </div>
                                            <div className="ml-4 text-right">
                                                <div className={`text-sm font-medium mb-1 ${isOverdue ? 'text-red-600' : isDueSoon ? 'text-orange-600' : 'text-gray-600'
                                                    }`}>
                                                    {isOverdue ? 'Overdue' : isDueSoon ? `Due in ${daysUntilDue} days` : formatDate(assignment.due_date)}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    By {assignment.created_by?.first_name} {assignment.created_by?.last_name}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link to="/student/assignments" className="card hover:scale-105 transition-transform">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center text-white text-3xl">
                                📝
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">View Assignments</h3>
                            <p className="text-sm text-gray-600">Browse and submit assignments</p>
                        </div>
                    </Link>

                    <Link to="/student/submissions" className="card hover:scale-105 transition-transform">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center text-white text-3xl">
                                📤
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">My Submissions</h3>
                            <p className="text-sm text-gray-600">Track your submitted work</p>
                        </div>
                    </Link>

                    <Link to="/student/ai-assistant" className="card hover:scale-105 transition-transform">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-3xl">
                                🤖
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">AI Assistant</h3>
                            <p className="text-sm text-gray-600">Get feedback and help</p>
                        </div>
                    </Link>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default StudentDashboard;
