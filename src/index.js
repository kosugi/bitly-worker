function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function html(body, status = 200) {
  return new Response(`<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Bitly Shortener</title>
  <style>
    body {
      font: 16px system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      max-width: 720px;
      margin: 3rem auto;
      padding: 0 1rem;
      line-height: 1.6;
    }
    input {
      width: 100%;
      box-sizing: border-box;
      font-size: 1.1rem;
      padding: .6rem;
    }
    button, a {
      font-size: 1rem;
      margin-right: .5rem;
    }
    .error {
      color: #b00020;
      white-space: pre-wrap;
    }
  </style>
</head>
<body>${body}</body>
</html>`, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isAllowedUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const currentUrl = new URL(request.url);

    const key = currentUrl.searchParams.get('key');
    if (key !== env.ACCESS_KEY) {
      return html(`
        <h1>Bitly Shortener</h1>
        <p class="error">Forbidden.</p>
      `, 403);
    }

    const longUrl = currentUrl.searchParams.get('url');

    if (!longUrl) {
      return html(`
        <h1>Bitly Shortener</h1>
        <p>Missing <code>url</code> parameter.</p>
      `, 400);
    }

    if (!isAllowedUrl(longUrl)) {
      return html(`
        <h1>Bitly Shortener</h1>
        <p class="error">Invalid URL.</p>
      `, 400);
    }

    if (!env.BITLY_TOKEN) {
      return html(`
        <h1>Bitly Shortener</h1>
        <p class="error">Missing BITLY_TOKEN.</p>
        <p>For local development, create a <code>.dev.vars</code> file.</p>
      `, 500);
    }

    const response = await fetch('https://api-ssl.bitly.com/v4/shorten', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.BITLY_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        long_url: longUrl,
        domain: 'bit.ly',
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return html(`
        <h1>Bitly Shortener</h1>
        <p class="error">${escapeHtml(data.message || data.description || response.statusText)}</p>
        <p>Original URL:</p>
        <input value="${escapeHtml(longUrl)}" readonly>
      `, 500);
    }

    const shortUrl = data.link;

    return html(`
      <h1>Shortened</h1>
      <p>
        <input id="shortUrl" value="${escapeHtml(shortUrl)}" readonly autofocus>
      </p>
      <p>
        <button id="copy">Copy</button>
        <a href="${escapeHtml(shortUrl)}" target="_blank" rel="noopener noreferrer">Open</a>
      </p>
      <p>
        Original:<br>
        <a href="${escapeHtml(longUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(longUrl)}</a>
      </p>

      <script>
        async function copyShortUrl() {
          const input = document.getElementById('shortUrl');
          try {
            await navigator.clipboard.writeText(input.value);
            document.title = 'Copied';
          } catch {
            input.select();
            document.execCommand('copy');
          }
        }

        document.getElementById('copy').addEventListener('click', copyShortUrl);
        copyShortUrl();
      </script>
    `);
  },
};
