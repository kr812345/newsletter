/**
 * Utility to fetch and extract readable text and metadata from a web page.
 */
export async function fetchAndExtractContent(url: string): Promise<{
  title: string;
  description: string;
  text: string;
}> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        title: '',
        description: '',
        text: `Failed to fetch URL. HTTP status: ${response.status}`,
      };
    }

    const html = await response.text();

    // Extract Title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
    const title = (ogTitleMatch?.[1] || titleMatch?.[1] || '').trim();

    // Extract Meta Description
    const metaDescMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
    const description = (metaDescMatch?.[1] || '').trim();

    // Remove scripts, styles, iframes, nav, footer, header, svg
    let cleanHtml = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
      .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, ' ')
      .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
      .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, ' ')
      .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, ' ')
      .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, ' ');

    // Extract article or main if present, otherwise body
    const articleMatch =
      cleanHtml.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) ||
      cleanHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

    if (articleMatch) {
      cleanHtml = articleMatch[1];
    }

    // Strip all HTML tags
    let rawText = cleanHtml.replace(/<[^>]+>/g, ' ');

    // Decode basic HTML entities & clean whitespace
    rawText = rawText
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();

    // Limit length to ~10,000 characters for optimal LLM context
    const truncatedText = rawText.length > 10000 ? rawText.slice(0, 10000) + '...' : rawText;

    return {
      title,
      description,
      text: truncatedText,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown scrape error';
    return {
      title: '',
      description: '',
      text: `Error extracting page content: ${message}`,
    };
  }
}
