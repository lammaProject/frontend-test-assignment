import { useQuery } from '@tanstack/react-query';
import { getWithdrawals } from '@/lib/api';

const useWithdrawals = () => {
  return useQuery({
    queryKey: ['withdrawals'],
    queryFn: getWithdrawals,
  });
};

export { useWithdrawals };
