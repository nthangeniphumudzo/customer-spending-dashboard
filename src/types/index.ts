// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // Only for internal use, never exposed
}

// Customer Profile Types
export interface CustomerProfile {
  customerId: string;
  name: string;
  email: string;
  joinDate: string;
  accountType: string;
  totalSpent: number;
  currency: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  accountNumber: string;
  balance: number;
  currency: string;
}

// Spending Summary Types
export interface SpendingSummary {
  period: string;
  totalSpent: number;
  transactionCount: number;
  averageTransaction: number;
  topCategory: string;
  comparedToPrevious: {
    spentChange: number;
    transactionChange: number;
  };
}

// Category Types
export interface Category {
  name: string;
  amount: number;
  percentage: number;
  transactionCount?: number;
  color: string;
  icon?: string;
}

export interface CategoryData {
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface SpendingByCategory {
  dateRange: {
    startDate: string;
    endDate: string;
  };
  totalAmount: number;
  categories: Category[];
}

// Monthly Trends Types
export interface MonthlyTrend {
  month: string;
  totalSpent: number;
  transactionCount: number;
  averageTransaction: number;
}

export interface MonthlyTrendsResponse {
  trends: MonthlyTrend[];
}

export interface MonthlyTrendData {
  month: string;
  spending: number;
}

// Transaction Types
export interface Transaction {
  id: string;
  date: string;
  merchant: string;
  category: string;
  amount: number;
  description?: string;
  paymentMethod?: string;
  icon?: string;
  categoryColor?: string;
  type: string;
  status: string;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
    page?: number;
    totalPages?: number;
  };
}

// Goals Types
export interface SpendingGoal {
  id: string;
  category: string;
  monthlyBudget: number;
  currentSpent: number;
  percentageUsed: number;
  daysRemaining: number;
  status: 'on_track' | 'warning' | 'exceeded';
}

export interface GoalsResponse {
  goals: SpendingGoal[];
}

export interface Goal {
  name: string;
  current: number;
  target: number;
  progress: number;
}

// Filters Types
export interface CategoryFilter {
  name: string;
  color: string;
  icon: string;
}

export interface DateRangePreset {
  label: string;
  value: string;
}

export interface FiltersResponse {
  categories: CategoryFilter[];
  dateRangePresets: DateRangePreset[];
}

// KPI Types
export interface KPIData {
  totalSpending: number;
  monthlySpending: number;
  averageTransaction: number;
  transactionsCount: number;
  spendingChange: number;
}

// Combined Customer Spending Data (for backward compatibility)
export interface CustomerSpendingData {
  profile: UserProfile;
  kpis: KPIData;
  categories: CategoryData[];
  monthlyTrend: MonthlyTrendData[];
  goals: Goal[];
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user: Omit<User, 'password'>;
}
