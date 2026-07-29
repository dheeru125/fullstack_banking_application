import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data: LoginForm) => {
    try {
      const response = await authService.login(data.email, data.password);
      login(response.token, response.user);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2, py: 6 }}>
      <Container maxWidth="xs">
        <Stack spacing={3} alignItems="center">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccountBalanceIcon color="primary" fontSize="large" />
            <Typography variant="h4">SecureBank</Typography>
          </Box>
          <Card sx={{ width: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Stack spacing={1} sx={{ mb: 3 }}>
                <Typography variant="h5" component="h1">
                  Sign in
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  New here?{' '}
                  <Link component={RouterLink} to="/register" fontWeight={700}>
                    Create an account
                  </Link>
                </Typography>
              </Stack>

              <Stack component="form" spacing={2.5} onSubmit={handleSubmit(onSubmit)}>
                <TextField
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  label="Email address"
                  type="email"
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
                <TextField
                  {...register('password', { required: 'Password is required' })}
                  label="Password"
                  type="password"
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                />
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
};

export default LoginPage;
