import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { getEmployeesAPI, bulkAttendanceAPI, getAttendanceSummaryAPI } from '../services/api';
import { getCurrentMonthYear, MONTHS, getStatusBadge } from '../utils/helpers';

const Attendance = () => {
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { month, year } = getCurrentMonthYear();
  const [viewMonth, setViewMonth] = useState(month);
  const [viewYear, setViewYear] = useState(year);

  useEffect(() => {
    loadData();
  }, [viewMonth, viewYear]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empRes, sumRes] = await Promise.all([
        getEmployeesAPI({ status: 'active' }),
        getAttendanceSummaryAPI(viewMonth, viewYear),
      ]);
      setEmployees(empRes.data.data);
      setSummary(sumRes.data.data);
      const initial = {};
      empRes.data.data.forEach((e) => { initial[e._id] = 'present'; });
      setRecords(initial);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        date,
        records: Object.entries(records).map(([employeeId, status]) => ({ employeeId, status })),
      };
      await bulkAttendanceAPI(payload);
      toast.success('Attendance saved');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;

  return (
    <div className="space-y-6">
      {/* Mark daily attendance */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Mark Daily Attendance</h3>
        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="text-sm font-medium">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field mt-1" />
          </div>
          <div className="flex items-end">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Department</th><th>Status</th></tr></thead>
            <tbody className="divide-y">
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td><span className="font-medium">{emp.fullName}</span> <span className="text-gray-400 text-xs">({emp.employeeId})</span></td>
                  <td>{emp.department}</td>
                  <td>
                    <select
                      value={records[emp._id] || 'present'}
                      onChange={(e) => setRecords((r) => ({ ...r, [emp._id]: e.target.value }))}
                      className="input-field max-w-[140px]"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="half-day">Half Day</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly summary */}
      <div className="card">
        <div className="flex flex-wrap gap-4 mb-4 items-end">
          <h3 className="text-lg font-semibold flex-1">Monthly Summary</h3>
          <select value={viewMonth} onChange={(e) => setViewMonth(+e.target.value)} className="input-field max-w-[150px]">
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <input type="number" value={viewYear} onChange={(e) => setViewYear(+e.target.value)} className="input-field max-w-[100px]" />
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr><th>Employee</th><th>Present</th><th>Absent</th><th>Half Day</th><th>Total</th></tr>
            </thead>
            <tbody className="divide-y">
              {summary.map((s) => (
                <tr key={s.employee._id}>
                  <td>{s.employee.fullName} <span className="text-gray-400 text-xs">({s.employee.employeeId})</span></td>
                  <td><span className="badge-success">{s.present}</span></td>
                  <td><span className="badge-danger">{s.absent}</span></td>
                  <td><span className="badge-warning">{s.halfDay}</span></td>
                  <td>{s.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
