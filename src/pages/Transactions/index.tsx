import TransactionsTable from '@/features/transactions/TransactionsTable';
import { PageContainer, PageTitle } from './styles';

export default function TransactionsPage() {
  return (
    <PageContainer>
      <PageTitle>Transactions</PageTitle>
      <TransactionsTable />
    </PageContainer>
  );
}

