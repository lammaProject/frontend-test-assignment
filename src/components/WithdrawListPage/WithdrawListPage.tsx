'use client';

import { useWithdrawals } from '@/hooks/useWithdrawals';
import { WithdrawResponseCard } from '@/components/WithdrawListPage/WithdrawResponseCard';
import { Flex, Spin } from 'antd';

export function WithdrawListPage() {
  const { data: withdrawals } = useWithdrawals();

  if (!withdrawals) return <Spin />;

  return (
    <Flex gap={8} wrap style={{ padding: '50px' }}>
      {withdrawals?.map((card) => (
        <WithdrawResponseCard key={card.id} withdrawal={card} />
      ))}
    </Flex>
  );
}
