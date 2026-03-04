'use client';

import { useSession, signOut } from 'next-auth/react';
import { Button, Avatar, Spin, Flex } from 'antd';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import Text from 'antd/es/typography/Text';
import { usePathname } from 'next/navigation';
import styles from '@/styles/layout.module.css';
import Title from 'antd/es/typography/Title';

const UserNav = () => {
  const { data: session, status } = useSession();

  const pathname = usePathname();

  if (status === 'loading' && !(pathname === '/login' || pathname === '/register'))
    return <Spin size="small" style={{ margin: 'auto' }} />;
  if (!session?.user) return null;

  const handleLeave = () => {
    void signOut({ redirectTo: '/login' });
  };

  return (
    <Flex align="center" justify="space-between" gap={10} style={{ width: '100%' }}>
      <Button type="link" href="/withdraw">
        <Title level={3} className={styles.title}>
          Withdraw
        </Title>
      </Button>

      <div>
        <Button type="link" href="/withdrawals">
          <Flex gap={10} align="center">
            <Avatar size="small" icon={<UserOutlined />} />
            <Text>{session.user.name ?? session.user.email}</Text>
          </Flex>
        </Button>

        <Button type="text" icon={<LogoutOutlined />} onClick={handleLeave}>
          Sign out
        </Button>
      </div>
    </Flex>
  );
};

export { UserNav };
