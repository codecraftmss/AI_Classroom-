import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import AiFeedbackPanel from '../../components/AiFeedbackPanel';
import VoiceAssistantPanel from '../../components/VoiceAssistantPanel';
import SimilarityBadge from '../../components/SimilarityBadge';
import { submissionAPI } from '../../services/api';

const SubmissionDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [similarity, setSimilarity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSubmission();
    }, [id]);

    const fetchSubmission = async () => {
        try {
            const submissionRes = await submissionAPI.getById(id);
            setSubmission(submissionRes.data);

            // Fetch analysis if exists
            if (submissionRes.data.ai_analysis) {
                setAnalysis(submissionRes.data.ai_analysis);
            }

            // Fetch similarity if exists
            if (submissionRes.data.similarity_result) {
                setSimilarity(submissionRes.data.similarity_result);
            }
        } catch (error) {
            console.error('Error fetching submission:', error);
            setError('Failed to load submission');
        } finally {
            setLoading(false);
        }
    };

    const handleRunAnalysis = async () => {
        setAnalyzing(true);
        setError('');

        try {
            await submissionAPI.analyze(id);
            // Fetch updated data
            await fetchSubmission();
        } catch (err) {
            console.error('Analysis error:', err);
            setError(err.response?.data?.error || 'Failed to run AI analysis');
        } finally {
            setAnalyzing(false);
        }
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
                        <p className="text-gray-600">Loading submission...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (!submission) {
        return (
            <DashboardLayout>
                <div className="card text-center py-16">
                    <div className="text-6xl mb-4">❌</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Submission Not Found</h3>
                    <p className="text-gray-600 mb-6">This submission doesn't exist or you don't have access to it</p>
                    <button onClick={() => navigate('/student/submissions')} className="btn-primary">
                        Back to Submissions
                    </button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/student/submissions')}
                        className="flex items-center text-gray-600 hover:text-gray-900"
                    >
                        <span className="mr-2">←</span>
                        Back to Submissions
                    </button>

                    {!analysis && (
                        <button
                            onClick={handleRunAnalysis}
                            disabled={analyzing}
                            className="btn-primary"
                        >
                            {analyzing ? 'Analyzing...' : '🤖 Run AI Analysis'}
                        </button>
                    )}
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                        <p className="text-sm text-red-600">⚠️ {error}</p>
                    </div>
                )}

                {/* Submission Info Card */}
                <div className="card">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {submission.assignment_details?.title || 'Submission Details'}
                            </h1>
                            <p className="text-gray-600">
                                Submitted on {formatDate(submission.created_at)}
                            </p>
                        </div>

                        {submission.grade !== null && (
                            <div className="text-center">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shadow-lg">
                                    <div>
                                        <div className="text-3xl font-bold">{submission.grade}</div>
                                        <div className="text-xs">/ 100</div>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 mt-2">Final Grade</p>
                            </div>
                        )}
                    </div>

                    {/* File Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="p-4 bg-gray-50 rounded-xl">
                            <h4 className="font-semibold text-gray-900 mb-2">📄 File Name</h4>
                            <p className="text-gray-700 truncate">{submission.file_name}</p>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-xl">
                            <h4 className="font-semibold text-gray-900 mb-2">📏 File Size</h4>
                            <p className="text-gray-700">{formatFileSize(submission.file_size)}</p>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-xl">
                            <h4 className="font-semibold text-gray-900 mb-2">📋 Status</h4>
                            <p className="text-gray-700 capitalize">{submission.status.replace('_', ' ')}</p>
                        </div>
                    </div>

                    {/* Similarity Result */}
                    {similarity && (
                        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-1">🔍 Similarity Check</h4>
                                    <p className="text-sm text-gray-600">
                                        Compared with {similarity.matched_submissions?.length || 0} other submission(s)
                                    </p>
                                </div>
                                <SimilarityBadge
                                    percentage={similarity.similarity_percentage}
                                    level={similarity.similarity_level}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* AI Analysis Section */}
                {analysis ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Analysis */}
                        <div className="lg:col-span-2">
                            <AiFeedbackPanel analysis={analysis} />
                        </div>

                        {/* Voice Assistant */}
                        <div className="lg:col-span-1">
                            <VoiceAssistantPanel feedback={analysis} />
                        </div>
                    </div>
                ) : (
                    <div className="card text-center py-12">
                        <div className="text-6xl mb-4">🤖</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            AI Analysis Not Available
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Run AI analysis to get detailed feedback on your submission
                        </p>
                        <button
                            onClick={handleRunAnalysis}
                            disabled={analyzing}
                            className="btn-primary"
                        >
                            {analyzing ? (
                                <>
                                    <div className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                    Analyzing...
                                </>
                            ) : (
                                '🤖 Run AI Analysis Now'
                            )}
                        </button>
                    </div>
                )}

                {/* Teacher Reviews */}
                {submission.reviews && submission.reviews.length > 0 && (
                    <div className="card">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            Teacher Reviews ({submission.reviews.length})
                        </h2>
                        <div className="space-y-4">
                            {submission.reviews.map((review, index) => (
                                <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                {review.reviewer?.first_name} {review.reviewer?.last_name}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {formatDate(review.created_at)}
                                            </p>
                                        </div>
                                        {review.final_grade && (
                                            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-lg font-semibold">
                                                {review.final_grade}/100
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-700 whitespace-pre-wrap">{review.comments}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SubmissionDetail;
