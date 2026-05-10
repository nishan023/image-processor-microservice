import { Metadata } from 'next';
import ForgotPasswordForm from '@/components/auth/forgot-password-form';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'Forgot Password - ImageSync',
  description: 'Reset your ImageSync password',
};

export default function ForgotPasswordPage() {
  return (
    <AuthProvider>
      <ForgotPasswordForm />
    </AuthProvider>
  );
}
