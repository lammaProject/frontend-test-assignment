import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CURRENCY_SYMBOLS } from '@/lib/currencies';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  const withdrawals = await prisma.withdrawal.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    data: withdrawals.map((w) => ({
      id: w.id,
      amount: w.amount,
      destination: w.destination,
      currency: w.currency,
      status: w.status,
      created_at: w.createdAt.toISOString(),
      idempotency_key: w.idempotencyKey,
    })),
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  const idempotencyKey = request.headers.get('Idempotency-Key');
  if (!idempotencyKey) {
    return NextResponse.json(
      { error: 'missing_idempotency_key', message: 'Idempotency-Key header is required.' },
      { status: 400 }
    );
  }

  const existing = await prisma.withdrawal.findUnique({ where: { idempotencyKey } });
  if (existing) {
    return NextResponse.json(
      { error: 'conflict', message: 'A withdrawal with this idempotency key already exists.' },
      { status: 409 }
    );
  }

  let body: { amount?: unknown; destination?: unknown; currency?: unknown };
  try {
    body = await request.json();
    console.log(body);
  } catch {
    return NextResponse.json(
      { error: 'invalid_json', message: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  const { amount, destination, currency } = body;

  if (typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json(
      { error: 'invalid_amount', message: 'Amount must be a positive number.' },
      { status: 422 }
    );
  }

  if (typeof destination !== 'string' || !destination.trim()) {
    return NextResponse.json(
      { error: 'invalid_destination', message: 'Destination address is required.' },
      { status: 422 }
    );
  }

  if (typeof currency !== 'string' || !CURRENCY_SYMBOLS.includes(currency)) {
    return NextResponse.json(
      {
        error: 'invalid_currency',
        message: `Currency must be one of: ${CURRENCY_SYMBOLS.join(', ')}.`,
      },
      { status: 422 }
    );
  }

  const withdrawal = await prisma.withdrawal.create({
    data: {
      userId: session.user.id,
      amount,
      destination: destination.trim(),
      currency,
      idempotencyKey,
      status: 'pending',
    },
  });

  return NextResponse.json(
    {
      data: {
        id: withdrawal.id,
        amount: withdrawal.amount,
        destination: withdrawal.destination,
        currency: withdrawal.currency,
        status: withdrawal.status,
        created_at: withdrawal.createdAt.toISOString(),
        idempotency_key: withdrawal.idempotencyKey,
      },
    },
    { status: 201 }
  );
}
