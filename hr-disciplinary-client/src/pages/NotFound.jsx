import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-3">
    <h1 className="text-4xl font-bold">404</h1>
    <p className="text-base-content/70">Page not found</p>
    <Link to="/dashboard" className="btn btn-primary btn-sm">
      Back to Dashboard
    </Link>
  </div>
);

export default NotFound;
