import { useMutation } from '@tanstack/react-query';
import { postRegister } from '@/lib/api';

const useRegister = () => {
  return useMutation({
    mutationFn: postRegister,
  });
};

export { useRegister };
