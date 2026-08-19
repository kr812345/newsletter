import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ContentDump from '@/models/ContentDump';
import { fetchAndExtractContent } from '@/lib/scraper';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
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

    let scrapedData: { title: string; description: string; text: string } | null = null;

    // Automatic web scraping if a URL is provided
    if (url) {
      try {
        scrapedData = await fetchAndExtractContent(url);
      } catch (scrapeErr) {
        console.warn('Scraping error:', scrapeErr);
      }
    }

    // Build context for the LLM
    let context = '';
    if (scrapedData && scrapedData.text) {
      context += `Article Title: ${scrapedData.title}\n`;
      if (scrapedData.description) {
        context += `Meta Description: ${scrapedData.description}\n`;
      }
      context += `Article Content:\n${scrapedData.text}\n\n`;
    }
    if (text) {
      context += `Curator Notes / Context:\n${text}\n`;
    }
    if (url) {
      context += `Source URL: ${url}\n`;
    }

    const prompt = `You are the chief editor for Tavyn Newsletter, a top-tier technical newsletter for AI engineers, founders, and researchers.
Summarize the following content into a high-signal, zero-noise insight for builders.

Requirements:
1. Explain what this is and the core technical breakthrough/tool/insight.
2. Highlight why it matters to AI developers and practical takeaways.
3. Keep it crisp, direct, and under 3-4 short paragraphs. No generic marketing fluff.

Content:
${context}`;

    let summary = '';

    // Primary: Google Gemini 2.5 Flash
    if (GEMINI_API_KEY) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        });

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          summary = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        } else {
          console.warn('Gemini 2.5 Flash returned non-200:', geminiRes.status);
        }
      } catch (geminiErr) {
        console.warn('Gemini request failed:', geminiErr);
      }
    }

    // Secondary Fallback: Groq (Llama 3.3 70B Versatile / Llama 3.1 8B)
    if (!summary && GROQ_API_KEY) {
      console.log('Gemini unavailable or returned empty, trying Groq fallback...');
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          summary = groqData.choices?.[0]?.message?.content || '';
        } else {
          console.warn('Groq returned non-200:', groqRes.status);
        }
      } catch (groqErr) {
        console.warn('Groq request failed:', groqErr);
      }
    }

    if (!summary) {
      return NextResponse.json(
        { error: 'AI summarization failed across all providers' },
        { status: 500 }
      );
    }

    await dbConnect();
    const dump = await ContentDump.create({
      url,
      originalText: text || scrapedData?.title || '',
      summary,
    });

    return NextResponse.json({
      success: true,
      scraped: {
        title: scrapedData?.title || '',
        hasContent: Boolean(scrapedData?.text),
      },
      dump,
    });
  } catch (error: unknown) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
