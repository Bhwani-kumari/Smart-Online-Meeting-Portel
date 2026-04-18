import { NextResponse } from 'next/server';
import clientPromise from '../../../dashboard/lib/mongodb';
import { hashPassword } from '../../_lib/storage';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const passwordHash = hashPassword(password);
    if ((user as any).passwordHash !== passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const userWithoutPassword = { ...user };
    delete (userWithoutPassword as any).passwordHash;

    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (e) {
    console.error('Login error:', e);
    return NextResponse.json({ error: 'Login failed', details: (e as any).message }, { status: 500 });
  }
}
