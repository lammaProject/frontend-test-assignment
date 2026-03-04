import { Metadata } from 'next';
import { WithdrawListPage } from '@/components/WithdrawListPage/WithdrawListPage';

export const metadata: Metadata = {
  title: 'Withdrawals',
  description: 'Your withdrawal history',
};

export default function Page() {
  return <WithdrawListPage />;
}
