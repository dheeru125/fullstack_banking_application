import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { Account, Transaction } from '../types';
import { accountService } from '../services/api';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';

const AccountDetails: React.FC = () => {
  const { accountId } = useParams<{ accountId: string }>();
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchAccountData = async () => {
      if (!accountId) return;

      try {
        const [accountData, transactionData] = await Promise.all([
          accountService.getAccount(accountId),
          accountService.getAccountTransactions(accountId, currentPage),
        ]);

        setAccount(accountData);
        setTransactions(transactionData.transactions);
        setTotalPages(transactionData.pagination.pages);
      } catch (error) {
        console.error('Failed to fetch account data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAccountData();
  }, [accountId, currentPage]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isIncoming = (transaction: Transaction) => transaction.toAccountId === accountId;

  if (loading) {
    return (
      <Layout title="Account Details">
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 260 }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (!account) {
    return (
      <Layout title="Account Details">
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">Account not found</Typography>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout title={`${account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} Account`}>
      <Stack spacing={3}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Account Information
                </Typography>
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Account Number
                    </Typography>
                    <Typography>{account.accountNumber}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Account Type
                    </Typography>
                    <Typography textTransform="capitalize">{account.accountType}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      size="small"
                      label={account.status}
                      color={account.status === 'active' ? 'success' : 'error'}
                      variant="outlined"
                      sx={{ textTransform: 'capitalize' }}
                    />
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Currency
                    </Typography>
                    <Typography>{account.currency}</Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Balance
                </Typography>
                <Typography variant="h4">{formatCurrency(account.balance)}</Typography>
                {account.interestRate && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Interest Rate: {(account.interestRate * 100).toFixed(2)}%
                  </Typography>
                )}
                {account.overdraftLimit && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Overdraft Limit: {formatCurrency(account.overdraftLimit)}
                  </Typography>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ px: 3, py: 2 }}>
              <Typography variant="h6">Recent Transactions</Typography>
            </Box>
            <Divider />

            {transactions.length === 0 ? (
              <Box sx={{ px: 3, py: 5, textAlign: 'center' }}>
                <Typography color="text.secondary">No transactions found</Typography>
              </Box>
            ) : (
              <List disablePadding>
                {transactions.map((transaction, index) => {
                  const incoming = isIncoming(transaction);
                  return (
                    <React.Fragment key={transaction._id}>
                      <ListItem
                        secondaryAction={
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography
                              fontWeight={700}
                              color={incoming ? 'success.main' : 'error.main'}
                            >
                              {incoming ? '+' : '-'}
                              {formatCurrency(transaction.amount)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" textTransform="capitalize">
                              {transaction.status}
                            </Typography>
                          </Box>
                        }
                        sx={{ px: 3, py: 2 }}
                      >
                        <ListItemIcon>
                          {incoming ? (
                            <ArrowDownwardIcon color="success" />
                          ) : (
                            <ArrowUpwardIcon color="error" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={transaction.description}
                          secondary={`${transaction.reference} | ${formatDate(transaction.createdAt)}`}
                        />
                      </ListItem>
                      {index < transactions.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  );
                })}
              </List>
            )}

            {totalPages > 1 && (
              <>
                <Divider />
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <Typography variant="body2" color="text.secondary">
                    Page {currentPage} of {totalPages}
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </Stack>
              </>
            )}
          </CardContent>
        </Card>
      </Stack>
    </Layout>
  );
};

export default AccountDetails;
