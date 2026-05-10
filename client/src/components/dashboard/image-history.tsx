'use client';

import { useImages } from '@/lib/image-context';
import { 
  History, 
  CheckCircle2, 
  Clock, 
  Loader2, 
  AlertCircle, 
  ExternalLink, 
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Download,
  XCircle
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useEffect } from 'react';

export default function ImageHistory() {
  const { images, loading, error, fetchImages, deleteImage, retryImage } = useImages();

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  useEffect(() => {
    // Poll for status updates every 5 seconds if there are active jobs
    const hasActiveJobs = images.some(img => img.status === 'queued' || img.status === 'processing');
    if (hasActiveJobs) {
      const interval = setInterval(fetchImages, 5000);
      return () => clearInterval(interval);
    }
  }, [fetchImages, images]);

  if (error === 'Unauthorized' || error?.includes('Session expired')) {
    return (
      <div className="glass rounded-3xl overflow-hidden p-8 text-center animate-in fade-in duration-500">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-6 ring-1 ring-red-500/20">
          <AlertCircle className="w-8 h-8 text-red-400" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Session Expired</h3>
        <p className="text-muted-foreground max-w-[250px] mx-auto leading-relaxed mb-6">
          Your session has timed out. Please sign in again to view your activity.
        </p>
        <button 
          onClick={() => window.location.href = '/auth/login'}
          className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-bold hover:scale-105 transition-transform"
        >
          Sign In
        </button>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-amber-400" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'processing':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  return (
    <div className="glass rounded-3xl overflow-hidden group">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/20 group-hover:ring-primary/40 transition-all duration-500">
              <History className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-foreground">Activity Feed</h2>
              <p className="text-sm text-muted-foreground font-medium">Real-time status of your transformations</p>
            </div>
          </div>
          <button 
            onClick={() => fetchImages()}
            disabled={loading}
            className="p-3 rounded-xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all duration-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="relative min-h-[400px]">
          <div className="absolute inset-0 overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-4">
              {images.length > 0 ? (
                images.map((job) => (
                  <div 
                    key={job.id} 
                    className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300 group/item"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ring-1 ring-white/10 group-hover/item:ring-primary/30 transition-all duration-300">
                          <ImageIcon className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground truncate max-w-[200px] md:max-w-[300px]">
                            {job.originalFileName}
                          </span>
                          <div className="flex items-center space-x-3 mt-1.5">
                            <span className="text-xs text-muted-foreground flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatDistanceToNow(new Date(job.uploadedAt), { addSuffix: true })}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center space-x-1.5 ${getStatusStyle(job.status)}`}>
                              {getStatusIcon(job.status)}
                              <span>{job.status}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {job.status === 'completed' && job.outputUrl && (
                          <a 
                            href={job.outputUrl} 
                            download={job.originalFileName}
                            className="p-2.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200"
                            title="Download to Local"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                        {job.status === 'failed' && (
                          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400" title="Processing Failed">
                            <XCircle className="w-4 h-4" />
                          </div>
                        )}
                        <button 
                          onClick={() => deleteImage(job.id)}
                          className="p-2.5 rounded-lg bg-white/5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
                          title="Remove Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {job.transformations && job.transformations.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {job.transformations.map((t, idx) => (
                          <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/5">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {job.errorMessage && (
                      <div className="mt-3 p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-[11px] text-red-400/80 leading-relaxed font-medium">
                        {job.errorMessage}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 ring-1 ring-white/10 group-hover:ring-primary/50 transition-all duration-500">
                    <History className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">No active jobs</h3>
                  <p className="text-muted-foreground max-w-[250px] leading-relaxed">
                    Upload an image to start your transformation journey.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
