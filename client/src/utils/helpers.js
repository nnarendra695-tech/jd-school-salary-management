export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const getCurrentMonthYear = () => {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
};

export const getStatusBadge = (status) => {
  const map = {
    active: 'badge-success',
    inactive: 'badge-danger',
    'on-leave': 'badge-warning',
    present: 'badge-success',
    absent: 'badge-danger',
    'half-day': 'badge-warning',
    pending: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
    paid: 'badge-success',
  };
  return map[status] || 'badge-info';
};

export const DEPARTMENTS = ['Teaching', 'Administration', 'Support', 'Management', 'Accounts'];
export const LEAVE_TYPES = ['casual', 'sick', 'earned', 'unpaid', 'maternity', 'other'];
