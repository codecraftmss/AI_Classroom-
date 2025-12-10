const AiFeedbackPanel = ({ analysis }) => {
    if (!analysis) {
        return (
            <div className="card text-center py-12">
                <div className="text-6xl mb-4">🤖</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No AI Analysis Available</h3>
                <p className="text-gray-600">Run AI analysis to see detailed feedback</p>
            </div>
        );
    }

    const {
        overall_score,
        spelling_score,
        grammar_score,
        formatting_score,
        wording_score,
        code_score,
        has_code,
        word_count,
        issues_json = [],
        suggestions_json = []
    } = analysis;

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getScoreBg = (score) => {
        if (score >= 80) return 'bg-green-100';
        if (score >= 60) return 'bg-yellow-100';
        return 'bg-red-100';
    };

    const ScoreCircle = ({ score, label }) => (
        <div className="flex flex-col items-center">
            <div className={`relative w-20 h-20 rounded-full ${getScoreBg(score)} flex items-center justify-center mb-2`}>
                <span className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}</span>
            </div>
            <p className="text-sm text-gray-600 text-center">{label}</p>
        </div>
    );

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high':
                return 'text-red-600 bg-red-50 border-red-200';
            case 'medium':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'low':
                return 'text-blue-600 bg-blue-50 border-blue-200';
            default:
                return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Overall Score */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">AI Analysis Results</h3>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">Overall Score:</span>
                        <div className={`px-4 py-2 rounded-xl ${getScoreBg(overall_score)}`}>
                            <span className={`text-2xl font-bold ${getScoreColor(overall_score)}`}>
                                {overall_score}/100
                            </span>
                        </div>
                    </div>
                </div>

                {/* Score Breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-6">
                    <ScoreCircle score={spelling_score} label="Spelling" />
                    <ScoreCircle score={grammar_score} label="Grammar" />
                    <ScoreCircle score={formatting_score} label="Formatting" />
                    <ScoreCircle score={wording_score} label="Wording" />
                    {has_code && <ScoreCircle score={code_score} label="Code Quality" />}
                </div>

                {/* Document Info */}
                <div className="flex items-center space-x-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-2">
                        <span className="text-gray-600">📝</span>
                        <span className="text-sm text-gray-600">
                            <strong>{word_count}</strong> words
                        </span>
                    </div>
                    {has_code && (
                        <div className="flex items-center space-x-2">
                            <span className="text-gray-600">💻</span>
                            <span className="text-sm text-gray-600">Contains code</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Issues */}
            {issues_json && issues_json.length > 0 && (
                <div className="card">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                        Issues Found ({issues_json.length})
                    </h3>
                    <div className="space-y-3">
                        {issues_json.map((issue, index) => (
                            <div
                                key={index}
                                className={`p-4 rounded-xl border ${getSeverityColor(issue.severity)}`}
                            >
                                <div className="flex items-start space-x-3">
                                    <span className="text-lg">
                                        {issue.severity === 'high' ? '🔴' : issue.severity === 'medium' ? '🟡' : '🔵'}
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-medium capitalize">{issue.type}</p>
                                        <p className="text-sm mt-1">{issue.message}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Suggestions */}
            {suggestions_json && suggestions_json.length > 0 && (
                <div className="card">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                        💡 Suggestions for Improvement
                    </h3>
                    <div className="space-y-3">
                        {suggestions_json.map((suggestion, index) => (
                            <div
                                key={index}
                                className="p-4 bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl border border-primary-100"
                            >
                                <div className="flex items-start space-x-3">
                                    <span className="text-lg">✨</span>
                                    <div className="flex-1">
                                        <p className="font-medium capitalize text-primary-900">
                                            {suggestion.category}
                                        </p>
                                        <p className="text-sm text-gray-700 mt-1">{suggestion.suggestion}</p>
                                        <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${suggestion.priority === 'high' ? 'bg-red-100 text-red-700' :
                                                suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {suggestion.priority} priority
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AiFeedbackPanel;
