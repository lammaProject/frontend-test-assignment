'use client';

import { useRouter } from 'next/navigation';
import { Button, Form, Input, Card, message } from 'antd';
import Link from 'next/link';
import Title from 'antd/es/typography/Title';
import Text from 'antd/es/typography/Text';
import { CreateRegisterRequest } from '@/types/register';
import { useRegister } from '@/hooks/useRegister';
import { useSignIn } from '@/hooks/useSignIn';
import styles from '@/styles/RegisterPage.module.css';

export function RegisterPage() {
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const { mutateAsync: registerMutation, isPending: registerIsPending } = useRegister();
  const { mutateAsync: signInMutation, isPending: signInIsPending } = useSignIn();

  async function handleSubmit(values: CreateRegisterRequest) {
    void registerMutation(values, {
      onError: (err) => messageApi.error(err.message),
      onSuccess: async () => {
        const result = await signInMutation(values);

        if (result?.error) {
          messageApi.error(result.error);
        } else {
          router.push('/withdraw');
        }
      },
    });
  }

  return (
    <>
      {contextHolder}
      <Card className={styles.card}>
        <Title level={3}>Create account</Title>
        <Text type="secondary">Sign up to start withdrawing.</Text>

        <Form layout="vertical" onFinish={handleSubmit} className={styles.form}>
          <Form.Item label="Name" name="name">
            <Input size="large" autoComplete="name" />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Required' }]}>
            <Input type="email" size="large" autoComplete="email" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, min: 8, message: 'Min 8 characters' }]}
          >
            <Input.Password size="large" autoComplete="new-password" />
          </Form.Item>

          <Form.Item className={styles.submitItem}>
            <Button
              loading={registerIsPending || signInIsPending}
              disabled={registerIsPending || signInIsPending}
              type="primary"
              htmlType="submit"
              block
            >
              Create account
            </Button>
          </Form.Item>
        </Form>

        <div className={styles.footer}>
          <Text type="secondary">Already have an account? </Text>
          <Link href="/login">Sign in</Link>
        </div>
      </Card>
    </>
  );
}
