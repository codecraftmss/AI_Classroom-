import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isTeacher, isStudent, logout } = useAuthStore();

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const studentLinks = [
        { path: '/student/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/student/assignments', icon: '📝', label: 'Assignments' },
        { path: '/student/submissions', icon: '📤', label: 'My Submissions' },
        { path: '/student/ai-assistant', icon: '🤖', label: 'AI Assistant' },
    ];

    const teacherLinks = [
        { path: '/teacher/dashboard', icon: '📊', label: 'Dashboard' },
        { path: '/teacher/assignments', icon: '📝', label: 'Assignments' },
        { path: '/teacher/submissions', icon: '📥', label: 'Submissions' },
        { path: '/teacher/analytics', icon: '📈', label: 'Analytics' },
    ];

    const links = isTeacher() ? teacherLinks : studentLinks;

    return (
        <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0">
            {/* Logo */}
            <div className="p-6 border-b border-gray-200">
                <Link to={isTeacher() ? '/teacher/dashboard' : '/student/dashboard'} className="flex items-center space-x-3">
                    <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-xl font-bold">
                        C
                    </div>
                    <div>
                        <h1 className="text-xl font-bold gradient-text">COURSUE</h1>
                        <p className="text-xs text-gray-500">AI Classroom</p>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2">
                <div className="mb-6">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                        Overview
                    </p>
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive(link.path)
                                    ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <span className="text-xl">{link.icon}</span>
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    ))}
                </div>

                {user && (
                    <div className="mt-auto pt-6 border-t border-gray-200">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                            Settings
                        </p>
                        <Link
                            to="/profile"
                            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive('/profile')
                                    ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <span className="text-xl">⚙️</span>
                            <span className="font-medium">Settings</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 mt-2"
                        >
                            <span className="text-xl">🚪</span>
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                )}
            </nav>
        </div>
    );
};

export default Sidebar;
