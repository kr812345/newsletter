import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';
import ContentDump from '@/models/ContentDump';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_SECRET = process.env.ADMIN_SECRET;
const CRON_SECRET = process.env.CRON_SECRET;

async function handleSendIssue(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    const isVercelCron = req.headers.get('x-vercel-cron') === '1';
    const isAuthorized =
      (ADMIN_SECRET && authHeader === `Bearer ${ADMIN_SECRET}`) ||
      (CRON_SECRET && authHeader === `Bearer ${CRON_SECRET}`) ||
      isVercelCron;

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const dumps = await ContentDump.find({ usedInIssue: false });
    if (dumps.length === 0) {
      return NextResponse.json({ message: 'No new content to send' }, { status: 200 });
    }

    const formattedContent = dumps
      .map(
        (d) => `
      <div style="margin-bottom: 24px; border: 2px solid #222; padding: 20px; background: #FFFFFF; box-shadow: 4px 4px 0px #222;">
        <h3 style="margin-top: 0; font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 18px; text-transform: uppercase; color: #222;">⚡ Technical Insight</h3>
        <div style="font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #333;">${d.summary.replace(/\n/g, '<br/>')}</div>
        ${
          d.url
            ? `<div style="margin-top: 14px;"><a href="${d.url}" target="_blank" rel="noopener noreferrer" style="color: #4353FF; font-weight: bold; font-family: sans-serif; text-decoration: none; border-bottom: 2px solid #4353FF;">Read Source Article &rarr;</a></div>`
            : ''
        }
      </div>
    `
      )
      .join('');

    const subscribers = await Subscriber.find({ status: 'active' });
    const emails: string[] = subscribers.map((s) => s.email);

    if (emails.length === 0) {
      return NextResponse.json({ error: 'No active subscribers' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://news.tavyn.in';

    const batch = emails.map((email) => {
      const unsubUrl = `${appUrl}/unsubscribe?email=${encodeURIComponent(email)}`;
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 20px; background-color: #F3F1EB; font-family: 'Inter', Helvetica, Arial, sans-serif; color: #222222;">
          <div style="max-width: 620px; margin: 0 auto; background-color: #F3F1EB; border: 3px solid #222222; padding: 28px; box-shadow: 6px 6px 0px #222222;">
            <div style="border-bottom: 3px solid #222222; padding-bottom: 16px; margin-bottom: 24px;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px;">
                Tavyn <span style="color: #8C9BAB;">Newsletter</span>
              </h1>
              <p style="margin: 6px 0 0 0; font-size: 13px; font-weight: 700; color: #666; text-transform: uppercase;">
                HIGH SIGNAL. ZERO NOISE. AI FOR BUILDERS.
              </p>
            </div>

            <p style="font-size: 16px; line-height: 1.5; font-weight: 600; margin-bottom: 24px;">
              Here are the latest curated AI breakthroughs, research, and tools for this week:
            </p>

            ${formattedContent}

            <div style="margin-top: 36px; padding-top: 20px; border-top: 2px solid #ddd; font-size: 12px; color: #777; line-height: 1.6;">
              <p style="margin: 0 0 8px 0;">
                You received this transmission because you are subscribed to <strong>Tavyn Newsletter</strong>.
              </p>
              <p style="margin: 0;">
                <a href="${unsubUrl}" style="color: #666; text-decoration: underline;">Unsubscribe</a> | 
                <a href="https://tavyn.in" style="color: #666; text-decoration: underline;">Tavyn AI</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      return {
        from: 'Tavyn Newsletter <newsletter@tavyn.in>',
        to: [email],
        subject: `Tavyn AI Transmission: Latest Insights for Builders`,
        html: html,
        headers: {
          'List-Unsubscribe': `<${unsubUrl}>`,
        },
      };
    });

    const { error } = await resend.batch.send(batch);

    if (error) {
      console.error('Resend batch error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await ContentDump.updateMany(
      { _id: { $in: dumps.map((d) => d._id) } },
      { $set: { usedInIssue: true } }
    );

    return NextResponse.json({
      success: true,
      message: `Successfully dispatched issue to ${emails.length} subscriber(s)`,
    });
  } catch (error: unknown) {
    console.error('Send issue error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  return handleSendIssue(req);
}

export async function GET(req: Request) {
  return handleSendIssue(req);
}
