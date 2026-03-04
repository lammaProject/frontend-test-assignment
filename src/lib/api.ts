import { CreateWithdrawalRequest, Withdrawal } from '@/types/withdrawal';
import { v4 as uuidv4 } from 'uuid';
import { CreateRegisterRequest } from '@/types/register';

const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    public errorCode: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function createWithdrawal(body: CreateWithdrawalRequest): Promise<Withdrawal> {
  const res = await fetch(`${API_BASE}/withdrawals`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': uuidv4(),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({ error: 'unknown', message: 'Request failed' }));
    throw new ApiError(
      res.status,
      json.error || 'unknown',
      json.message || `Request failed with status ${res.status}`
    );
  }

  const json = await res.json();
  return json.data;
}

export async function postRegister(values: CreateRegisterRequest) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  const json = await res.json();
  return json.data;
}

export async function getWithdrawals(): Promise<Withdrawal[]> {
  const response = await fetch(`${API_BASE}/withdrawals`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const body = await response
      .json()
      .catch(() => ({ error: 'unknown', message: 'Request failed' }));
    throw new ApiError(
      response.status,
      body.error || 'unknown',
      body.message || `Request failed with status ${response.status}`
    );
  }

  const result = await response.json();
  return result.data;
}

export async function getWithdrawal(id: string): Promise<Withdrawal> {
  const response = await fetch(`${API_BASE}/withdrawals/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': uuidv4(),
    },
  });
  const result = await response.json();
  return result.data;
}
