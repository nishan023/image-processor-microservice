'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SignupForm() {
  const router = useRouter();
  const { signup, requestSignupOtp, loading, error: authError } = useAuth();
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await requestSignupOtp(email);
      setStep('otp');
    } catch {
      setError(authError || 'Failed to send OTP');
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await signup(email, password, username, otp);
      router.push('/auth/login?registered=true');
    } catch {
      setError(authError || 'Signup failed');
    }
  };

  if (step === 'otp') {
    return (
      <div className="w-full max-w-md mx-auto p-6 rounded-xl backdrop-blur-xl bg-card/50 border border-border/50 shadow-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Verify Email</h1>
          <p className="text-muted-foreground">We sent a 6-digit code to {email}</p>
        </div>

        <form onSubmit={handleOtpSubmit} className="space-y-4">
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
            {loading ? 'Verifying...' : 'Verify & Register'}
          </Button>
          
          <Button
            type="button"
            variant="ghost"
            onClick={() => setStep('form')}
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
        <h1 className="text-3xl font-bold text-foreground mb-2">Create account</h1>
        <p className="text-muted-foreground">Join ImageSync to get started</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Username
          </label>
          <Input
            type="text"
            placeholder="johndoe"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            disabled={loading}
          />
        </div>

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

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Password
          </label>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Confirm Password
          </label>
          <Input
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
          {loading ? 'Sending OTP...' : 'Continue'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
