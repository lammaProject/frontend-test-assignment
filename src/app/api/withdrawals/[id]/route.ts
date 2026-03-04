import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  const withdrawal = await prisma.withdrawal.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!withdrawal) {
    return NextResponse.json(
      { error: 'not_found', message: `Withdrawal '${params.id}' not found.` },
      { status: 404 }
    );
  }

  let { status } = withdrawal;

  if (status === 'pending' || status === 'processing') {
    const roll = Math.random();
    if (roll < 0.4) status = 'processing';
    else if (roll < 0.7) status = 'completed';
    else if (roll < 0.8) status = 'failed';

    if (status !== withdrawal.status) {
      await prisma.withdrawal.update({ where: { id: withdrawal.id }, data: { status } });
    }
  }

  return NextResponse.json({
    data: {
      id: withdrawal.id,
      amount: withdrawal.amount,
      destination: withdrawal.destination,
      currency: withdrawal.currency,
      status,
      created_at: withdrawal.createdAt.toISOString(),
      idempotency_key: withdrawal.idempotencyKey,
    },
  });
}
