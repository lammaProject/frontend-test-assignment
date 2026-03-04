import { WithdrawForm } from '@/components/WithDrawPage/WithdrawForm';
import { Card } from 'antd';
import styles from '@/styles/WithdrawPageClient.module.css';
import Title from 'antd/es/typography/Title';
import Text from 'antd/es/typography/Text';
import { CurrencyRates } from '@/lib/currencies';

interface WithdrawFormProps {
  rates: CurrencyRates;
}

export function WithdrawPage({ rates }: WithdrawFormProps) {
  return (
    <Card className={styles.card}>
      <Title level={3}>Withdraw</Title>
      <Text type="secondary" className={styles.subtitle}>
        Funds will be sent to the destination address.
      </Text>
      <WithdrawForm rates={rates} />
    </Card>
  );
}
