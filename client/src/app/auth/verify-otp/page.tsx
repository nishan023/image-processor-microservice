import { Metadata } from 'next';
import { Suspense } from 'react';
import VerifyOtpForm from '@/components/auth/verify-otp-form';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'Verify Email - ImageSync',
  description: 'Verify your email address',
};

export default function VerifyOtpPage() {
  return (
    <AuthProvider>
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-muted-foreground">Loading...</div>}>
        <VerifyOtpForm />
      </Suspense>
    </AuthProvider>
  );
}
