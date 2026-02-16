import { UserProfile } from '@/types';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import {
  ProfileHeaderContainer,
  ProfileInfo,
  Avatar,
  Details,
  Name,
  Email,
  AccountNumber,
  Balance,
  BalanceLabel,
  BalanceAmount,
} from './styles';

interface ProfileHeaderProps {
  profile: UserProfile;
}

export default function ProfileHeader({ profile }: ProfileHeaderProps) {
  const { formatCurrency } = useCurrencyStore();

  return (
    <ProfileHeaderContainer>
      <ProfileInfo>
        <Avatar>{profile.name.charAt(0).toUpperCase()}</Avatar>
        <Details>
          <Name>{profile.name}</Name>
          <Email>{profile.email}</Email>
          <AccountNumber>Account: {profile.accountNumber}</AccountNumber>
        </Details>
      </ProfileInfo>
      <Balance>
        <BalanceLabel>Account Balance</BalanceLabel>
        <BalanceAmount>{formatCurrency(profile.balance, profile.currency)}</BalanceAmount>
      </Balance>
    </ProfileHeaderContainer>
  );
}
