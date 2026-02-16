import { useState, useEffect } from 'react';
import CategoryPieChart from '@/components/charts/CategoryPieChart';
import MonthlyTrendChart from '@/components/charts/MonthlyTrendChart';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { CustomerSpendingData } from '@/types';
import { PageContainer, PageTitle, ChartsGrid } from './styles';

export default function AnalyticsPage() {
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
        console.error('Failed to fetch analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  if (loading || !data) {
    return (
      <PageContainer>
        <PageTitle>Analytics</PageTitle>
        <LoadingSkeleton height="300px" />
        <LoadingSkeleton height="300px" />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageTitle>Analytics</PageTitle>
      <ChartsGrid>
        <CategoryPieChart data={data.categories} />
        <MonthlyTrendChart data={data.monthlyTrend} />
      </ChartsGrid>
    </PageContainer>
  );
}

