import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import axiosSecure from '../api/axiosSecure';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const emptyForm = {
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  joiningDate: '',
};

const Employees = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [showModal, setShowModal] = useState(false);
  const canManage = user.role === 'admin' || user.role === 'hr_manager';

  const load = async () => {
    setLoading(true);
    try {
      const res = await axiosSecure.get('/employees');
      setEmployees(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosSecure.post('/employees', form);
      toast.success('Employee added');
      setForm(emptyForm);
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add employee');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Employees</h1>
          {canManage && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              + Add Employee
            </button>
          )}
        </div>

        {loading ? (
          <span className="loading loading-spinner" />
        ) : (
          <div className="overflow-x-auto bg-base-100 rounded-box shadow">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td>{emp.employeeId}</td>
                    <td>{emp.name}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>
                      <span className="badge badge-outline capitalize">{emp.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-3">Add Employee</h3>
            <form onSubmit={handleSubmit} className="space-y-2">
              <input
                name="employeeId"
                placeholder="Employee ID (e.g. EMP-0006)"
                required
                className="input input-bordered w-full"
                value={form.employeeId}
                onChange={handleChange}
              />
              <input
                name="name"
                placeholder="Full name"
                required
                className="input input-bordered w-full"
                value={form.name}
                onChange={handleChange}
              />
              <input
                name="email"
                placeholder="Email"
                type="email"
                className="input input-bordered w-full"
                value={form.email}
                onChange={handleChange}
              />
              <input
                name="phone"
                placeholder="Phone"
                className="input input-bordered w-full"
                value={form.phone}
                onChange={handleChange}
              />
              <input
                name="department"
                placeholder="Department"
                required
                className="input input-bordered w-full"
                value={form.department}
                onChange={handleChange}
              />
              <input
                name="designation"
                placeholder="Designation"
                required
                className="input input-bordered w-full"
                value={form.designation}
                onChange={handleChange}
              />
              <input
                name="joiningDate"
                type="date"
                className="input input-bordered w-full"
                value={form.joiningDate}
                onChange={handleChange}
              />
              <div className="modal-action">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
