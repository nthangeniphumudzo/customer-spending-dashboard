import { useAuthStore } from '@/store/useAuthStore';
import { useSidebar } from '@/contexts/SidebarContext';
import CapitecLogo from '@/components/ui/CapitecLogo';
import {
  HeaderContainer,
  HeaderContent,
  HamburgerButton,
  HamburgerIcon,
  HeaderLogo,
  Title,
  UserInfo,
  UserName,
} from './styles';

export default function Header() {
  const { user } = useAuthStore();
  const { toggleMobileSidebar, isMobileOpen } = useSidebar();
  const userName = user?.name || 'User';

  return (
    <HeaderContainer>
      <HeaderContent>
        <HamburgerButton onClick={toggleMobileSidebar} aria-label="Toggle menu" data-hamburger>
          <HamburgerIcon $isOpen={isMobileOpen}>
            <span></span>
            <span></span>
            <span></span>
          </HamburgerIcon>
        </HamburgerButton>
        <HeaderLogo>
          <CapitecLogo size="small" showText={false} />
        </HeaderLogo>
        <Title>Dashboard</Title>
        <UserInfo>
          <UserName>Welcome, {userName}</UserName>
        </UserInfo>
      </HeaderContent>
    </HeaderContainer>
  );
}
