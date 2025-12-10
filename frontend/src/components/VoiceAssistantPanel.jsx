import { useState, useEffect } from 'react';
import voiceAssistant from '../services/voiceAssistant';

const VoiceAssistantPanel = ({ feedback }) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');

    useEffect(() => {
        setIsSupported(voiceAssistant.isSupported);
    }, []);

    const handleReadAloud = async () => {
        if (!feedback) {
            alert('No feedback available to read');
            return;
        }

        try {
            setIsSpeaking(true);
            await voiceAssistant.speakFeedback(feedback);
            setIsSpeaking(false);
        } catch (error) {
            console.error('Error speaking:', error);
            setIsSpeaking(false);
            alert('Error reading feedback aloud');
        }
    };

    const handleStop = () => {
        voiceAssistant.stop();
        setIsSpeaking(false);
    };

    const handleAskQuestion = () => {
        if (!question.trim()) {
            alert('Please enter a question');
            return;
        }

        // Simple Q&A logic - can be enhanced with actual AI
        const lowerQuestion = question.toLowerCase();
        let response = '';

        if (lowerQuestion.includes('score') || lowerQuestion.includes('grade')) {
            response = `Your overall score is ${feedback?.overall_score || 0} out of 100. `;
            if (feedback?.overall_score >= 80) {
                response += 'Great job! Keep up the excellent work.';
            } else if (feedback?.overall_score >= 60) {
                response += 'Good effort! There is room for improvement.';
            } else {
                response += 'You need to work on improving your submission quality.';
            }
        } else if (lowerQuestion.includes('spelling')) {
            response = `Your spelling score is ${feedback?.spelling_score || 0}. ${feedback?.spelling_score < 70
                    ? 'Please review and correct spelling errors.'
                    : 'Your spelling is good!'
                }`;
        } else if (lowerQuestion.includes('grammar')) {
            response = `Your grammar score is ${feedback?.grammar_score || 0}. ${feedback?.grammar_score < 70
                    ? 'Consider improving sentence structure and grammar.'
                    : 'Your grammar is well done!'
                }`;
        } else if (lowerQuestion.includes('improve') || lowerQuestion.includes('suggestion')) {
            const suggestions = feedback?.suggestions_json || [];
            if (suggestions.length > 0) {
                response = 'Here are some suggestions: ' + suggestions.map(s => s.suggestion).join('. ');
            } else {
                response = 'No specific suggestions available at this time.';
            }
        } else if (lowerQuestion.includes('issue') || lowerQuestion.includes('problem')) {
            const issues = feedback?.issues_json || [];
            response = `You have ${issues.length} issues to address. ${issues.length > 0 ? 'The main issues are: ' + issues.slice(0, 3).map(i => i.message).join('. ') : ''
                }`;
        } else {
            response = 'I can help you understand your feedback. Try asking about your score, spelling, grammar, issues, or suggestions for improvement.';
        }

        setAnswer(response);

        // Optionally speak the answer
        if (isSupported) {
            voiceAssistant.speak(response);
        }
    };

    if (!isSupported) {
        return (
            <div className="card text-center py-8">
                <div className="text-6xl mb-4">🔇</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Voice Assistant Not Supported
                </h3>
                <p className="text-gray-600">
                    Your browser doesn't support the Web Speech API
                </p>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center text-white text-2xl">
                    🤖
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-900">AI Voice Assistant</h3>
                    <p className="text-sm text-gray-600">Ask questions about your feedback</p>
                </div>
            </div>

            {/* Read Aloud Section */}
            <div className="mb-6 p-4 bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl border border-primary-100">
                <h4 className="font-semibold text-gray-900 mb-3">📢 Listen to Your Feedback</h4>
                <p className="text-sm text-gray-600 mb-4">
                    Click the button below to have your AI feedback read aloud
                </p>
                <div className="flex space-x-3">
                    {!isSpeaking ? (
                        <button
                            onClick={handleReadAloud}
                            disabled={!feedback}
                            className="btn-primary flex items-center space-x-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                            </svg>
                            <span>Read Feedback Aloud</span>
                        </button>
                    ) : (
                        <button
                            onClick={handleStop}
                            className="btn-secondary flex items-center space-x-2 bg-red-500 text-white border-red-500 hover:bg-red-600"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                            </svg>
                            <span>Stop Speaking</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Q&A Section */}
            <div className="border-t border-gray-200 pt-6">
                <h4 className="font-semibold text-gray-900 mb-3">💬 Ask a Question</h4>
                <div className="space-y-3">
                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask about your score, spelling, grammar, issues, or suggestions..."
                        className="input-field resize-none h-24"
                    />
                    <button
                        onClick={handleAskQuestion}
                        className="btn-primary w-full"
                    >
                        Ask Question
                    </button>
                </div>

                {answer && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <div className="flex items-start space-x-3">
                            <span className="text-2xl">🤖</span>
                            <div className="flex-1">
                                <p className="font-medium text-blue-900 mb-1">AI Assistant:</p>
                                <p className="text-sm text-blue-800">{answer}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Questions */}
            <div className="mt-6 border-t border-gray-200 pt-6">
                <h4 className="font-semibold text-gray-900 mb-3">Quick Questions</h4>
                <div className="flex flex-wrap gap-2">
                    {[
                        'What is my score?',
                        'How is my spelling?',
                        'What can I improve?',
                        'What issues were found?'
                    ].map((q) => (
                        <button
                            key={q}
                            onClick={() => {
                                setQuestion(q);
                                setTimeout(() => handleAskQuestion(), 100);
                            }}
                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-lg transition-colors"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VoiceAssistantPanel;
