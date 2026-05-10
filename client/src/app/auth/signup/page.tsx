import { Metadata } from 'next';
import SignupForm from '@/components/auth/signup-form';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'Sign Up - ImageSync',
  description: 'Create a new ImageSync account',
};

export default function SignupPage() {
  return (
    <AuthProvider>
      <SignupForm />
    </AuthProvider>
  );
}
