import { NavLink } from 'react-router-dom';
import {
  FiHome, FiUsers, FiCalendar, FiDollarSign,
  FiFileText, FiSettings, FiAward, FiClipboard,
} from 'react-icons/fi';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiHome },
  { path: '/employees', label: 'Employees', icon: FiUsers },
  { path: '/attendance', label: 'Attendance', icon: FiCalendar },
  { path: '/leave', label: 'Leave', icon: FiClipboard },
  { path: '/salary', label: 'Salary', icon: FiDollarSign },
  { path: '/bonus', label: 'Bonus & Deduction', icon: FiAward },
  { path: '/reports', label: 'Reports', icon: FiFileText },
  { path: '/settings', label: 'Settings', icon: FiSettings },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 left-0 z-30 h-full w-64 bg-primary-900 text-white transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-primary-800">
          <h1 className="text-xl font-bold">J D School</h1>
          <p className="text-primary-300 text-sm mt-1">Salary Management</p>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-200 hover:bg-primary-800 hover:text-white'
                }`
              }
            >
              <Icon className="text-lg" />
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
