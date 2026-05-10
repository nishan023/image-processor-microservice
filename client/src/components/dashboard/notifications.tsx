'use client';

import { useState, useEffect } from 'react';
import { useImages, ImageJob } from '@/lib/image-context';
import { CheckCircle2, XCircle, Download, X, Bell } from 'lucide-react';

interface Notification {
  id: string;
  image: ImageJob;
  type: 'completed' | 'failed' | 'queued';
  timestamp: Date;
}

export default function Notifications() {
  const { images } = useImages();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [initialFinishedIds] = useState<Set<string>>(new Set(
    images.filter(img => img.status === 'completed' || img.status === 'failed').map(img => img.id)
  ));

  useEffect(() => {
    images.forEach((image) => {
      const isActuallyNew = !initialFinishedIds.has(image.id);
      const hasNotification = notifications.some((n) => n.image.id === image.id);

      // Only notify if it wasn't already finished when we loaded, and we haven't notified yet
      if (isActuallyNew && !hasNotification && !dismissedIds.includes(image.id)) {
        let type: 'completed' | 'failed' | 'queued' = 'queued';
        if (image.status === 'completed') {
          type = 'completed';
        } else if (image.status === 'failed') {
          type = 'failed';
        }

        if (type !== 'queued') {
          const notification: Notification = {
            id: image.id,
            image,
            type,
            timestamp: new Date(),
          };
          setNotifications((prev) => [notification, ...prev]);

          // Auto-hide after 3 seconds
          setTimeout(() => {
            dismiss(image.id);
          }, 3000);
        }
      }
    });
  }, [images, notifications, dismissedIds, initialFinishedIds]);

  const dismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-24 right-8 space-y-4 max-w-sm z-50 pointer-events-none">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`glass rounded-2xl p-5 shadow-2xl border-l-4 animate-in slide-in-from-top-4 fade-in duration-500 pointer-events-auto ${
            notification.type === 'completed'
              ? 'border-l-emerald-500'
              : 'border-l-rose-500'
          }`}
        >
          <div className="flex items-start space-x-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              notification.type === 'completed' ? 'bg-emerald-500/20' : 'bg-rose-500/20'
            }`}>
              {notification.type === 'completed' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-400" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-foreground">
                  {notification.type === 'completed' ? 'Processing Success' : 'Processing Error'}
                </p>
                <button
                  onClick={() => dismiss(notification.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-xs text-muted-foreground truncate mt-1">
                {notification.image.originalFileName}
              </p>
              
              {notification.type === 'completed' && notification.image.outputUrl && (
                <a
                  href={notification.image.outputUrl}
                  download
                  className="inline-flex items-center space-x-1 text-[10px] font-bold text-primary hover:text-primary/80 mt-3 transition-colors uppercase tracking-wider"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Result</span>
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
