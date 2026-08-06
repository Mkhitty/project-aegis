import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.error('[client-reported-error]', body);
  } catch (err) {
    console.error('[client-reported-error] invalid payload', err);
  }

  return NextResponse.json({ ok: true });
}
