import { useEffect, useState } from 'react';
import { FiUsers, FiDollarSign, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import toast from 'react-hot-toast';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getDashboardStatsAPI } from '../services/api';
import { formatCurrency, getCurrentMonthYear } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { month, year } = getCurrentMonthYear();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await getDashboardStatsAPI({ month, year });
      setStats(data.data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;
  if (!stats) return null;

  const payrollChartData = {
    labels: stats.payrollTrend?.map((t) => t.label) || [],
    datasets: [{
      label: 'Monthly Payroll (Rs.)',
      data: stats.payrollTrend?.map((t) => t.total) || [],
      backgroundColor: 'rgba(37, 99, 235, 0.7)',
      borderRadius: 6,
    }],
  };

  const deptChartData = {
    labels: stats.departments?.map((d) => d._id) || [],
    datasets: [{
      data: stats.departments?.map((d) => d.count) || [],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
    }],
  };

  const attendanceTotal = (stats.attendance?.present || 0) + (stats.attendance?.absent || 0) + (stats.attendance?.halfDay || 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={stats.totalEmployees} icon={FiUsers} color="primary" subtitle={`${stats.activeEmployees} active`} />
        <StatCard title="Monthly Payroll" value={formatCurrency(stats.monthlyPayroll)} icon={FiDollarSign} color="green" />
        <StatCard title="Present Today" value={stats.attendance?.present || 0} icon={FiCalendar} color="purple" subtitle={`of ${attendanceTotal} records`} />
        <StatCard title="Pending Leaves" value={stats.pendingLeaves} icon={FiAlertCircle} color="yellow" subtitle={`${stats.pendingPayments} pending payments`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Payroll Trend (6 Months)</h3>
          <Bar data={payrollChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Employees by Department</h3>
          <Doughnut data={deptChartData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Salary Updates</h3>
          <div className="space-y-3">
            {stats.recentActivities?.salaries?.map((s) => (
              <div key={s._id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{s.employee?.fullName}</p>
                  <p className="text-xs text-gray-500">{s.employee?.employeeId}</p>
                </div>
                <span className="text-sm font-semibold text-green-600">{formatCurrency(s.netSalary)}</span>
              </div>
            )) || <p className="text-gray-400 text-sm">No recent activity</p>}
          </div>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Leave Requests</h3>
          <div className="space-y-3">
            {stats.recentActivities?.leaves?.map((l) => (
              <div key={l._id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{l.employee?.fullName}</p>
                  <p className="text-xs text-gray-500">{l.leaveType} - {l.days} day(s)</p>
                </div>
                <span className={`badge ${l.status === 'approved' ? 'badge-success' : l.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                  {l.status}
                </span>
              </div>
            )) || <p className="text-gray-400 text-sm">No recent leaves</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
