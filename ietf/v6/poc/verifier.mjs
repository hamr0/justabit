// PoC verifier for draft -05: sections 3 to 6 and the 11 steps of section 8.
// "FINDING" marks a place where the text did not say enough; the most literal
// reading is coded. The link format is this PoC's choice (the draft has none):
// base64url(payload JSON) "." base64url(signature over that first part).
import { createHash, createPublicKey, verify as cryptoVerify } from 'node:crypto';
import { verifyJws } from '../../v4/poc/m1-jws.mjs';

const RANK = new Map([['r', 0], ['w', 1], ['x', 2]]);
const METHOD_CLASS = new Map([ // 5.1; methods are case-sensitive
  ['GET', 'r'], ['HEAD', 'r'], ['OPTIONS', 'r'], ['QUERY', 'r'],
  ['PUT', 'w'], ['PATCH', 'w'],
]);
const BUDGETS = ['rBudget', 'wBudget', 'xBudget'];
const FLOOR_MEMBERS = new Set(['actionClass', 'checks', ...BUDGETS]);
const LINK_MEMBERS = new Set(['scope', 'floor', 'exp', 'key', 'parent']);
const PARAMS = { created: 'number', expires: 'number', keyid: 'string', alg: 'string', nonce: 'string', tag: 'string' };
const P256_ORDER = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const REJECTED = Object.freeze({ ok: false });
const ADMITTED = Object.freeze({ ok: true });

class Reject extends Error {
  constructor(step, reason) {
    super(reason);
    this.step = step;
  }
}
function need(condition, step, reason) {
  if (!condition) throw new Reject(step, reason);
}

export const sha256 = (data, encoding = 'base64url') => createHash('sha256').update(data).digest(encoding);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStrings = (v) => Array.isArray(v) && v.every((s) => typeof s === 'string');
const header = (request, name) => (Object.hasOwn(request.headers, name) ? request.headers[name] : undefined);

// Decode only the one canonical spelling of a byte string.
function strict(text, encoding) {
  const bytes = Buffer.from(text, encoding);
  return bytes.toString(encoding) === text ? bytes : null;
}

// The RFC 9421 algorithm name for a key, or undefined for a key we do not use.
function algorithm(key) {
  if (key.asymmetricKeyType === 'ed25519') return 'ed25519';
  if (key.asymmetricKeyDetails?.namedCurve === 'prime256v1') return 'ecdsa-p256-sha256';
  return undefined;
}

function signatureOk(key, data, signature) {
  if (algorithm(key) === 'ed25519') return cryptoVerify(null, data, key, signature);
  if (algorithm(key) === 'ecdsa-p256-sha256') {
    return cryptoVerify('sha256', data, { key, dsaEncoding: 'ieee-p1363' }, signature);
  }
  return false;
}

const isLowS = (signature) => BigInt(`0x${signature.subarray(32).toString('hex')}`) <= P256_ORDER / 2n;

function parseJson(text) {
  try { return JSON.parse(text); } catch { return undefined; }
}
function parseKey(jwk) {
  try { return createPublicKey({ key: jwk, format: 'jwk' }); } catch { return null; }
}

function readLink(bytes) {
  const parts = bytes.toString('latin1').split('.');
  need(parts.length === 2, 1, 'link form');
  const [payload, signature] = parts.map((part) => strict(part, 'base64url'));
  need(payload && signature, 1, 'link encoding');
  const text = payload.toString('utf8');
  const link = parseJson(text);
  need(isObject(link), 1, 'link json');
  need(JSON.stringify(link) === text, 1, 'link json not canonical'); // also a key twice
  need(Object.keys(link).every((k) => LINK_MEMBERS.has(k)), 1, 'link member');
  need(isStrings(link.scope) && isObject(link.floor) && Number.isSafeInteger(link.exp), 1, 'link types');
  const { floor } = link;
  need(
    (floor.actionClass === undefined || RANK.has(floor.actionClass)) &&
    BUDGETS.every((b) => floor[b] === undefined || (Number.isSafeInteger(floor[b]) && floor[b] >= 0)) &&
    (floor.checks === undefined || isStrings(floor.checks)), 1, 'floor types');
  const key = parseKey(link.key);
  need(key, 1, 'link key');
  return { ...link, key, bytes, signed: Buffer.from(parts[0]), signature };
}

// RFC 9421 signature base for the components this PoC knows. Null if one is unknown.
export function signatureBase(request, components, paramsText) {
  const url = new URL(request.url);
  const derived = new Map([
    ['@method', request.method], ['@target-uri', request.url],
    ['@path', url.pathname], ['@authority', url.host],
  ]);
  const lines = [];
  for (const name of components) {
    const value = name.startsWith('@') ? derived.get(name) : header(request, name)?.trim();
    if (value === undefined) return null;
    lines.push(`"${name}": ${value}`);
  }
  lines.push(`"@signature-params": ${paramsText}`);
  return lines.join('\n');
}

// Section 3.2. Accepts exactly one signature label.
function checkRequestSignature(request, key, now) {
  need(URL.canParse(request.url), 3, 'url');
  const input = /^([a-z*][a-z0-9_.*-]*)=(\(((?:"[^"\\]*"(?: "[^"\\]*")*)?)\)((?:;[a-z]+=(?:[0-9]{1,15}|"[^"\\]*"))*))$/
    .exec(header(request, 'signature-input') ?? '');
  const sig = /^([a-z*][a-z0-9_.*-]*)=:([A-Za-z0-9+/=]*):$/.exec(header(request, 'signature') ?? '');
  need(input && sig && input[1] === sig[1], 3, 'signature fields');
  const [, , paramsText, list, tail] = input;
  const components = [...list.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  need(new Set(components).size === components.length, 3, 'component twice');
  const pairs = [...tail.matchAll(/;([a-z]+)=("[^"]*"|[0-9]+)/g)]
    .map(([, name, value]) => [name, value.startsWith('"') ? value.slice(1, -1) : Number(value)]);
  const params = new Map(pairs);
  need(pairs.length === 6 && Object.entries(PARAMS).every(([n, type]) => typeof params.get(n) === type),
    3, 'signature parameters');
  need(params.get('tag') === 'agent-delegation', 3, 'tag');
  need(now < params.get('expires'), 3, 'signature expired');
  need(params.get('alg') === algorithm(key), 3, 'alg'); // FINDING: keyid has no stated use
  const required = [
    'agent-delegation',
    '@method',
    '@target-uri',
    // FINDING: "has content" is read as "the body is not empty".
    ...(request.body?.length ? ['content-digest'] : []),
  ];
  for (const name of required) need(components.includes(name), 3, `not covered: ${name}`);
  const base = signatureBase(request, components, paramsText);
  const signature = strict(sig[2], 'base64');
  need(base !== null && signature && signatureOk(key, Buffer.from(base), signature), 3, 'request signature');
  // FINDING: also checked when content was removed after signing.
  if (components.includes('content-digest')) {
    const digest = `sha-256=:${sha256(request.body ?? '', 'base64')}:`;
    need(header(request, 'content-digest') === digest, 3, 'content digest');
  }
  return { nonce: params.get('nonce') };
}

// Section 5. FINDING: the text does not say how paths are normalised.
function classOfCall(request, config) {
  const byMethod = METHOD_CLASS.get(request.method) ?? 'x';
  const url = new URL(request.url);
  const menu = verifyJws(config.menu, () => config.menuSigner);
  if (!menu.ok || menu.payload.iss !== url.origin) return byMethod;
  const segments = url.pathname.split('/');
  const isParam = (part) => /^\{[^{}]+\}$/.test(part);
  let best = -1;
  let found;
  let tie = false;
  for (const [name, value] of Object.entries(menu.payload.menu ?? {})) {
    const [method, template = ''] = name.split(' ');
    if (method !== request.method) continue;
    const parts = template.split('/');
    if (parts.length !== segments.length) continue;
    if (!parts.every((part, i) => (isParam(part) ? segments[i] !== '' : part === segments[i]))) continue;
    const literals = parts.filter((part) => !isParam(part)).length;
    if (literals > best) {
      [best, found, tie] = [literals, value, false];
    } else if (literals === best) {
      tie = true;
    }
  }
  // FINDING: the text does not say what a value other than r, w, x means.
  return best < 0 || tie || !RANK.has(found) ? byMethod : found;
}

// One Node process: each operation is synchronous, so it is one step.
export function makeState() {
  const counts = new Map();
  const nonces = new Set();
  return {
    take(name, limit) {
      const used = counts.get(name) ?? 0;
      if (used >= limit) return false;
      counts.set(name, used + 1);
      return true;
    },
    see(nonce) {
      if (nonces.has(nonce)) return false;
      nonces.add(nonce);
      return true;
    },
  };
}

async function steps(request, config, state) {
  const now = config.now();

  // Step 1: read the links.
  const field = header(request, 'agent-delegation');
  need(typeof field === 'string', 1, 'no chain');
  const members = field.split(',').map((m) => m.replace(/^[ \t]+|[ \t]+$/g, ''));
  need(members.length <= config.maxLinks, 1, 'chain too long');
  const links = members.map((member) => {
    const bytes = /^:[A-Za-z0-9+/=]*:$/.test(member) && strict(member.slice(1, -1), 'base64');
    need(bytes, 1, 'field form');
    return readLink(bytes);
  });
  const root = links[0];
  const last = links.at(-1);

  // Step 2: signatures of the links.
  const rootKey = config.roots.find((k) => signatureOk(k, root.signed, root.signature));
  need(rootKey, 2, 'root signature');
  need(algorithm(rootKey) !== 'ecdsa-p256-sha256' || isLowS(root.signature), 2, 'high s');
  need(root.parent === undefined, 2, 'root has parent');
  for (let i = 1; i < links.length; i += 1) {
    need(signatureOk(links[i - 1].key, links[i].signed, links[i].signature), 2, 'link signature');
    // FINDING: section 8 has no step for this comparison. It is placed here.
    need(links[i].parent === sha256(links[i - 1].bytes), 2, 'parent digest');
  }

  // Step 3: the request signature.
  const { nonce } = checkRequestSignature(request, last.key, now);

  // Step 4: link expiry.
  need(links.every((link) => now < link.exp), 4, 'link expired');

  // Step 5: every pair of links narrows.
  const rank = (floor) => RANK.get(floor.actionClass ?? 'r');
  for (let child = 1; child < links.length; child += 1) {
    const [p, c] = [links[child - 1], links[child]];
    need(c.scope.every((s) => p.scope.includes(s)), 5, 'scope wider');
    need(rank(c.floor) <= rank(p.floor), 5, 'class higher');
    need(c.exp <= p.exp, 5, 'expiry later');
    for (const b of BUDGETS) {
      need(p.floor[b] === undefined || c.floor[b] !== undefined, 5, 'count left out');
      need(p.floor[b] === undefined || !(c.floor[b] > p.floor[b]), 5, 'count higher');
    }
    need((p.floor.checks ?? []).every((n) => (c.floor.checks ?? []).includes(n)), 5, 'check removed');
  }

  // Step 6: combine with the base floor.
  need(links.every((link) => Object.keys(link.floor).every((m) => FLOOR_MEMBERS.has(m))), 6, 'floor member');
  const base = config.baseFloor;
  const allowed = Math.min(RANK.get(base.actionClass ?? 'x'), rank(last.floor));
  const limit = (cls) => Math.min(base[`${cls}Budget`] ?? Infinity, last.floor[`${cls}Budget`] ?? Infinity);
  const checks = new Set([...(base.checks ?? []), ...(last.floor.checks ?? [])]);
  need([...checks].every((name) => config.checks.has(name)), 6, 'unknown check');

  // Step 7: the chain identifier. FINDING: its text form is not defined.
  const chain = sha256(root.signature);
  need(!config.revoked.has(chain), 7, 'revoked');

  // Step 8: one signed answer per check. How it arrives is outside the draft.
  for (const name of checks) {
    const { token, nonce: expected } = (await config.answer(chain, name)) ?? {};
    const issuers = config.checks.get(name);
    const answer = verifyJws(token, (kid) => issuers.get(kid)); // also rejects a key twice
    need(answer.ok, 8, 'answer signature');
    const a = answer.payload;
    need(a.check === name, 8, 'answer check name'); // FINDING: step 8 omits this
    need(typeof expected === 'string' && a.nonce === expected, 8, 'answer nonce');
    need(a.chain === chain, 8, 'answer chain');
    need(Number.isSafeInteger(a.exp) && now < a.exp, 8, 'answer expired');
    need(a.result === 'yes', 8, `answer result ${a.result}`);
  }

  // Step 9: the class of the call, and replay.
  const cls = classOfCall(request, config);
  need(RANK.get(cls) <= allowed, 9, 'class');
  need(state.see(nonce), 9, 'nonce seen'); // every class: MUST for x, SHOULD for r and w

  // Step 10: scope.
  need(last.scope.some((capability) => config.covers(capability, request)), 10, 'scope');

  // Step 11: the count.
  const max = limit(cls);
  if (max !== Infinity) {
    need(await state.take(`${chain} ${cls}`, max), 11, 'count');
  }
}

export async function verify(request, config, state) {
  try {
    await steps(request, config, state);
    return ADMITTED;
  } catch (error) {
    if (error instanceof Reject) config.log(error.step, error.message);
    else config.log(0, `exception ${error?.message}`);
    return REJECTED;
  }
}
