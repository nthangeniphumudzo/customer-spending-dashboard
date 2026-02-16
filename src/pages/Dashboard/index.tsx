import { useState, useEffect, Suspense, lazy } from 'react';
import ProfileHeader from '@/features/profile/ProfileHeader';
import KPICards from '@/features/spending/KPICards';
import GoalsCards from '@/features/spending/GoalsCards';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { CustomerSpendingData } from '@/types';
import { DashboardPageContainer, ChartsGrid } from './styles';

const TransactionsTable = lazy(() => import('@/features/transactions/TransactionsTable'));
const CategoryPieChart = lazy(() => import('@/components/charts/CategoryPieChart'));
const MonthlyTrendChart = lazy(() => import('@/components/charts/MonthlyTrendChart'));

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<CustomerSpendingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const customerData = await apiService.getCustomerSpendingData(user.id);
        setData(customerData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  if (loading || !data) {
    return (
      <DashboardPageContainer>
        <LoadingSkeleton height="120px" />
        <LoadingSkeleton height="120px" />
        <LoadingSkeleton height="300px" />
        <LoadingSkeleton height="300px" />
        <LoadingSkeleton height="200px" />
        <LoadingSkeleton height="400px" />
      </DashboardPageContainer>
    );
  }

  return (
    <DashboardPageContainer>
      <ProfileHeader profile={data.profile} />
      <KPICards kpis={data.kpis} />
      <ChartsGrid>
        <Suspense fallback={<LoadingSkeleton height="300px" />}>
          <CategoryPieChart data={data.categories} />
        </Suspense>
        <Suspense fallback={<LoadingSkeleton height="300px" />}>
          <MonthlyTrendChart data={data.monthlyTrend} />
        </Suspense>
      </ChartsGrid>
      <GoalsCards goals={data.goals} />
      <Suspense fallback={<LoadingSkeleton height="400px" />}>
        <TransactionsTable />
      </Suspense>
    </DashboardPageContainer>
  );
}

