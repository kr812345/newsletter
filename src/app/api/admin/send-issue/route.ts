import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';
import ContentDump from '@/models/ContentDump';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_SECRET = process.env.ADMIN_SECRET;

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${ADMIN_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const dumps = await ContentDump.find({ usedInIssue: false });
    if (dumps.length === 0) {
      return NextResponse.json({ error: 'No new content to send' }, { status: 400 });
    }

    const formattedContent = dumps.map(d => `
      <div style="margin-bottom: 24px; border: 2px solid #111; padding: 16px; background: #fff;">
        <h3 style="margin-top: 0; font-family: sans-serif;">Insight</h3>
        <p style="font-family: sans-serif; line-height: 1.6;">${d.summary.replace(/\n/g, '<br/>')}</p>
        ${d.url ? `<a href="${d.url}" style="color: #4353FF; font-weight: bold; font-family: sans-serif;">Read more -></a>` : ''}
      </div>
    `).join('');

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #F8F9FA; padding: 24px;">
        <h1 style="text-transform: uppercase; border-bottom: 4px solid #111; padding-bottom: 8px;">Tavyn Newsletter</h1>
        <p style="font-size: 16px;">Here are the latest AI insights for builders:</p>
        ${formattedContent}
        <p style="margin-top: 32px; font-size: 12px; color: #666;">
          You received this because you subscribed to the Tavyn Newsletter.
        </p>
      </div>
    `;

    const subscribers = await Subscriber.find({ status: 'active' });
    const emails = subscribers.map(s => s.email);

    if (emails.length === 0) {
      return NextResponse.json({ error: 'No active subscribers' }, { status: 400 });
    }

    const batch = emails.map(email => ({
      from: 'Tavyn Newsletter <newsletter@tavyn.in>', 
      to: [email],
      subject: 'The Latest AI Insights for Builders',
      html: html,
    }));

    const { data, error } = await resend.batch.send(batch);

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await ContentDump.updateMany({ _id: { $in: dumps.map(d => d._id) } }, { $set: { usedInIssue: true } });

    return NextResponse.json({ success: true, message: `Sent to ${emails.length} subscribers` });
  } catch (error: any) {
    console.error('Send error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
