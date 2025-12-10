import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import VoiceAssistantPanel from '../../components/VoiceAssistantPanel';
import AiFeedbackPanel from '../../components/AiFeedbackPanel';
import { submissionAPI } from '../../services/api';

const AIAssistant = () => {
    const [submissions, setSubmissions] = useState([]);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            const response = await submissionAPI.getAll();
            const submissionsWithAnalysis = response.data.filter(s => s.ai_analysis);
            setSubmissions(submissionsWithAnalysis);

            if (submissionsWithAnalysis.length > 0) {
                handleSelectSubmission(submissionsWithAnalysis[0]);
            }
        } catch (error) {
            console.error('Error fetching submissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectSubmission = async (submission) => {
        setSelectedSubmission(submission);

        if (submission.ai_analysis) {
            setAnalysis(submission.ai_analysis);
        } else {
            try {
                const response = await submissionAPI.getAnalysis(submission.id);
                setAnalysis(response.data);
            } catch (error) {
                console.error('Error fetching analysis:', error);
                setAnalysis(null);
            }
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading AI Assistant...</p>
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
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Assistant</h1>
                    <p className="text-gray-600">Get intelligent feedback and voice assistance for your submissions</p>
                </div>

                {submissions.length === 0 ? (
                    <div className="card text-center py-16">
                        <div className="text-6xl mb-4">🤖</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Analyzed Submissions Yet</h3>
                        <p className="text-gray-600 mb-6">
                            Submit an assignment and run AI analysis to use the AI Assistant
                        </p>
                        <a href="/student/assignments" className="btn-primary">
                            Go to Assignments
                        </a>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Submission Selector */}
                        <div className="lg:col-span-1">
                            <div className="card sticky top-24">
                                <h3 className="font-semibold text-gray-900 mb-4">Select Submission</h3>
                                <div className="space-y-2">
                                    {submissions.map((submission) => (
                                        <button
                                            key={submission.id}
                                            onClick={() => handleSelectSubmission(submission)}
                                            className={`w-full text-left p-3 rounded-xl transition-all ${selectedSubmission?.id === submission.id
                                                    ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                                                }`}
                                        >
                                            <div className="font-medium mb-1 truncate">
                                                {submission.assignment_details?.title || 'Assignment'}
                                            </div>
                                            <div className={`text-xs ${selectedSubmission?.id === submission.id ? 'text-white/80' : 'text-gray-500'
                                                }`}>
                                                {submission.file_name}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Voice Assistant */}
                            <VoiceAssistantPanel feedback={analysis} />

                            {/* AI Feedback */}
                            <AiFeedbackPanel analysis={analysis} />
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AIAssistant;
