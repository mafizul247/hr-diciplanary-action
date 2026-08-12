import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS_LABELS, STATUS_BADGE, MISCONDUCT_LABELS } from '../constants';

const Cases = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const canCreate = user.role === 'admin' || user.role === 'hr_manager';

  useEffect(() => {
    axiosSecure
      .get('/cases')
      .then((res) => setCases(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Disciplinary Cases</h1>
          {canCreate && (
            <Link to="/cases/new" className="btn btn-primary btn-sm">
              + New Case
            </Link>
          )}
        </div>

        {loading ? (
          <span className="loading loading-spinner" />
        ) : cases.length === 0 ? (
          <div className="alert">No cases found.</div>
        ) : (
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Employee</th>
                  <th>Misconduct Type</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c._id}>
                    <td>{c.caseId}</td>
                    <td>{c.employee?.name}</td>
                    <td className="text-sm">{MISCONDUCT_LABELS[c.misconductType]}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[c.status]}`}>{STATUS_LABELS[c.status]}</span>
                    </td>
                    <td>
                      <Link to={`/cases/${c._id}`} className="link link-primary text-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cases;
