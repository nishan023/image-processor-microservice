import { Metadata } from 'next';
import LoginForm from '@/components/auth/login-form';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'Login - ImageSync',
  description: 'Sign in to your ImageSync account',
};

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
}
