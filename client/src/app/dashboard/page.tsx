import { Metadata } from 'next';
import ImageUploader from '@/components/dashboard/image-uploader';
import ImageHistory from '@/components/dashboard/image-history';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dashboard - ImageSync',
  description: 'Manage your image processing tasks',
};

export default function DashboardPage() {
  return (
    <div className="space-y-12">
      <div className="relative">
        <div className="flex items-center space-x-2 mb-4 animate-in fade-in slide-in-from-left duration-700">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-primary/80">Command Center</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-foreground mb-4 tracking-tighter animate-in fade-in slide-in-from-left duration-1000">
          Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient">Imagery</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed animate-in fade-in slide-in-from-left duration-1000 delay-200">
          Transform your raw images into optimized assets with our event-driven processing engine. 
          Select your workflow and watch the magic happen in real-time.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-5 animate-in fade-in slide-in-from-bottom duration-1000 delay-300">
          <ImageUploader />
        </div>
        <div className="xl:col-span-7 animate-in fade-in slide-in-from-bottom duration-1000 delay-500">
          <ImageHistory />
        </div>
      </div>
    </div>
  );
}
