import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const products = [{ id: 1, name: 'Notebook', price: 12 }];
const roles = new Set(['admin', 'viewer']);
const sessions = new Map();
const password = process.env.DEMO_PASSWORD ?? 'qualityforge-local';
const sessionAge = 3600;

function respond(res, status, body = '', type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}
function json(res, value) {
  respond(res, 200, JSON.stringify(value), 'application/json');
}
function html(res, title, body, status = 200) {
  respond(
    res,
    status,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head><body><nav aria-label="Main"><a href="/">Catalog</a> <a href="/inventory">Inventory</a></nav><main><h1>${title}</h1>${body}</main></body></html>`,
    'text/html; charset=utf-8',
  );
}
function redirect(res, location) {
  res.writeHead(303, { Location: location });
  res.end();
}
async function credentials(req) {
  const chunks = [];
  let size = 0;
  let oversized = false;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) oversized = true;
    else chunks.push(chunk);
  }
  if (oversized) return null;
  const body = Buffer.concat(chunks).toString('utf8');
  const type = req.headers['content-type']?.split(';')[0];
  if (type === 'application/x-www-form-urlencoded')
    return Object.fromEntries(new URLSearchParams(body));
  if (type !== 'application/json') return null;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}
function sessionCookie(token, age) {
  return `qf_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}`;
}

async function route(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname;
  const method = req.method;
  const token = /(?:^|;\s*)qf_session=([^;]+)/.exec(
    req.headers.cookie ?? '',
  )?.[1];
  const now = Date.now();
  for (const [key, session] of sessions) {
    if (session.expires <= now) sessions.delete(key);
  }
  const session = sessions.get(token);

  if (
    method === 'POST' &&
    ['/api/session', '/signin', '/signout'].includes(path)
  ) {
    const origin = req.headers.origin;
    if (origin && origin !== `http://${req.headers.host}`)
      return respond(res, 403, 'Forbidden');
  }
  if (method === 'POST' && ['/api/session', '/signin'].includes(path)) {
    const input = await credentials(req);
    if (
      typeof input?.username !== 'string' ||
      !roles.has(input.username) ||
      input.password !== password
    ) {
      return respond(res, 401, 'Invalid credentials');
    }
    sessions.delete(token);
    const next = randomUUID();
    sessions.set(next, {
      role: input.username,
      expires: now + sessionAge * 1000,
    });
    res.setHeader('Set-Cookie', sessionCookie(next, sessionAge));
    return path === '/signin' ? redirect(res, '/inventory') : respond(res, 204);
  }
  if (
    (method === 'DELETE' && path === '/api/session') ||
    (method === 'POST' && path === '/signout')
  ) {
    sessions.delete(token);
    res.setHeader('Set-Cookie', sessionCookie('', 0));
    return path === '/signout'
      ? redirect(res, '/inventory')
      : respond(res, 204);
  }
  if (method !== 'GET') return respond(res, 404, 'Not found');
  if (path === '/api/products') return json(res, products);
  if (path === '/api/inventory') {
    if (!session) return respond(res, 401, 'Sign in required');
    if (session.role !== 'admin') return respond(res, 403, 'Forbidden');
    return json(res, { units: 25 });
  }
  if (path === '/inventory') {
    if (!session)
      return html(
        res,
        'Sign in',
        '<form action="/signin" method="post"><p><label>Username <input name="username" autocomplete="username" required></label></p><p><label>Password <input name="password" type="password" autocomplete="current-password" required></label></p><button>Sign in</button></form>',
      );
    const content =
      session.role === 'admin' ? '<p>25 units</p>' : '<p>Access denied</p>';
    return html(
      res,
      'Inventory',
      content +
        '<form action="/signout" method="post"><button>Sign out</button></form>',
      session.role === 'admin' ? 200 : 403,
    );
  }
  if (path === '/')
    return html(res, 'Product catalog', '<ul><li>Notebook — $12</li></ul>');
  return respond(res, 404, 'Not found');
}

createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; frame-ancestors 'none'; form-action 'self'",
  );
  res.setHeader('Cache-Control', 'no-store');
  route(req, res).catch(() => {
    if (res.headersSent) res.destroy();
    else respond(res, 500, 'Internal server error');
  });
}).listen(4173, '127.0.0.1');
