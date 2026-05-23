import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiRefreshCw, FiFileText, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  getSalariesAPI, calculateAllSalariesAPI, markSalaryPaidAPI,
  downloadPayslipPDF,
} from '../services/api';
import { formatCurrency, getCurrentMonthYear, MONTHS, getStatusBadge } from '../utils/helpers';

const Salary = () => {
  const { month: curMonth, year: curYear } = getCurrentMonthYear();
  const [month, setMonth] = useState(curMonth);
  const [year, setYear] = useState(curYear);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => { fetchSalaries(); }, [month, year]);

  const fetchSalaries = async () => {
    setLoading(true);
    try {
      const { data } = await getSalariesAPI({ month, year });
      setSalaries(data.data);
    } catch {
      toast.error('Failed to load salaries');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateAll = async () => {
    setCalculating(true);
    try {
      const { data } = await calculateAllSalariesAPI({ month, year });
      toast.success(`Calculated salary for ${data.count} employees`);
      fetchSalaries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await markSalaryPaidAPI(id);
      toast.success('Marked as paid');
      fetchSalaries();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDownloadPDF = async (id, empId) => {
    try {
      const { data } = await downloadPayslipPDF(id);
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip-${empId}-${month}-${year}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('PDF download failed');
    }
  };

  const totalNet = salaries.reduce((s, sal) => s + sal.netSalary, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-end justify-between">
        <div className="flex gap-3">
          <select value={month} onChange={(e) => setMonth(+e.target.value)} className="input-field max-w-[150px]">
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="input-field max-w-[100px]" />
        </div>
        <button onClick={handleCalculateAll} disabled={calculating} className="btn-primary flex items-center gap-2">
          <FiRefreshCw className={calculating ? 'animate-spin' : ''} />
          {calculating ? 'Calculating...' : 'Calculate All Salaries'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card"><p className="text-sm text-gray-500">Total Records</p><p className="text-2xl font-bold">{salaries.length}</p></div>
        <div className="card"><p className="text-sm text-gray-500">Total Net Payroll</p><p className="text-2xl font-bold text-green-600">{formatCurrency(totalNet)}</p></div>
        <div className="card"><p className="text-sm text-gray-500">Pending Payments</p><p className="text-2xl font-bold text-yellow-600">{salaries.filter((s) => s.paymentStatus === 'pending').length}</p></div>
      </div>

      <div className="card p-0 overflow-hidden">
        {loading ? <LoadingSpinner className="py-12" /> : (
          <div className="table-container border-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th><th>Basic</th><th>Gross</th><th>Deductions</th>
                  <th>Net Salary</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {salaries.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <p className="font-medium">{s.employee?.fullName}</p>
                      <p className="text-xs text-gray-400">{s.employee?.employeeId}</p>
                    </td>
                    <td>{formatCurrency(s.basic)}</td>
                    <td>{formatCurrency(s.grossSalary)}</td>
                    <td>{formatCurrency(s.totalDeductions)}</td>
                    <td className="font-semibold text-green-600">{formatCurrency(s.netSalary)}</td>
                    <td><span className={getStatusBadge(s.paymentStatus)}>{s.paymentStatus}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <Link to={`/payslip/${s._id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="View Payslip">
                          <FiFileText />
                        </Link>
                        <button onClick={() => handleDownloadPDF(s._id, s.employee?.employeeId)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded text-xs" title="Download PDF">
                          PDF
                        </button>
                        {s.paymentStatus === 'pending' && (
                          <button onClick={() => handleMarkPaid(s._id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded" title="Mark Paid">
                            <FiCheck />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!salaries.length && (
              <p className="text-center py-8 text-gray-400">
                No salary records. Click &quot;Calculate All Salaries&quot; to generate.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Salary;
