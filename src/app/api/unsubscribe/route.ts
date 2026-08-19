import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    await dbConnect();

    const subscriber = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (!subscriber) {
      return NextResponse.json({ error: 'Subscriber not found' }, { status: 404 });
    }

    subscriber.status = 'unsubscribed';
    await subscriber.save();

    return NextResponse.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (error: unknown) {
    console.error('Unsubscribe POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email query parameter is required' }, { status: 400 });
    }

    await dbConnect();

    const subscriber = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (subscriber) {
      subscriber.status = 'unsubscribed';
      await subscriber.save();
    }

    // Redirect to unsubscribe confirmation page
    const baseUrl = req.url.split('/api/')[0];
    return NextResponse.redirect(`${baseUrl}/unsubscribe?email=${encodeURIComponent(email)}&status=done`);
  } catch (error: unknown) {
    console.error('Unsubscribe GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
