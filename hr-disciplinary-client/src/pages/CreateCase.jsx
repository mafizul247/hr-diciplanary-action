import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import { MISCONDUCT_LABELS } from '../constants';

const CreateCase = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee: '', misconductType: 'habitual_late_attendance', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axiosSecure.get('/employees').then((res) => setEmployees(res.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axiosSecure.post('/cases', form);
      toast.success('Case created: ' + res.data.caseId);
      navigate(`/cases/${res.data._id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create case');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Open New Disciplinary Case</h1>
        <p className="text-sm text-base-content/70 mb-4">Stage 1 of the flowchart: Misconduct Identified.</p>

        <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 space-y-3">
          <div className="form-control">
            <label className="label"><span className="label-text">Employee</span></label>
            <select name="employee" required className="select select-bordered" value={form.employee} onChange={handleChange}>
              <option value="">-- Select employee --</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.employeeId} - {emp.name} ({emp.department})
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text">Misconduct Type (BLA Sec 23(4))</span></label>
            <select
              name="misconductType"
              className="select select-bordered"
              value={form.misconductType}
              onChange={handleChange}
            >
              {Object.entries(MISCONDUCT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text">Description of incident</span></label>
            <textarea
              name="description"
              required
              rows={5}
              className="textarea textarea-bordered"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what happened, when, and who reported it..."
            />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? <span className="loading loading-spinner loading-sm" /> : 'Open Case'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCase;
