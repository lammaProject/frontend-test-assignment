'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getWithdrawal } from '@/lib/api';
import { Withdrawal, WithdrawalStatus } from '@/types/withdrawal';
import { Card, Descriptions, Tag, Typography } from 'antd';
import styles from '@/styles/WithdrawResponseCard.module.css';

const STATUS_COLORS: Record<WithdrawalStatus, string> = {
  pending: 'gold',
  processing: 'blue',
  completed: 'green',
  failed: 'red',
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(iso)
    );
  } catch {
    return iso;
  }
}

interface WithdrawResponseCardProps {
  withdrawal: Withdrawal;
}

export function WithdrawResponseCard({ withdrawal }: WithdrawResponseCardProps) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isTerminal = withdrawal.status === 'completed' || withdrawal.status === 'failed';

  useEffect(() => {
    if (isTerminal) return;

    intervalRef.current = setInterval(async () => {
      const updated = await getWithdrawal(withdrawal.id).catch(() => null);
      if (!updated) return;

      queryClient.setQueryData<Withdrawal[]>(['withdrawals'], (prev) =>
        prev?.map((w) => (w.id === updated.id ? updated : w))
      );

      if (updated.status === 'completed' || updated.status === 'failed') {
        clearInterval(intervalRef.current!);
      }
    }, 10_000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [withdrawal.id, isTerminal, queryClient]);

  const color = STATUS_COLORS[withdrawal.status] ?? 'default';

  return (
    <Card size="small" className={styles.card}>
      <Descriptions column={1} size="small">
        <Descriptions.Item label="Amount">
          {withdrawal.amount} {withdrawal.currency}
        </Descriptions.Item>
        <Descriptions.Item label="Destination">
          <Typography.Text
            code
            ellipsis={{ tooltip: withdrawal.destination }}
            className={styles.destinationText}
          >
            {withdrawal.destination}
          </Typography.Text>
        </Descriptions.Item>
        <Descriptions.Item label="Created">{formatDate(withdrawal.created_at)}</Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={color}>{withdrawal.status.toUpperCase()}</Tag>
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
