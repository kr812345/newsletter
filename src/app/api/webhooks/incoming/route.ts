import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ContentDump from '@/models/ContentDump';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ADMIN_SECRET = process.env.ADMIN_SECRET;

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${ADMIN_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { text, url } = await req.json();

    if (!text && !url) {
      return NextResponse.json({ error: 'Text or URL required' }, { status: 400 });
    }

    const contentToSummarize = text || `Analyze the content at this URL: ${url}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `Summarize the following content for an AI developer newsletter. Extract the core insight, why it matters, and keep it extremely concise, high-signal, and zero noise. Content: ${contentToSummarize}` }]
        }]
      })
    });

    let summary = "";

    if (geminiRes.ok) {
      const data = await geminiRes.json();
      summary = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Failed to extract summary from Gemini';
    } else {
      console.log('Gemini failed, trying Groq fallback...');
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama3-8b-8192',
          messages: [{ role: 'user', content: `Summarize the following content for an AI developer newsletter. Extract the core insight, why it matters, and keep it extremely concise, high-signal, and zero noise. Content: ${contentToSummarize}` }]
        })
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        summary = groqData.choices?.[0]?.message?.content || 'Failed to extract summary from Groq';
      } else {
        return NextResponse.json({ error: 'Both AI providers failed' }, { status: 500 });
      }
    }

    await dbConnect();
    const dump = await ContentDump.create({
      url,
      originalText: text,
      summary
    });

    return NextResponse.json({ success: true, dump });
  } catch (error: unknown) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
