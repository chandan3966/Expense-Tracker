import { Link, useLocation } from "wouter";
import { Home, PieChart, Settings, PlusCircle, WalletCards, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Sidebar({ onAddClick }: { onAddClick: () => void }) {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "flex items-center space-x-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group",
          isActive 
            ? "bg-primary/10 text-primary font-semibold" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}>
          <Icon className={cn("w-5 h-5", isActive && "fill-current")} />
          <span>{label}</span>
        </div>
      </Link>
    );
  };

  return (
    <div className="hidden md:flex flex-col w-64 border-r border-border h-screen sticky top-0 bg-card/50 backdrop-blur-xl p-6">
      <div className="flex items-center space-x-3 mb-10 px-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
          <WalletCards className="w-6 h-6 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold font-display tracking-tight">ExpenseTracker</span>
      </div>

      <div className="space-y-2 flex-1">
        <NavItem href="/" icon={Home} label="Dashboard" />
        <NavItem href="/mandatory" icon={ClipboardList} label="Mandatory" />
        <NavItem href="/stats" icon={PieChart} label="Analytics" />
        <NavItem href="/settings" icon={Settings} label="Settings" />
      </div>

      <div className="pt-6 border-t border-border">
        <Button 
          onClick={onAddClick} 
          className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/25"
        >
          <PlusCircle className="mr-2 w-5 h-5" />
          Add Expense
        </Button>
      </div>
    </div>
  );
}
