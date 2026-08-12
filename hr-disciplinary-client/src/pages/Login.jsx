import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from?.pathname || '/dashboard'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Logged in successfully');
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-2xl font-bold text-primary text-center">HR Disciplinary Module</h1>
          <p className="text-center text-sm text-base-content/70 mb-4">
            Bangladesh Labour Act - Section 23 &amp; 24
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <input
                type="email"
                required
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Password</span>
              </label>
              <input
                type="password"
                required
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? <span className="loading loading-spinner loading-sm" /> : 'Login'}
            </button>
          </form>

          <div className="divider text-xs">Demo credentials</div>
          <div className="text-xs text-base-content/70 space-y-1">
            <p>
              <span className="font-semibold">Admin:</span> admin@gmail.com / 789654
            </p>
            <p>
              <span className="font-semibold">HR Manager:</span> hr.manager@example.com / hr123456
            </p>
            <p>
              <span className="font-semibold">Dept. Manager:</span> dept.manager@example.com / dept123456
            </p>
            <p>
              <span className="font-semibold">Employee:</span> karim.hossain@example.com / emp123456
            </p>
          </div>
          <p className="text-center text-xs text-base-content/50 mt-2">
            New accounts can only be created by an administrator from inside the app.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
