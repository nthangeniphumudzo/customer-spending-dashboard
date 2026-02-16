import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { SidebarProvider } from '@/contexts/SidebarContext';
import {
  DashboardContainer,
  DashboardMain,
  DashboardContent,
} from './styles';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <DashboardContainer>
        <Sidebar />
        <DashboardMain>
          <Header />
          <DashboardContent>{children}</DashboardContent>
        </DashboardMain>
      </DashboardContainer>
    </SidebarProvider>
  );
}

