import { memo, useMemo } from 'react';
import { KPIData } from '@/types';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import {
  KPIGrid,
  KPICard,
  KPILabel,
  KPIValue,
  KPIChange,
} from './styles';

interface KPICardsProps {
  kpis: KPIData;
}

function KPICards({ kpis }: KPICardsProps) {
  const { formatCurrency } = useCurrencyStore();

  const kpiItems = useMemo(() => [
    {
      label: 'Total Spending',
      value: formatCurrency(kpis.totalSpending),
      change: null,
    },
    {
      label: 'Monthly Spending',
      value: formatCurrency(kpis.monthlySpending),
      change: kpis.spendingChange,
    },
    {
      label: 'Avg Transaction',
      value: formatCurrency(kpis.averageTransaction),
      change: null,
    },
    {
      label: 'Transactions',
      value: kpis.transactionsCount.toLocaleString(),
      change: null,
    },
  ], [kpis, formatCurrency]);

  return (
    <KPIGrid>
      {kpiItems.map((kpi, index) => (
        <KPICard key={index}>
          <KPILabel>{kpi.label}</KPILabel>
          <KPIValue>{kpi.value}</KPIValue>
          {kpi.change !== null && (
            <KPIChange $positive={kpi.change >= 0}>
              {kpi.change >= 0 ? '↑' : '↓'} {Math.abs(kpi.change).toFixed(1)}%
            </KPIChange>
          )}
        </KPICard>
      ))}
    </KPIGrid>
  );
}

export default memo(KPICards);
