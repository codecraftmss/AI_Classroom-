import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import FileUploadBox from '../../components/FileUploadBox';
import { assignmentAPI, submissionAPI } from '../../services/api';

const AssignmentDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchAssignment();
    }, [id]);

    const fetchAssignment = async () => {
        try {
            const assignmentRes = await assignmentAPI.getById(id);
            setAssignment(assignmentRes.data);

            // Check if already submitted
            const submissionsRes = await submissionAPI.getAll();
            const existingSubmission = submissionsRes.data.find(
                sub => sub.assignment === parseInt(id)
            );
            if (existingSubmission) {
                setSubmission(existingSubmission);
            }
        } catch (error) {
            console.error('Error fetching assignment:', error);
            setError('Failed to load assignment');
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (file) => {
        setSelectedFile(file);
        setError('');
    };

    const handleSubmit = async () => {
        if (!selectedFile) {
            setError('Please select a file to submit');
            return;
        }

        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);

            await assignmentAPI.submit(id, formData);
            setSuccess('Assignment submitted successfully!');

            // Refresh to show submission
            setTimeout(() => {
                fetchAssignment();
                setSelectedFile(null);
            }, 1500);
        } catch (err) {
            console.error('Submission error:', err);
            setError(err.response?.data?.error || 'Failed to submit assignment');
        } finally {
            setSubmitting(false);
        }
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
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading assignment...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!assignment) {
        return (
            <DashboardLayout>
                <div className="card text-center py-16">
                    <div className="text-6xl mb-4">❌</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Assignment Not Found</h3>
                    <p className="text-gray-600 mb-6">This assignment doesn't exist or you don't have access to it</p>
                    <button onClick={() => navigate('/student/assignments')} className="btn-primary">
                        Back to Assignments
                    </button>
                </div>
            </DashboardLayout>
        );
    }

    const daysUntilDue = getDaysUntilDue(assignment.due_date);
    const isOverdue = daysUntilDue < 0;
    const isDueSoon = daysUntilDue <= 3 && daysUntilDue >= 0;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/student/assignments')}
                        className="flex items-center text-gray-600 hover:text-gray-900"
                    >
                        <span className="mr-2">←</span>
                        Back to Assignments
                    </button>

                    {submission && (
                        <button
                            onClick={() => navigate(`/student/submissions/${submission.id}`)}
                            className="btn-secondary"
                        >
                            View Submission Details
                        </button>
                    )}
                </div>

                {/* Assignment Info Card */}
                <div className="card">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{assignment.title}</h1>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span className="flex items-center">
                                    <span className="mr-2">👨‍🏫</span>
                                    {assignment.created_by?.first_name} {assignment.created_by?.last_name}
                                </span>
                                <span className="flex items-center">
                                    <span className="mr-2">📅</span>
                                    Created: {formatDate(assignment.created_at)}
                                </span>
                            </div>
                        </div>

                        {submission ? (
                            <span className="badge badge-success text-lg">
                                ✓ Submitted
                            </span>
                        ) : isOverdue ? (
                            <span className="badge badge-danger text-lg">
                                ⚠️ Overdue
                            </span>
                        ) : isDueSoon ? (
                            <span className="badge badge-warning text-lg">
                                ⏰ Due Soon
                            </span>
                        ) : (
                            <span className="badge badge-info text-lg">
                                📌 Pending
                            </span>
                        )}
                    </div>

                    {/* Due Date Alert */}
                    <div className={`p-4 rounded-xl mb-6 ${isOverdue ? 'bg-red-50 border border-red-200' :
                            isDueSoon ? 'bg-orange-50 border border-orange-200' :
                                'bg-blue-50 border border-blue-200'
                        }`}>
                        <div className="flex items-center">
                            <span className="text-2xl mr-3">
                                {isOverdue ? '⚠️' : isDueSoon ? '⏰' : '📅'}
                            </span>
                            <div>
                                <p className={`font-semibold ${isOverdue ? 'text-red-900' :
                                        isDueSoon ? 'text-orange-900' :
                                            'text-blue-900'
                                    }`}>
                                    {isOverdue ? 'This assignment is overdue!' :
                                        isDueSoon ? `Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}!` :
                                            `Due in ${daysUntilDue} days`}
                                </p>
                                <p className={`text-sm ${isOverdue ? 'text-red-700' :
                                        isDueSoon ? 'text-orange-700' :
                                            'text-blue-700'
                                    }`}>
                                    Deadline: {formatDate(assignment.due_date)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
                    </div>

                    {/* Requirements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-xl">
                            <h4 className="font-semibold text-gray-900 mb-2">📎 Allowed File Types</h4>
                            <div className="flex flex-wrap gap-2">
                                {assignment.allowed_file_types?.map((type, index) => (
                                    <span key={index} className="px-3 py-1 bg-white rounded-lg text-sm font-medium text-gray-700 border border-gray-200">
                                        .{type}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-xl">
                            <h4 className="font-semibold text-gray-900 mb-2">📏 Maximum File Size</h4>
                            <p className="text-gray-700">{formatFileSize(assignment.max_file_size || 10485760)}</p>
                        </div>
                    </div>
                </div>

                {/* Submission Section */}
                {submission ? (
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Your Submission</h2>
                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                            <div className="flex items-start space-x-3">
                                <span className="text-2xl">✅</span>
                                <div className="flex-1">
                                    <p className="font-semibold text-green-900 mb-1">Submitted Successfully</p>
                                    <p className="text-sm text-green-700 mb-2">
                                        Submitted on {formatDate(submission.created_at)}
                                    </p>
                                    <div className="flex items-center space-x-4 text-sm">
                                        <span className="text-gray-700">
                                            📄 {submission.file_name}
                                        </span>
                                        <span className="text-gray-600">
                                            {formatFileSize(submission.file_size)}
                                        </span>
                                        {submission.grade && (
                                            <span className="font-bold text-primary-600">
                                                Grade: {submission.grade}%
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <button
                                onClick={() => navigate(`/student/submissions/${submission.id}`)}
                                className="btn-primary"
                            >
                                View Full Submission Details →
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Submit Your Work</h2>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                                <p className="text-sm text-red-600">⚠️ {error}</p>
                            </div>
                        )}

                        {success && (
                            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl">
                                <p className="text-sm text-green-600">✅ {success}</p>
                            </div>
                        )}

                        <FileUploadBox
                            onFileSelect={handleFileSelect}
                            acceptedTypes={assignment.allowed_file_types}
                            maxSize={assignment.max_file_size || 10485760}
                        />

                        {selectedFile && (
                            <div className="mt-6">
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="btn-primary w-full"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Assignment'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AssignmentDetail;
