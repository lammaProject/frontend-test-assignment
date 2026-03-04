import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import { UserNav } from '@/components/UserNav';
import styles from '@/styles/layout.module.css';
import { Layout } from 'antd';
import { Content, Header } from 'antd/es/layout/layout';
import './globals.css';
import { ReactNode } from 'react';
import { headers } from 'next/headers';
import { cookieToInitialState } from 'wagmi';
import { getConfig } from '@/lib/wagmi';
import { Roboto } from 'next/font/google';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'Withdraw',
  description: 'Crypto withdrawal portal',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const initialStateWagmi = cookieToInitialState(getConfig(), (await headers()).get('cookie'));

  return (
    <html lang="en" className={roboto.className}>
      <body>
        <Providers initialStateWagmi={initialStateWagmi}>
          <Layout className={styles.layout}>
            <Header className={styles.header}>
              <UserNav />
            </Header>
            <Content className={styles.content}>{children}</Content>
          </Layout>
        </Providers>
      </body>
    </html>
  );
}
