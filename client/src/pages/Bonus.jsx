import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getBonusDeductionsAPI, createBonusDeductionAPI, deleteBonusDeductionAPI, getEmployeesAPI } from '../services/api';
import { formatCurrency, getCurrentMonthYear, MONTHS } from '../utils/helpers';

const Bonus = () => {
  const { month: curMonth, year: curYear } = getCurrentMonthYear();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [form, setForm] = useState({
    employee: '', type: 'bonus', amount: 0, reason: '', month: curMonth, year: curYear,
  });

  useEffect(() => { fetchData(); }, [filterType]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recRes, empRes] = await Promise.all([
        getBonusDeductionsAPI({ type: filterType || undefined }),
        getEmployeesAPI({ status: 'active' }),
      ]);
      setRecords(recRes.data.data);
      setEmployees(empRes.data.data);
    } catch {
      toast.error('Failed to load records');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createBonusDeductionAPI(form);
      toast.success(`${form.type} added`);
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try {
      await deleteBonusDeductionAPI(id);
      toast.success('Deleted');
      fetchData();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-between">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field max-w-[180px]">
          <option value="">All Types</option>
          <option value="bonus">Bonus</option>
          <option value="deduction">Deduction</option>
        </select>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Record
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? <LoadingSpinner className="py-12" /> : (
          <div className="table-container border-0">
            <table className="data-table">
              <thead>
                <tr><th>Employee</th><th>Type</th><th>Amount</th><th>Reason</th><th>Month</th><th>Actions</th></tr>
              </thead>
              <tbody className="divide-y">
                {records.map((r) => (
                  <tr key={r._id}>
                    <td>{r.employee?.fullName}</td>
                    <td><span className={r.type === 'bonus' ? 'badge-success' : 'badge-danger'}>{r.type}</span></td>
                    <td className={r.type === 'bonus' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {r.type === 'bonus' ? '+' : '-'}{formatCurrency(r.amount)}
                    </td>
                    <td>{r.reason}</td>
                    <td>{MONTHS[r.month - 1]} {r.year}</td>
                    <td>
                      <button onClick={() => handleDelete(r._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!records.length && <p className="text-center py-8 text-gray-400">No records found</p>}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Bonus / Deduction">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Employee</label>
            <select value={form.employee} onChange={(e) => setForm({ ...form, employee: e.target.value })} className="input-field mt-1" required>
              <option value="">Select</option>
              {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field mt-1">
              <option value="bonus">Bonus</option>
              <option value="deduction">Deduction</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Amount</label>
            <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} className="input-field mt-1" required min="1" />
          </div>
          <div>
            <label className="text-sm font-medium">Reason</label>
            <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="input-field mt-1" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Month</label>
              <select value={form.month} onChange={(e) => setForm({ ...form, month: +e.target.value })} className="input-field mt-1">
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Year</label>
              <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: +e.target.value })} className="input-field mt-1" />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Save</button>
        </form>
      </Modal>
    </div>
  );
};

export default Bonus;
