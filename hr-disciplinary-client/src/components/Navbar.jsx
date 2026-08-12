import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const roleLabel = {
  admin: 'Administrator',
  hr_manager: 'HR Manager',
  dept_manager: 'Department Manager',
  employee: 'Employee',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="navbar bg-base-100 shadow-md px-4 lg:px-8">
      <div className="flex-1">
        <Link to="/dashboard" className="text-lg font-bold text-primary">
          HR Disciplinary Module
        </Link>
        <span className="badge badge-outline ml-3 hidden sm:inline-flex">BLA Sec 23 &amp; 24</span>
      </div>
      <div className="flex-none gap-2">
        {user && (
          <>
            <Link to="/dashboard" className="btn btn-ghost btn-sm">
              Dashboard
            </Link>
            <Link to="/employees" className="btn btn-ghost btn-sm">
              Employees
            </Link>
            <Link to="/cases" className="btn btn-ghost btn-sm">
              Cases
            </Link>
            {user.role === 'admin' && (
              <>
                <Link to="/users" className="btn btn-ghost btn-sm">
                  Users
                </Link>
                <Link to="/register" className="btn btn-ghost btn-sm">
                  Register User
                </Link>
              </>
            )}
            <div className="dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-sm">
                {user.name} <span className="badge badge-primary badge-sm ml-1">{roleLabel[user.role]}</span>
              </label>
              <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box shadow w-48 mt-2">
                <li>
                  <button onClick={handleLogout}>Logout</button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
