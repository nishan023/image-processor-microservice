'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp, resendOtp, loading, error: authError } = useAuth();
  const email = searchParams.get('email') || '';
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await verifyOtp(email, otp);
      router.push('/dashboard');
    } catch {
      setError(authError || 'OTP verification failed');
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendOtp(email);
      setCountdown(60);
    } catch {
      setError('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-xl backdrop-blur-xl bg-card/50 border border-border/50 shadow-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Verify your email</h1>
        <p className="text-muted-foreground">
          We&apos;ve sent a 6-digit code to <br />
          <span className="text-foreground font-medium">{email}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Enter OTP Code
          </label>
          <Input
            type="text"
            placeholder="000000"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            className="w-full bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground text-center text-2xl tracking-widest"
            disabled={loading}
          />
        </div>

        {(error || authError) && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/50 text-destructive text-sm">
            {error || authError}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10"
        >
          {loading ? 'Verifying...' : 'Verify OTP'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground mb-4">
          Didn&apos;t receive the code?
        </p>
        <Button
          onClick={handleResend}
          disabled={countdown > 0 || resending}
          variant="outline"
          className="w-full"
        >
          {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
        </Button>
      </div>
    </div>
  );
}
