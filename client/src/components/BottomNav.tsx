import { Link, useLocation } from "wouter";
import { Home, PieChart, Plus, Settings, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav({ onAddClick }: { onAddClick: () => void }) {
  const [location] = useLocation();

  const NavItem = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "flex flex-col items-center justify-center space-y-1 w-full h-full cursor-pointer transition-colors duration-200",
          isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
        )}>
          <Icon className={cn("w-6 h-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
          <span className="text-[10px] font-medium">{label}</span>
        </div>
      </Link>
    );
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border/50 pb-safe md:hidden z-50">
      <div className="flex items-center justify-around h-16 px-2">
        <NavItem href="/" icon={Home} label="Home" />
        <NavItem href="/mandatory" icon={ClipboardList} label="Mandatory" />
        
        <div className="relative -top-5">
          <button 
            onClick={onAddClick}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Plus className="w-8 h-8" strokeWidth={3} />
          </button>
        </div>

        <NavItem href="/stats" icon={PieChart} label="Stats" />
        <NavItem href="/settings" icon={Settings} label="Settings" />
      </div>
    </div>
  );
}
