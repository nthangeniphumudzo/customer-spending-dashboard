import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { apiService } from '@/services/api';
import { Transaction } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { useDebounce } from '@/hooks/useDebounce';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import {
  TableContainer,
  TableHeader,
  TableTitle,
  Filters,
  SearchInput,
  CategorySelect,
  TableWrapper,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  MerchantCell,
  AmountCell,
  CategoryBadge,
  StatusBadge,
  Pagination,
  PaginationButton,
  PaginationInfo,
} from './styles';


export default function TransactionsTable() {
  const { user } = useAuthStore();
  const { formatCurrency } = useCurrencyStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileCurrency, setProfileCurrency] = useState<string>('ZAR');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    const loadProfileCurrency = async () => {
      if (!user?.id) return;
      try {
        const profile = await apiService.getCustomerProfile(user.id);
        setProfileCurrency(profile.currency || 'ZAR');
      } catch (error) {
        console.error('Failed to load profile currency:', error);
      }
    };
    loadProfileCurrency();
  }, [user?.id]);

  const fetchTransactions = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const limit = 10;
      const offset = (page - 1) * limit;
      
      const response = await apiService.getTransactions(user.id, {
        limit: 100,
        offset: 0,
        category: categoryFilter || undefined,
        sortBy: 'date_desc',
      });
      
      let filteredTransactions = response.transactions;
      if (debouncedSearchTerm) {
        filteredTransactions = response.transactions.filter(
          (txn) =>
            txn.merchant.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            txn.category.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            txn.description?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        );
      }
      
      const paginatedTransactions = filteredTransactions.slice(offset, offset + limit);
      
      setTransactions(paginatedTransactions);
      setPagination({
        page,
        limit,
        total: filteredTransactions.length,
        totalPages: Math.ceil(filteredTransactions.length / limit),
      });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user?.id, page, categoryFilter, debouncedSearchTerm]);

  const categories = [
    'Groceries',
    'Transport',
    'Entertainment',
    'Dining',
    'Shopping',
    'Bills',
  ];

  if (loading && transactions.length === 0) {
    return (
      <TableContainer>
        <LoadingSkeleton height="400px" />
      </TableContainer>
    );
  }

  return (
    <TableContainer>
      <TableHeader>
        <TableTitle>Recent Transactions</TableTitle>
        <Filters>
          <SearchInput
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
          <CategorySelect
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </CategorySelect>
        </Filters>
      </TableHeader>

      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Merchant</TableHeaderCell>
              <TableHeaderCell>Category</TableHeaderCell>
              <TableHeaderCell>Amount</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>
                  {format(new Date(transaction.date), 'MMM dd, yyyy')}
                </TableCell>
                <MerchantCell>{transaction.merchant}</MerchantCell>
                <TableCell>
                  <CategoryBadge>{transaction.category}</CategoryBadge>
                </TableCell>
                <AmountCell>{formatCurrency(transaction.amount, profileCurrency)}</AmountCell>
                <TableCell>
                  <StatusBadge $completed={transaction.status === 'completed'}>
                    {transaction.status}
                  </StatusBadge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>

      {pagination.totalPages > 1 && (
        <Pagination>
          <PaginationButton
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </PaginationButton>
          <PaginationInfo>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </PaginationInfo>
          <PaginationButton
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
          >
            Next
          </PaginationButton>
        </Pagination>
      )}
    </TableContainer>
  );
}
