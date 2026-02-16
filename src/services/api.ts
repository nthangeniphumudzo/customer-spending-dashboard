import apiClient from '@/lib/api-client';
import {
  CustomerProfile,
  SpendingSummary,
  SpendingByCategory,
  MonthlyTrendsResponse,
  TransactionsResponse,
  GoalsResponse,
  FiltersResponse,
  User,
  CustomerSpendingData,
  UserProfile,
  KPIData,
  CategoryData,
  MonthlyTrendData,
  Goal,
} from '@/types';

export const apiService = {
  // Authentication
  async login(email: string, password: string): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const response = await apiClient.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    // Store token
    localStorage.setItem('auth-token', token);
    
    return { user, token };
  },

  async verifyToken(): Promise<{ user: any }> {
    const response = await apiClient.post('/auth/verify');
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('auth-token');
  },

  // Customer Profile
  async getCustomerProfile(customerId: string): Promise<CustomerProfile> {
    const response = await apiClient.get(`/customers/${customerId}/profile`);
    return response.data;
  },

  // Update Customer Profile/Settings
  async updateCustomerProfile(
    customerId: string,
    updates: {
      name?: string;
      email?: string;
      currency?: string;
      accountType?: string;
    }
  ): Promise<{ success: boolean; message: string; profile: CustomerProfile }> {
    const response = await apiClient.put(`/customers/${customerId}/profile`, updates);
    return response.data;
  },

  // Spending Summary
  async getSpendingSummary(
    customerId: string,
    period: '7d' | '30d' | '90d' | '1y' = '30d'
  ): Promise<SpendingSummary> {
    const response = await apiClient.get(
      `/customers/${customerId}/spending/summary`,
      { params: { period } }
    );
    return response.data;
  },

  // Spending by Category
  async getSpendingByCategory(
    customerId: string,
    options: {
      period?: '7d' | '30d' | '90d' | '1y';
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<SpendingByCategory> {
    const response = await apiClient.get(
      `/customers/${customerId}/spending/categories`,
      { params: options }
    );
    return response.data;
  },

  // Monthly Trends
  async getMonthlyTrends(
    customerId: string,
    months: number = 12
  ): Promise<MonthlyTrendsResponse> {
    const response = await apiClient.get(
      `/customers/${customerId}/spending/trends`,
      { params: { months } }
    );
    return response.data;
  },

  // Transactions
  async getTransactions(
    customerId: string,
    options: {
      limit?: number;
      offset?: number;
      category?: string;
      startDate?: string;
      endDate?: string;
      sortBy?: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
    } = {}
  ): Promise<TransactionsResponse> {
    const response = await apiClient.get(
      `/customers/${customerId}/transactions`,
      { params: options }
    );
    return response.data;
  },

  // Goals
  async getGoals(customerId: string): Promise<GoalsResponse> {
    const response = await apiClient.get(`/customers/${customerId}/goals`);
    return response.data;
  },

  // Filters
  async getFilters(customerId: string): Promise<FiltersResponse> {
    const response = await apiClient.get(`/customers/${customerId}/filters`);
    return response.data;
  },

  // Combined method for backward compatibility
  async getCustomerSpendingData(customerId: string): Promise<CustomerSpendingData> {
    const [profile, summary, categories, trends, goals] = await Promise.all([
      this.getCustomerProfile(customerId),
      this.getSpendingSummary(customerId, '30d'),
      this.getSpendingByCategory(customerId, { period: '30d' }),
      this.getMonthlyTrends(customerId, 6),
      this.getGoals(customerId),
    ]);

    // Convert to old format
    const userProfile: UserProfile = {
      id: profile.customerId,
      name: profile.name,
      email: profile.email,
      accountNumber: profile.customerId.padEnd(10, '0'),
      balance: 125000.5, // This would come from profile in real app
      currency: profile.currency,
    };

    const kpis: KPIData = {
      totalSpending: summary.totalSpent,
      monthlySpending: summary.totalSpent,
      averageTransaction: summary.averageTransaction,
      transactionsCount: summary.transactionCount,
      spendingChange: summary.comparedToPrevious.spentChange,
    };

    const categoryData: CategoryData[] = categories.categories.map((cat) => ({
      name: cat.name,
      amount: cat.amount,
      percentage: cat.percentage,
      color: cat.color,
    }));

    const monthlyTrend: MonthlyTrendData[] = trends.trends.map((trend) => ({
      month: new Date(trend.month + '-01').toLocaleDateString('en-US', { month: 'short' }),
      spending: trend.totalSpent,
    }));

    const goalsData: Goal[] = goals.goals.map((goal) => ({
      name: goal.category,
      current: goal.currentSpent,
      target: goal.monthlyBudget,
      progress: goal.percentageUsed,
    }));

    return {
      profile: userProfile,
      kpis,
      categories: categoryData,
      monthlyTrend,
      goals: goalsData,
    };
  },
};

