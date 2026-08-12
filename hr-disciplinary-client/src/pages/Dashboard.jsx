import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS_LABELS, STATUS_BADGE } from '../constants';

const OPEN_STATUSES = new Set([
  'misconduct_identified',
  'preliminary_review',
  'show_cause_issued',
  'explanation_submitted',
  'suspended',
  'domestic_inquiry',
  'inquiry_report_submitted',
  'second_show_cause',
  'final_explanation_submitted',
  'punishment_decided',
  'punishment_order_issued',
  'appeal_filed',
]);

const Dashboard = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [casesRes, empRes] = await Promise.all([
          axiosSecure.get('/cases'),
          user.role !== 'employee' ? axiosSecure.get('/employees') : Promise.resolve({ data: [] }),
        ]);
        setCases(casesRes.data);
        setEmployeeCount(empRes.data.length);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.role]);

  const openCases = cases.filter((c) => OPEN_STATUSES.has(c.status));
  const closedCases = cases.filter((c) => !OPEN_STATUSES.has(c.status));

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Welcome, {user.name}</h1>
        <p className="text-base-content/70 mb-6">
          {user.role === 'employee'
            ? 'Here is the status of your disciplinary case(s), if any.'
            : 'Overview of disciplinary cases across the organization.'}
        </p>

        {user.role !== 'employee' && (
          <div className="stats shadow w-full mb-6">
            <div className="stat">
              <div className="stat-title">Total Employees</div>
              <div className="stat-value text-primary">{employeeCount}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Open Cases</div>
              <div className="stat-value text-warning">{openCases.length}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Closed Cases</div>
              <div className="stat-value text-success">{closedCases.length}</div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">
            {user.role === 'employee' ? 'Your Cases' : 'Recent Cases'}
          </h2>
          {(user.role === 'admin' || user.role === 'hr_manager') && (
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
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cases.slice(0, 10).map((c) => (
                  <tr key={c._id}>
                    <td>{c.caseId}</td>
                    <td>{c.employee?.name}</td>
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

export default Dashboard;
