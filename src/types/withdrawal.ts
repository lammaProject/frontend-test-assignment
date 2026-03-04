export type WithdrawalStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Withdrawal {
  id: string;
  amount: number;
  destination: string;
  currency: string;
  status: WithdrawalStatus;
  created_at: string;
  idempotency_key: string;
}

export interface CreateWithdrawalRequest {
  amount: number;
  destination: string;
  currency: string;
}

export interface CreateWithdrawalResponse {
  data: Withdrawal;
}

export interface WithdrawalError {
  error: string;
  message: string;
}
