/**
 * Salary calculation utilities
 * Net = (Basic + HRA + DA + Bonus + Overtime) - (PF + Leave + Tax + Other Deductions)
 */

const calculateHRA = (basic, hraPercent = 40) => {
  return Math.round((basic * hraPercent) / 100);
};

const calculateDA = (basic, daPercent = 20) => {
  return Math.round((basic * daPercent) / 100);
};

const calculatePF = (basic, pfPercent = 12) => {
  return Math.round((basic * pfPercent) / 100);
};

const calculateTax = (grossAnnual) => {
  // Simplified Indian tax slab (annual)
  if (grossAnnual <= 250000) return 0;
  if (grossAnnual <= 500000) return Math.round((grossAnnual - 250000) * 0.05 / 12);
  if (grossAnnual <= 1000000) return Math.round((12500 + (grossAnnual - 500000) * 0.2) / 12);
  return Math.round((112500 + (grossAnnual - 1000000) * 0.3) / 12);
};

const calculateLeaveDeduction = (basic, absentDays, workingDays = 26) => {
  if (!absentDays || absentDays <= 0) return 0;
  const perDay = basic / workingDays;
  return Math.round(perDay * absentDays);
};

/**
 * Full salary breakdown for an employee for a given month
 */
const computeSalary = ({
  basic,
  hraPercent = 40,
  daPercent = 20,
  pfPercent = 12,
  bonus = 0,
  overtime = 0,
  absentDays = 0,
  halfDays = 0,
  otherDeductions = 0,
  workingDays = 26,
}) => {
  const hra = calculateHRA(basic, hraPercent);
  const da = calculateDA(basic, daPercent);
  const pfDeduction = calculatePF(basic, pfPercent);

  const effectiveAbsent = absentDays + halfDays * 0.5;
  const leaveDeduction = calculateLeaveDeduction(basic, effectiveAbsent, workingDays);

  const grossSalary = basic + hra + da + bonus + overtime;
  const grossAnnual = grossSalary * 12;
  const taxDeduction = calculateTax(grossAnnual);

  const totalDeductions = pfDeduction + leaveDeduction + taxDeduction + otherDeductions;
  const netSalary = Math.max(0, grossSalary - totalDeductions);

  return {
    basic,
    hra,
    da,
    bonus,
    overtime,
    pfDeduction,
    leaveDeduction,
    taxDeduction,
    otherDeductions,
    grossSalary,
    totalDeductions,
    netSalary,
  };
};

module.exports = {
  calculateHRA,
  calculateDA,
  calculatePF,
  calculateTax,
  calculateLeaveDeduction,
  computeSalary,
};
