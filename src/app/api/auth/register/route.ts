import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body?.email || !body?.password) {
    return NextResponse.json(
      { error: 'validation', message: 'Email and password are required.' },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) {
    return NextResponse.json(
      { error: 'conflict', message: 'An account with this email already exists.' },
      { status: 409 }
    );
  }

  const hashed = await bcrypt.hash(body.password, 12);
  const user = await prisma.user.create({
    data: { email: body.email, name: body.name ?? null, password: hashed },
    select: { id: true, email: true, name: true },
  });

  return NextResponse.json({ data: user }, { status: 201 });
}
