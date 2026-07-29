import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Layout from '../components/Layout';
import { Account } from '../types';
import { accountService } from '../services/api';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PaymentsIcon from '@mui/icons-material/Payments';
import SavingsIcon from '@mui/icons-material/Savings';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VisibilityIcon from '@mui/icons-material/Visibility';

const Dashboard: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const data = await accountService.getAccounts();
        setAccounts(data);
      } catch (error) {
        console.error('Failed to fetch accounts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking':
        return <CreditCardIcon color="secondary" />;
      case 'savings':
        return <SavingsIcon color="success" />;
      case 'credit':
        return <TrendingUpIcon color="primary" />;
      default:
        return <AccountBalanceWalletIcon color="action" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 260 }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <Stack spacing={3}>
        <Card
          sx={{
            color: 'primary.contrastText',
            bgcolor: 'primary.main',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              Total Balance
            </Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>
              {formatCurrency(totalBalance)}
            </Typography>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {accounts.map((account) => (
            <Grid key={account._id} xs={12} md={6} lg={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack spacing={2}>
                    <Stack direction="row" justifyContent="space-between" gap={2}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        {getAccountIcon(account.accountType)}
                        <Box>
                          <Typography variant="h6" textTransform="capitalize">
                            {account.accountType} Account
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            **** {account.accountNumber.slice(-4)}
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        size="small"
                        label={account.status}
                        color={account.status === 'active' ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Stack>

                    <Box>
                      <Typography variant="h5">{formatCurrency(account.balance)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {account.currency}
                      </Typography>
                    </Box>

                    {account.interestRate && (
                      <Typography variant="body2" color="text.secondary">
                        Interest Rate: {(account.interestRate * 100).toFixed(2)}%
                      </Typography>
                    )}

                    <Button
                      component={RouterLink}
                      to={`/account/${account._id}`}
                      variant="outlined"
                      startIcon={<VisibilityIcon />}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      View Details
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid xs={12} md={4}>
                <Button
                  fullWidth
                  component={RouterLink}
                  to="/transfer"
                  variant="contained"
                  startIcon={<PaymentsIcon />}
                >
                  Transfer Money
                </Button>
              </Grid>
              <Grid xs={12} md={4}>
                <Button fullWidth variant="outlined">
                  Pay Bills
                </Button>
              </Grid>
              <Grid xs={12} md={4}>
                <Button fullWidth variant="outlined">
                  Deposit Check
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Stack>
    </Layout>
  );
};

export default Dashboard;
