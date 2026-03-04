'use client';

import { SessionProvider } from 'next-auth/react';
import { State, WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, theme } from 'antd';
import { ReactNode, useState } from 'react';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { getConfig } from '@/lib/wagmi';

interface ProvidersProps {
  initialStateWagmi?: State;
  children: ReactNode;
}

export function Providers({ children, initialStateWagmi }: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SessionProvider>
      <WagmiProvider config={getConfig()} initialState={initialStateWagmi}>
        <QueryClientProvider client={queryClient}>
          <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
            <AntdRegistry>{children}</AntdRegistry>
          </ConfigProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </SessionProvider>
  );
}
