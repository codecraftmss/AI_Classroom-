const SimilarityBadge = ({ percentage, level }) => {
    const getConfig = () => {
        if (level === 'HIGH' || percentage > 60) {
            return {
                color: 'red',
                label: 'High Similarity',
                bgClass: 'bg-red-100',
                textClass: 'text-red-800',
                icon: '⚠️'
            };
        } else if (level === 'MEDIUM' || percentage > 30) {
            return {
                color: 'yellow',
                label: 'Medium Similarity',
                bgClass: 'bg-yellow-100',
                textClass: 'text-yellow-800',
                icon: '⚡'
            };
        } else {
            return {
                color: 'green',
                label: 'Low Similarity',
                bgClass: 'bg-green-100',
                textClass: 'text-green-800',
                icon: '✓'
            };
        }
    };

    const config = getConfig();

    return (
        <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full ${config.bgClass}`}>
            <span>{config.icon}</span>
            <span className={`text-sm font-medium ${config.textClass}`}>
                {percentage !== undefined ? `${percentage.toFixed(1)}%` : config.label}
            </span>
        </div>
    );
};

export default SimilarityBadge;
