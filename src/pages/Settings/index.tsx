import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import { apiService } from '@/services/api';
import {
  PageContainer,
  PageTitle,
  SettingsCard,
  SettingsSection,
  SectionTitle,
  SettingItem,
  Label,
  Input,
  Select,
  SaveButton,
  SuccessMessage,
  ErrorMessage,
} from './styles';

interface SettingsFormData {
  name: string;
  email: string;
  currency: string;
  accountType: string;
}

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { currency, setCurrency } = useCurrencyStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SettingsFormData>();

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) return;

      try {
        const profileData = await apiService.getCustomerProfile(user.id);
        setProfile(profileData);
        const userCurrency = profileData.currency || 'ZAR';
        reset({
          name: profileData.name || user.name || '',
          email: profileData.email || user.email || '',
          currency: userCurrency,
          accountType: profileData.accountType || 'standard',
        });
        setCurrency(userCurrency);
      } catch (err) {
        console.error('Failed to load profile:', err);
        reset({
          name: user.name || '',
          email: user.email || '',
          currency: 'ZAR',
          accountType: 'standard',
        });
      }
    };

    loadProfile();
  }, [user, reset]);

  const onSubmit = useCallback(async (data: SettingsFormData) => {
    if (!user?.id) {
      setError('User not authenticated');
      return;
    }

    const previousProfile = profile;
    const optimisticProfile = {
      ...previousProfile,
      name: data.name,
      email: data.email,
      currency: data.currency,
      accountType: data.accountType,
    };
    setProfile(optimisticProfile);

    if (data.currency !== currency) {
      setCurrency(data.currency);
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await apiService.updateCustomerProfile(user.id, {
        name: data.name,
        email: data.email,
        currency: data.currency,
        accountType: data.accountType,
      });

      useAuthStore.getState().setUser({
        ...user,
        name: result.profile.name,
        email: result.profile.email,
      });

      setProfile(result.profile);
      setSuccess('Settings saved successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setProfile(previousProfile);
      if (data.currency !== currency) {
        setCurrency(currency);
      }
      setError(err.response?.data?.error || err.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  }, [user, profile, currency, setCurrency]);

  if (!user) {
    return (
      <PageContainer>
        <PageTitle>Settings</PageTitle>
        <SettingsCard>
          <ErrorMessage>Please log in to view settings</ErrorMessage>
        </SettingsCard>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageTitle>Settings</PageTitle>
      
      <SettingsCard>
        <form onSubmit={handleSubmit(onSubmit)}>
          {success && <SuccessMessage>{success}</SuccessMessage>}
          {error && <ErrorMessage>{error}</ErrorMessage>}

          <SettingsSection>
            <SectionTitle>Profile Information</SectionTitle>
            <SettingItem>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <ErrorMessage>{errors.name.message}</ErrorMessage>}
            </SettingItem>
            <SettingItem>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
              />
              {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
            </SettingItem>
          </SettingsSection>

          <SettingsSection>
            <SectionTitle>Preferences</SectionTitle>
            <SettingItem>
              <Label htmlFor="currency">Currency</Label>
              <Select
                id="currency"
                {...register('currency', { required: 'Currency is required' })}
              >
                <option value="ZAR">ZAR (South African Rand)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
              </Select>
            </SettingItem>
            <SettingItem>
              <Label htmlFor="accountType">Account Type</Label>
              <Select
                id="accountType"
                {...register('accountType', { required: 'Account type is required' })}
              >
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
              </Select>
            </SettingItem>
          </SettingsSection>

          <SaveButton type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </SaveButton>
        </form>
      </SettingsCard>
    </PageContainer>
  );
}

