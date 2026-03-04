import { Metadata } from 'next';
import { RegisterPage } from '@/components/RegisterPage/RegisterPage';

export const metadata: Metadata = { title: 'Register' };

export default function Page() {
  return <RegisterPage />;
}
