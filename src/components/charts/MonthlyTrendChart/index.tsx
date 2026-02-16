import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { ChartContainer, ChartTitle } from './styles';

interface MonthlyData {
  month: string;
  spending: number;
}

interface MonthlyTrendChartProps {
  data: MonthlyData[];
}

export default function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  const { formatCurrency } = useCurrencyStore();

  return (
    <ChartContainer>
      <ChartTitle>Monthly Spending Trend</ChartTitle>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dee2e6" />
          <XAxis
            dataKey="month"
            stroke="#495057"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#495057"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => {
              const formatted = formatCurrency(value);
              const numericValue = value / 1000;
              const match = formatted.match(/[^\d\s,.-]+/);
              const symbol = match ? match[0] : '';
              return `${symbol}${numericValue.toFixed(1)}k`;
            }}
          />
          <Tooltip
            formatter={(value: number | undefined) => value !== undefined ? formatCurrency(value) : ''}
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #dee2e6',
              borderRadius: '8px',
            }}
          />
          <Legend />
              <Line
                type="monotone"
                dataKey="spending"
                stroke="#00A859"
                strokeWidth={2}
                dot={{ fill: '#00A859', r: 4 }}
                activeDot={{ r: 6 }}
                name="Spending"
              />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

