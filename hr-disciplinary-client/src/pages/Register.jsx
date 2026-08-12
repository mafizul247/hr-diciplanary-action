import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import { ROLE_LABELS } from '../constants';

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    employee: '',
  });
  const [employees, setEmployees] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axiosSecure.get('/employees').then((res) => setEmployees(res.data)).catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosSecure.post('/auth/register', {
        ...form,
        employee: form.employee || null,
      });
      toast.success('User account created');
      setForm({ name: '', email: '', password: '', role: 'employee', employee: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-1">Register New User</h1>
        <p className="text-sm text-base-content/70 mb-6">
          This page is only reachable by an administrator. There is no public sign-up route.
        </p>

        <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 space-y-3">
          <div className="form-control">
            <label className="label"><span className="label-text">Full name</span></label>
            <input name="name" required className="input input-bordered" value={form.name} onChange={handleChange} />
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text">Email</span></label>
            <input
              type="email"
              name="email"
              required
              className="input input-bordered"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text">Temporary password</span></label>
            <input
              type="text"
              name="password"
              required
              minLength={6}
              className="input input-bordered"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text">Role</span></label>
            <select name="role" className="select select-bordered" value={form.role} onChange={handleChange}>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {form.role === 'employee' && (
            <div className="form-control">
              <label className="label"><span className="label-text">Link to employee record</span></label>
              <select name="employee" className="select select-bordered" value={form.employee} onChange={handleChange}>
                <option value="">-- Select employee --</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.employeeId} - {emp.name}
                  </option>
                ))}
              </select>
              <label className="label">
                <span className="label-text-alt">
                  Connects this login to one row in the Employees table. When that person logs in, the
                  app uses this link to show only their own disciplinary case(s) - without it, an
                  "employee" role account would have no case data to see.
                </span>
              </label>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? <span className="loading loading-spinner loading-sm" /> : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
