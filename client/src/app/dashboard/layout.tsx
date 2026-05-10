import { AuthProvider } from '@/lib/auth-context';
import { ImageProvider } from '@/lib/image-context';
import DashboardHeader from '@/components/dashboard/header';
import Notifications from '@/components/dashboard/notifications';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ImageProvider>
        <DashboardHeader />
        <main className="min-h-screen bg-background relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] animate-pulse-glow" />
            <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-secondary/5 rounded-full blur-[100px] animate-float" />
            <div className="absolute top-[20%] right-[15%] w-[20%] h-[20%] bg-primary/10 rounded-full blur-[80px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
          </div>

          <div className="max-w-6xl mx-auto py-12 px-6 relative z-10">
            {children}
          </div>
        </main>
        <Notifications />
      </ImageProvider>
    </AuthProvider>
  );
}
