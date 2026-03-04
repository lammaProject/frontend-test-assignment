'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ProviderNotFoundError, useConnect, useSignMessage } from 'wagmi';
import { Button, Form, Input, Divider, Card, message } from 'antd';
import Link from 'next/link';
import Title from 'antd/es/typography/Title';
import Text from 'antd/es/typography/Text';
import Image from 'next/image';
import { injected } from 'wagmi/connectors';
import { CreateRegisterRequest } from '@/types/register';
import { useSignIn } from '@/hooks/useSignIn';
import styles from '@/styles/LoginPage.module.css';

export function LoginPage() {
  const router = useRouter();

  const [messageApi, contextHolder] = message.useMessage();

  const connect = useConnect();
  const signMessage = useSignMessage();

  const { mutateAsync, isPending } = useSignIn();

  async function handleEmailSubmit(values: CreateRegisterRequest) {
    void mutateAsync(values, {
      onError: (err) => messageApi.error(err.message),
      onSuccess: () => router.push('/withdraw'),
    });
  }

  async function handleMetaMask() {
    if (connect.isPending) return;

    connect.mutateAsync(
      { connector: injected() },
      {
        onError: (err) => {
          if (err instanceof ProviderNotFoundError) {
            return messageApi.error('install extension MetaMask');
          }
          messageApi.error(err.message);
        },
        onSuccess: async (res) => {
          const address = res.accounts[0];
          const message = `Sign in with Ethereum\nAddress: ${address}\nNonce: ${Date.now()}`;
          const signature = await signMessage.mutateAsync({ message });

          const siweResult = await signIn('siwe', {
            address,
            message,
            signature,
            redirect: false,
          });

          if (siweResult?.error) {
            messageApi.error('Failed to sign in');
          } else {
            router.push('/withdraw');
          }
        },
      }
    );
  }

  return (
    <>
      {contextHolder}
      <Card className={styles.card}>
        <Title level={3}>Sign in</Title>
        <Text type="secondary">Welcome back — sign in to continue.</Text>

        <div className={styles.metamaskBtn}>
          <Button
            block
            size="large"
            icon={<Image src="/icons/meta.svg" alt="meta" width={25} height={25} />}
            onClick={handleMetaMask}
            disabled={connect.isPending || connect.isSuccess}
            loading={connect.isPending || connect.isSuccess}
          >
            Continue with MetaMask
          </Button>
        </div>

        <Divider>or sign in with email</Divider>

        <Form layout="vertical" onFinish={handleEmailSubmit}>
          <Form.Item label="Email" name="email" rules={[{ required: true }]}>
            <Input type="email" size="large" autoComplete="email" />
          </Form.Item>
          <Form.Item label="Password" name="password" rules={[{ required: true }]}>
            <Input.Password size="large" autoComplete="current-password" />
          </Form.Item>
          <Form.Item className={styles.submitItem}>
            <Button type="primary" htmlType="submit" block loading={isPending} disabled={isPending}>
              Sign in
            </Button>
          </Form.Item>
        </Form>

        <div className={styles.footer}>
          <Text type="secondary">No account? </Text>
          <Link href="/register">Create one</Link>
        </div>
      </Card>
    </>
  );
}
