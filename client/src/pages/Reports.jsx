import { useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  getMonthlySalaryReportAPI, getAttendanceReportAPI,
  getEmployeeSalaryReportAPI, getEmployeesAPI,
} from '../services/api';
import { formatCurrency, getCurrentMonthYear, MONTHS } from '../utils/helpers';
import { exportToCSV } from '../utils/payslipPdf';

const Reports = () => {
  const { month: curMonth, year: curYear } = getCurrentMonthYear();
  const [tab, setTab] = useState('salary');
  const [month, setMonth] = useState(curMonth);
  const [year, setYear] = useState(curYear);
  const [employeeId, setEmployeeId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadEmployees = async () => {
    if (employees.length) return;
    const { data: res } = await getEmployeesAPI({ status: 'active' });
    setEmployees(res.data);
  };

  const fetchReport = async () => {
    setLoading(true);
    setData(null);
    try {
      if (tab === 'salary') {
        const { data: res } = await getMonthlySalaryReportAPI({ month, year });
        setData(res.data);
      } else if (tab === 'attendance') {
        const { data: res } = await getAttendanceReportAPI({ month, year });
        setData(res.data);
      } else {
        if (!employeeId) { toast.error('Select an employee'); setLoading(false); return; }
        const { data: res } = await getEmployeeSalaryReportAPI({ employeeId, year });
        setData(res.data);
      }
    } catch {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const exportSalaryCSV = () => {
    if (!data?.salaries) return;
    const rows = data.salaries.map((s) => ({
      EmployeeID: s.employee?.employeeId,
      Name: s.employee?.fullName,
      Department: s.employee?.department,
      Basic: s.basic,
      Gross: s.grossSalary,
      Deductions: s.totalDeductions,
      NetSalary: s.netSalary,
      Status: s.paymentStatus,
    }));
    exportToCSV(rows, `salary-report-${month}-${year}`);
    toast.success('Exported to CSV');
  };

  const exportAttendanceCSV = () => {
    if (!data) return;
    const rows = data.map((r) => ({
      EmployeeID: r.employee?.employeeId,
      Name: r.employee?.fullName,
      Present: r.present,
      Absent: r.absent,
      HalfDay: r.halfDay,
    }));
    exportToCSV(rows, `attendance-report-${month}-${year}`);
    toast.success('Exported to CSV');
  };

  const tabs = [
    { id: 'salary', label: 'Monthly Salary' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'employee', label: 'Employee-wise Salary' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setData(null); if (t.id === 'employee') loadEmployees(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              tab === t.id ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-4 items-end">
          {tab !== 'employee' && (
            <>
              <select value={month} onChange={(e) => setMonth(+e.target.value)} className="input-field max-w-[150px]">
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
              <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="input-field max-w-[100px]" />
            </>
          )}
          {tab === 'employee' && (
            <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="input-field max-w-[250px]">
              <option value="">Select Employee</option>
              {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
            </select>
          )}
          {tab === 'employee' && (
            <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="input-field max-w-[100px]" placeholder="Year" />
          )}
          <button onClick={fetchReport} className="btn-primary">Generate Report</button>
          {data && tab === 'salary' && (
            <button onClick={exportSalaryCSV} className="btn-secondary flex items-center gap-2">
              <FiDownload /> Export Excel/CSV
            </button>
          )}
          {data && tab === 'attendance' && (
            <button onClick={exportAttendanceCSV} className="btn-secondary flex items-center gap-2">
              <FiDownload /> Export Excel/CSV
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingSpinner className="py-12" size="lg" />}

      {data && tab === 'salary' && (
        <div className="card p-0 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b flex justify-between">
            <span className="font-semibold">Totals</span>
            <span>Gross: {formatCurrency(data.totals?.gross)} | Net: {formatCurrency(data.totals?.net)}</span>
          </div>
          <div className="table-container border-0">
            <table className="data-table">
              <thead><tr><th>Employee</th><th>Dept</th><th>Gross</th><th>Deductions</th><th>Net</th><th>Status</th></tr></thead>
              <tbody className="divide-y">
                {data.salaries?.map((s) => (
                  <tr key={s._id}>
                    <td>{s.employee?.fullName}</td>
                    <td>{s.employee?.department}</td>
                    <td>{formatCurrency(s.grossSalary)}</td>
                    <td>{formatCurrency(s.totalDeductions)}</td>
                    <td className="font-semibold">{formatCurrency(s.netSalary)}</td>
                    <td>{s.paymentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data && tab === 'attendance' && (
        <div className="card p-0 overflow-hidden">
          <div className="table-container border-0">
            <table className="data-table">
              <thead><tr><th>Employee</th><th>Present</th><th>Absent</th><th>Half Day</th></tr></thead>
              <tbody className="divide-y">
                {data.map((r, i) => (
                  <tr key={i}>
                    <td>{r.employee?.fullName}</td>
                    <td className="text-green-600">{r.present}</td>
                    <td className="text-red-600">{r.absent}</td>
                    <td className="text-yellow-600">{r.halfDay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data && tab === 'employee' && (
        <div className="card p-0 overflow-hidden">
          <div className="p-4 bg-green-50 border-b">
            <span className="font-semibold text-green-800">Annual Total: {formatCurrency(data.annualTotal)}</span>
          </div>
          <div className="table-container border-0">
            <table className="data-table">
              <thead><tr><th>Month</th><th>Gross</th><th>Deductions</th><th>Net</th></tr></thead>
              <tbody className="divide-y">
                {data.salaries?.map((s) => (
                  <tr key={s._id}>
                    <td>{MONTHS[s.month - 1]}</td>
                    <td>{formatCurrency(s.grossSalary)}</td>
                    <td>{formatCurrency(s.totalDeductions)}</td>
                    <td className="font-semibold">{formatCurrency(s.netSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
