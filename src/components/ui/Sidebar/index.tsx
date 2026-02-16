import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useSidebar } from '@/contexts/SidebarContext';
import CapitecLogo from '@/components/ui/CapitecLogo';
import {
  SidebarContainer,
  SidebarOverlay,
  SidebarHeader,
  LogoWrapper,
  ToggleButton,
  Nav,
  NavItem,
  Icon,
  Label,
  SidebarFooter,
  LogoutButton,
} from './styles';

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
}

const sidebarItems: SidebarItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
  { label: 'Transactions', href: '/dashboard/transactions', icon: '💳' },
  { label: 'Analytics', href: '/dashboard/analytics', icon: '📈' },
  { label: 'Settings', href: '/dashboard/settings', icon: '⚙️' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const { isMobileOpen, closeMobileSidebar } = useSidebar();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = (href: string) => {
    navigate(href);
    closeMobileSidebar();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isMobileOpen && !target.closest('[data-sidebar]') && !target.closest('[data-hamburger]')) {
        closeMobileSidebar();
      }
    };

    if (isMobileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = '';
    };
  }, [isMobileOpen, closeMobileSidebar]);

  return (
    <>
      {isMobileOpen && <SidebarOverlay onClick={closeMobileSidebar} />}
      <SidebarContainer $collapsed={collapsed} $isMobileOpen={isMobileOpen} data-sidebar>
      <SidebarHeader>
        <LogoWrapper>
          <CapitecLogo size={collapsed ? 'small' : 'medium'} />
        </LogoWrapper>
        <ToggleButton
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? '→' : '←'}
        </ToggleButton>
      </SidebarHeader>

      <Nav>
        {sidebarItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavItem
              key={item.href}
              onClick={() => handleNavClick(item.href)}
              $active={isActive}
            >
              <Icon>{item.icon}</Icon>
              {!collapsed && <Label>{item.label}</Label>}
            </NavItem>
          );
        })}
      </Nav>

      <SidebarFooter>
        <LogoutButton onClick={handleLogout}>
          <Icon>🚪</Icon>
          {!collapsed && <span>Logout</span>}
        </LogoutButton>
      </SidebarFooter>
    </SidebarContainer>
    </>
  );
}
