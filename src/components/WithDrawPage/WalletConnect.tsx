'use client';

import { useConnection, useConnect, useDisconnect, ProviderNotFoundError } from 'wagmi';
import { Button, message } from 'antd';
import { DisconnectOutlined } from '@ant-design/icons';
import { injected } from 'wagmi/connectors';

export function WalletConnect() {
  const { isConnected } = useConnection();

  const [messageApi, contextHolder] = message.useMessage();

  const connect = useConnect();
  const disconnect = useDisconnect();

  function handleToggleConnect() {
    if (connect.isPending) return;

    if (isConnected)
      return disconnect.mutateAsync(
        {},
        {
          onError: (err) => {
            void messageApi.error(err.message);
          },
          onSuccess: () => messageApi.success('success'),
        }
      );

    connect.mutateAsync(
      { connector: injected() },
      {
        onError: (err) => {
          if (err instanceof ProviderNotFoundError) {
            return messageApi.error('install extension MetaMask');
          }
          void messageApi.error(err.message);
        },
        onSuccess: () => {
          void messageApi.success('success');
        },
      }
    );
  }

  return (
    <>
      {contextHolder}
      <Button
        onClick={handleToggleConnect}
        loading={connect.isPending}
        {...{
          icon: isConnected ? <DisconnectOutlined /> : '',
          danger: isConnected,
          type: isConnected ? 'text' : 'default',
        }}
      >
        {isConnected ? 'Disconnect Wallet' : 'Connect Wallet'}
      </Button>
    </>
  );
}
