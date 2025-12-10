const DashboardCard = ({ title, value, icon, trend, color = 'primary' }) => {
    const colorClasses = {
        primary: 'from-primary-500 to-accent-500',
        green: 'from-green-500 to-emerald-500',
        blue: 'from-blue-500 to-cyan-500',
        orange: 'from-orange-500 to-amber-500',
        red: 'from-red-500 to-pink-500',
    };

    return (
        <div className="card group hover:scale-105 transition-transform duration-200">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
                    {trend && (
                        <div className={`flex items-center text-sm ${trend.positive ? 'text-green-600' : 'text-red-600'}`}>
                            <svg
                                className={`w-4 h-4 mr-1 ${trend.positive ? '' : 'transform rotate-180'}`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            <span>{trend.value}</span>
                        </div>
                    )}
                </div>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white text-2xl shadow-lg group-hover:shadow-xl transition-shadow`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

export default DashboardCard;
