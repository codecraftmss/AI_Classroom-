import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import SimilarityBadge from '../../components/SimilarityBadge';
import { submissionAPI } from '../../services/api';

const SubmissionsList = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, graded, pending, analyzed

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            const response = await submissionAPI.getAll();
            // Ensure we always have an array
            const data = Array.isArray(response.data) ? response.data : [];
            setSubmissions(data);
        } catch (error) {
            console.error('Error fetching submissions:', error);
            setSubmissions([]); // Set empty array on error
        } finally {
            setLoading(false);
        }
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

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getStatusBadge = (submission) => {
        if (submission.grade !== null) {
            return <span className="badge badge-success">✓ Graded</span>;
        } else if (submission.ai_analysis) {
            return <span className="badge badge-info">🤖 Analyzed</span>;
        } else {
            return <span className="badge badge-warning">⏳ Pending Review</span>;
        }
    };

    const filteredSubmissions = submissions.filter(submission => {
        if (filter === 'graded') return submission.grade !== null;
        if (filter === 'pending') return submission.grade === null;
        if (filter === 'analyzed') return submission.ai_analysis !== null;
        return true;
    });

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading submissions...</p>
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
                        <h1 className="text-3xl font-bold text-gray-900">My Submissions</h1>
                        <p className="text-gray-600 mt-1">Track your submitted assignments and grades</p>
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
                            All ({submissions.length})
                        </button>
                        <button
                            onClick={() => setFilter('graded')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'graded'
                                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            Graded ({submissions.filter(s => s.grade !== null).length})
                        </button>
                        <button
                            onClick={() => setFilter('analyzed')}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'analyzed'
                                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            AI Analyzed ({submissions.filter(s => s.ai_analysis).length})
                        </button>
                    </div>
                </div>

                {/* Submissions List */}
                {filteredSubmissions.length === 0 ? (
                    <div className="card text-center py-16">
                        <div className="text-6xl mb-4">📤</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {filter === 'all' ? 'No Submissions Yet' :
                                filter === 'graded' ? 'No Graded Submissions' :
                                    'No AI Analyzed Submissions'}
                        </h3>
                        <p className="text-gray-600 mb-6">
                            {filter === 'all' ? 'Submit some assignments to see them here' :
                                'Check back later for updates'}
                        </p>
                        <Link to="/student/assignments" className="btn-primary">
                            View Assignments
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredSubmissions.map((submission) => (
                            <Link
                                key={submission.id}
                                to={`/student/submissions/${submission.id}`}
                                className="card hover:shadow-lg transition-all group"
                            >
                                <div className="flex items-start justify-between">
                                    {/* Left Side - Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                {submission.assignment_details?.title || 'Assignment'}
                                            </h3>
                                            {getStatusBadge(submission)}
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500 mb-1">File</p>
                                                <p className="font-medium text-gray-900 truncate">
                                                    📄 {submission.file_name}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500 mb-1">Size</p>
                                                <p className="font-medium text-gray-900">
                                                    {formatFileSize(submission.file_size)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500 mb-1">Submitted</p>
                                                <p className="font-medium text-gray-900">
                                                    {formatDate(submission.created_at)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-500 mb-1">Status</p>
                                                <p className="font-medium text-gray-900 capitalize">
                                                    {submission.status.replace('_', ' ')}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Additional Info Row */}
                                        <div className="mt-4 flex items-center space-x-6">
                                            {submission.ai_analysis && (
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-sm text-gray-600">AI Score:</span>
                                                    <span className={`font-bold ${submission.ai_analysis.overall_score >= 80 ? 'text-green-600' :
                                                        submission.ai_analysis.overall_score >= 60 ? 'text-yellow-600' :
                                                            'text-red-600'
                                                        }`}>
                                                        {submission.ai_analysis.overall_score}/100
                                                    </span>
                                                </div>
                                            )}

                                            {submission.similarity_result && (
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-sm text-gray-600">Similarity:</span>
                                                    <SimilarityBadge
                                                        percentage={submission.similarity_result.similarity_percentage}
                                                        level={submission.similarity_result.similarity_level}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Side - Grade */}
                                    {submission.grade !== null && (
                                        <div className="ml-6 text-center">
                                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shadow-lg">
                                                <div>
                                                    <div className="text-2xl font-bold">{submission.grade}</div>
                                                    <div className="text-xs">/ 100</div>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-2">Final Grade</p>
                                        </div>
                                    )}
                                </div>

                                {/* View Details Button */}
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                            {submission.ai_analysis && (
                                                <span className="flex items-center">
                                                    <span className="mr-1">🤖</span>
                                                    AI Feedback Available
                                                </span>
                                            )}
                                            {submission.review_count > 0 && (
                                                <span className="flex items-center">
                                                    <span className="mr-1">💬</span>
                                                    {submission.review_count} Review{submission.review_count !== 1 ? 's' : ''}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
                                            View Details →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SubmissionsList;
