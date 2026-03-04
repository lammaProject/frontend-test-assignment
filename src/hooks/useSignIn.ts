import { useMutation } from '@tanstack/react-query';
import { CreateRegisterRequest } from '@/types/register';
import { signIn } from 'next-auth/react';

const useSignIn = () => {
  return useMutation({
    mutationFn: (values: CreateRegisterRequest) =>
      signIn('credentials', { ...values, redirect: false }),
  });
};

export { useSignIn };
