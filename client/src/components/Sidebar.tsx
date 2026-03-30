import { Link, useLocation } from "wouter";
import { Home, PieChart, Settings, PlusCircle, WalletCards, ClipboardList, LogOut, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Sidebar({ onAddClick }: { onAddClick: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      window.location.href = "/login";
    } catch {
      toast({ title: "Logout failed", variant: "destructive" });
    }
  };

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

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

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

      <div className="pt-6 space-y-3 border-t border-border">
        <Button 
          onClick={onAddClick} 
          className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/25"
          data-testid="button-add-expense-sidebar"
        >
          <PlusCircle className="mr-2 w-5 h-5" />
          Add Expense
        </Button>

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-muted transition-colors text-left"
                data-testid="button-user-menu"
              >
                <Avatar className="w-8 h-8 shrink-0">
                  <AvatarImage src={user.profilePicture ?? undefined} />
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email ?? user.phone ?? "Signed in"}
                  </p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem className="gap-2 text-muted-foreground" disabled>
                <UserCircle className="w-4 h-4" />
                {user.name}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
