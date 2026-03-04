import { useMutation } from '@tanstack/react-query';
import { createWithdrawal } from '@/lib/api';

const useCreateWithdraw = () => {
  return useMutation({
    mutationFn: createWithdrawal,
  });
};

export { useCreateWithdraw };
