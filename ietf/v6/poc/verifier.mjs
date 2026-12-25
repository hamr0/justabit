// PoC verifier for draft -05: sections 3 to 6 and the 11 steps of section 8.
// "FINDING" marks a place where the text does not say enough; the most literal
// reading is coded. The link format is this PoC's choice (the draft has none):
// base64url(payload JSON) "." base64url(signature over that first part).
import { createHash, createPublicKey, verify as cryptoVerify } from 'node:crypto';

const RANK = new Map([['r', 0], ['w', 1], ['x', 2]]);
const METHOD_CLASS = new Map([ // 5.1; methods are case-sensitive
  ['GET', 'r'], ['HEAD', 'r'], ['OPTIONS', 'r'], ['QUERY', 'r'],
  ['PUT', 'w'], ['PATCH', 'w'],
]);
const BUDGETS = ['rBudget', 'wBudget', 'xBudget'];
const FLOOR_MEMBERS = new Set(['actionClass', 'checks', ...BUDGETS]);
const LINK_MEMBERS = new Set(['scope', 'floor', 'exp', 'key', 'parent']);
const PARAMS = { created: 'number', expires: 'number', keyid: 'string', alg: 'string', nonce: 'string', tag: 'string' };
const ANSWER_MEMBERS = new Set(['check', 'result', 'nonce', 'chain', 'exp']);
const UNRESERVED = /^[A-Za-z0-9._~-]$/; // RFC 3986 section 2.3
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
// The values of a floor's members, for a link floor and for the base floor.
const floorValues = (floor) =>
  (floor.actionClass === undefined || RANK.has(floor.actionClass)) &&
  BUDGETS.every((b) => floor[b] === undefined || (Number.isSafeInteger(floor[b]) && floor[b] >= 0)) &&
  (floor.checks === undefined || isStrings(floor.checks));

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

// True if no object in this valid JSON text has a key twice: the text then has
// as many keys (strings followed by ":") as the parsed value has.
function noKeyTwice(text, value) {
  const written = [...text.matchAll(/"[^"\\]*(?:\\.[^"\\]*)*"(\s*:)?/g)].filter((m) => m[1]).length;
  const count = (v) => (v === null || typeof v !== 'object' ? 0 : Object.values(v)
    .reduce((sum, child) => sum + count(child), Array.isArray(v) ? 0 : Object.keys(v).length));
  return written === count(value);
}

// JWS compact form (RFC 7515), for menus and answers. ietf/v4/poc/m1-jws.mjs is
// not used: it accepts only "EdDSA", and the draft requires "Ed25519" (RFC 9864).
function readJws(token, resolveKey) {
  const parts = typeof token === 'string' ? token.split('.') : [];
  if (parts.length !== 3) return undefined;
  const [head, body, signature] = parts.map((piece) => strict(piece, 'base64url'));
  if (!head || !body || !signature) return undefined;
  const headText = head.toString('utf8');
  const protectedHeader = parseJson(headText);
  if (!isObject(protectedHeader) || !noKeyTwice(headText, protectedHeader)) return undefined;
  if (Object.keys(protectedHeader).sort().join() !== 'alg,kid') return undefined;
  if (protectedHeader.alg !== 'Ed25519') return undefined;
  const key = resolveKey(protectedHeader.kid);
  if (!key || !cryptoVerify(null, Buffer.from(`${parts[0]}.${parts[1]}`), key, signature)) return undefined;
  const text = body.toString('utf8'); // parsed only after the signature is checked
  const payload = parseJson(text);
  return isObject(payload) ? { payload, unique: noKeyTwice(text, payload) } : undefined;
}

function readLink(bytes) {
  const parts = bytes.toString('latin1').split('.');
  need(parts.length === 2, 1, 'link form');
  const [payload, signature] = parts.map((part) => strict(part, 'base64url'));
  need(payload && signature, 1, 'link encoding');
  const text = payload.toString('utf8');
  const link = parseJson(text);
  need(isObject(link), 1, 'link json');
  need(noKeyTwice(text, link), 1, 'link key twice');
  need(Object.keys(link).every((k) => LINK_MEMBERS.has(k)), 1, 'link member');
  need(isStrings(link.scope) && isObject(link.floor) && Number.isSafeInteger(link.exp), 1, 'link types');
  need(floorValues(link.floor), 1, 'floor types');
  const key = parseKey(link.key);
  need(key, 1, 'link key');
  return { ...link, key, bytes, signed: Buffer.from(parts[0]), signature };
}

// The parts of a plain absolute URL, all from the string as received, or null.
// Refused: space, control and non-ASCII characters, backslash, user information
// and fragments, because a URL parser may read them another way.
function splitUrl(url) {
  if (typeof url !== 'string' || !/^[\x21-\x5b\x5d-\x7e]+$/.test(url)) return null;
  const match = /^(https?:\/\/(?:\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9._-]+)(?::[0-9]+)?)(\/[^?#]*)?(?:\?[^#]*)?$/.exec(url);
  if (!match || !URL.canParse(match[1])) return null;
  const { origin, host } = new URL(match[1]);
  return { origin, authority: host, path: match[2] ?? '/' };
}

// RFC 9421 signature base for the components this PoC knows. Null if one is unknown.
export function signatureBase(request, components, paramsText) {
  const url = splitUrl(request.url);
  const derived = new Map([
    ['@method', request.method], ['@target-uri', request.url],
    ['@path', url?.path], ['@authority', url?.authority],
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

// The members of a dictionary field, each in the one form given. Null otherwise.
function dictionary(text, member) {
  const pattern = new RegExp(`${member}(?:[ \\t]*,[ \\t]*(?=.)|$)`, 'y');
  const found = [];
  while (pattern.lastIndex < text.length) {
    const match = pattern.exec(text);
    if (!match) return null;
    found.push(match);
  }
  return found;
}

const LABEL = '([a-z*][a-z0-9_.*-]*)';
const INPUT_MEMBER = `${LABEL}=(\\(((?:"[^"\\\\]*"(?: "[^"\\\\]*")*)?)\\)((?:;[a-z]+=(?:[0-9]{1,15}|"[^"\\\\]*"))*))`;
const SIGNATURE_MEMBER = `${LABEL}=:([A-Za-z0-9+/=]*):`;

// Section 3.2. The signature with the tag "agent-delegation" is the one used.
function checkRequestSignature(request, key, now) {
  need(splitUrl(request.url), 3, 'url');
  const inputs = dictionary(header(request, 'signature-input') ?? '', INPUT_MEMBER);
  const sigs = dictionary(header(request, 'signature') ?? '', SIGNATURE_MEMBER);
  need(inputs && sigs, 3, 'signature fields');
  const labels = (members) => members.map((m) => m[1]).sort().join();
  need(labels(inputs) === labels(sigs), 3, 'signature labels');
  const read = inputs.map(([, label, paramsText, list, tail]) => {
    const pairs = [...tail.matchAll(/;([a-z]+)=("[^"]*"|[0-9]+)/g)]
      .map(([, name, value]) => [name, value.startsWith('"') ? value.slice(1, -1) : Number(value)]);
    return { label, paramsText, list, pairs, params: new Map(pairs) };
  });
  const tagged = read.filter((s) => s.params.get('tag') === 'agent-delegation');
  need(tagged.length === 1, 3, 'not exactly one signature with the tag');
  const [{ label, paramsText, list, pairs, params }] = tagged;
  const components = [...list.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  need(new Set(components).size === components.length, 3, 'component twice');
  need(pairs.length === 6 && Object.entries(PARAMS).every(([n, type]) => typeof params.get(n) === type),
    3, 'signature parameters');
  need(now < params.get('expires'), 3, 'signature expired');
  need(params.get('alg') === algorithm(key), 3, 'alg');
  const required = [
    'agent-delegation',
    '@method',
    '@target-uri',
    // FINDING: "has content" is read as "the body is not empty".
    ...(request.body?.length ? ['content-digest'] : []),
  ];
  for (const name of required) need(components.includes(name), 3, `not covered: ${name}`);
  const base = signatureBase(request, components, paramsText);
  const signature = strict(new Map(sigs.map((m) => [m[1], m[2]])).get(label) ?? '', 'base64');
  need(base !== null && signature && signatureOk(key, Buffer.from(base), signature), 3, 'request signature');
  if (components.includes('content-digest')) { // also when no content was received
    const digest = `sha-256=:${sha256(request.body ?? '', 'base64')}:`;
    need(header(request, 'content-digest') === digest, 3, 'content digest');
  }
  return { nonce: params.get('nonce') };
}

// Section 5.
function classOfCall(method, url, config) {
  const byMethod = METHOD_CLASS.get(method) ?? 'x';
  const jws = readJws(config.menu, () => config.menuSigner);
  const trusted = jws !== undefined && jws.unique && jws.payload.iss === url.origin &&
    isObject(jws.payload.menu) && Object.values(jws.payload.menu).every((cls) => RANK.has(cls));
  if (!trusted) return byMethod;
  const segments = url.path.split('/');
  const isParam = (part) => /^\{[^{}]+\}$/.test(part);
  let best = -1;
  let found;
  for (const [name, value] of Object.entries(jws.payload.menu)) {
    const [keyMethod, template = ''] = name.split(' ');
    if (keyMethod !== method) continue;
    const parts = template.split('/');
    if (parts.length !== segments.length) continue;
    if (!parts.every((part, i) => (isParam(part) ? segments[i] !== '' : part === segments[i]))) continue;
    const literals = parts.filter((part) => !isParam(part)).length;
    if (literals > best) {
      [best, found] = [literals, value];
    } else if (literals === best && RANK.get(value) > RANK.get(found)) {
      found = value; // a tie: the highest class
    }
  }
  return found ?? byMethod;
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
  const members = field.split(',');
  need(members.length <= config.maxLinks, 1, 'chain too long');
  const links = members.map((member) => {
    // One anchored match: trimming spaces on its own takes quadratic time.
    const form = /^[ \t]*:([A-Za-z0-9+/=]*):[ \t]*$/.exec(member);
    const bytes = form && strict(form[1], 'base64');
    need(bytes, 1, 'field form');
    return readLink(bytes);
  });
  const root = links[0];
  const last = links.at(-1);

  // Step 2: signatures of the links, and the parent digests.
  const rootKey = config.roots.find((k) => signatureOk(k, root.signed, root.signature));
  need(rootKey, 2, 'root signature');
  need(algorithm(rootKey) !== 'ecdsa-p256-sha256' || isLowS(root.signature), 2, 'high s');
  need(root.parent === undefined, 2, 'root has parent');
  for (let i = 1; i < links.length; i += 1) {
    need(signatureOk(links[i - 1].key, links[i].signed, links[i].signature), 2, 'link signature');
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
  need(isObject(base) && floorValues(base), 6, 'base floor types');
  need(Object.keys(base).every((m) => FLOOR_MEMBERS.has(m)), 6, 'base floor member');
  const allowed = Math.min(RANK.get(base.actionClass ?? 'x'), rank(last.floor));
  const limit = (cls) => Math.min(base[`${cls}Budget`] ?? Infinity, last.floor[`${cls}Budget`] ?? Infinity);
  const checks = new Set([...(base.checks ?? []), ...(last.floor.checks ?? [])]);
  need([...checks].every((name) => config.checks.has(name)), 6, 'unknown check');

  // Step 7: the chain identifier.
  const chain = sha256(root.signature);
  need(!config.revoked.has(chain), 7, 'revoked');

  // Step 8: one signed answer per check. How it arrives is outside the draft.
  for (const name of checks) {
    const { token, nonce: expected } = (await config.answer(chain, name)) ?? {};
    const issuers = config.checks.get(name);
    const answer = readJws(token, (kid) => issuers.get(kid));
    need(answer, 8, 'answer signature');
    need(answer.unique, 8, 'answer key twice');
    const a = answer.payload;
    need(Object.keys(a).every((m) => ANSWER_MEMBERS.has(m)), 8, 'answer member');
    need(a.check === name, 8, 'answer check name');
    need(typeof expected === 'string' && a.nonce === expected, 8, 'answer nonce');
    need(a.chain === chain, 8, 'answer chain');
    need(Number.isSafeInteger(a.exp) && now < a.exp, 8, 'answer expired');
    need(a.result === 'yes', 8, `answer result ${a.result}`);
  }

  // Step 9: the path, the class of the call, and replay.
  const url = splitUrl(request.url);
  const dots = url.path.split('/').some((segment) => segment === '.' || segment === '..');
  need(!dots, 9, 'dot segment');
  const encoded = [...url.path.matchAll(/%([0-9A-Fa-f]{2})/g)].map(([, hex]) => String.fromCharCode(parseInt(hex, 16)));
  need(!encoded.some((c) => UNRESERVED.test(c)), 9, 'percent-encoded unreserved character');
  const cls = classOfCall(request.method, url, config);
  need(RANK.get(cls) <= allowed, 9, 'class');
  need(await state.see(nonce), 9, 'nonce seen'); // every class: MUST for x, SHOULD for r and w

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
