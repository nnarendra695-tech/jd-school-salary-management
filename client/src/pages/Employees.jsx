import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getEmployeesAPI, createEmployeeAPI, updateEmployeeAPI, deleteEmployeeAPI } from '../services/api';
import { DEPARTMENTS, formatDate, getStatusBadge } from '../utils/helpers';

const emptyForm = {
  employeeId: '', fullName: '', department: 'Teaching', designation: '',
  phone: '', email: '', joiningDate: '', status: 'active',
  salaryStructure: { basic: 25000, hraPercent: 40, daPercent: 20, pfPercent: 12 },
  bankDetails: { accountNumber: '', bankName: '', ifsc: '', branch: '' },
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchEmployees(); }, [search, filterDept]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await getEmployeesAPI({ search, department: filterDept || undefined });
      setEmployees(data.data);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (emp = null) => {
    if (emp) {
      setEditId(emp._id);
      setForm({
        ...emp,
        joiningDate: emp.joiningDate?.split('T')[0],
        salaryStructure: emp.salaryStructure || emptyForm.salaryStructure,
        bankDetails: emp.bankDetails || emptyForm.bankDetails,
      });
    } else {
      setEditId(null);
      setForm(emptyForm);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await updateEmployeeAPI(editId, form);
        toast.success('Employee updated');
      } else {
        await createEmployeeAPI(form);
        toast.success('Employee created');
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return;
    try {
      await deleteEmployeeAPI(id);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch {
      toast.error('Delete failed');
    }
  };

  const updateField = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const updateNested = (parent, field, value) =>
    setForm((f) => ({ ...f, [parent]: { ...f[parent], [field]: value } }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-10" />
          </div>
          <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="input-field max-w-[180px]">
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Employee
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? <LoadingSpinner className="py-12" /> : (
          <div className="table-container border-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Department</th><th>Designation</th>
                  <th>Phone</th><th>Basic Salary</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td className="font-medium">{emp.employeeId}</td>
                    <td>{emp.fullName}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.phone}</td>
                    <td>₹{emp.salaryStructure?.basic?.toLocaleString('en-IN')}</td>
                    <td><span className={getStatusBadge(emp.status)}>{emp.status}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => openModal(emp)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><FiEdit2 /></button>
                        <button onClick={() => handleDelete(emp._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!employees.length && <p className="text-center py-8 text-gray-400">No employees found</p>}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Employee' : 'Add Employee'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Employee ID *</label>
              <input value={form.employeeId} onChange={(e) => updateField('employeeId', e.target.value)} className="input-field mt-1" required disabled={!!editId} />
            </div>
            <div>
              <label className="text-sm font-medium">Full Name *</label>
              <input value={form.fullName} onChange={(e) => updateField('fullName', e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Department *</label>
              <select value={form.department} onChange={(e) => updateField('department', e.target.value)} className="input-field mt-1">
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Designation *</label>
              <input value={form.designation} onChange={(e) => updateField('designation', e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Phone *</label>
              <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Email *</label>
              <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Joining Date *</label>
              <input type="date" value={form.joiningDate} onChange={(e) => updateField('joiningDate', e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Basic Salary *</label>
              <input type="number" value={form.salaryStructure.basic} onChange={(e) => updateNested('salaryStructure', 'basic', +e.target.value)} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-sm font-medium">Bank Account</label>
              <input value={form.bankDetails.accountNumber} onChange={(e) => updateNested('bankDetails', 'accountNumber', e.target.value)} className="input-field mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Bank Name</label>
              <input value={form.bankDetails.bankName} onChange={(e) => updateNested('bankDetails', 'bankName', e.target.value)} className="input-field mt-1" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Employees;
