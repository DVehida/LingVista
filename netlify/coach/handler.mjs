import { coachInput, coachOutput, fitsTurn } from './protocol.mjs';

const maxBytes = 14_000;

function respond(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readInput(request) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > maxBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, size);
      size += value.length;
    }
    const input = coachInput.safeParse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size))));
    return input.success ? input.data : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function createCoachHandler({ getSubject, allowRequest, generate }) {
  return async (request, context) => {
    if (request.method !== 'POST' && request.method !== 'GET') {
      return respond({ error: 'method' }, 405, { Allow: 'GET, POST' });
    }
    if (request.method === 'POST') {
      if (request.headers.get('origin') !== new URL(request.url).origin) return respond({ error: 'origin' }, 403);
      if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
        return respond({ error: 'content_type' }, 415);
      }
    }

    let phase = 'access';
    try {
      const subject = await getSubject(context);
      if (request.method === 'GET') return respond({ authorized: Boolean(subject), team: subject?.startsWith('team:') ?? false });
      if (!subject) return respond({ error: 'sign_in' }, 401);
      const input = await readInput(request);
      if (!input) return respond({ error: 'input' }, 400);
      phase = 'quota';
      if (!await allowRequest(subject)) return respond({ error: 'limit' }, 429);

      phase = 'gateway';
      const result = coachOutput.safeParse(await generate(input));
      if (!result.success || !fitsTurn(result.data, input)) return respond({ error: 'unavailable' }, 503);
      return respond(result.data);
    } catch {
      console.warn(`LingVista coach unavailable: ${phase}`);
      return respond({ error: 'unavailable' }, 503);
    }
  };
}
