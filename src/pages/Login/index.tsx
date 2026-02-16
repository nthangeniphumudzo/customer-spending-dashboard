import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import CapitecLogo from '@/components/ui/CapitecLogo';
import {
  LoginContainer,
  LoginCard,
  LoginHeader,
  LoginLogo,
  Title,
  Subtitle,
  LoginForm,
  FormGroup,
  Label,
  Input,
  Error,
  ErrorMessage,
  SubmitButton,
} from './styles';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiService.login(data.email, data.password);
      setUser(result.user);
      useAuthStore.getState().setToken(result.token);

      try {
        const profile = await apiService.getCustomerProfile(result.user.id);
        useCurrencyStore.getState().setCurrency(profile.currency || 'ZAR');
      } catch (err) {
        console.error('Failed to load profile for currency:', err);
      }

      const from = (location.state as { from?: string })?.from || '/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <LoginHeader>
          <LoginLogo>
            <CapitecLogo size="large" />
          </LoginLogo>
          <Title>Customer Spending Dashboard</Title>
          <Subtitle>Sign in to access your financial insights</Subtitle>
        </LoginHeader>

        <LoginForm onSubmit={handleSubmit(onSubmit)}>
          {error && <ErrorMessage>{error}</ErrorMessage>}

          <FormGroup>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="admin@capitec.com"
            />
            {errors.email && <Error>{errors.email.message}</Error>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              placeholder="Enter your password"
            />
            {errors.password && <Error>{errors.password.message}</Error>}
          </FormGroup>

          <SubmitButton type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </SubmitButton>
        </LoginForm>
      </LoginCard>
    </LoginContainer>
  );
}

