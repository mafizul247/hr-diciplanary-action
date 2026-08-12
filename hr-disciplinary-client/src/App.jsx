import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './routes/PrivateRoute.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Employees from './pages/Employees.jsx';
import Cases from './pages/Cases.jsx';
import CreateCase from './pages/CreateCase.jsx';
import CaseDetail from './pages/CaseDetail.jsx';
import Users from './pages/Users.jsx';
import NotFound from './pages/NotFound.jsx';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Registration is protected: only a logged-in admin can reach it */}
      <Route
        path="/register"
        element={
          <AdminRoute>
            <Register />
          </AdminRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/employees"
        element={
          <PrivateRoute>
            <Employees />
          </PrivateRoute>
        }
      />

      <Route
        path="/cases"
        element={
          <PrivateRoute>
            <Cases />
          </PrivateRoute>
        }
      />

      <Route
        path="/cases/new"
        element={
          <PrivateRoute>
            <CreateCase />
          </PrivateRoute>
        }
      />

      <Route
        path="/cases/:id"
        element={
          <PrivateRoute>
            <CaseDetail />
          </PrivateRoute>
        }
      />

      <Route
        path="/users"
        element={
          <AdminRoute>
            <Users />
          </AdminRoute>
        }
      />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
