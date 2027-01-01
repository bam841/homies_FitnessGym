export interface CashEntry {
  id: string;
  transaction_date: string;
  type: 'inflow' | 'outflow';
  category: string;
  description: string;
  amount: number;
}

export interface CashReport {
  from: string;
  until: string;
  inflow: number;
  outflow: number;
  balance: number;
  entries: CashEntry[];
}

export function cashReportRows(report: CashReport): (string | number)[][] {
  return [
    ['Homies Fitness Gym · Cash Report'],
    [`${report.from} through ${report.until} (exclusive) · Manila · PHP`],
    ['Cash received', report.inflow], ['Expenses', report.outflow], ['Cash balance', report.balance],
    ['Date', 'Direction', 'Category', 'Description', 'Amount (PHP)'],
    ...report.entries.map((row) => [row.transaction_date, row.type, row.category.replace(/_/g, ' '), row.description, row.amount]),
  ];
}
