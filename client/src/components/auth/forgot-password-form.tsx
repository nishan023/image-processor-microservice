'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { requestForgotPasswordOtp, resetPassword, loading, error: authError } = useAuth();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    try {
      await requestForgotPasswordOtp(email);
      setStep('reset');
    } catch {
      setError(authError || 'Failed to send reset OTP');
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otp || !newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (otp.length !== 6) {
      setError('OTP must be exactly 6 digits');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await resetPassword(email, otp, newPassword);
      router.push('/auth/login?reset=true');
    } catch {
      setError(authError || 'Failed to reset password');
    }
  };

  if (step === 'reset') {
    return (
      <div className="w-full max-w-md mx-auto p-6 rounded-xl backdrop-blur-xl bg-card/50 border border-border/50 shadow-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Reset password</h1>
          <p className="text-muted-foreground">
            We sent a 6-digit code to {email}
          </p>
        </div>

        <form onSubmit={handleResetSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              OTP Code
            </label>
            <Input
              type="text"
              placeholder="123456"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full bg-input/50 border-border/50 text-foreground text-center tracking-widest text-xl"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              New Password
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-input/50 border-border/50 text-foreground"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Confirm New Password
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-input/50 border-border/50 text-foreground"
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
            disabled={loading || otp.length !== 6 || !newPassword || !confirmPassword}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={() => setStep('request')}
            className="w-full mt-2"
          >
            Back
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-xl backdrop-blur-xl bg-card/50 border border-border/50 shadow-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Forgot password</h1>
        <p className="text-muted-foreground">Enter your email and we&apos;ll send you an OTP</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Email Address
          </label>
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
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
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10"
        >
          {loading ? 'Sending OTP...' : 'Send OTP'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/auth/login" className="text-primary hover:underline font-medium">
          Back to login
        </Link>
      </p>
    </div>
  );
}
