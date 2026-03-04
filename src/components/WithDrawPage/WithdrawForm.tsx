'use client';

import { useEffect } from 'react';
import { useConnection } from 'wagmi';
import { CurrencyRates, SUPPORTED_CURRENCIES } from '@/lib/currencies';
import { WalletConnect } from '@/components/WithDrawPage/WalletConnect';
import { Button, Form, Input, Select, Checkbox, InputNumber, Flex, message, Spin } from 'antd';
import styles from '@/styles/WithdrawForm.module.css';
import { useCreateWithdraw } from '@/hooks/useCreateWithdraw';
import { useForm, useWatch } from 'antd/es/form/Form';
import Text from 'antd/es/typography/Text';
import { CreateWithdrawalRequest } from '@/types/withdrawal';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

interface WithdrawFormProps {
  rates: CurrencyRates;
}

export function WithdrawForm({ rates }: WithdrawFormProps) {
  const [form] = useForm();
  const [messageApi, contextHolder] = message.useMessage();

  const currencyItem = useWatch('currency', form);
  const amountItem = useWatch('amount', form);

  const { status: statusSession } = useSession();
  const { mutateAsync, isPending } = useCreateWithdraw();
  const { address, status } = useConnection();

  const router = useRouter();

  useEffect(() => {
    if (address && !form.getFieldValue('destination')) {
      form.setFieldValue('destination', address);
    }
    if (status === 'disconnected' && form.getFieldValue('destination')) {
      form.setFieldValue('destination', '');
    }
  }, [address, status]);

  async function handleSubmit(values: CreateWithdrawalRequest) {
    await mutateAsync(values, {
      onError: (err) => {
        void messageApi.error(err.message);
      },
      onSuccess: () => {
        void messageApi.success('success');
        router.push('/withdrawals');
      },
    });
  }

  if (statusSession === 'loading') return <Spin size="small" />;

  return (
    <>
      {contextHolder}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          destination: address,
        }}
      >
        <Form.Item name="currency" label="Currency" rules={[{ required: true }]}>
          <Select
            options={SUPPORTED_CURRENCIES.map((c) => ({
              value: c.symbol,
              label: `${c.symbol} — ${c.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="amount"
          label={`Amount ${currencyItem ? `(${currencyItem})` : ''}`}
          rules={[
            { required: true },
            { type: 'number', min: 1, message: 'Amount must be greater than 0' },
          ]}
          extra={
            rates[currencyItem] &&
            amountItem && (
              <Text>
                {rates[currencyItem]} ~{' '}
                {(amountItem * Number(rates[currencyItem].split(' ')[0])).toLocaleString('en-US')}{' '}
                USD
              </Text>
            )
          }
          className={styles.flex_item}
        >
          <InputNumber type="number" suffix={currencyItem} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="destination"
          label={
            <Flex gap={10} align="center">
              <Text>Destination Address</Text>
              <WalletConnect />
            </Flex>
          }
          rules={[{ required: true }]}
          className={styles.flex_item}
          extra={
            address && (
              <Button type="link" style={{ padding: 0 }}>
                Use connected wallet ({address.slice(0, 6)}…{address.slice(-4)})
              </Button>
            )
          }
        >
          <Input
            placeholder={currencyItem === 'BTC' ? 'bc1…' : '0x…'}
            aria-label="Destination wallet address"
            spellCheck={false}
            autoComplete="off"
          />
        </Form.Item>

        <Form.Item
          name="isConfirm"
          valuePropName="checked"
          rules={[
            {
              validator: (_, value) =>
                value ? Promise.resolve() : Promise.reject(new Error('Please confirm')),
            },
          ]}
        >
          <Checkbox>Confirm</Checkbox>
        </Form.Item>

        <Form.Item>
          <Button disabled={isPending} loading={isPending} htmlType="submit">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </>
  );
}
