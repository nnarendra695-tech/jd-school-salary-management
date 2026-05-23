import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiDownload, FiPrinter, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { getPayslipDataAPI, downloadPayslipPDF } from '../services/api';
import { formatCurrency, MONTHS } from '../utils/helpers';
import { generateClientPayslipPDF } from '../utils/payslipPdf';

const Payslip = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPayslip(); }, [id]);

  const fetchPayslip = async () => {
    try {
      const { data: res } = await getPayslipDataAPI(id);
      setData(res.data);
    } catch {
      toast.error('Failed to load payslip');
    } finally {
      setLoading(false);
    }
  };

  const handleServerPDF = async () => {
    try {
      const { data: blob } = await downloadPayslipPDF(id);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Download failed');
    }
  };

  const handleClientPDF = () => {
    if (data) generateClientPayslipPDF(data.salary, data.settings);
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;
  if (!data) return null;

  const { salary, settings } = data;
  const emp = salary.employee;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 no-print">
        <button onClick={() => navigate('/salary')} className="btn-secondary flex items-center gap-2">
          <FiArrowLeft /> Back
        </button>
        <button onClick={() => window.print()} className="btn-secondary flex items-center gap-2">
          <FiPrinter /> Print
        </button>
        <button onClick={handleServerPDF} className="btn-primary flex items-center gap-2">
          <FiDownload /> Download PDF (Server)
        </button>
        <button onClick={handleClientPDF} className="btn-secondary flex items-center gap-2">
          <FiDownload /> Download PDF (Client)
        </button>
      </div>

      <div id="payslip" className="card max-w-3xl mx-auto print:shadow-none print:border-0">
        {/* School header */}
        <div className="text-center border-b pb-6 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl font-bold text-primary-700">JD</span>
          </div>
          <h1 className="text-2xl font-bold text-primary-800">{settings.schoolName || 'J D School'}</h1>
          <p className="text-gray-500 text-sm mt-1">{settings.schoolAddress}</p>
          <p className="text-gray-400 text-xs">{settings.schoolPhone} | {settings.schoolEmail}</p>
          <h2 className="text-lg font-semibold mt-4 underline">SALARY PAYSLIP</h2>
          <p className="text-sm text-gray-600 mt-1">{MONTHS[salary.month - 1]} {salary.year}</p>
        </div>

        {/* Employee details */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div><span className="text-gray-500">Employee ID:</span> <span className="font-medium">{emp.employeeId}</span></div>
          <div><span className="text-gray-500">Name:</span> <span className="font-medium">{emp.fullName}</span></div>
          <div><span className="text-gray-500">Department:</span> {emp.department}</div>
          <div><span className="text-gray-500">Designation:</span> {emp.designation}</div>
          <div><span className="text-gray-500">Email:</span> {emp.email}</div>
          <div><span className="text-gray-500">Phone:</span> {emp.phone}</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Earnings */}
          <div>
            <h3 className="font-semibold text-primary-700 mb-3 border-b pb-2">Earnings</h3>
            <div className="space-y-2 text-sm">
              {[['Basic Salary', salary.basic], ['HRA', salary.hra], ['DA', salary.da], ['Bonus', salary.bonus], ['Overtime', salary.overtime]].map(([l, v]) => (
                <div key={l} className="flex justify-between"><span>{l}</span><span>{formatCurrency(v)}</span></div>
              ))}
              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Gross Salary</span><span>{formatCurrency(salary.grossSalary)}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="font-semibold text-red-600 mb-3 border-b pb-2">Deductions</h3>
            <div className="space-y-2 text-sm">
              {[['PF Deduction', salary.pfDeduction], ['Leave Deduction', salary.leaveDeduction], ['Tax Deduction', salary.taxDeduction], ['Other', salary.otherDeductions]].map(([l, v]) => (
                <div key={l} className="flex justify-between"><span>{l}</span><span>{formatCurrency(v)}</span></div>
              ))}
              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Total Deductions</span><span>{formatCurrency(salary.totalDeductions)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Net salary */}
        <div className="mt-8 bg-primary-600 text-white rounded-xl p-4 text-center">
          <p className="text-sm opacity-80">Net Salary</p>
          <p className="text-3xl font-bold">{formatCurrency(salary.netSalary)}</p>
        </div>

        {/* Attendance & bank */}
        <div className="mt-6 text-sm text-gray-600 grid grid-cols-2 gap-4">
          <div>
            <p>Present: {salary.presentDays} | Absent: {salary.absentDays} | Half: {salary.halfDays}</p>
            <p>Status: <span className="capitalize font-medium">{salary.paymentStatus}</span></p>
          </div>
          {emp.bankDetails?.accountNumber && (
            <div>
              <p>Bank: {emp.bankDetails.bankName}</p>
              <p>A/C: {emp.bankDetails.accountNumber}</p>
              <p>IFSC: {emp.bankDetails.ifsc}</p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          This is a computer-generated payslip. No signature required.
        </p>
      </div>
    </div>
  );
};

export default Payslip;
