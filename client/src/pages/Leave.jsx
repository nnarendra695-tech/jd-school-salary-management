import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getLeavesAPI, createLeaveAPI, updateLeaveStatusAPI, getEmployeesAPI } from '../services/api';
import { LEAVE_TYPES, formatDate, getStatusBadge } from '../utils/helpers';

const Leave = () => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ employee: '', leaveType: 'casual', fromDate: '', toDate: '', days: 1, reason: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [leaveRes, empRes] = await Promise.all([getLeavesAPI(), getEmployeesAPI({ status: 'active' })]);
      setLeaves(leaveRes.data.data);
      setEmployees(empRes.data.data);
    } catch {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createLeaveAPI(form);
      toast.success('Leave request created');
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await updateLeaveStatusAPI(id, status);
      toast.success(`Leave ${status}`);
      fetchData();
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <FiPlus /> New Leave Request
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container border-0">
          <table className="data-table">
            <thead>
              <tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody className="divide-y">
              {leaves.map((l) => (
                <tr key={l._id}>
                  <td>{l.employee?.fullName}</td>
                  <td className="capitalize">{l.leaveType}</td>
                  <td>{formatDate(l.fromDate)}</td>
                  <td>{formatDate(l.toDate)}</td>
                  <td>{l.days}</td>
                  <td className="max-w-[200px] truncate">{l.reason}</td>
                  <td><span className={getStatusBadge(l.status)}>{l.status}</span></td>
                  <td>
                    {l.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(l._id, 'approved')} className="text-xs btn-primary py-1 px-2">Approve</button>
                        <button onClick={() => updateStatus(l._id, 'rejected')} className="text-xs btn-danger py-1 px-2">Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!leaves.length && <p className="text-center py-8 text-gray-400">No leave records</p>}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Leave Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Employee</label>
            <select value={form.employee} onChange={(e) => setForm({ ...form, employee: e.target.value })} className="input-field mt-1" required>
              <option value="">Select employee</option>
              {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName} ({e.employeeId})</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Leave Type</label>
            <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="input-field mt-1">
              {LEAVE_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">From Date</label>
              <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">To Date</label>
              <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} className="input-field mt-1" required />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Days</label>
            <input type="number" min="1" value={form.days} onChange={(e) => setForm({ ...form, days: +e.target.value })} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-medium">Reason</label>
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="input-field mt-1" rows={3} />
          </div>
          <button type="submit" className="btn-primary w-full">Submit</button>
        </form>
      </Modal>
    </div>
  );
};

export default Leave;
