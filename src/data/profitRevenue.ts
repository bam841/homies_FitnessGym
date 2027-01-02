export interface LedgerEntry {
  readonly id: string;
  readonly date: string;
  readonly description: string;
  readonly stream: string;
  readonly amount: number;
  readonly isExpense: boolean;
}

// Stitch's December ledger is preview content for the frontend implementation.
export const PROFIT_REVENUE_PREVIEW = {
  grossRevenue: 3_595_200,
  revenueGoal: 4_592_000,
  operatingExpenses: 2_002_000,
  revenueStreams: [
    { label: 'Memberships', amount: 2_441_200 },
    { label: 'Personal Coaching', amount: 756_000 },
    { label: 'Retail & Supplement Bar', amount: 398_000 },
  ],
  entries: [
    { id: 'renewals', date: 'Dec 28', description: 'Monthly Auto-Renewals (Batch A)', stream: 'Memberships', amount: 642_000, isExpense: false },
    { id: 'training', date: 'Dec 27', description: 'Personal Training 12-Session Packs', stream: 'Coaching', amount: 184_500, isExpense: false },
    { id: 'restock', date: 'Dec 26', description: 'Whey & Towel Restock Purchase Order', stream: 'Restock & Supplies', amount: 72_400, isExpense: true },
    { id: 'retail', date: 'Dec 25', description: 'Protein Bar & Shaker Counter Sales', stream: 'Retail Bar', amount: 48_900, isExpense: false },
  ] satisfies readonly LedgerEntry[],
} as const;

export const EXPENSE_AUDIT_CATEGORIES = [
  'Electricity & Utilities', 'Restock & Supplies', 'Equipment Maintenance',
  'Staff Payroll', 'Facility & Rent', 'Marketing & Promo', 'Other Expense',
] as const;
