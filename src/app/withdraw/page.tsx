import { Metadata } from 'next';
import { fetchRates } from '@/lib/currencies';
import { WithdrawPage } from '@/components/WithDrawPage/WithdrawPage';

export const metadata: Metadata = {
  title: 'Withdraw',
  description: 'Submit a withdrawal request',
};

export default async function Page() {
  const data = await fetchRates();
  return <WithdrawPage rates={data} />;
}
