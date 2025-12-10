import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { assignmentAPI, submissionAPI } from '../../services/api';

const AssignmentsList = () => {
    const [assignments, setAssignments] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, submitted

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [assignmentsRes, submissionsRes] = await Promise.all([
                assignmentAPI.getAll(),
                submissionAPI.getAll()
            ]);
            // Ensure we always have arrays
            const assignmentsData = Array.isArray(assignmentsRes.data) ? assignmentsRes.data : [];
            const submissionsData = Array.isArray(submissionsRes.data) ? submissionsRes.data : [];
            setAssignments(assignmentsData);
            setSubmissions(submissionsData);
        } catch (error) {
            console.error('Error fetching data:', error);
            setAssignments([]);
            setSubmissions([]);
        } finally {
            setLoading(false);
        }
    };

    const isSubmitted = (assignmentId) => {
        return submissions.some(sub => sub.assignment === assignmentId);
    };

    const getSubmission = (assignmentId) => {
        return submissions.find(sub => sub.assignment === assignmentId);
    };

    const getDaysUntilDue = (dueDate) => {
        const now = new Date();
        const due = new Date(dueDate);
        const diffTime = due - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const filteredAssignments = assignments.filter(assignment => {
        if (filter === 'pending') return !isSubmitted(assignment.id);
        if (filter === 'submitted') return isSubmitted(assignment.id);
        return true;
    });

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading assignments...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
                        <p className="text-gray-600 mt-1">View and submit your assignments</p>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex space-x-2 bg-white rounded-xl p-1 shadow-sm">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'all'
                                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            All ({assignments.length})
                        </button>
                        <button
                            onClick={() => setFilter('pending')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'pending'
                                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            Pending ({assignments.filter(a => !isSubmitted(a.id)).length})
                        </button>
                        <button
                            onClick={() => setFilter('submitted')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'submitted'
                                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            Submitted ({submissions.length})
                        </button>
                    </div>
                </div>

                {/* Assignments Grid */}
                {filteredAssignments.length === 0 ? (
                    <div className="card text-center py-16">
                        <div className="text-6xl mb-4">📝</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {filter === 'pending' ? 'No Pending Assignments' :
                                filter === 'submitted' ? 'No Submitted Assignments' :
                                    'No Assignments Yet'}
                        </h3>
                        <p className="text-gray-600">
                            {filter === 'all' ? 'Check back later for new assignments' :
                                filter === 'pending' ? 'Great job! You\'re all caught up' :
                                    'Submit some assignments to see them here'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredAssignments.map((assignment) => {
                            const submitted = isSubmitted(assignment.id);
                            const submission = getSubmission(assignment.id);
                            const daysUntilDue = getDaysUntilDue(assignment.due_date);
                            const isOverdue = daysUntilDue < 0;
                            const isDueSoon = daysUntilDue <= 3 && daysUntilDue >= 0;

                            return (
                                <Link
                                    key={assignment.id}
                                    to={`/student/assignments/${assignment.id}`}
                                    className="card hover:scale-105 transition-transform duration-200 group"
                                >
                                    {/* Status Badge */}
                                    <div className="flex items-center justify-between mb-4">
                                        {submitted ? (
                                            <span className="badge badge-success">
                                                ✓ Submitted
                                            </span>
                                        ) : isOverdue ? (
                                            <span className="badge badge-danger">
                                                ⚠️ Overdue
                                            </span>
                                        ) : isDueSoon ? (
                                            <span className="badge badge-warning">
                                                ⏰ Due Soon
                                            </span>
                                        ) : (
                                            <span className="badge badge-info">
                                                📌 Pending
                                            </span>
                                        )}

                                        {submission?.grade && (
                                            <span className="text-lg font-bold text-primary-600">
                                                {submission.grade}%
                                            </span>
                                        )}
                                    </div>

                                    {/* Assignment Info */}
                                    <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                                        {assignment.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                        {assignment.description}
                                    </p>

                                    {/* Meta Info */}
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center text-gray-600">
                                            <span className="mr-2">👨‍🏫</span>
                                            <span>
                                                {assignment.created_by?.first_name} {assignment.created_by?.last_name}
                                            </span>
                                        </div>
                                        <div className="flex items-center text-gray-600">
                                            <span className="mr-2">📅</span>
                                            <span className={isOverdue ? 'text-red-600 font-medium' : isDueSoon ? 'text-orange-600 font-medium' : ''}>
                                                Due: {formatDate(assignment.due_date)}
                                            </span>
                                        </div>
                                        {submitted && submission && (
                                            <div className="flex items-center text-gray-600">
                                                <span className="mr-2">📤</span>
                                                <span>Submitted: {formatDate(submission.created_at)}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Button */}
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        <button className="w-full btn-primary text-sm">
                                            {submitted ? 'View Submission' : 'Submit Assignment'} →
                                        </button>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AssignmentsList;
