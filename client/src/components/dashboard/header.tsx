'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useImages } from '@/lib/image-context';
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon, Zap } from 'lucide-react';

export default function DashboardHeader() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { clearImages } = useImages();

  const handleLogout = async () => {
    await logout();
    clearImages();
    router.push('/auth/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 backdrop-blur-xl bg-card/30">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 animate-pulse-glow">
            <Zap className="text-primary-foreground w-6 h-6 fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">ImageSync</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">Event-Driven Engine</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          {user && (
            <div className="flex items-center space-x-3 px-4 py-2 rounded-full bg-background/50 border border-border/50">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border border-white/10">
                <UserIcon className="w-4 h-4 text-secondary-foreground" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-foreground leading-none">{user.username}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{user.email}</p>
              </div>
            </div>
          )}
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
