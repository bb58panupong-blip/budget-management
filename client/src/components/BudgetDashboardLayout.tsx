import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  FolderOpen,
  ListTodo,
  PlusCircle,
  Scissors,
  CheckCircle,
  FileText,
  BarChart3,
  DollarSign,
  LogOut,
  Menu,
  X,
  Database
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  path: string;
}

interface BudgetDashboardLayoutProps {
  children: ReactNode;
}

export default function BudgetDashboardLayout({ children }: BudgetDashboardLayoutProps) {
  const [location, setLocation] = useLocation();
  const [userRole, setUserRole] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const role = sessionStorage.getItem('userRole');
    const name = sessionStorage.getItem('userName');
    
    if (!role) {
      setLocation("/");
      return;
    }
    
    setUserRole(role);
    setUserName(name || role);
  }, [setLocation]);

  const handleLogout = () => {
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userName');
    toast.success("ออกจากระบบสำเร็จ");
    setLocation("/");
  };

  const getNavItems = (): NavItem[] => {
    const items: NavItem[] = [];

    if (userRole === 'admin') {
      items.push(
        { id: 'summary', label: 'สรุปภาพรวม', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'projects', label: 'จัดการโครงการ', icon: <FolderOpen className="w-5 h-5" />, path: '/dashboard/projects' },
        { id: 'activities', label: 'จัดการกิจกรรม', icon: <ListTodo className="w-5 h-5" />, path: '/dashboard/activities' },
        { id: 'create-request', label: 'สร้างคำขอใหม่', icon: <PlusCircle className="w-5 h-5" />, path: '/dashboard/create-request' },
        { id: 'pending-budget', label: 'ตัดงบประมาณ', icon: <Scissors className="w-5 h-5" />, path: '/dashboard/pending-budget' },
        { id: 'deputy-approve', label: 'อนุมัติ (รอง ผอ.)', icon: <CheckCircle className="w-5 h-5" />, path: '/dashboard/deputy-approve' },
        { id: 'director-approve', label: 'อนุมัติ (ผอ.)', icon: <CheckCircle className="w-5 h-5" />, path: '/dashboard/director-approve' },
        { id: 'all-requests', label: 'คำขอทั้งหมด', icon: <FileText className="w-5 h-5" />, path: '/dashboard/all-requests' },
        { id: 'google-sheets-sync', label: 'Sync Google Sheets', icon: <Database className="w-5 h-5" />, path: '/dashboard/google-sheets-sync' }
      );
    } else if (userRole.startsWith('planner')) {
      items.push(
        { id: 'summary', label: 'ดูยอดคงเหลือ', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'my-requests', label: 'คำขอของฉัน', icon: <FileText className="w-5 h-5" />, path: '/dashboard/my-requests' },
        { id: 'create-request', label: 'สร้างคำขอใหม่', icon: <PlusCircle className="w-5 h-5" />, path: '/dashboard/create-request' }
      );
    } else if (userRole === 'budget-general' || userRole === 'budget-special') {
      items.push(
        { id: 'summary', label: 'สรุปภาพรวม', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'pending-budget', label: 'รอตัดงบประมาณ', icon: <Scissors className="w-5 h-5" />, path: '/dashboard/pending-budget' }
      );
    } else if (userRole === 'finance') {
      items.push(
        { id: 'summary', label: 'สรุปภาพรวม', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'return-money', label: 'คืนเงินยืม', icon: <DollarSign className="w-5 h-5" />, path: '/dashboard/return-money' }
      );
    } else if (userRole === 'deputy') {
      items.push(
        { id: 'summary', label: 'สรุปภาพรวม', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'deputy-approve', label: 'รออนุมัติ (รอง ผอ.)', icon: <CheckCircle className="w-5 h-5" />, path: '/dashboard/deputy-approve' }
      );
    } else if (userRole === 'director') {
      items.push(
        { id: 'summary', label: 'สรุปภาพรวม', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'director-approve', label: 'รออนุมัติ (ผอ.)', icon: <CheckCircle className="w-5 h-5" />, path: '/dashboard/director-approve' }
      );
    } else {
      items.push(
        { id: 'summary', label: 'ดูยอดคงเหลือ', icon: <BarChart3 className="w-5 h-5" />, path: '/dashboard' },
        { id: 'all-requests', label: 'ดูสถานะคำขอ', icon: <FileText className="w-5 h-5" />, path: '/dashboard/all-requests' }
      );
    }

    return items;
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-primary to-primary/90 text-primary-foreground transition-all duration-300 shadow-xl",
          sidebarOpen ? "w-64" : "w-0 -translate-x-full lg:translate-x-0 lg:w-16"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-primary-foreground/20">
          {sidebarOpen && (
            <div className="flex-1">
              <h2 className="text-lg font-bold">ระบบงานงบประมาณ</h2>
              <p className="text-sm opacity-90">{userName}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-primary-foreground hover:bg-primary-foreground/10 lg:hidden"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-2 py-4">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={location === item.path ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3",
                  location === item.path
                    ? "bg-primary-foreground/20 text-primary-foreground font-semibold"
                    : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                )}
                onClick={() => setLocation(item.path)}
              >
                {item.icon}
                {sidebarOpen && <span>{item.label}</span>}
              </Button>
            ))}
          </nav>
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-primary-foreground/20">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>ออกจากระบบ</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 flex flex-col transition-all duration-300",
          sidebarOpen ? "lg:ml-64" : "lg:ml-16"
        )}
      >
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center gap-4 p-4 border-b bg-card">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-semibold">ระบบงานงบประมาณ</h1>
            <p className="text-sm text-muted-foreground">{userName}</p>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
