import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { Account, TransactionRequest } from '../types';
import { accountService, transactionService } from '../services/api';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  InputAdornment,
  Stack,
  TextField,
} from '@mui/material';

interface TransferForm {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
}

const TransferPage: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<TransferForm>();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fromAccountId = watch('fromAccountId');

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const data = await accountService.getAccounts();
        setAccounts(data.filter(account => account.status === 'active'));
      } catch (error) {
        console.error('Failed to fetch accounts:', error);
        toast.error('Failed to load accounts');
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const onSubmit = async (data: TransferForm) => {
    try {
      await transactionService.transfer(data as TransactionRequest);
      toast.success('Transfer completed successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Transfer failed');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const availableToAccounts = accounts.filter(account => account._id !== fromAccountId);
  const selectedFromAccount = accounts.find(account => account._id === fromAccountId);

  if (loading) {
    return (
      <Layout title="Transfer Money">
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 260 }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout title="Transfer Money">
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack component="form" spacing={2.5} onSubmit={handleSubmit(onSubmit)}>
              <TextField
                {...register('fromAccountId', { required: 'Please select a source account' })}
                select
                SelectProps={{ native: true }}
                label="From Account"
                error={Boolean(errors.fromAccountId)}
                helperText={errors.fromAccountId?.message}
              >
                <option value="">Select account</option>
                {accounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.accountType.toUpperCase()} - **** {account.accountNumber.slice(-4)}
                    {' '}
                    ({formatCurrency(account.balance)})
                  </option>
                ))}
              </TextField>

              {selectedFromAccount && (
                <Alert severity="info">
                  Available balance: {formatCurrency(selectedFromAccount.balance)}
                </Alert>
              )}

              <TextField
                {...register('toAccountId', { required: 'Please select a destination account' })}
                select
                SelectProps={{ native: true }}
                label="To Account"
                disabled={!fromAccountId}
                error={Boolean(errors.toAccountId)}
                helperText={errors.toAccountId?.message || (!fromAccountId ? 'Please select a source account first' : undefined)}
              >
                <option value="">Select account</option>
                {availableToAccounts.map((account) => (
                  <option key={account._id} value={account._id}>
                    {account.accountType.toUpperCase()} - **** {account.accountNumber.slice(-4)}
                  </option>
                ))}
              </TextField>

              <TextField
                {...register('amount', {
                  required: 'Amount is required',
                  valueAsNumber: true,
                  min: { value: 0.01, message: 'Amount must be at least ₹0.01' },
                  max: selectedFromAccount ? {
                    value: selectedFromAccount.balance,
                    message: 'Amount cannot exceed available balance',
                  } : undefined,
                })}
                label="Amount"
                type="number"
                inputProps={{ step: '0.01' }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
                error={Boolean(errors.amount)}
                helperText={errors.amount?.message}
              />

              <TextField
                {...register('description', {
                  required: 'Description is required',
                  maxLength: { value: 500, message: 'Description cannot exceed 500 characters' },
                })}
                label="Description"
                placeholder="What's this transfer for?"
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  fullWidth
                  type="button"
                  variant="outlined"
                  color="inherit"
                  onClick={() => navigate('/dashboard')}
                >
                  Cancel
                </Button>
                <Button fullWidth type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? 'Processing...' : 'Transfer Money'}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Layout>
  );
};

export default TransferPage;
