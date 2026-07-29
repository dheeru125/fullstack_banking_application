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
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  dateOfBirth: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

const RegisterPage: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterForm>();
  const { login } = useAuth();
  const navigate = useNavigate();
  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    try {
      const { confirmPassword, ...registerData } = data;
      const response = await authService.register(registerData);
      login(response.token, response.user);
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', px: 2, py: 6 }}>
      <Container maxWidth="md">
        <Stack spacing={3} alignItems="center">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccountBalanceIcon color="primary" fontSize="large" />
            <Typography variant="h4">SecureBank</Typography>
          </Box>
          <Card sx={{ width: '100%' }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack spacing={1} sx={{ mb: 3 }}>
                <Typography variant="h5" component="h1">
                  Create your account
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Already registered?{' '}
                  <Link component={RouterLink} to="/login" fontWeight={700}>
                    Sign in
                  </Link>
                </Typography>
              </Stack>

              <Stack component="form" spacing={3} onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('firstName', { required: 'First name is required' })}
                      label="First name"
                      error={Boolean(errors.firstName)}
                      helperText={errors.firstName?.message}
                    />
                  </Grid>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('lastName', { required: 'Last name is required' })}
                      label="Last name"
                      error={Boolean(errors.lastName)}
                      helperText={errors.lastName?.message}
                    />
                  </Grid>
                  <Grid xs={12}>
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
                  </Grid>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 8,
                          message: 'Password must be at least 8 characters',
                        },
                      })}
                      label="Password"
                      type="password"
                      error={Boolean(errors.password)}
                      helperText={errors.password?.message}
                    />
                  </Grid>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: value => value === password || 'Passwords do not match',
                      })}
                      label="Confirm password"
                      type="password"
                      error={Boolean(errors.confirmPassword)}
                      helperText={errors.confirmPassword?.message}
                    />
                  </Grid>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('phoneNumber', { required: 'Phone number is required' })}
                      label="Phone number"
                      type="tel"
                      error={Boolean(errors.phoneNumber)}
                      helperText={errors.phoneNumber?.message}
                    />
                  </Grid>
                  <Grid xs={12} md={6}>
                    <TextField
                      {...register('dateOfBirth', { required: 'Date of birth is required' })}
                      label="Date of birth"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      error={Boolean(errors.dateOfBirth)}
                      helperText={errors.dateOfBirth?.message}
                    />
                  </Grid>
                </Grid>

                <Divider />

                <Stack spacing={2}>
                  <Typography variant="h6">Address Information</Typography>
                  <TextField
                    {...register('address.street', { required: 'Street address is required' })}
                    label="Street address"
                    error={Boolean(errors.address?.street)}
                    helperText={errors.address?.street?.message}
                  />
                  <Grid container spacing={2}>
                    <Grid xs={12} md={4}>
                      <TextField
                        {...register('address.city', { required: 'City is required' })}
                        label="City"
                        error={Boolean(errors.address?.city)}
                        helperText={errors.address?.city?.message}
                      />
                    </Grid>
                    <Grid xs={12} md={4}>
                      <TextField
                        {...register('address.state', { required: 'State is required' })}
                        label="State"
                        error={Boolean(errors.address?.state)}
                        helperText={errors.address?.state?.message}
                      />
                    </Grid>
                    <Grid xs={12} md={4}>
                      <TextField
                        {...register('address.zipCode', { required: 'ZIP code is required' })}
                        label="ZIP code"
                        error={Boolean(errors.address?.zipCode)}
                        helperText={errors.address?.zipCode?.message}
                      />
                    </Grid>
                  </Grid>
                  <TextField
                    {...register('address.country')}
                    label="Country"
                    defaultValue="US"
                  />
                </Stack>

                <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account...' : 'Create account'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
};

export default RegisterPage;
