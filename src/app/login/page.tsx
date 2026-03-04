import { Metadata } from 'next';
import { LoginPage } from '@/components/LoginPage/LoginPage';

export const metadata: Metadata = { title: 'Sign In' };

export default function Page() {
  return <LoginPage />;
}
