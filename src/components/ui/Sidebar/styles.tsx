import styled from 'styled-components';

export const SidebarOverlay = styled.div`
  display: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: ${({ theme }) => theme.zIndex.modalBackdrop};
    animation: fadeIn ${({ theme }) => theme.transitions.base};
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

export const SidebarContainer = styled.aside<{ $collapsed: boolean; $isMobileOpen: boolean }>`
  width: ${({ theme, $collapsed }) =>
    $collapsed ? theme.layout.sidebarCollapsedWidth : theme.layout.sidebarWidth};
  background-color: ${({ theme }) => theme.colors.bgPrimary};
  border-right: 1px solid ${({ theme }) => theme.colors.borderColor};
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  transition: width ${({ theme }) => theme.transitions.base},
    transform ${({ theme }) => theme.transitions.base};
  z-index: ${({ theme }) => theme.zIndex.modal};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    width: ${({ theme }) => theme.layout.sidebarWidth};
    transform: translateX(${({ $isMobileOpen }) => ($isMobileOpen ? '0' : '-100%')});
    box-shadow: ${({ $isMobileOpen, theme }) =>
      $isMobileOpen ? theme.shadows.xl : 'none'};
  }
`;

export const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  height: ${({ theme }) => theme.layout.headerHeight};
`;

export const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  overflow: hidden;
`;

export const ToggleButton = styled.button`
  padding: ${({ theme }) => theme.spacing.xs};
  background: none;
  border: none;
  cursor: pointer;
  font-size: ${({ theme }) => theme.typography.fontSizeLg};
  color: ${({ theme }) => theme.colors.textSecondary};
  transition: color ${({ theme }) => theme.transitions.base};

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

export const Nav = styled.nav`
  flex: 1;
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  overflow-y: auto;
`;

export const NavItem = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
  background-color: ${({ $active }) =>
    $active ? 'rgba(0, 168, 89, 0.1)' : 'transparent'};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeightMedium : 'normal'};
  transition: all ${({ theme }) => theme.transitions.base};
  text-decoration: none;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;

  &:hover {
    background-color: ${({ theme }) => theme.colors.bgSecondary};
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

export const Icon = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSizeLg};
  flex-shrink: 0;
`;

export const Label = styled.span`
  white-space: nowrap;
  overflow: hidden;
`;

export const SidebarFooter = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
`;

export const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: rgba(220, 53, 69, 0.1);
  color: ${({ theme }) => theme.colors.error};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  cursor: pointer;
  transition: background-color ${({ theme }) => theme.transitions.base};
  font-size: ${({ theme }) => theme.typography.fontSizeSm};

  &:hover {
    background-color: rgba(220, 53, 69, 0.2);
  }
`;

