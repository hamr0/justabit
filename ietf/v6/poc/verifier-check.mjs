// Checks verifier.mjs against draft -05, then breaks each check once.
//
//   node ietf/v6/poc/verifier-check.mjs        (exit 0 = all cases and mutants hold)
//
// Each reject case runs twice: with its fault, and as a control with only the
// fault removed, which must be admitted.
//
// NOT tested:
// - V12 shows interleaving at `await` points in one Node process only. It says
//   nothing about threads, processes or a shared count store.
// - No HTTP server: a request is a plain object, header names already lower case.
// - Where the verifier sits (section 7), Accept-Signature, how an answer is
//   fetched, and the growth or expiry of the nonce and count stores.
// - The maximum time between created and expires (a SHOULD): not implemented.
// - Making the verifier's answer nonce: config supplies it with each answer.
// - Another signature written with forms the strict parser does not have: the
//   whole request is rejected.
import { generateKeyPairSync, sign, verify as cryptoVerify, createPublicKey, createPrivateKey } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeHarness } from '../../v4/poc/check-harness.mjs';
import * as real from './verifier.mjs';

const { sha256, signatureBase } = real;
const NOW = 1_800_000_000;
const ORIGIN = 'https://api.example.com';

const ed = () => generateKeyPairSync('ed25519');
const [root, A, B, C, stranger, menuKey, issuer] = [ed(), ed(), ed(), ed(), ed(), ed(), ed()];
const ecRoot = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const b64u = (x) => Buffer.from(x).toString('base64url');
const jwk = (pair) => pair.publicKey.export({ format: 'jwk' });

// ---- building chains, requests, menus and answers --------------------------

function signBytes(pair, data) {
  if (pair.privateKey.asymmetricKeyType === 'ed25519') return sign(null, Buffer.from(data), pair.privateKey);
  return sign('sha256', Buffer.from(data), { key: pair.privateKey, dsaEncoding: 'ieee-p1363' });
}

// The same ECDSA signature with s in the lower or the upper half.
function withS(signature, half) {
  const n = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
  let s = BigInt(`0x${signature.subarray(32).toString('hex')}`);
  if ((s > n / 2n) !== (half === 'high')) s = n - s;
  return Buffer.concat([signature.subarray(0, 32), Buffer.from(s.toString(16).padStart(64, '0'), 'hex')]);
}

function link(signer, parent, spec) {
  const { to = A, scope = ['all'], floor = { actionClass: 'x' }, exp = NOW + 3600, extra = {}, edit, half } = spec;
  const payload = { scope, floor, exp, key: jwk(to), ...(parent ? { parent: sha256(parent) } : {}), ...extra };
  const text = edit ? edit(JSON.stringify(payload)) : JSON.stringify(payload);
  const first = b64u(text);
  let signature = signBytes(signer, first);
  if (half) signature = withS(signature, half);
  return Buffer.from(`${first}.${b64u(signature)}`);
}

// Each link is signed by the Delegate of the link before it, unless `by` says else.
function chain(specs, rootSigner = root) {
  const links = [];
  let signer = rootSigner;
  for (const spec of specs) {
    links.push(link(spec.by ?? signer, links.at(-1), spec));
    signer = spec.to ?? A;
  }
  return links;
}
const one = (spec = {}) => chain([spec]);
const chainId = (links) => sha256(Buffer.from(links[0].toString().split('.')[1], 'base64url'));
const field = (links) => links.map((l) => `:${l.toString('base64')}:`).join(', ');

let counter = 0;
function request(links, o = {}) {
  const { method = 'GET', path = '/items', url = ORIGIN + path, body, key = A, alg = 'ed25519', expires = NOW + 60,
    tag = 'agent-delegation', omit = [], add = [], drop, label = 'sig1', spell = same } = o;
  const nonce = o.nonce ?? `nonce-${++counter}`;
  const req = { method, url, headers: { 'agent-delegation': spell(field(links)) } };
  if (body !== undefined) {
    req.body = Buffer.from(body);
    req.headers['content-digest'] = `sha-256=:${sha256(req.body, 'base64')}:`;
  }
  const components = ['@method', '@target-uri', 'agent-delegation', ...(body === undefined ? [] : ['content-digest'])]
    .filter((c) => !omit.includes(c));
  const params = { created: NOW, keyid: `"${b64u(JSON.stringify(jwk(key)))}"`, alg: `"${alg}"`,
    expires, nonce: `"${nonce}"`, tag: `"${tag}"` };
  delete params[drop];
  const paramsText = `(${[...components, ...add].map((c) => `"${c}"`).join(' ')})` +
    Object.entries(params).map(([n, v]) => `;${n}=${v}`).join('');
  // A component the signer cannot resolve ('@query') is listed but has no line.
  const base = signatureBase(req, [...components, ...add.filter((c) => c !== '@query')], paramsText);
  req.headers['signature-input'] = `${label}=${paramsText}`;
  req.headers.signature = `${label}=:${signBytes(key, base).toString('base64')}:`;
  return req;
}
const post = (links, o = {}) => request(links, { method: 'POST', ...o });

// A JWS in compact form. `header` and `payload` are the JSON texts to sign.
function jws(signer, header, payload) {
  const input = `${b64u(header)}.${b64u(payload)}`;
  return `${input}.${b64u(signBytes(signer, input))}`;
}
const jwsHeader = (kid) => `{"alg":"Ed25519","kid":"${kid}"}`;
// The last base64url character of 64 bytes has four unused bits: same bytes, other text.
const otherSpelling = (text) => text.slice(0, -1) + String.fromCharCode(text.charCodeAt(text.length - 1) + 1);
const same = (text) => text;

const menu = (entries, { signer = menuKey, iss = ORIGIN, edit = same } = {}) =>
  jws(signer, jwsHeader('menu'), edit(JSON.stringify({ iss, menu: entries })));

function answers({ signer = issuer, over = {}, edit = same, header = jwsHeader('issuer-1'), token = same } = {}) {
  return async (id, name) => {
    const payload = { check: name, result: 'yes', nonce: 'n-1', chain: id, exp: NOW + 100, ...over };
    return { token: token(jws(signer, header, edit(JSON.stringify(payload)))), nonce: 'n-1' };
  };
}

function config(over) {
  const issuers = new Map([['issuer-1', issuer.publicKey]]);
  return {
    roots: [root.publicKey], baseFloor: {}, menuSigner: menuKey.publicKey,
    checks: new Map([['real-person', issuers], ['line-2y', issuers]]),
    revoked: new Set(), maxLinks: 5, now: () => NOW, answer: answers(),
    covers: (capability, req) => capability === 'all' ||
      (capability === 'booking:read' && req.method === 'GET') ||
      (capability === 'booking:create' && req.method === 'POST'),
    ...over,
  };
}

// ---- cases -----------------------------------------------------------------
// A case is {id, expected, build}. build() gives {requests, config, concurrent}.

const cases = [];
const add = (id, expected, build) => cases.push({ id, expected: [expected].flat(), build });
// A reject case and its control: build(true) has the fault, build(false) has not.
function pair(id, expected, build) {
  add(id, expected, () => build(true));
  add(`${id} control`, [expected].flat().map(() => 'ok'), () => build(false));
}
const single = (req, cfg = {}) => ({ requests: [req], config: cfg });

// Appendix B.
const checked = (...names) => ({ actionClass: 'x', checks: names });
pair('V4', '5:check removed', (bad) => single(request(chain([
  { floor: checked('real-person', 'line-2y') },
  { to: B, floor: bad ? checked('real-person') : checked('real-person', 'line-2y') },
]), { key: B })));
pair('V6', '5:scope wider', (bad) => single(request(chain([
  { scope: ['booking:read'] },
  { to: B, scope: bad ? ['booking:read', 'booking:create'] : ['booking:read'] },
  { to: C, scope: ['booking:read'] },
]), { key: C })));
pair('V9', '9:class', (bad) => single(post(one({ floor: { actionClass: 'r' } }), { path: '/check' }),
  { menu: menu({ 'POST /check': 'r' }, { iss: bad ? 'https://attacker.example.com' : ORIGIN }) }));
pair('V11', ['ok', 'ok', '11:count', '11:count'], (bad) => {
  const links = one({ floor: { actionClass: 'x', xBudget: bad ? 2 : 4 } });
  const requests = [post(links), post(links), post(links), post(links)];
  requests[3].headers['chain-id'] = 'an-identifier-the-sender-chose';
  return { requests };
});
pair('V12', ['11:count', 'ok', 'ok', 'ok', 'ok'], (bad) => {
  const links = one({ floor: { actionClass: 'x', xBudget: bad ? 4 : 5 } });
  return { requests: [1, 2, 3, 4, 5].map(() => post(links)), concurrent: true };
});
pair('V13', '3:request signature', (bad) => single(request(one(), { key: bad ? B : A })));
pair('V14', '8:answer chain', (bad) => single(request(one({ floor: checked('real-person') })),
  bad ? { answer: answers({ over: { chain: chainId(one()) } }) } : {}));
pair('V15', ['ok', '9:class'], (bad) => {
  const links = one({ floor: bad ? {} : { actionClass: 'w' } });
  return { requests: [request(links), request(links, { method: 'PUT' })] };
});
pair('V16', '3:not covered: @method', (bad) =>
  single(request(one(), { method: 'DELETE', omit: bad ? ['@method'] : [] })));
pair('V17', '2:parent digest', (bad) => {
  const [first, child] = chain([{ floor: { actionClass: 'r' } }, { to: B, floor: { actionClass: 'r' } }]);
  const [second] = one();
  return single(request([bad ? second : first, child], { key: B }));
});
pair('V18', ['9:nonce seen', 'ok'], (bad) => {
  const links = one();
  const first = post(links);
  return { requests: [first, bad ? first : post(links)], concurrent: true };
});
pair('V19', '3:content digest', (bad) => {
  const req = post(one(), { body: 'pay 1' });
  if (bad) delete req.body;
  return single(req);
});

// The request and the chain.
pair('chain too long', '1:chain too long', (bad) =>
  single(request(chain([{}, { to: B }, { to: C }]), { key: C }), { maxLinks: bad ? 2 : 3 }));
pair('root not trusted', '2:root signature', (bad) =>
  single(request(chain([{ to: stranger }], stranger), { key: stranger }),
    { roots: bad ? [root.publicKey] : [root.publicKey, stranger.publicKey] }));
pair('ECDSA root, high s', '2:high s', (bad) =>
  single(request(chain([{ half: bad ? 'high' : 'low' }], ecRoot)), { roots: [ecRoot.publicKey] }));
pair('link signed by wrong key', '2:link signature', (bad) =>
  single(request(chain([{}, { to: B, by: bad ? stranger : A }]), { key: B })));
pair('third link signed by wrong key', '2:link signature', (bad) =>
  single(request(chain([{}, { to: B }, { to: C, by: bad ? stranger : B }]), { key: C })));
// Another second link, by the same signer, to the same key: only the digest differs.
pair('parent digest of the third link', '2:parent digest', (bad) => {
  const [top, middle, leaf] = chain([{}, { to: B }, { to: C, exp: NOW + 100 }]);
  const other = link(A, top, { to: B, exp: NOW + 3000 });
  return single(request([top, bad ? other : middle, leaf], { key: C }));
});
pair('request signature expired', '3:signature expired', (bad) =>
  single(request(one(), { expires: bad ? NOW - 1 : NOW + 60 })));
pair('request signature expires now', '3:signature expired', (bad) =>
  single(request(one(), { expires: bad ? NOW : NOW + 1 })));
pair('content changed', '3:content digest', (bad) => {
  const req = post(one(), { body: 'pay 1' });
  if (bad) req.body = Buffer.from('pay 9');
  return single(req);
});
for (const name of ['agent-delegation', '@target-uri', 'content-digest']) {
  pair(`${name} not covered`, `3:not covered: ${name}`, (bad) =>
    single(post(one(), { body: 'pay 1', omit: bad ? [name] : [] })));
}
pair('content-digest not covered on PUT', '3:not covered: content-digest', (bad) =>
  single(request(one(), { method: 'PUT', body: 'pay 1', omit: bad ? ['content-digest'] : [] })));
pair('wrong tag', '3:not exactly one signature with the tag', (bad) => single(request(one(), { tag: bad ? 'other' : 'agent-delegation' })));
pair('link expired', '4:link expired', (bad) => single(request(one({ exp: bad ? NOW - 1 : NOW + 3600 }))));
pair('link expires now', '4:link expired', (bad) => single(request(one({ exp: bad ? NOW : NOW + 1 }))));
const two = (first, second) => single(request(chain([first, { to: B, ...second }]), { key: B }));
// Step 4 rejects before step 5 sees that the child also expires later than its parent.
pair('parent expired, child not', '4:link expired', (bad) => two({ exp: bad ? NOW - 1 : NOW + 100 }, { exp: NOW + 100 }));
// The narrower name stays in the child's scope, so that step 10 cannot reject for step 5.
const widerName = (id, name) => pair(id, '5:scope wider', (bad) => two(
  { scope: ['booking:read', 'booking:create'] }, { scope: ['booking:read', ...(bad ? [name] : [])] }));
widerName('child scope in other case', 'BOOKING:CREATE');
widerName('child scope longer than the parent name', 'booking:read:all');
pair('third link scope wider than its parent', '5:scope wider', (bad) => single(request(chain([
  { scope: ['booking:read', 'booking:create'] },
  { to: B, scope: ['booking:read'] },
  { to: C, scope: ['booking:read', ...(bad ? ['booking:create'] : [])] },
]), { key: C })));
pair('child expires later', '5:expiry later', (bad) => two({ exp: NOW + 100 }, { exp: bad ? NOW + 200 : NOW + 100 }));
pair('child class higher', '5:class higher', (bad) =>
  two({ floor: { actionClass: 'w' } }, { floor: { actionClass: bad ? 'x' : 'w' } }));
pair('child count higher', '5:count higher', (bad) =>
  two({ floor: { actionClass: 'x', xBudget: 1 } }, { floor: { actionClass: 'x', xBudget: bad ? 2 : 1 } }));
pair('child leaves out count', '5:count left out', (bad) =>
  two({ floor: { actionClass: 'x', xBudget: 1 } }, { floor: { actionClass: 'x', ...(bad ? {} : { xBudget: 1 }) } }));
pair('child class limits the call', '9:class', (bad) => single(post(chain([
  {}, { to: B, floor: { actionClass: bad ? 'r' : 'x' } },
]), { key: B })));
pair('check added by the child', '8:answer result no', (bad) => single(
  request(chain([{}, { to: B, floor: checked('real-person') }]), { key: B }),
  { answer: answers({ over: { result: bad ? 'no' : 'yes' } }) }));
pair('second check fails', '8:answer result no', (bad) => single(
  request(one({ floor: checked('real-person', 'line-2y') })),
  { answer: (id, name) => answers({ over: { result: bad && name === 'line-2y' ? 'no' : 'yes' } })(id, name) }));
pair('unknown floor member', '6:floor member', (bad) =>
  single(request(one({ floor: { actionClass: 'x', ...(bad ? { maxValue: 5 } : {}) } }))));
pair('unknown check', '6:unknown check', (bad) =>
  single(request(one({ floor: checked(bad ? 'never-heard-of' : 'real-person') }))));
pair('base floor tighter: class', '9:class', (bad) =>
  single(post(one()), { baseFloor: bad ? { actionClass: 'r' } : {} }));
pair('base floor tighter: count', ['ok', '11:count'], (bad) => {
  const links = one({ floor: { actionClass: 'x', xBudget: 5 } });
  return { requests: [post(links), post(links)], config: { baseFloor: { xBudget: bad ? 1 : 2 } } };
});
pair('base floor tighter: check', '8:answer result no', (bad) => single(request(one()),
  { baseFloor: { checks: ['real-person'] }, answer: answers({ over: { result: bad ? 'no' : 'yes' } }) }));
pair('chain revoked', '7:revoked', (bad) => {
  const links = one();
  return single(request(links), { revoked: new Set(bad ? [chainId(links)] : []) });
});
pair('chain revoked, class r', '7:revoked', (bad) => {
  const links = one({ floor: { actionClass: 'r' } });
  return single(request(links), { revoked: new Set(bad ? [chainId(links)] : []) });
});

// The base floor is checked like a link floor. One x call: the good form admits it.
const baseCase = (id, expected, bad, good) => pair(`base floor: ${id}`, expected, (faulty) =>
  single(post(one()), { baseFloor: faulty ? bad : good }));
const badValue = (id, bad, good) => baseCase(id, '6:base floor types', bad, good);
badValue('unknown class', { actionClass: 'q' }, { actionClass: 'x' });
badValue('null class', { actionClass: null }, { actionClass: 'x' });
badValue('count is a string', { xBudget: 'one' }, { xBudget: 1 });
badValue('count is NaN', { xBudget: NaN }, { xBudget: 1 });
badValue('count is a fraction', { xBudget: 1.5 }, { xBudget: 1 });
badValue('count is negative', { xBudget: -1 }, { xBudget: 1 });
badValue('checks is not a list', { checks: 'real-person' }, { checks: ['real-person'] });
badValue('check name is not a string', { checks: [5] }, { checks: ['real-person'] });
// An array, not null: without the check, null throws instead of being admitted.
badValue('not an object', [], {});
baseCase('misspelled member', '6:base floor member', { xbudget: 1 }, { xBudget: 1 });
baseCase('unknown member', '6:base floor member', { maxValue: 5 }, {});

// The signed answer.
const answerCase = (id, expected, options) => pair(id, expected, (bad) =>
  single(request(one({ floor: checked('real-person') })), { answer: answers(bad ? options : {}) }));
answerCase('answer: untrusted issuer', '8:answer signature', { signer: stranger });
answerCase('answer: wrong nonce', '8:answer nonce', { over: { nonce: 'n-2' } });
answerCase('answer: expired', '8:answer expired', { over: { exp: NOW - 1 } });
answerCase('answer: no expiry', '8:answer expired', { over: { exp: undefined } });
answerCase('answer: no', '8:answer result no', { over: { result: 'no' } });
answerCase('answer: refused', '8:answer result refused', { over: { result: 'refused' } });
answerCase('answer: other check name', '8:answer check name', { over: { check: 'line-2y' } });
answerCase('answer: same key twice', '8:answer key twice',
  { edit: (t) => t.replace('"result":"yes"', '"result":"no","result":"yes"') });
answerCase('answer: extra member', '8:answer member', { over: { name: 'Alice' } });
answerCase('answer: alg EdDSA', '8:answer signature', { header: '{"alg":"EdDSA","kid":"issuer-1"}' });
answerCase('answer: extra header member', '8:answer signature',
  { header: '{"alg":"Ed25519","kid":"issuer-1","typ":"JWT"}' });
answerCase('answer: key twice in the header', '8:answer signature',
  { header: '{"alg":"EdDSA","alg":"Ed25519","kid":"issuer-1"}' });
answerCase('answer: encoding not canonical', '8:answer signature', { token: otherSpelling });
pair('answer: no nonce on either side', '8:answer nonce', (bad) => {
  const without = async (id, name) => ({ token: (await answers({ over: { nonce: undefined } })(id, name)).token });
  return single(request(one({ floor: checked('real-person') })), { answer: bad ? without : answers() });
});

// Class, replay, scope, count.
pair('class above limit', '9:class', (bad) => single(post(one({ floor: { actionClass: bad ? 'r' : 'x' } }))));
const replay = (id, method) => pair(id, ['ok', '9:nonce seen'], (bad) => {
  const links = one();
  return { requests: [request(links, { method, nonce: 'same' }),
    request(links, { method, nonce: bad ? 'same' : 'fresh' })] };
});
replay('nonce repeated on x', 'POST');
replay('nonce repeated on r', 'GET');
pair('scope does not cover', '10:scope', (bad) =>
  single(post(one({ scope: bad ? ['booking:read'] : ['booking:create'] }))));
pair('siblings share the count', ['ok', '11:count'], (bad) => {
  const floor = { actionClass: 'x', xBudget: bad ? 1 : 2 };
  const [top] = one({ floor });
  const child = (to) => post([top, link(A, top, { to, floor })], { key: to });
  return { requests: [child(B), child(C)] };
});
// Ed25519 gives the same signature for the same content: one chain, one count.
pair('same root again shares the count', ['ok', '11:count'], (bad) => {
  const floor = { actionClass: 'x', xBudget: 1 };
  const again = one({ floor, to: bad ? A : B });
  return { requests: [post(one({ floor })), post(again, { key: bad ? A : B })] };
});
// The first call is from a sibling with no count, so it is not counted.
pair('a call with no limit is not counted', ['ok', '11:count'], (bad) => {
  const [top] = one();
  const limited = [top, link(A, top, { to: C, floor: { actionClass: 'x', xBudget: 1 } })];
  const open = [top, link(A, top, { to: B })];
  return { requests: [bad ? post(limited, { key: C }) : post(open, { key: B }), post(limited, { key: C })] };
});

pair('count of r calls', ['ok', '11:count'], (bad) => {
  const links = one({ floor: { actionClass: 'x', rBudget: bad ? 1 : 2 } });
  return { requests: [request(links), request(links)] };
});
pair('count of zero', '11:count', (bad) =>
  single(post(one({ floor: { actionClass: 'x', xBudget: bad ? 0 : 1 } }))));
// One x and one w call use up their own counts; only a second w call is refused.
pair('each class has its own count', ['ok', 'ok', '11:count'], (bad) => {
  const links = one({ floor: { actionClass: 'x', xBudget: 1, wBudget: 1 } });
  return { requests: [post(links), request(links, { method: 'PUT' }),
    request(links, { method: bad ? 'PUT' : 'GET' })] };
});

// The menu and the method.
const menuCase = (id, path, badMenu, goodMenu, method = 'POST') => pair(id, '9:class', (bad) =>
  single(request(one({ floor: { actionClass: 'r' } }), { method, path: bad ? path[0] : path[1] }),
    { menu: bad ? badMenu : goodMenu }));
const checkMenu = menu({ 'POST /check': 'r' });
const tied = (first, second) => menu({ 'GET /a/{y}/c': first, 'GET /a/b/{z}': second });
menuCase('menu: untrusted signer', ['/check', '/check'],
  menu({ 'POST /check': 'r' }, { signer: stranger }), checkMenu);
menuCase('menu: tie of two x keys', ['/a/b/c', '/a/b/c'], tied('x', 'x'), tied('r', 'r'), 'GET');
menuCase('menu: tie takes the highest', ['/a/b/c', '/a/b/c'], tied('x', 'r'), tied('r', 'r'), 'GET');
menuCase('menu: most literal wins', ['/a/b', '/a/b'],
  menu({ 'POST /a/b': 'x', 'POST /a/{id}': 'r' }), menu({ 'POST /a/b': 'r', 'POST /a/{id}': 'x' }));
menuCase('menu: method must match', ['/check', '/check'], menu({ 'GET /check': 'r' }), checkMenu);
menuCase('menu: segment count', ['/a/b', '/a/b'], menu({ 'POST /a': 'r' }), menu({ 'POST /a/b': 'r' }));
menuCase('menu: empty segment', ['/a/', '/a/1'], menu({ 'POST /a/{id}': 'r' }), menu({ 'POST /a/{id}': 'r' }));
menuCase('menu: key twice', ['/check', '/check'],
  menu({ 'POST /check': 'r' }, { edit: (t) => t.replace('"POST /check"', '"POST /check":"x","POST /check"') }),
  checkMenu);
menuCase('menu: unknown class', ['/check', '/check'],
  menu({ 'GET /other': 'z', 'POST /check': 'r' }), menu({ 'GET /other': 'r', 'POST /check': 'r' }));
menuCase('menu: iss is a prefix of the origin', ['/check', '/check'],
  menu({ 'POST /check': 'r' }, { iss: 'https://api.example' }), checkMenu);
add('method: QUERY is r', 'ok', () => single(request(one({ floor: {} }), { method: 'QUERY' })));
pair('method: unknown is x', '9:class', (bad) =>
  single(request(one({ floor: { actionClass: bad ? 'w' : 'x' } }), { method: 'FROB' })));

// The path and the URL, as received.
const pathCase = (id, expected, path, good) => pair(id, expected, (bad) =>
  single(request(one(), { path: bad ? path : good })));
pathCase('path: encoded dot segment', '9:percent-encoded unreserved character', '/a/%2e%2e/b', '/a/b');
pathCase('path: plain dot segment', '9:dot segment', '/a/../b', '/a/b');
pathCase('path: single dot segment', '9:dot segment', '/a/./b', '/a/b');
pathCase('path: encoded letter', '9:percent-encoded unreserved character', '/%64elete', '/delete');
add('path: encoded reserved character', 'ok', () => single(request(one(), { path: '/a%2Fb' })));
const urlCase = (id, url) => pair(id, '3:url', (bad) =>
  single(request(one(), { url: bad ? url : `${ORIGIN}/a/b` })));
urlCase('url: backslash', `${ORIGIN}/a\\..\\b`);
urlCase('url: tab', `${ORIGIN}/a\tb`);
urlCase('url: user information', 'https://someone@api.example.com/a/b');

// Link and signature form: the choices of this PoC.
const form = (id, expected, spec) => pair(id, expected, (bad) => single(request(one(bad ? spec : {}))));
form('link: key twice in the floor', '1:link key twice',
  { edit: (t) => t.replace('"actionClass":', '"actionClass":"r","actionClass":') });
add('link: spaces, and quotes and colons in strings', 'ok', () => single(request(one(
  { scope: ['all', 'a":', '{"b":1}'], edit: (t) => JSON.stringify(JSON.parse(t), null, 1) }))));
form('link: unknown member', '1:link member', { extra: { name: 'Alice' } });
form('link: exp not an integer', '1:link types', { exp: String(NOW + 3600) });
form('link: count not an integer', '1:floor types', { floor: { actionClass: 'x', xBudget: 1.5 } });
form('root has a parent', '2:root has parent', { extra: { parent: 'abc' } });
const changedLink = (id, expected, change) => pair(id, expected, (bad) => {
  const [l] = one();
  return single(request([bad ? change(l.toString()) : l]));
});
changedLink('link: encoding not canonical', '1:link encoding', (text) => Buffer.from(otherSpelling(text)));
changedLink('link: three parts', '1:link form', (text) => Buffer.from(`${text}.AAAA`));
const changedHeader = (id, expected, change) => pair(id, expected, (bad) => {
  const req = request(one());
  if (bad) change(req.headers);
  return single(req);
});
// Spelled wrongly before signing, so that only the parser can object.
pair('field: not a byte sequence', '1:field form', (bad) =>
  single(request(one(), { spell: bad ? (text) => `x${text.slice(1)}` : same })));
// A field a sender can make long. CPU time, not wall time: the machine may be busy.
const SPACES = ' '.repeat(32_000);
pair('field: many spaces inside a member', '1:field form', (bad) => ({
  ...single(request(one(), { spell: bad ? () => `a${SPACES}x` : (text) => `${SPACES}\t${text}\t${SPACES}` })),
  cpuMs: 400,
}));
changedHeader('signature labels differ', '3:signature labels', (h) => {
  h.signature = h.signature.replace('sig1=', 'sig2=');
});
changedHeader('signature with no input', '3:signature labels', (h) => {
  h.signature += ', sig2=:AAAA:';
});
changedHeader('signature field with more text', '3:signature fields', (h) => {
  h.signature += ', !';
});
// Another signature, for example from a gateway, comes first.
const withGateway = () => {
  const req = request(one());
  req.headers['signature-input'] = `gw=("@method");created=1;keyid="gw, 1", ${req.headers['signature-input']}`;
  req.headers.signature = `gw=:AAAA:, ${req.headers.signature}`;
  return single(req);
};
add('two signatures, one with our tag', 'ok', withGateway);
add('two signatures, one with our tag control', 'ok', () => single(request(one())));
changedHeader('two signatures with our tag', '3:not exactly one signature with the tag', (h) => {
  h['signature-input'] += `, ${h['signature-input'].replace('sig1=', 'sig2=')}`;
  h.signature += `, ${h.signature.replace('sig1=', 'sig2=')}`;
});
pair('alg does not match key', '3:alg', (bad) =>
  single(request(one(), { alg: bad ? 'ecdsa-p256-sha256' : 'ed25519' })));
pair('no nonce parameter', '3:signature parameters', (bad) =>
  single(request(one(), { drop: bad ? 'nonce' : undefined })));
pair('component twice', '3:component twice', (bad) => single(request(one(), { add: bad ? ['@method'] : [] })));
pair('unknown component', '3:request signature', (bad) => single(request(one(), { add: bad ? ['@query'] : [] })));

// Wire garbage: every one is a rejection, none is an exception.
pair('garbage input', ['1:no chain', '1:field form', '1:link form', '1:link json', '1:link key',
  '3:url', '3:signature labels'], (bad) => {
  const chainOf = (text) => [Buffer.from(text)];
  const changes = [
    (r) => { delete r.headers['agent-delegation']; },
    (r) => { r.headers['agent-delegation'] = 'hello'; },
    (r) => { r.headers['agent-delegation'] = field(chainOf('no-dot')); },
    (r) => { r.headers['agent-delegation'] = field(chainOf(`${b64u('null')}.AAAA`)); },
    (r) => { r.headers['agent-delegation'] = field(one({ extra: { key: { kty: 'no' } } })); },
    (r) => { r.url = 'not a url'; },
    (r) => { delete r.headers['signature-input']; },
  ];
  return { requests: changes.map((change) => {
    const req = request(one());
    if (bad) change(req);
    return req;
  }) };
});

// RFC 9421 Appendix B.1.4 (key) and B.2.6 (example), copied from the RFC text.
async function rfcExample(V) {
  const publicKey = createPublicKey('-----BEGIN PUBLIC KEY-----\n' +
    'MCowBQYDK2VwAyEAJrQLj5P/89iXES9+vFgrIy29clF9CC/oPPsw3c5D0bs=\n-----END PUBLIC KEY-----\n');
  const privateKey = createPrivateKey('-----BEGIN PRIVATE KEY-----\n' +
    'MC4CAQAwBQYDK2VwBCIEIJ+DYvh6SEqVTm50DFtMDoQikTmiCqirVv9mWG9qfSnF\n-----END PRIVATE KEY-----\n');
  const rfcSignature = 'wqcAqbmYJ2ji2glfAMaRy4gruYYnx2nEFN2HN6jrnDnQCK1' +
    'u02Gb04v9EDgwUPiu4A0w6vuQv5lIp5WPpBKRCw==';
  const req = {
    method: 'POST', url: 'https://example.com/foo?param=Value&Pet=dog',
    headers: { date: 'Tue, 20 Apr 2021 02:07:55 GMT', 'content-type': 'application/json', 'content-length': '18' },
  };
  const base = V.signatureBase(req, ['date', '@method', '@path', '@authority', 'content-type', 'content-length'],
    '("date" "@method" "@path" "@authority" "content-type" "content-length")' +
    ';created=1618884473;keyid="test-key-ed25519"');
  const ok = base !== null &&
    cryptoVerify(null, Buffer.from(base), publicKey, Buffer.from(rfcSignature, 'base64')) &&
    sign(null, Buffer.from(base), privateKey).toString('base64') === rfcSignature;
  return ok ? 'ok' : '0:base differs';
}

// ---- running ---------------------------------------------------------------

async function runCase(V, { build }, responses) {
  const { requests, config: over, concurrent, cpuMs = Infinity } = build();
  const cfg = config(over);
  const state = V.makeState();
  const send = async (req) => {
    let why = 'no reason logged';
    const start = process.cpuUsage();
    const response = await V.verify(req, { ...cfg, log: (step, reason) => { why = `${step}:${reason}`; } }, state);
    const { user, system } = process.cpuUsage(start);
    if (!response.ok) responses.push(response);
    const got = response.ok ? 'ok' : why;
    return (user + system) / 1000 > cpuMs ? `${got} over the CPU limit` : got;
  };
  if (concurrent) return (await Promise.all(requests.map(send))).sort();
  const got = [];
  for (const req of requests) got.push(await send(req));
  return got;
}

async function runAll(V) {
  const responses = [];
  const results = [];
  for (const c of cases) results.push({ id: c.id, expected: c.expected, got: await runCase(V, c, responses) });
  results.push({ id: 'RFC 9421 B.2.6', expected: ['ok'], got: [await rfcExample(V)] });
  const same = responses.every((r) => r === responses[0]) && JSON.stringify(responses[0]) === '{"ok":false}';
  results.push({ id: 'rejections identical', expected: ['ok'], got: [same ? 'ok' : '0:rejections differ'] });
  return results;
}

// ---- mutants ---------------------------------------------------------------
// [id, cases that MUST fail, [from, to], ...]. off() turns one need() into a
// no-op that still evaluates its arguments.

const off = (from) => [from, from.replace('need(', 'void (')];
const mutants = [
  // Appendix B: the replacement is the mistake the row names.
  ['V4 removed check is inherited', ['V4'],
    off("need((p.floor.checks ?? []).every("),
    ["...(last.floor.checks ?? [])]", "...links.flatMap((l) => l.floor.checks ?? [])]"]],
  ['V6 only the last pair', ['V6'],
    ['for (let child = 1; child', 'for (let child = Math.max(1, links.length - 1); child']],
  ['V9 iss not compared', ['V9'], [' && jws.payload.iss === url.origin', '']],
  ['V11 chain id from request', ['V11'],
    ['const chain = sha256(root.signature);', "const chain = header(request, 'chain-id') ?? sha256(root.signature);"]],
  ['V12 count in two steps', ['V12'], [`      if (used >= limit) return false;
      counts.set(name, used + 1);
      return true;`, `      return Promise.resolve().then(() => {
        if (used >= limit) return false;
        counts.set(name, used + 1);
        return true;
      });`]],
  ['V13 any key the sender names', ['V13'], ['signatureOk(key, Buffer.from(base), signature)',
    "signatureOk(createPublicKey({ key: JSON.parse(Buffer.from(params.get('keyid'), 'base64url')), format: 'jwk' }), Buffer.from(base), signature)"]],
  ['V14 answer chain not compared', ['V14'], off('need(a.chain === chain')],
  ['V15 no class means no limit', ['V15'], ["floor.actionClass ?? 'r'", "floor.actionClass ?? 'x'"]],
  ['V16 method need not be covered', ['V16'], ["    '@method',\n", '']],
  ['V17 parent digest not checked', ['V17'], off('need(links[i].parent ===')],
  ['V18 nonce in two steps', ['V18'], [`      if (nonces.has(nonce)) return false;
      nonces.add(nonce);
      return true;`, `      const seen = nonces.has(nonce);
      return Promise.resolve().then(() => {
        nonces.add(nonce);
        return !seen;
      });`]],
  ['V19 digest only if content', ['V19'],
    ["if (components.includes('content-digest'))", 'if (request.body?.length)']],

  ['1 no maximum length', ['chain too long'], off('need(members.length')],
  ['1 field form', ['field: not a byte sequence'],
    ["const bytes = form && strict(form[1], 'base64');", "const bytes = strict(member.trim().slice(1, -1), 'base64');"]],
  ['1 spaces trimmed in quadratic time', ['field: many spaces inside a member'],
    ["field.split(',');", "field.split(',').map((m) => m.replace(/^[ \\t]+|[ \\t]+$/g, ''));"]],
  ['1 any link encoding', ['link: encoding not canonical'],
    ["parts.map((part) => strict(part, 'base64url'))", "parts.map((part) => Buffer.from(part, 'base64url'))"]],
  ['1 link form', ['link: three parts'], off('need(parts.length')],
  ['1 link key twice', ['link: key twice in the floor'], off('need(noKeyTwice(text, link)')],
  ['any quote before a colon counts', ['link: spaces, and quotes and colons in strings'],
    ['/"[^"\\\\]*(?:\\\\.[^"\\\\]*)*"(\\s*:)?/g', '/"(\\s*:)/g']],
  ['1 unknown link member', ['link: unknown member'], off('need(Object.keys(link)')],
  ['1 link types', ['link: exp not an integer'], off('need(isStrings(link.scope)')],
  ['1 floor types', ['link: count not an integer'], off('need(floorValues(link.floor)')],
  ['2 root key from the message', ['root not trusted'],
    ['config.roots.find(', '[...config.roots, root.key].find('], off('need(rootKey')],
  ['2 high s accepted', ['ECDSA root, high s'], off("need(algorithm(rootKey)")],
  ['2 root with parent', ['root has a parent'], off('need(root.parent')],
  ['2 link signature', ['link signed by wrong key'], off('need(signatureOk(links[i - 1].key')],
  ['2 link signature of the first pair only', ['third link signed by wrong key'],
    ['need(signatureOk(links[i - 1].key', 'need(i > 1 || signatureOk(links[i - 1].key']],
  ['2 parent digest of the first pair only', ['parent digest of the third link'],
    ['need(links[i].parent ===', 'need(i > 1 || links[i].parent ===']],
  ['3 lenient field parser', ['signature field with more text'], ['if (!match) return null;', 'if (!match) break;']],
  ['3 labels not compared', ['signature with no input'], off('need(labels(inputs)')],
  ['3 tag not looked at', ['wrong tag', 'two signatures, one with our tag'],
    ["s.params.get('tag') === 'agent-delegation'", 's !== undefined']],
  ['3 first of several tagged', ['two signatures with our tag'], ['tagged.length === 1', 'tagged.length >= 1']],
  ['3 component twice', ['component twice'], off('need(new Set(components)')],
  ['3 parameters not required', ['no nonce parameter'], off('need(pairs.length')],
  ['3 expiry', ['request signature expired'], off('need(now < params')],
  ['3 expiry allows the last second', ['request signature expires now'],
    ["need(now < params.get('expires')", "need(now <= params.get('expires')"]],
  ['3 digest need not be covered except on POST', ['content-digest not covered on PUT'],
    ["...(request.body?.length ? ['content-digest'] : []),",
      "...(request.body?.length && request.method === 'POST' ? ['content-digest'] : []),"]],
  ['3 alg', ['alg does not match key'], off("need(params.get('alg')")],
  ['3 required components not checked', ['agent-delegation not covered', '@target-uri not covered',
    'content-digest not covered', 'V16'], off('need(components.includes(name)')],
  ['3 delegation need not be covered', ['agent-delegation not covered'], ["    'agent-delegation',\n", '']],
  ['3 target need not be covered', ['@target-uri not covered'], ["    '@target-uri',\n", '']],
  ['3 digest need not be covered', ['content-digest not covered'],
    ["...(request.body?.length ? ['content-digest'] : []),", '']],
  ['3 unknown component skipped', ['unknown component'],
    ['if (value === undefined) return null;', 'if (value === undefined) continue;']],
  ['3 request signature not verified', ['V13'], off('need(base !== null')],
  ['3 digest not compared', ['content changed'], off("need(header(request, 'content-digest')")],
  ['3 URL: any character', ['url: backslash', 'url: tab'], ['[\\x21-\\x5b\\x5d-\\x7e]+', '[^]+']],
  ['3 URL: user information', ['url: user information'], ['|[A-Za-z0-9._-]+)', '|[A-Za-z0-9._@-]+)']],
  ['4 link expiry', ['link expired'], off('need(links.every((link) => now')],
  ['4 link expiry allows the last second', ['link expires now'],
    ['links.every((link) => now < link.exp)', 'links.every((link) => now <= link.exp)']],
  // Reason only: step 5 keeps a child's expiry at or before its parent's.
  ['4 expiry of the last link only', ['parent expired, child not'],
    ['links.every((link) => now < link.exp)', 'now < last.exp']],
  ['5 scope', ['V6'], off('need(c.scope')],
  ['5 scope compared without case', ['child scope in other case'],
    ['c.scope.every((s) => p.scope.includes(s))',
      'c.scope.every((s) => p.scope.some((t) => t.toLowerCase() === s.toLowerCase()))']],
  ['5 scope compared by prefix', ['child scope longer than the parent name'],
    ['c.scope.every((s) => p.scope.includes(s))', 'c.scope.every((s) => p.scope.some((t) => s.startsWith(t)))']],
  ['5 compared with the root', ['third link scope wider than its parent'],
    ['const [p, c] = [links[child - 1], links[child]];', 'const [p, c] = [links[0], links[child]];']],
  ['5 class', ['child class higher'], off('need(rank(c.floor)')],
  ['5 expiry', ['child expires later'], off('need(c.exp')],
  ['5 count left out', ['child leaves out count'], off('need(p.floor[b] === undefined || c.floor[b] !==')],
  ['5 count higher', ['child count higher'], off('need(p.floor[b] === undefined || !(')],
  ['5 checks', ['V4'], off("need((p.floor.checks ?? []).every(")],
  ['6 class from the root', ['child class limits the call'], ['rank(last.floor));', 'rank(root.floor));']],
  ['6 checks from the root', ['check added by the child'],
    ['...(last.floor.checks ?? [])]', '...(root.floor.checks ?? [])]']],
  ['6 unknown floor member', ['unknown floor member'], off('need(links.every((link) => Object')],
  ['6 base floor types', ['base floor: count is a string', 'base floor: count is NaN'],
    off('need(isObject(base) && floorValues(base)')],
  ['6 base floor values not looked at', ['base floor: unknown class', 'base floor: null class',
    'base floor: count is a string', 'base floor: count is NaN', 'base floor: count is a fraction',
    'base floor: count is negative', 'base floor: checks is not a list', 'base floor: check name is not a string'],
  ['isObject(base) && floorValues(base)', 'isObject(base)']],
  ['6 base floor need not be an object', ['base floor: not an object'], ['isObject(base) && ', '']],
  ['6 unknown base floor member', ['base floor: misspelled member', 'base floor: unknown member'],
    off('need(Object.keys(base)')],
  ['6 unknown check', ['unknown check'], off('need([...checks]'),
    ['issuers.get(kid)', 'issuers?.get(kid)']], // so the next step can still run
  ['6 base class ignored', ['base floor tighter: class'], ["RANK.get(base.actionClass ?? 'x')", "RANK.get('x')"]],
  ['6 base count ignored', ['base floor tighter: count'], ['base[`${cls}Budget`] ?? Infinity', 'Infinity']],
  ['6 base checks ignored', ['base floor tighter: check'], ['...(base.checks ?? []), ', '']],
  ['7 revoked mark', ['chain revoked'], off('need(!config.revoked')],
  ['7 revoked mark for x only', ['chain revoked, class r'],
    ['need(!config.revoked.has(chain)', "need(last.floor.actionClass !== 'x' || !config.revoked.has(chain)"]],
  ['7 chain id from last link', ['siblings share the count'],
    ['const chain = sha256(root.signature);', 'const chain = sha256(last.signature);']],
  ['JWS signature not verified', ['answer: untrusted issuer', 'menu: untrusted signer'],
    [' || !cryptoVerify(null, Buffer.from(`${parts[0]}.${parts[1]}`), key, signature)', '']],
  ['JWS alg EdDSA accepted', ['answer: alg EdDSA'],
    ["protectedHeader.alg !== 'Ed25519'", "!['Ed25519', 'EdDSA'].includes(protectedHeader.alg)"]],
  ['JWS extra header member', ['answer: extra header member'],
    ["if (Object.keys(protectedHeader).sort().join() !== 'alg,kid') return undefined;", '']],
  ['JWS header key twice', ['answer: key twice in the header'],
    [' || !noKeyTwice(headText, protectedHeader)', '']],
  ['JWS any encoding', ['answer: encoding not canonical'],
    ["parts.map((piece) => strict(piece, 'base64url'))", "parts.map((piece) => Buffer.from(piece, 'base64url'))"]],
  ['8 key twice accepted', ['answer: same key twice'], off('need(answer.unique')],
  ['8 unknown member accepted', ['answer: extra member'], off('need(Object.keys(a)')],
  ['8 check name', ['answer: other check name'], off('need(a.check')],
  ['8 nonce', ['answer: wrong nonce'], off("need(typeof expected")],
  ['8 no nonce accepted', ['answer: no nonce on either side'],
    ["typeof expected === 'string' && a.nonce === expected", 'a.nonce === expected']],
  ['8 expiry', ['answer: expired', 'answer: no expiry'], off('need(Number.isSafeInteger(a.exp)')],
  ['8 result', ['answer: no', 'answer: refused'], off("need(a.result")],
  ['8 refused counts as yes', ['answer: refused'], ["a.result === 'yes'", "a.result !== 'no'"]],
  ['8 result of the first check only', ['second check fails'],
    ["need(a.result === 'yes'", "need(name !== [...checks][0] || a.result === 'yes'"]],
  ['8 first check only', ['second check fails'],
    ['for (const name of checks) {', 'for (const name of [...checks].slice(0, 1)) {']],
  ['9 class limit', ['class above limit'], off('need(RANK.get(cls)')],
  ['9 no replay rule', ['nonce repeated on x', 'nonce repeated on r'], off('need(await state.see')],
  ['9 replay rule for x only', ['nonce repeated on r'], ['need(await state.see(nonce)', "need(cls !== 'x' || await state.see(nonce)"]],
  ['9 QUERY not r', ['method: QUERY is r'], [", ['QUERY', 'r']", '']],
  ['9 unknown method is w', ['method: unknown is x'], ["get(method) ?? 'x'", "get(method) ?? 'w'"]],
  ['9 dot segment accepted', ['path: plain dot segment'], off('need(!dots')],
  ['9 single dot segment accepted', ['path: single dot segment'],
    ["segment === '.' || segment === '..'", "segment === '..'"]],
  ['9 encoded unreserved accepted', ['path: encoded dot segment', 'path: encoded letter'], off('need(!encoded')],
  ['9 every encoding refused', ['path: encoded reserved character'], ['UNRESERVED.test(c)', 'true']],
  ['9 menu key twice trusted', ['menu: key twice'], [' && jws.unique', '']],
  ['9 menu iss by prefix', ['menu: iss is a prefix of the origin'],
    ['jws.payload.iss === url.origin', 'url.origin.startsWith(jws.payload.iss)']],
  ['9 menu unknown class trusted', ['menu: unknown class'],
    [' && Object.values(jws.payload.menu).every((cls) => RANK.has(cls))', '']],
  ['9 tie gives the method default', ['menu: tie of two x keys', 'menu: tie takes the highest'],
    ['literals === best && RANK.get(value) > RANK.get(found)) {\n      found = value;',
      'literals === best) {\n      found = byMethod;']],
  ['9 tie takes the later key', ['menu: tie takes the highest'], [' && RANK.get(value) > RANK.get(found)', '']],
  ['9 last matching key wins', ['menu: most literal wins'], ['if (literals > best) {', 'if (true) {']],
  ['9 menu method ignored', ['menu: method must match'], ['if (keyMethod !== method) continue;', '']],
  ['9 segment count ignored', ['menu: segment count'], ['if (parts.length !== segments.length) continue;', '']],
  ['9 empty segment matches', ['menu: empty segment'], ["isParam(part) ? segments[i] !== ''", 'isParam(part) ? true']],
  ['10 scope', ['scope does not cover'], off('need(last.scope')],
  ['11 counted with no limit', ['a call with no limit is not counted control'],
    ['if (max !== Infinity) {', '{']],
  ['11 count ignored', ['V11', 'siblings share the count'], off('need(await state.take')],
  ['11 one count for all classes', ['each class has its own count control'],
    ['state.take(`${chain} ${cls}`', 'state.take(`${chain}`']],
  ['11 r count ignored', ['count of r calls'], ['const max = limit(cls);', "const max = cls === 'r' ? Infinity : limit(cls);"]],
  ['11 zero means no count', ['count of zero'], ['const max = limit(cls);', 'const max = limit(cls) || Infinity;']],
  ['rejections differ', ['rejections identical'], ['return REJECTED;', 'return { ok: false, detail: error.message };']],
];

// Appendix B vectors. Each needs a mutant, named for it, that is its mistake and
// that changes what is admitted or rejected.
const VECTORS = ['V4', 'V6', 'V9', 'V11', 'V12', 'V13', 'V14', 'V15', 'V16', 'V17', 'V18', 'V19'];

// need() calls with no mutant: without them the next line throws, so there is
// nothing to show. The case 'garbage input' covers each.
const PARSE_GUARDS = ["'no chain'", "'link encoding'", "'link json')", "'link key'", "'field form'", "'url'",
  "'signature fields'", "'answer signature'"];

const sourceUrl = new URL('./verifier.mjs', import.meta.url);
const source = readFileSync(sourceUrl, 'utf8');

function uncoveredNeeds() {
  const ranges = mutants.flatMap(([, , ...edits]) => edits.map(([from]) => [source.indexOf(from), from.length]));
  return [...source.matchAll(/(?<!function )\bneed\(/g)]
    .map((m) => ({ start: m.index, end: source.indexOf(';\n', m.index) }))
    .map((n) => ({ ...n, text: source.slice(n.start, n.end) }))
    .filter(({ start, end, text }) => !PARSE_GUARDS.some((g) => text.includes(g)) &&
      !ranges.some(([at, length]) => at < end && at + length > start))
    .map((n) => n.text);
}

async function runMutant(dir, index, [, mustFail, ...edits]) {
  let text = source;
  for (const [from, to] of edits) {
    const found = source.split(from).length - 1;
    if (found !== 1) return { error: `snippet found ${found} times: ${from}` };
    text = text.replace(from, () => to);
  }
  if (text === source) return { error: 'mutant is the same as the source' };
  const file = join(dir, `mutant-${index}.mjs`);
  writeFileSync(file, text);
  try {
    const results = await runAll(await import(pathToFileURL(file).href));
    const thrown = results.find((r) => r.got.some((g) => g.includes('exception')));
    if (thrown) return { error: `threw in '${thrown.id}': ${thrown.got}` };
    const wrong = results.filter((r) => r.got.join() !== r.expected.join());
    // Appendix B says only admit or reject: mark a case the mutant fails only by
    // its step or reason, with the same calls still admitted and rejected.
    const admitted = (list) => list.map((v) => v === 'ok').join();
    return {
      failed: wrong.map((r) => (admitted(r.got) === admitted(r.expected) ? `${r.id} (reason only)` : r.id)),
      missing: mustFail.filter((id) => !wrong.some((r) => r.id === id)),
    };
  } catch (error) {
    return { error: `${error.message}` };
  }
}

const EXPECTED_CASES = 241;
const EXPECTED_MUTANTS = 113;
const { check, conclude } = makeHarness({ field: 'ok', okWord: 'ADMIT' });

for (const r of await runAll(real)) {
  const wantAdmit = r.expected.every((e) => e === 'ok');
  check(r.id, wantAdmit, { ok: r.got.every((g) => g === 'ok'), reason: r.got.join(', ') }, r.expected.join(', '));
}

console.log('\nMUTANTS (id -> cases that failed)');
const dir = mkdtempSync(join(tmpdir(), 'verifier-mutants-'));
let killed = 0;
for (const [index, mutant] of mutants.entries()) {
  const { error, failed, missing } = await runMutant(dir, index, mutant);
  let status = 'KILLED';
  const vector = VECTORS.find((v) => mutant[0].startsWith(`${v} `));
  if (error) status = `ERROR ${error}`;
  else if (failed.length === 0) status = 'SURVIVED';
  else if (missing.length) status = `MISSED ${missing.join(', ')}`;
  else if (vector && !failed.includes(vector)) status = 'REASON ONLY';
  else killed += 1;
  console.log(`${status}  ${mutant[0]} -> ${(failed ?? []).join(' | ')}`);
}
rmSync(dir, { recursive: true, force: true });

const unproven = VECTORS.filter((v) => !mutants.some(([id, must]) => id.startsWith(`${v} `) && must.includes(v)));
for (const v of unproven) console.log(`NO MUTANT for vector ${v}`);
const uncovered = uncoveredNeeds();
for (const text of uncovered) console.log(`NO MUTANT for: ${text}`);
console.log(`\nMUTANTS KILLED: ${killed}/${mutants.length}`);
check('every mutant killed, every need() has one', true, {
  ok: killed === mutants.length && mutants.length === EXPECTED_MUTANTS && uncovered.length === 0 &&
    unproven.length === 0,
  reason: 'mutants',
}, 'mutants');
conclude(EXPECTED_CASES + 1);
