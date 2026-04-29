# Bitly Worker

A small Cloudflare Worker that shortens URLs through the Bitly API.

This project is intended to be used with a bookmarklet. The bookmarklet opens this Worker with the current page URL. The Worker calls the Bitly API, displays the shortened URL, and attempts to copy it to the clipboard.

## Requirements

- Node.js
- npm
- A Bitly access token
- A Cloudflare account, if you want to deploy the Worker

## Setup

Clone the repository:

```sh
git clone <repository-url>
cd <repository-directory>
```

Install dependencies:

```sh
npm install
```

## Local environment variables

Create a `.dev.vars` file in the project root:

```env
BITLY_TOKEN="your_bitly_access_token"
ACCESS_KEY="your_local_access_key"
```

`BITLY_TOKEN` is required.

`ACCESS_KEY` is required if the Worker checks the `key` query parameter.

Do not commit `.dev.vars` to the repository.

If your access key contains special characters such as `#`, wrap the value in quotes:

```env
ACCESS_KEY="foo#bar"
```

## Run locally

Start the local development server:

```sh
npm run dev
```

Wrangler should start a local Worker at:

```text
http://localhost:8787
```

Test it in your browser:

```text
http://localhost:8787/?key=your_local_access_key&url=https%3A%2F%2Fexample.com
```

If access-key checking is disabled, use:

```text
http://localhost:8787/?url=https%3A%2F%2Fexample.com
```

You should see a page containing the shortened Bitly URL.

## Bookmarklet

Use your deployed Worker URL in the bookmarklet.

Example:

```javascript
javascript:(()=>{open('https://s.example.com/?key=ENCODED_ACCESS_KEY&url='+encodeURIComponent(location.href),'_blank','noopener,noreferrer')})()
```

`ENCODED_ACCESS_KEY` must be URL-encoded.

You can generate the bookmarklet from the browser console:

```javascript
const workerUrl = 'https://s.example.com/';
const accessKey = prompt('ACCESS_KEY');
copy(
  "javascript:(()=>{open('" +
  workerUrl.replace(/\/?$/, '/') +
  "?key=" +
  encodeURIComponent(accessKey) +
  "&url='+encodeURIComponent(location.href),'_blank','noopener,noreferrer')})()"
);
```

Paste the generated result into the URL field of a browser bookmark.

## Common issues

### `Missing BITLY_TOKEN`

The local development server could not read the Bitly token.

Check that `.dev.vars` exists in the project root and contains:

```env
BITLY_TOKEN="your_bitly_access_token"
```

Then restart the dev server.

### `Forbidden`

The `key` query parameter does not match `ACCESS_KEY`.

Check that the URL contains the expected key:

```text
http://localhost:8787/?key=your_local_access_key&url=https%3A%2F%2Fexample.com
```

Also check that `.dev.vars` contains the same value:

```env
ACCESS_KEY="your_local_access_key"
```

### `Unauthorized`

The Bitly API rejected the token.

Generate a new Bitly access token and update `.dev.vars`.

## Deployment

Set production secrets in Cloudflare:

```sh
npx wrangler secret put BITLY_TOKEN
npx wrangler secret put ACCESS_KEY
```

Deploy the Worker:

```sh
npm run deploy
```

If the Worker is mapped to a custom domain, the bookmarklet can use that domain:

```javascript
javascript:(()=>{open('https://s.example.com/?key=ENCODED_ACCESS_KEY&url='+encodeURIComponent(location.href),'_blank','noopener,noreferrer')})()
```

## Git ignore

The following files and directories should not be committed:

```gitignore
node_modules/
.wrangler/
.dev.vars
```

A `.dev.vars.example` file may be committed instead:

```env
BITLY_TOKEN=
ACCESS_KEY=
```

## License

MIT License. See [COPYING](./COPYING).
