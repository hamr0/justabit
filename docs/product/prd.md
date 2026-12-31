# justabit — PRD

**Status:** ACTIVE — this document leads all specs, proposals, and the PoC.
**Date:** 2026-08-14 (consolidated from `carrier-attestation-proposal.md`,
`camara-plan.md`, `aaif-plan.md` — all three deleted; outward content moved to
`docs/product/`).
**Last updated:** 2026-12-25.
**Doctrine:** `CLAUDE.md` (invariants, claims discipline). This PRD is the
*what/when/how-good*; CLAUDE.md is the *never-break*.

---

## 1. What this project is

A standards effort: make telecom network APIs answer with **exactly what the
requester needs — a signed, nonce-bound, expiring boolean under monotone
floors — and nothing else, ever** ("attested windowed disclosure").

This is a **docs-and-proposals project with one small runnable PoC**, not a
software product. The deliverable is text that survives CAMARA/IETF
working-group scrutiny; the PoC exists to make the text undeniable. The
decision this PRD serves: *what do we write, build, and file — in what order —
to get the profile adopted catalog-wide, as an independent author with no
member company behind them?*

### 1.1 Purpose of the IETF track

Slow down unattended automation where it can do harm, and put an accountable
person or organization behind it. The profile is an additional layer, used
where the risk calls for it, and broad by design with options to tighten.

| Class | Is a chain needed? |
|---|---|
| r (reads) | With or without one |
| w (can be set back) | Where the service or the owner wants one |
| x (cannot be undone) | Where a chain matters most: it can start with a human act, expire soon, and carry a count |

The service, the owner, or a rule that applies to them decides what is
required. A personal agent on general APIs may never need a chain.

- **Attribution.** An Attestation Issuer gives a signed yes/no about the
  person. Each country decides who may be an issuer. A yes/no shows who is
  behind the agent; it does not show that the person agreed to an action.
- **Choke point.** Where a chain is required, a verifier refuses an x call
  unless the chain allows it. An open x stays valid: no number means no
  limit, and anyone below can only tighten it.
- **Traceability.** The chain identifier ties calls to one root. Tracing a
  person goes through the issuer's records, which the draft does not require;
  each country decides what an issuer keeps and who may ask.
- **Room for KYA (know your agent).** Rules on agent identity and risk are
  expected to form later. The draft does not define them or wait for them.

Not goals: to prove that one person backs one agent, to prove that a human is
present, or to require a human start for every chain (an organization can
start one). Reasons: §9, 2026-12-22.

## 2. Goals and success criteria

Define "good" before building (AGENT_RULES). In order of proof strength:

| Gate | Success looks like | Evidence |
|---|---|---|
| G0 Docs consolidated | Exactly 3 living docs (this PRD + 2 proposals); no orphan cross-references | repo grep |
| G1 PoC runnable | `node camara/v1/poc/demo.mjs` passes all 4 assertions on a clean clone, zero credentials, exit code 0 | run output |
| G2 PoC live | Same demo, `--backend orange`, against Orange Playground with scripted backstories | run output |
| G3 Circulated | Profile posted to ICM discussion / GitHub Discussion; reactions collected | links |
| G4 Filed (CAMARA) | Commonalities guideline proposal + sim-swap adoption PR + APIBacklog issue/PR submitted (API family owner: Cairenes Solutions) — filing does not wait on named supporters | issue/PR links |
| G5 Supported | Named operator supporters recorded in the template's Supporters field — populated by the Working Group during evaluation, downstream of filing (no-go 12 retired 2026-08-25) | names in template |
| G6 IETF filed | Internet-Draft submitted covering agent/delegation semantics (target: OAuth WG automated-agent-authorization work item; CATALIST as a routing venue if OAuth WG doesn't fit) | MET 2026-08-31, re-posted 2026-08-31 as `draft-hamr-...`: https://datatracker.ietf.org/doc/draft-hamr-oauth-agent-delegation/ |

Timescale is telecom-speed: quarters, not weeks. Sustained presence is itself
a deliverable (CAMARA freezes proposals after 6+ weeks GitHub inactivity or 3
missed WG meetings).

## 3. Deliverables and the 3-doc inventory

**Hard rule: three living documents, no more.** New design content is folded
into one of these (this PRD grows a dated Decisions entry, §9); side-docs are
not created. Proposal docs follow the target body's proposal standards.
**Exception (user, 2026-11-23):** a permanent spec for a major project
version lives in `docs/product/` (first: `camara-v3-spec.md`). The PRD
links to it and stays the contract.

| # | Deliverable | Where | Consumer |
|---|---|---|---|
| D1 | **This PRD** — requirements, sequence, no-gos, decisions | `docs/product/prd.md` | us |
| D2 | **CAMARA proposal** — problem, the normative profile (8 rules), modes, phase plan, risks, pre-filled APIBacklog template mapping. CAMARA filing is now versioned per project, per version at the repo root: v1 is the frozen record as filed 2026-08-28; v2 is the rescoping draft opened 2026-08-31 after WG feedback, FROZEN 2026-11-23 as the record of the Commonalities #705 round; v3 is the working copy opened 2026-11-23 on the CAMARA Sync26 releases. | `camara/v1/docs/camara-attested-windowed-disclosure.md` (v1); `camara/v2/docs/camara-attested-windowed-disclosure.md` (v2, frozen); `docs/product/camara-v3-spec.md` (v3 spec, working) | CAMARA Commonalities / ICM / APIBacklog WG |
| D2 v2 | **CAMARA resubmission** — as a Commonalities Scope Enhancement, not a new sub-project. Five files: `camara-attested-windowed-disclosure.md` (rewrite), `camara-filing-template.md`, `camara-filing-issue.md`, `pr331-reply-posted-2026-08-31.md`, `wg-deck-outline.md` | `camara/v2/docs/` — FROZEN 2026-11-23: the record of the #705 round (issue filed 2026-09-01, review received 2026-11-23), with every correspondence record of that round | CAMARA Commonalities WG |
| D2 v3 | **CAMARA proposal on Sync26** — rebuilt on the current releases after the 2026-11-23 #705 review. Cites what CAMARA already does (operator limits refused with `400 OUT_OF_RANGE`, yes/no answers, `not_available`, single-use tokens) and proposes only what is missing: a signed answer (JWS, requester nonce, expiry), a published menu, tighten-only, and ranges on open values. First case: Tenure `/check-tenure` and SimSwap `/check`, signed. Route: response signing to Governance/TSC first; Commonalities guidance after; ranges as a contribution to SimSwapTimeFrame. Built under the v3 ladder (§4.4, V3-S0 and V3-M1 to V3-M6) in `camara/v3/poc/`, copied from `camara/v2/poc/` at V3-M1; the OpenAPI sketch exists at `camara/v3/spec/` (§6 Phase 4b step 6, done 2026-11-25) | `docs/product/camara-v3-spec.md` — the v3 spec, working, not filed; `camara/v3/` holds the CAMARA-facing records and filing text once they exist | CAMARA Governance/TSC, Commonalities WG, SimSwapTimeFrame |
| D3 | **Agent/delegation proposal** — agent/delegation side only, targets the IETF OAuth WG. Now versioned per project like CAMARA: v1 is the frozen record of `-00` as posted 2026-08-31; v2 is the frozen record of `-01`, SUBMITTED and posted 2026-09-02 (expires 2027-03-06): all four scope items and Appendix A direction 4 drafted; two review rounds run and their findings fixed; the PoC catch-up done; author-tools and idnits both ran clean on the submitted bytes; v3 is the frozen record of `-02`, SUBMITTED and posted 2026-09-20 (expires 23 March 2027; Datatracker: 2027-03-24): the Verifier Placement rewrite (boundary as a role, per effect-capable path, plus the system-wide closure/anti-bypass invariant) done, then reduced 2592 -> 1695 lines per reduction-plan-02.md, all 28 plan rows closed 2026-09-18, byte-identical to the posted bytes. v4 is the frozen record of `-03`, opened 2026-10-22, SUBMITTED and posted 2026-10-22 (Datatracker submission 170776, 37 pages, 13022 words; expires 25 April 2027, per the posted text; byte-identical to the posted bytes): r/w/x redefined to the chmod reading and DELETE defaulted to x, per `ietf/v4/docs/change-plan-03.md`. v5 is the frozen record of `-04`, opened 2026-11-09, SUBMITTED and posted 2026-11-15 (Datatracker submission 172386, 38 pages, 13600 words; expires 19 May 2027, per the posted text; byte-identical to the posted bytes): x broadened to the rwxmap D137 test, QUERY defaults to r, and rwxmap 0.11.0 + rwxlite 0.3.1 figures from exam #6, per `ietf/v5/docs/change-plan-04.md`; posted before `/branch-review`, which is still owed. v6 is the frozen record of `-05`, opened 2026-12-23, SUBMITTED and posted 2026-12-25 (Datatracker submission 174973, 28 pages, 9456 words; expires 28 June 2027, per the posted text; byte-identical to the posted bytes): scope simplified and rules changed per `ietf/v6/docs/change-plan-05.md`, with a test program in `ietf/v6/poc/`. | `ietf/v1/docs/ietf-agent-delegation.md` (v1); `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml` (v2, posted); `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` (v3, posted); `ietf/v4/docs/draft-hamr-oauth-agent-delegation-03.xml` (v4, posted); `ietf/v5/docs/draft-hamr-oauth-agent-delegation-04.xml` (v5, posted); `ietf/v6/docs/draft-hamr-oauth-agent-delegation-05.xml` (v6, posted) | IETF (OAuth WG); supersedes `docs/archive/aaif-agent-auth.md`, retained only as a dated, superseded record of the earlier AAIF-targeted text |
| D4 | **PoC** — Mode A demo, 4 assertions, mock + Orange backends | `camara/v1/poc/` | WG readers, demo audiences |
| D5 | Sustained WG presence (meetings, mailing lists, PR responses) | calendars, minutes | CAMARA anti-staleness rules |
| D6 | **IETF submission artifact** — posted 31 August 2026 as `draft-hassan-oauth-agent-delegation-00`, then re-posted the same day as `draft-hamr-oauth-agent-delegation-00` (https://datatracker.ietf.org/doc/draft-hamr-oauth-agent-delegation/), `Replaces` pointing at the `-hassan-` draft, which is now Datatracker state `repl`/Replaced (stays posted, un-deleted, until its own 4 March 2027 expiry); the live document is now revision `-05`, posted 2026-12-25, which expires 28 June 2027; an individual submission, NOT adopted by the OAuth WG; individuals commented on it on the OAuth WG list, but the working group has not formally reviewed it — posting confers a timestamp and visibility, not standing; submission is not adoption, adoption is not publication | `ietf/v1/docs/draft-hamr-oauth-agent-delegation-00.xml` | IETF (OAuth WG) |

Supporting artifacts (not documents): `camara/v1/spec/carrier-attestation.yaml` stays an
illustrative OpenAPI sketch (non-normative); `README.md` is the adopter-facing
front door and mirrors — never forks — the proposals;
`docs/logs/findings.md` is the dated evidence log (what experiments
showed, including dead ends) — it complements this PRD, which stays the home
of decisions; `camara/v1/docs/camara-filing-issue.md` (step 1, the GitHub
issue body) and `camara/v1/docs/camara-filing-template.md` (step 2, the
filled API-proposal template) are the filed CAMARA APIBacklog deliverables,
derived verbatim from D2 §10 and never a source of design
content — each is an immutable record now that it has been filed. A stub at
the old `docs/product/camara-attested-windowed-disclosure.md` path keeps the
filed issue #330/PR #331 links resolving (GitHub has no redirects). Design content
still folds into the 3 docs, never into findings.

## 4. PoC requirements (the only build)

**Objective:** prove the four load-bearing claims of Mode A in the simplest
runnable form. A WG reader who clones the repo and runs one command must see
them pass. The PoC is *evidence*, not a product — it never ships as a
library, package, or SDK (AGENT_RULES: never ship the POC).

### 4.1 Functional requirements — the four assertions

Each assertion must be able to FAIL, and the demo must show the negative:

- **FR1 Windowing** — the wire carries `swapAge ≥ 90d → true|false`, never
  the swap timestamp; roaming → "in FR: yes/no", never a country list.
  Negative: flip the backstory ("swapped yesterday" ↔ "swapped 120d ago") and
  watch the boolean flip while the wire payload shape stays identical.
- **FR2 Nonce + expiry** — the signed response echoes the requester's nonce
  and carries an expiry. Negative: a replayed captured response is rejected;
  an expired response is rejected.
- **FR3 Blind hub** — requester↔operator legs are genuinely end-to-end
  encrypted (real crypto, not a comment); the hub's own log is printed and
  contains metering records only (count, route, "bill") — no numbers, no
  predicates, no answers. Negative: show the hub attempting to read yields
  ciphertext.
- **FR4 Monotone floor** — a request below the operator's published floor is
  **rejected**, never silently answered wider. Negative: loosen the floor in
  the request and show the rejection; tighten it and show acceptance.

- **FR7 The wired predicate set (added 2026-08-17, PRD §9 user-signed).** The
  PoC answers `simSwapAge`, `deviceSwapAge`, `roamingIn`, `presentIn`,
  `numberMatch` and `reachable`, and nothing else. Every one is backed by an
  endpoint OBSERVED answering live; a type nothing computes is never minted (the
  fabricated-fact rule, one layer up). Five rules bind all six, without
  exception: (1) the answer is a signed boolean or a refusal — never a value, a
  score or a date; (2) an off-menu threshold is refused LOUDLY and never rounded
  to the nearest bucket; (3) anything the operator cannot answer honestly is a
  refusal; (4) the operator publishes the floor and the requester may only
  tighten; (5) raw values the operator legitimately holds stay operator-side.
  Each new predicate ships with its own negative and its own disabled-guard
  control, like every assertion before it.

### 4.2 Backend adapter seam

- **FR5** One operator-facts interface, two backends:
  - `mock` (default): local stub with scriptable backstories mirroring the
    Playground's admin model (per-number swap date, roaming country,
    reachability). Zero credentials, zero network, deterministic.
  - `orange`: Orange Network APIs Playground (+990 test numbers, backstories
    via its Admin API). Credentials come **only** from the environment
    (`ORANGE_CLIENT_ID` / `ORANGE_CLIENT_SECRET` or the Playground Basic Auth
    string) — never the tree.
  - The demo, assertions, and printed evidence are byte-for-byte the same code
    path either way; only the facts source swaps. Anyone with a free Orange
    account can flip `--backend orange` and re-prove the point live.
- **FR6** Single entry point: `node camara/v1/poc/demo.mjs [--backend mock|orange]`.
  Prints per-assertion evidence, exits 0 only if all four (including
  negatives) hold.

### 4.3 Non-functional requirements

- Node ≥ 20, **zero dependencies** — `node:crypto` for Ed25519
  signing/verification and the E2E leg (RSA-4096 OAEP-SHA256 envelopes, per
  the 2026-08-15 decision log entry — one vetted primitive, no hand-glued
  hybrid; the v3 PoC uses a standard JWE, RSA-OAEP-256 + A256GCM, since V3-M2b), `node:http` if a
  process split is ever needed (default: in-process actors, one file per
  role max).
- No secrets in the tree; `.env` gitignored; no real subscriber numbers ever
  (+990 test range or mock only).
- The demo's output never uses ZK language (claims discipline is enforced in
  the artifact, not just the docs).
- Simplicity bound: the whole PoC should stay small enough to read in one
  sitting (~a few hundred lines). If it grows past "readable by a WG member
  over coffee", it is doing too much.

### 4.4 Build ladder — modular, POC-first per module, user-validated per gate

**Binding rule (2026-08-15):** the PoC is a **product**. It is built as
independent modules; **each module is POC'd first (spike aimed at its toughest
assumption), then built properly, then works end-to-end ON ITS OWN, then the
USER validates it — before the next module starts.** No chaining builds, no
integrating an unvalidated module, no "the orchestrator checked it" — the
user runs each module's check themselves.

| Module | Scope (works alone) | Toughest assumption its POC must attack |
|---|---|---|
| M1 attestation core | sign + verify `{predicate, result, nonce, exp}` (closed claim set) | tamper/expired/wrong-key/wrong-question responses genuinely REJECT (negatives first); nonce check = stateless BINDING — single-use nonces are the requester's job (M6) |
| M2 blind envelope | E2E encryption past a hub that logs metering only | the hub truly cannot read; envelope SIZE side-channel stated honestly |
| M3 floor gate | monotone floor check | below-floor is NEVER answered — no silent widening path exists |
| M4 facts adapter (mock) | scriptable backstories behind one interface | flipping the backstory flips the bit; fixture can show the negative |
| M5 facts adapter (orange) | same interface, live Playground | built-ins shadow writes (measured) — READ-verify is load-bearing |
| M6 integration | one-command demo = the four assertions; requester issues single-use per-request nonces (completes rule-2 replay rejection); requester signs requests, operator verifies via trust directory before answering (request authenticity — closes the M2 audit open item) | the modules compose without weakening any single module's guarantee |

Gate mapping: G1 = M1–M4 + M6 all user-validated; G2 = M5 user-validated live.

Ladder status (2026-08-16): **M1 user-validated 19/19** (user ran 17/17
pre-hardening, then 19/19 post-release — dated findings entry).
**M2 user-validated 10/10** (post-release user run, 2026-08-15 — the first
dated user-run record for M2; spike user-validated → build → review round, 5
findings fixed → runbook green). **M3 user-validated 22/22** (user ran 14/14
at the pre-review build gate, then 22/22 post-release after two review rounds
plus a release-gate round hardened the module to 22 cases) (spec
signed off with 3 user decisions → spike at the silent-widening traps →
build → user ran `node camara/v1/poc/m3-check.mjs` 14/14 → 3 mutants killed → review
round 1: 7 warnings fixed, +3 canary cases → 17/17 → review round 2: 8
findings, +2 canary cases → 19/19 → release gate: 3 surviving mutants found
on already-fixed guards, +3 cases → 22/22, plus 500k-iteration differential
fuzz clean). **M4 user-validated 33/33** (user ran 30/30 at `5d5e8aa`, then
33/33 post-release at v0.2.0 after the release-gate round — dated findings
entry) (spec signed off with 4 user
decisions → spike observed six
fail-opens in the naive adapter incl. the headline flip with a working
negative control → build → 24 cases → 28 guards mutation-tested, 27 killed,
1 proven redundant by probe rather than left looking load-bearing → adversarial
review round: an independent 19-case check written from the spec alone before
reading the suite, plus an independent 28-mutant sweep that left EIGHT
survivors, closed 1 code defect (`describe()` could throw, breaking "wire input
never throws" — so M3's release-gate open item 1 was only partially closed),
5 unpinned load-bearing guards (+6 cases → 30) and 2 shared-harness fail-opens
(truthy-non-boolean `extra.ok`; a silently shrinking suite reading as green);
200k-round leak fuzz clean, all 13 spike claims reproduced; then a
`/code-review medium` round on PR #4: 8 findings, all confirmed by execution,
all fixed — wire-supplied country-set arrays running caller code (a sparse array
reached a SIGNED answer), a revoked proxy escaping `plainSnapshot`, two
unclamped diagnostics, an unbounded `describe()` input, a green last line on a
failing run, and a self-contradicting spec sketch; case count unchanged at 30,
mutation-proven; then the v0.2.0 **release gate**: 3 more fail-opens, all of one
shape — unbounded wire-reachable work no cap actually bounded — incl. a
TOCTOU `length` re-read that walked 5,000,000 indices to a SIGNED answer past
the 300 cap, and a `describe()` fallback chain whose `toJSON` hook killed the
process at **exit 134** (fatal OOM, uncatchable); renderer rewritten to invoke
nothing caller-supplied, +3 cases → 33, four mutations each red on its own case
incl. a guard-off control returning the OOM; dated findings entries 2026-08-16).
**M5 user-validated LIVE 48/48 + 11/11 at `8e842c3`, the shipped v0.3.0 state
— G2 MET, no asterisk, nothing pending.** (User ran 47/47 + 11/11 at
`69b6f2e`, which met G2 first; the release gate then changed all three M5
files, so the user re-ran at `4ac60e9` clean; a post-gate code review round
(2026-08-17) fixed two more adapter redaction-order defects, an `assertNow`
range bound and three live-check faults — again all three M5 files — so the
user re-ran once more at `8e842c3` clean. Counts were unchanged (48/11)
throughout; each gap was closed by a run, not assumed to carry over. An earlier
44/44 + 10/10 user run at `2fd62ba`, undated at the time, is recorded in the
findings log for completeness.) Spike first: six live rounds re-ran
every recorded Playground finding before a line was written, because they were
measured on 2026-08-14/15 and a sandbox can move. Seven findings held, **three
changed** — `403 FORBIDDEN` no longer means "unknown number" on its own (a
wrong-surface token gives the same status with a different message), sim-swap
is no longer the whole interface (roaming AND reachability are both live, so
all three axes are wired and nothing is faked), and THE TRAP holds with a
sharper mechanism (a bare `UPDATE` on an unclaimed built-in now fails loud with
`400`, but the adapter's own CREATE-then-UPDATE path reproduces the echo-lies
behaviour exactly: echo carried the written date, the next READ did not). The
spike also found the stored credential is already `Basic `-prefixed — a
double-prefix that fails both token endpoints, and cost the spike's first
round. Build: `camara/v1/poc/m5-facts-orange.mjs` (same interface, `evaluatePredicate`
NOT reimplemented — M5 exports `createOrangeFacts` and nothing else, asserted
by a case). **Offline `node camara/v1/poc/m5-check.mjs` 47/47 exit 0 with zero
credentials and zero network** (injected transport replaying the spike's
captured bytes, so it runs on a clean clone); **live `node
camara/v1/poc/m5-check-live.mjs` 11/11 exit 0**, including the FR1 negative on real
infrastructure and the write-trap defence firing on a real built-in with the
custom-slot control succeeding; **32 mutations, 32 killed, 0 survivors.** The
sweep found two defects in the CHECK itself — a redaction case that was
vacuous (its body never reached a branch that quotes bodies, so it could not
fail) and an assertion too crude to survive its own error text — both fixed.
Then an **adversarial review round** (2026-08-16, dated findings entry) took
the suites 44 → **47** and 10 → **11** on three confirmed issues, found by an
independent 30-case check written from the spec BEFORE either shipped suite was
opened plus an independent 16-mutant sweep: (1) the write-verification
diagnostic — the message the module's most load-bearing guard produces — was
the single throw path that skipped `redact()`, leaking a planted credential half
and a planted bearer token, and it clamped AFTER serializing (measured 2354ms on
a 2e8-char value, and a `RangeError` at V8's max string length that destroyed
the loud message entirely); (2) a required mutant SURVIVED — "one token per
surface" was unpinned because the check answered both token endpoints with the
same fixture, though the two are measured non-interchangeable; (3) the live
check's cleanup DELETE was unobserved, so an interrupted run leaked a custom
slot toward the 10-cap silently. All three fixed and mutation-proven (18/18
killed, 0 survivors — the 16 above plus 2 minted against the new guards); a
315-combination leak fuzz with a planted-leak control is clean, and M1–M4 are
unchanged by exit code.

**Then the user ran M5 on their own machine and G2 was MET** — `node
camara/v1/poc/m5-check.mjs` **47/47** and the live `node camara/v1/poc/m5-check-live.mjs` **11/11**
at commit `69b6f2e` (dated findings entry, 2026-08-16). That is the first G2
validation in the project, and it stands as a record of that tree state.

**The v0.3.0 release gate then found five more issues, which re-opened the
gate** — the same post-validation pattern v0.2.0 hit with M4, and recorded the
same way rather than blurred into the line above. Two were real code defects: a stored
`countryName` element was COERCED by `Array.prototype.join`, so a hostile
element replaced the module's loudest guard with a bare 40-char `TypeError`
(offline 47 → **48**); and the live quota assertion compared `end === start`
against a baseline taken before the CUSTOM demo slot existed, so a FRESH
account's first run went RED and blamed the trap case's cleanup, which had in
fact succeeded — reproduced live (`start=0 end=1`, exit 1) and green on the
identical condition after the fix. Three were docs-honesty defects, incl. a
catalog-mapping table whose illustrative shape M1 would have REJECTED under a
sentence claiming the PoC produced it. **The user then re-ran the fixed tree at
`4ac60e9` and reported 48/48 offline + 11/11 live**, re-establishing G2 at that
state (dated findings entry, 2026-08-16). A post-gate code review round
(2026-08-17) then found and fixed two more adapter defects — `joinStored()`
clamped stored `countryName` strings BEFORE `redact()` saw them, so a >48-char
credential echoed off the wire rode an un-redactable 48-char fragment into the
write-verify diagnostic (the exact clamp-before-redact leak the `show()`
comment warns about, one step upstream of it); and `tokenFor()`'s body read sat
outside the try that redacts, the unfixed sibling of the `post()` /security
Low — plus three live-check faults (an unguarded raw-admin token bootstrap
that cached `undefined` and made case 11 blame quota for auth, an unguarded
courtesy re-script that could kill an all-green run before the tally, and case
11's at-cap conjunct blaming a successful cleanup), plus an `assertNow()` bound
at `MAX_EPOCH_MS` (a safe integer past `Date`'s range replaced the module's
loud message with a bare `RangeError`). Counts unchanged (48/11) — **and the
user re-ran the two-line runbook on the fixed tree the same day and reported
both clean, re-closing G2 at `8e842c3`**.

**M6 round (2026-08-17) — two user-validated modules changed, so two counts
moved.** The M6 composition spike attacked "the modules compose without
weakening any single module's guarantee" and came back with two module-level
asks, both user-signed and both built surgically: M1 now **exports** its
duplicate-top-level-key scanner so a signed REQUEST can be checked for the same
equivocation (**19 → 20 cases**), and M3's declared fix point is closed — its
rejection-message builder threw a bare `TypeError` on a BigInt or a
throwing-`toJSON` value instead of producing the loud named-input rejection
(**22 → 23 cases**, every previously pinned reason byte-identical). Both counts
are **AGENT-RUN 20/20 and 23/23 by exit code; a user re-run is PENDING.** The
user's 19/19 and 22/22 records stand for the trees they were run on and are not
transferred to these — same rule the M4 and M5 rounds followed.

**M6 BUILT (2026-08-17) — `camara/v1/poc/demo.mjs` + `camara/v1/poc/m6-check.mjs`. AGENT-RUN 22/22
(demo) and 28/28 (check) by exit code; USER VALIDATION PENDING, so G1 is NOT
yet met.** POC first: a throwaway composition spike outside the tree attacked
"the modules compose without weakening any single module's guarantee" and came
back with five findings that shaped the build rather than being discovered
during it — (1) the repeated-query oracle (decision #1 above), (2) the
hand-rolled request verifier had no duplicate-key defence because M1's scanner
was module-private (decision #2), (3) M3's rejection-message builder threw on a
non-JSON value (the fix point, above), (4) the obvious canonical-predicate
spelling is NOT injective — a mutation dropping the threshold left the whole
spike green while the operator answered `gte P1D` to a `gte P90D` question, and
`[FR,BE]` collided with the single-element set `['FR,BE']` — and (5) M3's
unclamped, wire-derived reasons can exceed M2's envelope capacity, where `seal()`
THROWS, so an unclamped refusal crashes the operator instead of refusing it.
M6 therefore owns four things no module owns: the transport frame
`{iss, payload, sig}`, the injective canonical predicate string, the single-use
nonce store (M1's nonce check is stateless BINDING and says so), and the reason
clamp. A FIFTH was not in the plan and is the round's own finding: an
adversarial probe of the finished, green `demo.mjs` showed the top-level REQUEST
field set was still open, so a request carrying `floors` — one letter off — had
its floor silently dropped and got a signed answer under the operator's own
`P90D` while the requester believed it demanded `P365D` (decision log entry
above). Closing it took the demo to 22 assertions and the check to 27 cases (28
after the exit-code fix logged above, and **38 after the 2026-08-17 adversarial
review round** — four real defects, one more found while fixing them, and ten
independent mutation survivors, all pinned).
The lesson is worth more than the fix: **a closed-set discipline is only as good
as its outermost layer, and the composition owns a layer none of the modules
do** — which is exactly the failure class M6's own POC gate was aimed at, found
one level above where the spike was looking. Beyond the four assertions the demo also shows the request-path guards —
off-menu refusal, duplicate-key refusal, response key pinning — each with its
own disabled-guard control, and signs its refusals so the blind hub cannot forge
a denial. The check is offline in both modes: `--backend orange` is exercised
through an injected transport replaying captured Playground bytes, and with the
keys and nonce held fixed the two backends produce a **byte-identical signed
frame**, which is one honest half of the FR5 "only the facts source swaps"
claim: it shows the wire carries the bit and nothing about where the bit came
from. The other half is that the orange leg drives the bit at all — replay a
5-day-old swap through the same injected transport and the same question comes
back `false` — added 2026-08-17, because byte-identity alone would also pass for
an adapter that ignored its own responses.

**Mutation coverage, corrected 2026-08-17.** This paragraph used to claim "18
mutations against M6's own guards, all killed". An INDEPENDENT sweep of 34
meaningful mutations then found **10 survivors — 29% survival**, so the original
18 were a self-selected set that happened to hit what the suite already pinned.
The survivors were: the malformed-frame and missing-nonce transport rejects;
the floor gate's position relative to `getFacts` (the ordering argument the
whole pipeline rests on, claimed in two comments and asserted nowhere); three of
`verifyRefusal`'s four checks; two of `unpackSigned`'s guards; the hub log's
open field set; and M3's `render` symbol/function branches. All ten are pinned
by cases added the same day (m6-check 29–38, m3-check 24), and the review's four
real defects plus one found while fixing them are pinned beside them. The live
`--backend orange` run is the user's, in the runbook — nothing in this round
touched the network.

On §4.3's simplicity bound, honestly: `camara/v1/poc/demo.mjs` is 1093 lines, of which 452
are comment, 90 blank and 551 code — and roughly half of that code is the narrative
PRINTING the reader asked for (the `Q:`/`A:`/negative-flip transcript), not
composition machinery, which is closer to 200 lines. That is over "a few hundred
lines" if the whole file is counted and inside it if the explanation is counted
as prose, which it largely is. Recorded rather than trimmed: the comments and
the narrative are the deliverable for a WG reader, and cutting them to hit a
line count would optimise the wrong thing.

**Scope of that claim, corrected 2026-08-17.** It used to read "every count
above is from a run on the user's own machine", and by the time the M6 and
review rounds landed above it that was false: M6's 22/38, M1's 20 and M3's 24
are all marked AGENT-RUN in the paragraphs directly above, and this was the one
place in the repo claiming user validation for M6. It contradicted the ladder's
binding rule, so it is narrowed to what actually happened rather than deleted.

**The user-run counts are M1 19/19, M2 10/10, M3 22/22, M4 33/33 and M5 48/48
offline + 11/11 live**, at the commits named below. Everything the 2026-08-17
rounds changed — M1 19→20, M3 22→24, M6 22 assertions / 38 cases — is AGENT-RUN,
with a **user re-run PENDING**. At commit
`5d5e8aa` (dated findings record, 2026-08-16) the user ran 19/19, 10/10, 22/22
and 30/30. The v0.2.0 release gate then changed two files —
`camara/v1/poc/m4-facts-mock.mjs` and `camara/v1/poc/m4-check.mjs` — taking M4 to 33 cases, leaving
M1/M2/M3 untouched (no module source, no check file, and `camara/v1/poc/check-harness.mjs`
unchanged). **After the v0.2.0 merge (main at `7c41c83`, tag `v0.2.0`) the user
re-ran all four and reported 19/19, 10/10, 22/22, 33/33** (dated findings record,
2026-08-16) — closing the last "user re-run pending" marker, per the 0.1.0
precedent where the user closes that gap after the release. Two open items had
been settled by the user in an earlier pass — the three deliberately-unpinned
redundant guards stay as documented defence-in-depth, and `reachable` was minted
into the illustrative spec-sketch `Predicate` enum now rather than at M6 (no
normative surface enumerates predicate types, so nothing else moved).

**M2, M4 and M5 carry no asterisk** — user-validated at their current case
counts on the shipped tree. **M1, M3 and M6 do**: the 2026-08-17 rounds moved
M1 to 20 and M3 to 24 and built M6, and none of those counts has been run by the
user yet. (Amended 2026-08-17 — this line said "all five are user-validated" and
had not been re-read against the rounds that landed after it.) **Amended again,
2026-08-18: M4 no longer belongs in the no-asterisk group either.** The 3 → 6
predicate round (same day, landing after this line was written) moved
`m4-check.mjs` 33 → 40 without a user re-run — the maintainer's last M4 run
was still at 33 — so M4 carries an asterisk too, same as M1 and M3. (M3's own
count also moved again the same round, 24 → 25, per the `presentIn` entry
below; still no user re-run at either count.) M5's asterisk was raised twice and
retired twice by runs, not by argument: G2 was met at `69b6f2e`, re-opened by
the release-gate fixes and re-established at `4ac60e9`, re-opened again by the
2026-08-17 post-gate review round (all three M5 files touched) and re-closed at
`8e842c3`. Keeping the asterisk visible until a run retires it is deliberate —
the alternative is to ship fixes unmentioned and let an earlier G2 record
appear to cover code it never saw.

**M5's asterisk was raised a third time and retired a third time, same rule
(2026-08-18).** The 3 → 6 predicate round moved `m5-check-live.mjs` 11 → 19
cases without a user re-run at the time (recorded PENDING in the decisions
log below); the user then ran it live at tip `3276ed0` and reported 19/19,
retiring it again. The same live session also produced **M6's first CLEAN
user run of `camara/v1/poc/demo.mjs` itself**, `--backend orange` → 33/33 — but not its
first user run: the user had already run it live on 2026-08-17 and scored
**32/33**, and that run is what surfaced the vacuous leaky-operator control
(the fix this whole entry is about). M6's asterisk stayed up through that
first, failing run and is retired only now, by the second, clean one.
`m6-check.mjs`'s own offline count (45) and M1's (20) and M3's (25) are
unaffected by either run and stay asterisked. Full detail in the 2026-08-18
decisions-log entry.

**All asterisks retired (2026-08-18, superseding the four paragraphs
above).** Two `/code-review` rounds the same day moved M1 to 20, M3 to 26,
M4 to 40, M5's offline count to 60, M5's live count to 19 and built M6 to 46
— every count above this paragraph is now stale by module count, not just
by asterisk. The user then ran the FULL suite at code commit `4446517` /
docs commit `c921508` (2026-08-18 08:16) and reported every module clean at
its current count: M1 20/20, M2 10/10, M3 26/26, M4 40/40, M5 60/60 offline
+ 19/19 live, M6 46/46, `demo.mjs` 33/33 mock and 33/33 live. **M1–M6 all
carry no asterisk as of `4446517`/`c921508`** — this is the first time every
module has been user-validated at its current count on the same tree. See
`findings.md`, 2026-08-18 (latest).

(For the record, an earlier version of this note said the `/code-review` round
"changed exactly four files … verified by `git diff --stat`". `git show --stat
5d5e8aa` reports **seven**: those four plus `findings.md`, `prd.md` and
`camara/v1/poc/README.md`. The four were the code/spec files; the claim as written was
checkable and did not check out, so it is corrected here rather than dropped.)

**Asterisks raised and retired a further time, on the uncommitted tree
(2026-08-18, superseding the paragraph above).** Two further rounds moved
M4 to 42 (case 42, the guard-text-search fix) and M5's offline count to 66
(the axis-signal-unification round, finishing what the roaming/reachability
round started), both AGENT-RUN with a user re-run PENDING at the time — see
the two decisions-log entries below the top one. The user then ran the FULL
suite on their own machine against the CURRENT uncommitted working tree and
reported every module clean at its current count: M1 20/20, M2 10/10, M3
26/26, M4 42/42, M5 66/66 offline + 19/19 live, M6 46/46, `demo.mjs` 33/33
mock and 33/33 live — every count user-run. **M1–M6 all carry no asterisk
on this tree.** Because the tree is uncommitted, this record is pinned to
the tree itself rather than a commit pair: it covers exactly the working
tree present at the time of the run, and per this repo's own rule, any
later change to a covered file (commit or no commit) re-opens the relevant
gate again. Full record: `CHANGELOG.md`, Unreleased, and the top entry of
the decisions log below.

**Asterisks raised again by a further fix round (2026-08-18, superseding the
paragraph above): `demo.mjs` moved 33 → 34 cases, agent-run only.** The
six-item fix round (top decisions-log entry) added a persisted regression
case for the pre-seal capacity guard fix, so `demo.mjs`'s own count is no
longer the `33/33` the paragraph above reports — it is **34/34, agent-run,
NOT yet user-validated at this count**. `m6-check.mjs` (which shells out to
`demo.mjs` and now PARSES its result line rather than matching the literal
`'RESULT: 33/33'`, closing the same "pins a spelling, not a behaviour"
defect class fixed twice already for `m4-check.mjs` case 42) moved 46 → 47
for its own new case. Every `33/33` figure ABOVE this paragraph remains an
accurate dated record of the tree it was measured against and is NOT
rewritten; it simply no longer describes the current tree. **M1–M6 all
carry an asterisk again** pending a user run at the new counts. Full
record: `CHANGELOG.md`, Unreleased, and the top entry of the decisions log
below.

**Asterisks raised again by a `/code-review medium --fix` round (2026-08-18,
superseding the paragraph above): `m5-check.mjs` moved 66 → 67, `demo.mjs`
moved 34 → 35, both agent-run only.** The review closed two test-coverage
gaps found during its own review of a two-item DRY consolidation: a case
pinning the axis-signal gate's `=== true` strictness (`m5-check.mjs`) and a
case pinning the exact set `PLAIN_MIN_NEEDLE` drops from the leak scan
(`demo.mjs`). Both are mutation-proved (see the top decisions-log entry).
Every `66/66`/`34/34` figure ABOVE this paragraph remains an accurate dated
record of the tree it was measured against and is NOT rewritten; it simply
no longer describes the current tree. **M1–M6 all carry an asterisk again**
pending a user run at the new counts. Full record: `CHANGELOG.md`,
Unreleased, and the top entry of the decisions log below.

**v3 build ladder (user-approved 2026-11-23; findings 2026-11-23).** The
same binding rule applies: each code module is spiked at its toughest
assumption, built, reviewed, fix-rounded, run from a runbook and
validated BY THE USER, with a dated findings record, before the next
module starts. Code lives in `camara/v3/poc/`, copied unchanged from
`camara/v2/poc/` at the start of V3-M1 and then diverged (`camara/v2/poc/`
stays frozen). Doc steps sit between modules in dependency order; the
full order is §6 Phase 4b.

| Module | Scope (works alone) | Toughest assumption its POC must attack |
|---|---|---|
| V3-S0 Orange check | spike only: does Orange Playground expose Tenure and SimSwap `/check` | decides whether V3-M5 exists; a single 404 is not evidence of absence |
| V3-M1 signed answer | JWS (V2-M1 core) around the Sync26 Tenure `/check-tenure` and SimSwap `/check` answers, with a signed `api` claim; the caller migration moved to V3-M4 (user, 2026-11-23) | the answer is unchanged; tampered, expired, wrong-nonce, wrong-key and wrong-API answers REJECT; a signed response carries only the answer and `attestation`, so no other field (`contractType`, `latestSimChange`) reaches the requester beside it. M1 has no cap, so the above-cap leak test is V3-M2's |
| V3-M2 published menu | menu file + `400 OUT_OF_RANGE` refusal (spec §4.2); absorbs the V2-M3 off-menu `maxAge` item; the signed refusal names the API it refuses (`api`, as the answer does since V3-M1) | off-menu is refused, never rounded; the `maxAge` hours conversion; the signed answer names its menu entry; no raw date leaks, tested with a threshold ABOVE the cap |
| V3-M2b sealed envelope | replace the v2 RSA-OAEP envelope (`m2-envelope.mjs`) with a JWE (RFC 7516, `RSA-OAEP-256` + `A256GCM`, `node:crypto` only): a fresh AES-256-GCM key per message seals the signed answer, RSA-OAEP seals only that key; every payload padded to one fixed 1024 B size (`MAX_PAYLOAD` 1023); user and POCs, 2026-11-24, why in findings.md | every signed answer and refusal of every profile API seals and opens at one fixed sealed length (2142 B for RSA-4096); a payload over `MAX_PAYLOAD` is refused at `seal()` and the operator sends a true signed refusal; `open()` refuses any other length before any crypto; the hub cannot read it; `open()` never throws and gives one failure reason for every fault |
| V3-M3 tighten only | the verifier checks the signed menu entry against its own (spec §4.3), inside `verifyAnswer` in `m1-jws.mjs` (no new function on top): equal entry, any answer; stricter entry, pass answer only; looser entry, `LOOSER`; spec corrected first (2026-11-25, findings); built and user-validated 2026-11-25 (393/393) | monotonicity: a pass at a stricter entry implies a pass at every looser one (spike on every mock line before the build); a looser question REJECTS; a fail at a stricter entry is never accepted for a looser one; no default widens a window |
| V3-M4 first-case demo | M1-M3 composed on the mock (spec §4.5); moves M2/M6/demo from the raw-Ed25519 core onto the JWS core (the never-run V2-M3; user, 2026-11-23); joins `answerWithMenu` to `attachAttestation`, so the signer can sign only an entry the menu returned (until then the signer checks the entry's type only); NARROWED 2026-11-25: demo.mjs and m6-check.mjs stay on the raw-Ed25519 core (v2 code); built as operatorAnswer (menu.mjs) and first-case.mjs, user-validated 11/11 | composition weakens no single module's guarantee; negative control included |
| V3-M5 live | the V3-M4 demo on Orange Playground; only if V3-S0 passes | writes can be silently ignored — READ-after-write is load-bearing |
| V3-M6 range | ranges on open values (spec §4.4); only after SimSwapTimeFrame publishes a definition | a range never collapses to the point value |

**v3 open items (2026-11-25; findings 2026-11-25).** Recorded, not
decided. Each one names where it is decided.

1. SETTLED 2026-11-25 (findings 2026-11-25, V3-M4): a verifier that did
   not call passes, as `expectedAud`, the caller identity it is told; the
   binding to the verifier comes from its own nonce. No code change.
2. An auditor's check after `exp`: signature and claims only, for the
   record, never to act (spec §7 item 6).
3. The HTTP status of a signed `UNAVAILABLE` refusal is open; the sketch
   shows the signed refusal on the 400 only.
4. The nonce maximum length: 256 in the sketch is a sketch value (spec
   §7 item 3).
5. `/retrieve-date` is not in the sketch: a signed refusal cannot name
   it, because `KNOWN_APIS` lists only `/check` and `/check-tenure`;
   open values wait on SimSwapTimeFrame (spec §4.4, V3-M6).
6. The sketch paths are written in full (`/sim-swap/v2/check`) so that
   they equal the signed `api`; CAMARA writes `{apiRoot}/sim-swap/v2`
   plus `/check`. Settle before any filing text.
7. A signed Tenure response has no `contractType`; a response to a
   request with no `nonce` is today's `TenureInfo`, unchanged.
8. The V3-M3 monotonicity spike is closed by the source read
   (findings 2026-11-25), not a data run.
9. The V3-S0 live half is not run: the user confirms that KYC Tenure is
   attached to the Orange Playground app. It decides V3-M5.
10. The project memory still says "RSA-4096 OAEP" for the envelope;
    `/remember` corrects it (not a repo document).
11. CAMARA Tenure's table has no row for a subscription that starts
    exactly on the threshold date (S = R); a possible comment to CAMARA,
    not built (findings 2026-11-25).
12. SETTLED 2026-11-25: spec §4.4 said "a range from its published
    menu", but SimSwapTimeFrame requires the full 17-band table
    ("partial support is not permitted"); §4.4 now says the band table
    is the menu, defined once by CAMARA; spec §7 item 4 settled
    (findings 2026-11-25).

### 4.5 POC-first discipline applied to each module

The riskiest assumption is **not** the crypto (stdlib, boring) — it is that
the **Orange Playground's sim-swap/roaming facts and backstory Admin API
actually fit the adapter shape** (auth flow, response fields, backstory
scripting). So:

1. Build mock backend + demo first (unblocked today; G1).
2. The moment credentials exist, run a ~15-min spike against the real
   Playground **before** writing the orange adapter — hit sim-swap +
   backstory-set endpoints raw, capture real responses, then shape the
   adapter to reality (a pasted doc sample under-specifies; verified pattern).
3. Stated caveat carried into all demo output: the operator shim simulates
   operator-side predicate computation and signing; consent/legal-basis legs
   are out of scope.

### 4.6 Known limits of the PoC (accepted, parked)

Standing home for the PoC's honest limits — so a reader does not have to dig
through the append-only Decisions log (§9) to find what is still weak. These
are **accepted limits, parked by user decision (2026-08-18)**, not open
defects: "for the sake of demoing I think they can be parked, we are not
seeking perfection but valid and solid code/prototype." The PoC's job is to
make the proposal text undeniable, not to be production-hardened. Per this
repo's stated discipline (CLAUDE.md, "Honest limits stay in the text"),
neither item below is softened.

1. **The raw-value leak scan cannot test very short values.**
   `camara/v1/poc/demo.mjs`'s raw-value leak scan drops needles shorter than
   `PLAIN_MIN_NEEDLE = 2` — a value whose every spelling is under 2
   characters cannot be leak-tested by this scan at all. Accepted because the
   alternative is worse: `DEVICE_FLIPPED_DAYS_AGO = 4` produces the bare
   needle `"4"`, which matches ordinary digit content (epoch timestamps, byte
   counts, billing counters) in nearly every frame — a needle that reds a
   clean run asserts nothing, the same reasoning already applied at
   `OPAQUE_MIN_NEEDLE = 8`. Still covered: that value's LONG spellings
   (`345600000`, its ISO instant, `2026-08-13`) remain in the leak inventory
   and are scanned, so the value itself is not unguarded — only its
   1-character spelling is. **What would make it bite:** a future secret
   whose ONLY meaningful spelling is a single character; that value would be
   structurally unreachable by this scan and would need a dedicated check.
   First recorded 2026-08-18 (§9, `d85d3cf`-tree entry).

2. **`m5-check.mjs` case 67 proves itself by crashing, not by asserting.**
   The case pins that the axis-signal gate requires strictly `=== true`, not
   merely truthy. Under mutation (relaxing the gate to `hasOwn(q, key)`
   alone) the case does go RED with a non-zero exit — but via an UNCAUGHT
   `location-verification` 404 escaping to the wire, not via its own
   assertion evaluating false. The failure IS detected, and fail-loud on an
   unexpected live call is itself correct defence-in-depth, but the case's
   designed proof path (its own assertion firing) has never been observed
   exercised. **What would make it bite:** if that stray call ever returned
   success instead of a 404, the crash would not happen, and detection would
   rest entirely on the case's own assertion — which would then need to have
   actually been proven to fire. First recorded 2026-08-18 (§9, the
   `/code-review medium --fix` round entry that introduced case 67).

## 5. No-go list

Explicit and binding. "Useful" is not a defense for any of these.

1. **Never describe Mode A as zero-knowledge** — in docs, code output,
   commits, repo metadata, talks. ZK language is reserved for Mode B.
2. **No raw value ever reaches the requester in profile mode** — no
   timestamp, country, number, address. Bands are a declared transitional
   exception (profile rule 7), not a loophole.
3. **No readable hub, ever.** No caching, inspection, or "efficiency"
   features that let the aggregator see identifiers, predicates, or answers.
4. **No loosening.** Floors tighten downstream only; widening a window is an
   explicit, distinct, consent-visible operation — never a default, never
   silent.
5. **No Mode B build.** Holder presentment stays design-on-paper (D2 §Mode B)
   until Mode A has landed; no holder app, no proof circuits, no wallet
   integration now.
6. **No new vertical API as the primary ask.** Profile first; the
   CarrierAttestation new-case covers only what no existing API can (agent
   floors, Mode B).
7. **No product-ization.** No npm package, no SDK, no hosted service. The PoC
   is demo evidence only.
8. **No SIM-as-principal-root claims.** A SIM is farmable; floors price
   resets (economic scarcity), they do not create uniqueness. Never conflate
   the consumer-agent floor (voice+data) with the machine-agent profile (M2M).
9. **No unpinned claims, no stale submissions.** Every CAMARA/GSMA/IETF state
   claim is pinned to a source and re-verified before filing; a claim that
   dies on re-verification is retracted visibly.
10. **No dependencies on zkagent/8een in submission docs.** They are cited as
    *one implementation* of the principal layer; the proposals must stand
    standards-neutral.
11. **No fourth document.** Design content folds into the 3-doc inventory
    (§3); this PRD's Decisions log absorbs what would otherwise be a side-doc.
    Exception (user, 2026-11-23): one permanent spec per major project
    version in `docs/product/` (§3).
12. ~~No APIBacklog PR before supporters.~~ **RETIRED 2026-08-25 —
    verified false as a CAMARA requirement.** The APIBacklog template's own
    Supporters field reads verbatim: "List of supporters. *NOTE: That shall
    be added by the Working Group.*" — the WG populates it during
    evaluation, downstream of filing; supporter maintainer commitments bind
    only at Sub Project creation, further downstream still. This was never
    a CAMARA process fact — it was the author's own risk-management
    judgement about first impressions, stated as if it were a gate. Per
    no-go 9's own rule, retracted visibly rather than silently dropped. The
    user's decision: file first, network later (§9 decisions log,
    2026-08-25).
13. **No secrets or real subscriber data in the repo** — test ranges and env
    credentials only. `.claude/` session context is never published.
14. **No orphaned references.** After retracting a claim, renaming or moving
    a file, dropping a target/term, or changing a heading, sweep the whole
    repository for the old term or path and classify every hit before
    calling the change done — corrected, or deliberately preserved as dated
    history, and the second must be a decision, never an oversight. The
    sweep covers markdown, code, spec files, generated indexes, GitHub repo
    metadata (description and topics), directory structure (git cannot see
    an empty directory), and internal anchors (a changed heading changes
    its slug). Evidence: five instances missed in one session,
    `docs/logs/findings.md` (2026-08-28).
15. **Never file CarrierAttestation, or any predicate API, as a new CAMARA
    sub-project again.** The delta is the envelope, not a new API; it
    belongs in Commonalities, as a Scope Enhancement (findings 2026-08-31).
16. **No overlap declaration without a full APIBacklog table sweep, dated**
    (findings 2026-08-31).
17. **CONFIRMED (user's call, 2026-08-31; findings 2026-08-31):** Never
    cite a path or field that exists only on `main` as a released
    capability — check the release tags, and say "on main, unreleased"
    when that is the truth. (Triggered by the `/retrieve-age-band`
    retraction, §7 baseline above.)
18. **CONFIRMED (user's call, 2026-08-31; findings 2026-08-31):** Never
    assume a CAMARA parameter name carries the same unit or meaning across
    APIs — `maxAge` is hours/event-window on the swap APIs and
    seconds/data-staleness on location verification.
19. **CONFIRMED (user's call, 2026-11-23; findings 2026-11-23):** Never
    claim as new what a CAMARA release already does. Sync26 already has
    operator-set limits refused with `400 OUT_OF_RANGE` (Tenure,
    kyc-age-verification, SimSwap), yes/no answers, `not_available`, and
    single-use tokens (NumberVerification). Cite them as CAMARA's work;
    claim only the gap (`docs/product/camara-v3-spec.md` §3).

## 6. Sequence

```
Phase 0  Consolidate docs (this change)                          [G0]
Phase 1  PoC on mock backend — build + 4 assertions green        [G1]
Phase 2  USER: create Orange Playground account (free, instant)
         → 15-min raw spike → orange adapter → live re-run       [G2]
Phase 3  Circulate D2 profile in ICM / GitHub Discussion;
         collect reactions                                       [G3]
Phase 4  File: Commonalities guideline proposal + sim-swap
         adoption PR (nonce+expiry on /check) — still open; open
         the APIBacklog issue + PR (CarrierAttestation new-case,
         template pre-filled from D2 §mapping, API family owner
         = Cairenes Solutions) — supporters are NOT a
         precondition (no-go 12 retired 2026-08-25). **APIBacklog
         half DONE 2026-08-28: issue #330
         (github.com/camaraproject/APIBacklog/issues/330) + PR #331
         (github.com/camaraproject/APIBacklog/pull/331), both
         OPEN, awaiting Working Group evaluation — nothing
         approved yet. The Commonalities/ICM half is still
         outstanding.**                                           [G4 partial]
         2026-08-31: APIBacklog codeowner feedback on #330/#331 —
         new sub-project rejected in favour of a Scope Enhancement
         on Commonalities; use case 2 dropped from CAMARA (IETF
         only). v2 in `camara/v2/docs/`, drafting. See findings
         2026-08-31.
         v2 drafted 2026-08-31 (agent-run, user review pending), signing = JWS.
         2026-08-31: reply posted to PR #331 with two scoping questions
         (route, blind hub); answers pending.
         2026-08-31: v2 scope = four items (attested response, floor rule,
         blind hub, range on open responses); V2-M1 JWS core approved and
         building.
         2026-08-31 14:06 UTC: route answered by a Commonalities
         codeowner — file an enhancement issue in Commonalities;
         blind-hub placement pending.
         2026-08-31: user validated the consolidated branch at `8a454c9`
         (nine suites, exit 0 — findings).
         2026-08-31: blind-hub placement DECIDED (§8 risk 6, findings) —
         filing scope is now 2.1/2.2/2.4 only; 2.3 (blind hub) held for a
         separate companion filing.
         2026-08-31: V2-M2 defined (§8 risk 7, findings) — shrink
         `PUBLISHED_THRESHOLD_MENU` to 30/60/90 days (720/1440/2160h) and
         re-aim `demo.mjs`'s leak control to assert REFUSAL of an
         above-cap/off-menu request; not yet built.
         2026-11-21: status comments posted on #705 and PR #331.
         2026-11-23: PR #331 — the TSC points are closed; the
         decision sits with the Commonalities WG on #705. #705 —
         response signing is a Governance/TSC decision; use the
         Sync26 definitions; AI-generated contributions need clear
         human ownership. Sync26 moved toward the proposal. v2
         FROZEN; v3 spec opened at `docs/product/camara-v3-spec.md`
         (findings 2026-11-23).
Phase 4b (v3, from 2026-11-23; modules per §4.4 v3 ladder; a doc
         step waits for the steps it depends on)
         1. Commit the v3 spec, these PRD changes and the v3 ladder;
            release v0.17.0.
         2. Post the Sync26 corrections on #705, in the author's own
            words: what was wrong, what is fixed, and that the floor
            moved toward the proposal (v3 §2). Keeps #705 active.
         3. V3-S0: check Orange Playground for Tenure and SimSwap
            `/check` (may run with step 2).
         4. V3-M1 signed answer.
         5. V3-M2 published menu.
        5b. V3-M2b sealed envelope (added 2026-11-24; numbered 5b so
            the step numbers cited elsewhere do not change).
         6. DONE 2026-11-25: the OpenAPI sketch in `camara/v3/spec/` on
            Tenure `/check-tenure` and SimSwap `/check`, to match V3-M1
            and V3-M2 (user-validated). Narrowed: `/retrieve-date` is
            left out, because a signed refusal cannot name it and open
            values wait on SimSwapTimeFrame (findings 2026-11-25, D1).
        6b. DONE 2026-11-25: spec correction before V3-M3. v3 §4.1
            and §4.3 restore the v2 verifier steps (the party that
            relies on the answer issues the nonce; equal or stricter
            entry only); two open questions added to v3 §7; the open
            items go to §4.4 "v3 open items" (findings 2026-11-25).
         7. DONE 2026-11-25: V3-M3 tighten only (393/393, user-validated).
         8. DONE 2026-11-25 (narrowed): V3-M4 first-case demo
            (`operatorAnswer`, `first-case.mjs`, 11/11, user-validated);
            demo.mjs and m6-check.mjs stay on the raw-Ed25519 core.
         9. Governance/TSC ask with the filing text in `camara/v3/docs/`,
            citing the demo and the sketch (v3 §4.5); the author
            presents it at the Commonalities meeting (bi-weekly,
            Monday 15:00 UTC). An informal TSC question may come
            earlier; the formal ask waits for step 8.
        10. V3-M5 live (only if step 3 passed).
        11. Join SimSwapTimeFrame (Number Insights meeting, every 4
            weeks, Thursday 07:30 UTC); offer the first band
            definition on the V3-M2 menu format (v3 §4.4). Waits on
            SimSwapTimeFrame publishing a definition.
        12. V3-M6 range (after step 11).
        13. Post the #705 / TSC outcome on PR #331.
Phase 5  WG evaluation populates named supporters (template
         validation → company support analysis → bi-weekly
         Backlog WG lazy consensus)                                [G5]
Phase B  (re-homed from AAIF, 2026-08-25) Draft the agent/
         delegation Internet-Draft (RFCXML/xml2rfc v3,
         `draft-<lastname>-<wg>-<topic>-00`) → SUBMITTED 31 August
         2026 as `draft-hassan-oauth-agent-delegation-00`, then
         re-posted same-day as `draft-hamr-oauth-agent-delegation-00`
         (author's own surname mismatch is deliberate, §9). The IETF
         127 Hackathon (14–15 Nov 2026) and meeting (14–20 Nov 2026,
         San Francisco) are past; the author did not attend. Target
         WG: OAuth (automated-agent-
         authorization work item); CATALIST as a fallback routing
         venue. D3 (`ietf/v1/docs/ietf-agent-delegation.md`) is
         drafted and IS `draft-hamr-oauth-agent-delegation-00`,
         submitted above — G6 MET, not adopted                    [G6]
Phase ∞  Attend cadence: Backlog WG + ICM + sub-project calls +
         IETF WG list/meetings; respond within the 6-week/
         3-meeting staleness windows (CAMARA) and I-D 185-day
         expiry (IETF)                                            [D5]
```

Phases 1 and 3 can overlap; Phase 4 does not wait on Phase 5. Phase B runs
independently of the CAMARA phases — no shared gate, per "two tracks, one
seam" (CLAUDE.md), except that AAIF is no longer one of the two tracks
(§9, 2026-08-25 decisions).

**Immediate order of work inside Phase 1 (2026-08-17, agreed):** (1) the M6
adversarial review round's findings land and get fixed; (2) the six-predicate
build round (§9, dated today — signed off as DESIGN, nothing wired yet);
(3) proposal edits, including the `kyc-match` retraction; (4) the USER
validation run; (5) release 0.4.0. Deliberately in that order: a review round's
findings against a 3-predicate tree are cheaper to fix than against a
6-predicate one, and a user validation run before the build round would have to
be repeated.

## 7. Process facts that gate the work (grounded)

- **CAMARA** (Linux Foundation; participation open, no membership fee). Our
  two deliverables ride **two different processes** (both grounded 2026-08-14
  from `Governance/documentation/API-Onboarding-and-Lifecycle.md` +
  `APIBacklog/README.md`):
  - **Profile → Commonalities/ICM (the light path):** ordinary WG
    contribution — issue + PR against the design guidelines, argued in their
    meetings/mailing list; **adoption = the maintainers merging the PR** into
    a guidelines release, which then propagates to all APIs via the
    meta-release cycle (every API must align with latest Commonalities to
    release). No TSC new-repo machinery. Confirmed as the route on
    2026-08-31 (findings).
  - **CarrierAttestation → APIBacklog (the heavy path):** GitHub issue
    (their issue template) + linked PR with the filled
    `API-proposal-template.md` → codeowners validate the template → member
    companies decide support (**each supporter commits ≥1 maintainer**) →
    bi-weekly Backlog WG sessions (2nd Thu 09:00 UTC, 4th Thu 15:00 UTC)
    check charter fit + overlap; objections must be resolved — the bar is
    **lazy consensus** → **TSC approves or rejects** → onboarding tracker →
    Sandbox repo created.
  - Template re-verified 2026-08-14: now includes a **CAMARA scope
    alignment** section — northbound API type (Service API vs Service
    Management API), Project Charter fit, no-overlap declaration, explicit
    out-of-scope items, owner declaration. East-west/federation APIs are out
    of scope. D2 §template-mapping pre-fills all of it.
- **Nothing is ever accepted by inactivity — inactivity only kills.**
  6+ weeks without GitHub activity, or the owner missing 3 consecutive WG
  meetings, or (post-TSC-approval) no onboarding progress within 3 WG
  sessions → **Frozen** (label, open PRs closed, off the agenda). Frozen ~6
  months / two meta-release cycles → **Archived**; resuming requires a brand
  new proposal. A Sandbox repo dies too: 3 months without contributions or
  no initial release within 6 months → archived.
- **Adoption is three ascending events:** WG lazy consensus → TSC approval →
  operators implementing. Lifecycle gates after Sandbox: **Incubating**
  requires one released API version **implemented by ≥1 real operator**,
  meta-release participation, and **3 committed maintainers from 3 different
  companies**; **Graduated** requires 2 release cycles with a stable version
  + multi-market certified deployment. An independent can carry steps up to
  TSC approval with supporters' votes; past Sandbox the ecosystem must
  co-own it by rule — which is why WG-populated supporters (G5) are
  existential past Sandbox, not political nicety, even though they are no
  longer a precondition for filing (G4; no-go 12 retired 2026-08-25).
  Sub-project cadence example: SimSwap meets every 4 weeks, Thu 07:30 UTC.
- **Verified spec baseline (2026-11-23, CAMARA Sync26 — findings
  2026-11-23; supersedes the bullet below, which stays as dated
  history):** SimSwap r4.3, v2.2.0 (`/check`, `/retrieve-date`; `maxAge`
  unchanged: hours, 1 to 2400, default 240). `/retrieve-age-band` was
  removed from SimSwap before r4.1 (SimSwap#292); the TSC moved the age
  band on 2026-09-17 to the Sandbox repository SimSwapTimeFrame, which
  has no API definition yet. DeviceSwap r4.3, v1.1.0. NumberVerification
  r4.2, v2.1.1 (single-use tokens of at most 300 s; `GET
  /device-phone-number` still has no request body). kyc-match r2.3,
  v1.0.0 (score 0 to 99, no requester threshold); kyc-fill-in r2.3,
  v0.5.0; kyc-age-verification r2.3, v0.3.0, Sandbox (its README no
  longer says Incubating), `400 OUT_OF_RANGE` outside the agreed range.
  Tenure r3.4, v0.3.0 (operator threshold date R, `400 OUT_OF_RANGE`).
  location-verification r4.3, v3.1.0 (`radius` minimum 1, no maximum).
  None of the six predicate files contains JWS, signature, nonce or
  attest. Full table: `docs/product/camara-v3-spec.md` §2.
- **Verified spec baseline (2026-08-14, re-verified 2026-08-24, RETRACTED
  and corrected 2026-08-31 — findings):** SimSwap v2.1.0 ships `/check` and
  `/retrieve-date` ONLY — `/retrieve-age-band` is NOT in v2.1.0 (confirmed
  absent from every released tag r2.2/r3.1/r3.2/r3.3; it exists only on
  unreleased `main`, `info.version: wip`). Do not cite it as a shipped
  capability. `maxAge` on both SimSwap and DeviceSwap `/check` is
  canonical, not just Playground-measured: hours, `minimum:1`,
  `maximum:2400`, `default:240`. NumberVerification v2.1.0 (`/verify`,
  `/device-phone-number`) holds; both APIs still Incubating.
  `GET /device-phone-number` takes no request body and is structurally
  identifier-free off the 3-legged token (its sibling `POST /verify` still
  requires an identifier). KYC is no longer one r2.2 spec — it split into
  three repos post-Spring25: kyc-match (r1.2, v0.4.0 — its primary response
  is per-field discrete match indicators, NOT a similarity score;
  `MatchScoreResult` is optional and returned only when the corresponding
  field is `false`), kyc-fill-in (r1.3, v0.4.1), kyc-age-verification (r1.3,
  v0.2.1, Sandbox per its lifecycle badge — though its own README body text
  still says "Incubating stage since February 2025", an unresolved
  contradiction; `ageCheck` is a string enum "true"/"false"/"not_available",
  not a JSON boolean). Open Gateway: 86 operator groups, 300+ networks.
  Full citations live in D2 §References and in the 2026-08-31 findings
  entry.
- **AAIF — DROPPED as a submission target (2026-08-25 re-verification).**
  **Correction (2026-08-25 re-verification):** the entry that stood here
  said the process was "grounded 2026-08-15" and described a 4-stage
  proposal-review track. That framing was WRONG — the URLs and stage
  mechanics it cited were accurate, but it treated a project-DONATION gate
  as a standards-proposal track. AAIF is "Agentic AI Foundation", a Linux
  Foundation project since December 2025 (founding contributions MCP,
  goose, AGENTS.md; sources: linuxfoundation.org press release, aaif.io).
  Its `github.com/aaif/project-proposals` intake, verified verbatim from
  `.github/ISSUE_TEMPLATE/project-proposal.yml`, requires "evidence of
  production deployments in at least two different organizations", "at
  least 2 core maintainers from different organizations and at least 10
  contributors", and a signed Contribution Agreement transferring all
  project trademarks and accounts to the Foundation before the Governing
  Board can vote. This author is a solo independent with a single-author
  PoC and zero external adoption — roughly 8 of ~14 required fields cannot
  be filled honestly. These are facts we do not have, not writing tasks.
  The Identity & Trust WG's TOPIC still fits the work; the DOOR is wrong,
  not the idea — recorded that way, not as "AAIF was a dead end." D3 has
  since been re-homed onto the IETF track below as
  `ietf/v1/docs/ietf-agent-delegation.md`;
  `docs/archive/aaif-agent-auth.md` is retained only as a dated,
  superseded record of the earlier AAIF-targeted text.
- **Agent/delegation arm re-homed to IETF (grounded 2026-08-25).** An
  unaffiliated individual can submit an Internet-Draft with no membership,
  no sponsor, and no fee (authors.ietf.org/submitting-your-internet-draft;
  datatracker.ietf.org/submit/tool-instructions/) — exactly the gates that
  disqualified AAIF do not exist here. RFC 9421 (HTTP Message Signatures)
  is PUBLISHED, Proposed Standard, February 2024, from the HTTPBIS WG — it
  is not in progress and there is nothing to submit to for it; new work
  CITES it. HTTPBIS's charter excludes new domain-specific extension
  semantics, so delegation semantics do not belong there. **Best first
  target: the OAuth WG** — its charter (datatracker.ietf.org/doc/
  charter-ietf-oauth/, updated 2026-06-04) carries a work item developing
  "new mechanisms or/and extensions for authorization of automated agents
  working on behalf of users, including addressing scenarios where
  automated agents act across multiple administrative domains." Other
  venues noted: WIMSE (workload identity; charter explicitly EXCLUDES
  personal identities, cutting against a human-rooted model), SPICE
  (credential formats only), CATALIST (a coordination/routing venue, not a
  drafting WG — good place to float the idea and get routed). I-D
  mechanics: format RFCXML (xml2rfc v3); naming
  `draft-<lastname>-<wg>-<topic>-00`; an I-D EXPIRES 185 days after
  posting unless refreshed. **Key dates:** `draft-hassan-oauth-agent-
  delegation-00` was SUBMITTED 31 August 2026, then re-posted the same
  day as `draft-hamr-oauth-agent-delegation-00` (a posted I-D cannot be
  renamed; a new `-00` with `Replaces` set is the only route, and it
  creates two documents — §9). The live document is now revision
  `-05`, posted 2026-12-25, which expires 28 June 2027 per the posted
  text. The IETF 127 I-D submission cutoff (2 November 2026, 23:59 UTC),
  Hackathon (14–15 November 2026) and meeting (14–20 November 2026, San
  Francisco) are past. The author did not attend. **Prior art, load-bearing:**
  `draft-klrc-aiagent-auth-03` (6 July 2026, expires 7 Jan 2027,
  https://datatracker.ietf.org/doc/draft-klrc-aiagent-auth/) — six authors
  from Defakto Security, AWS, Zscaler, Ping Identity, OpenAI and Okta,
  composing WIMSE/SPIFFE agent identity + RFC 9421 + OAuth 2.0 delegation,
  close to our architecture. It is an INDIVIDUAL draft, not WG-adopted.
  Verified by direct fetch: it contains NO reference to SIM cards, mobile
  network operators, carrier attestation, telco APIs, or physical identity
  documents (passport/eMRTD) — so our two differentiators survive intact:
  (a) SIM-anchored economic scarcity via operator APIs, (b) a
  document-rooted human principal. **OPEN DECISION, pending a full read of
  that draft:** fold our work in as an extension of it versus write a
  distinguishing draft — not to be settled until the draft has been read
  in full (§9). **Naming trap, recorded so it isn't re-discovered the hard
  way:** IETF already owns "PASSporT" (STIR/SHAKEN, Personal Assertion
  Token) — our document-rooted layer must always be written as "ICAO/
  eMRTD passport" or "travel-document identity", never bare "PASSporT".
- **Orange PoC rail:** Network APIs Playground — free instant developer
  account, 15 built-in +990 test numbers plus 10 custom, Admin API scripts
  backstories. Lab tier (real lab numbers +40789103050–59) exists but may
  change without notice — demo material, not a dependency.

## 8. Risks (execution)

Outward/technical risks (SD-JWT-vs-ZK pushback, holder availability, operator
incentive asymmetry, aggregator capture, MNP-vs-tenure, trust-directory
centralization, residual issuance metadata) live in D2 §Risks — they are
part of the proposal's honesty and stay in the outward text. Execution risks
we manage here:

1. **Solo author + staleness rules.** Mitigation: recruit a member-company
   co-owner early; calendar the cadences; the repo itself shows activity.
   **The staleness clock is now live** (§5 no-go 9, §7): issue #330 / PR
   #331 filed 2026-08-28, both open — 6+ weeks of GitHub inactivity or 3
   missed WG meetings freezes the proposal per §7, so sustained presence on
   the two threads is no longer preparatory, it is due.
2. **Orange account is a user action** — PoC live tier (G2) blocks on it;
   mock tier (G1) does not. Don't let G2 block G3.
3. **The draft is submitted but NOT adopted (§7, §9).** The AAIF→IETF
   re-homing is DONE (D3 already targets IETF) and `draft-hassan-oauth-
   agent-delegation-00` was SUBMITTED 31 August 2026, then re-posted the
   same day as `draft-hamr-oauth-agent-delegation-00` — but posting an
   I-D confers a timestamp and visibility, not standing: it is an
   individual submission. Individuals commented on it on the OAuth WG
   list, but the working group has not formally reviewed it, and it has
   no formal standing in the IETF process. The remaining risk is
   sustained mailing-list participation and WG meeting presence over
   multiple IETF cycles, and the draft (`-05`) expires 28 June 2027
   unless refreshed by a -06; keep it modular (summary / proposal / seam
   sections survive any format).
4. **Scope leak from Mode B enthusiasm** — the no-go list (§5.5) is the
   guard; PoC reviews check against it.
5. **DECIDED (user's call, findings 2026-08-31): kyc-match has no
   request-side threshold field, and the operator publishes ONE threshold
   and applies it itself — the requester chooses nothing.** No bisection,
   no hill-climbing, no new request field for this predicate; the
   proposal's §2.2 rule ("nothing is added to the request to carry the
   menu itself") is preserved. This supersedes the four-bucket
   `numberMatch: [60, 70, 80, 90]` menu for kyc-match specifically (that
   menu still applies to the swap-recency predicates, which reuse the
   existing `maxAge` field). Implementation in `demo.mjs` is deferred to
   V2-M2, not done in this round. (2026-11-23: v2 frozen; kyc-match is
   not in the v3 first case, so no module holds it yet.)
6. **DECIDED (blind-hub scope, main session on the user's explicit
   delegation, 2026-08-31; findings 2026-08-31): file 2.1/2.2/2.4 only,
   hold 2.3 (blind hub) for a separate companion filing.** The
   codeowner's invitation was worded narrowly around a signing mechanism;
   2.1/2.2/2.4 are one coherent subject (what is signed, how tightly
   bounded), 2.3 is a different one (who can read the exchange) and is
   documented as politically sensitive; v1 was rejected in part for
   bundling. This supersedes the earlier suggestion to ride the JWE
   envelope in alongside signing — that JWE precedent (Commonalities'
   notification-signing guide) is real but expands the filing beyond what
   was invited, so it is withdrawn. Honest cost, stated not hidden:
   without 2.3, an aggregator in the path still sees the identifier and
   the question in this filing; holding 2.3 is sequencing, not
   abandonment — the proposal text says a companion proposal follows.
7. **DECIDED (user's call, 2026-08-31; findings 2026-08-31): swap-recency
   threshold menu is 30/60/90 days** — `P30D`=720h, `P60D`=1440h,
   `P90D`=2160h, all under the canonical 2400-hour `maxAge` cap, removing
   the above-cap fallback to `/retrieve-date` entirely rather than
   guarding it. **Implementation is deferred to V2-M2** (see §6 module
   sequence) — `PUBLISHED_THRESHOLD_MENU` in `camara/v2/poc/demo.mjs` is
   unchanged this round, because `demo.mjs`'s `LEAK_PREDICATE` relies on
   `P365D` being above the 2400h cap to keep the leak-control assertion
   reachable; V2-M2 must re-aim that assertion to REFUSAL of an
   above-cap/off-menu request in the same change that shrinks the menu.
   (2026-11-23: v2 frozen; this moves to V3-M2, §4.4.)

## 9. Decisions log

The full rationale for every decision lives in `docs/logs/findings.md`; this table is the index.

| Date | Decision | Status | Where |
|---|---|---|---|
| 2026-12-31 | Two verifiers with one shared count: one test vector (V20) is accepted for -06, in the draft and the test program; the entry holds the complete list of changes for -06; no rule, step or field changes; -06 is still not opened | active | [findings.md](../logs/findings.md#2026-12-31--two-verifiers-with-one-shared-count-one-test-vector-accepted-for--06-full-list-of-changes-for--06) |
| 2026-12-30 | Gateways and counts: three additions are accepted for -06 (the gateway credential in Section 7, the counts of separate verifiers in Section 11, the contrast with the WIMSE draft in Section 9); a rule that a verifier without the total denies is not adopted; no rule, step or field changes; -06 is still not opened | active | [findings.md](../logs/findings.md#2026-12-30--gateways-and-counts-three-additions-accepted-for--06-sections-7-9-and-11) |
| 2026-12-28 | Text from an agent is not authority: one paragraph is accepted for Section 11 of -06; no rule, step or field changes and no new test case; -06 is still not opened | active | [findings.md](../logs/findings.md#2026-12-28--text-from-an-agent-is-not-authority-one-paragraph-accepted-for-section-11-of--06) |
| 2026-12-28 | Accredited CAs in Korea: the text correction in Appendix A is accepted for -06; Thomas Madaras agrees with -05 and asks for no change; changes for -06 are collected on the local branch `ietf/06-changes` | active | [findings.md](../logs/findings.md#2026-12-28--accredited-cas-in-korea-text-correction-accepted-for--06-thomas-madaras-agrees-with--05) |
| 2026-12-26 | Unknown outcome of order 42: one sentence after step 6 of Section 2.1 is accepted for -06; -06 is not opened until there are enough changes; the run with xBudget 1 is dropped; order states stay with the service; no citation of another draft is promised | active | [findings.md](../logs/findings.md#2026-12-26--unknown-outcome-of-order-42-one-sentence-accepted-for--06--06-waits-for-more-changes) |
| 2026-12-25 | Handoff trace mail from Festus filed (not answered, it asks no question); the user's `-05` test run confirmed (113/113 mutants, 242/242, exit 0); tags v0.17.0 and v0.18.0 created and pushed; three stale statements corrected (IETF review status, IETF 127, Commonalities #705 status); no change to `-05` | active | [findings.md](../logs/findings.md#2026-12-25--handoff-trace-mail-filed-the-users--05-test-run-confirmed-three-older-statements-corrected) |
| 2026-12-25 | Repeated order (order 42): both replies sent; order identity stays with the service; no change to -05; one run with xBudget 1 is a possible item for -06, not decided | active | [findings.md](../logs/findings.md#2026-12-25--repeated-order-order-42-both-replies-sent-order-identity-stays-with-the-service) |
| 2026-12-25 | IETF -05 announced on the OAuth WG list; two replies on the repeated order received and filed; no decision yet, the reply is open | active | [findings.md](../logs/findings.md#2026-12-25---05-announced-on-the-oauth-wg-list-two-replies-on-the-repeated-order-received) |
| 2026-12-25 | IETF -05 SUBMITTED and posted 2026-12-25 (Datatracker submission 174973, 28 pages, 9456 words; expires 28 June 2027 per the posted text; idnits and idnits3 0 errors, 0 warnings); the archive XML is byte-identical to the repo's; `/branch-review` and the merge (PR #46) came before the submission; `ietf/v6` frozen | active | [findings.md](../logs/findings.md#2026-12-25---05-submitted-and-posted-posted-bytes-match-the-repo-ietfv6-frozen) |
| 2026-12-25 | IETF -05: the test program now checks the base floor like the floor of a link, and long spaces in the chain field are no longer slow; 241 cases, 113 mutants; Section 10 numbers updated, no rule changed (user chose to correct it before the submission) | active | [findings.md](../logs/findings.md#2026-12-25--ietf--05-the-test-program-checks-the-base-floor-and-long-spaces-are-no-longer-slow) |
| 2026-12-25 | IETF -05 correction: the test program rejects an invalid value in the floor of a link but does not check the base floor, so an earlier sentence that it did all three is narrowed; open, no draft or code change | active | [findings.md](../logs/findings.md#2026-12-25--ietf--05-the-test-program-does-not-check-the-base-floor-one-claim-corrected) |
| 2026-12-25 | IETF -05: branch review ready; six text changes (missing signature parameters, link expiry and invalid floor values rejected; %2F limit stated; the verifier is a role); test program now 217 cases and 108 mutants, because 20 independent mutants had passed the old tests (user, approved) | active | [findings.md](../logs/findings.md#2026-12-25--ietf--05-branch-review-ready-six-text-changes-38-new-test-cases-and-20-new-mutants) |
| 2026-12-25 | IETF -05: Section 2.1 "An Example" shows who has each role and the steps of one order; Section 11 states that the nonce does not stop a second request for the same action, which the Service has to recognize; no new rule (user, approved) | active | [findings.md](../logs/findings.md#2026-12-25--ietf--05-example-with-the-roles-added-the-nonce-does-not-stop-a-repeated-order-third-full-read) |
| 2026-12-23 | IETF -05: second whole-document read, six corrections: the counts do not follow the "max" constraint of the asor draft (retracted), a chain can be left out, a menu gives the highest class when it depends on query or content (new MUST), a yes does not show who, the MCP match is not exact, steps 1 and 8 name their rules (user, approved) | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-second-whole-document-read-six-corrections) |
| 2026-12-23 | IETF -05: the "grant identifier" thread read in full (32 messages); a new grant needs a root link that differs from every earlier one, a link is never changed in place, the revoked mark stops the whole chain only; Section 9 cites the working group actor profile and the grant chains draft; whole-document read done (user, approved) | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-grant-identifier-thread-read-in-full-five-changes-whole-document-read) |
| 2026-12-23 | IETF -05 test program in `ietf/v6/poc/` (179 cases, 88 mutants, run by the user); it found seven gaps in the text, now closed: parent digest compared, nonce in one step, check name compared, removed content noticed, menu tie gives the highest class, repeated keys, paths that can be read in two ways; V16 corrected, V18 and V19 added; the draft cites the program and does not require it (user, approved) | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-test-program-built-seven-gaps-in-the-text-closed) |
| 2026-12-23 | IETF -05 correction set (user, approved): the signature of a link covers its parent; the request signature covers the method, the target and the content; a repeated nonce on an x call is rejected; links with the same root share one count; V16 and V17 added; no code tests the new rules yet | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-correction-set-links-tied-to-the-parent-request-signature-covers-the-call) |
| 2026-12-23 | IETF -05 full text in `ietf/v6/`, NOT submitted: about half the length of -04; three security gaps of -04 closed (Delegate key in each link, chain identifier in the signed answer, one form of the root signature); the tighter of base floor and chain applies; no code tests the new rules yet | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-full-text-in-the-working-copy-three-security-gaps-of--04-closed) |
| 2026-12-23 | IETF -05 opened as `ietf/v6/`, NOT submitted: scope simplified (secure and authenticated by default, authorized as needed, API calls a verifier sees); a link with no class allows only r; named person checks replace the fixed axes; classSource removed; the service sets the base floor (user, approved) | active | [findings.md](../logs/findings.md#2026-12-23--ietf--05-opened-as-ietfv6-simplified-scope-four-rule-changes) |
| 2026-12-22 | IETF track purpose stated (§1.1): slow down unattended automation where it can do harm, an accountable person or organization behind it; authorization is an additional layer set by risk (r with or without, w where wanted, x where it matters most); an open x with no count stays valid; tracing left to each country, room left for KYA; -05 gets one Introduction paragraph with no MUST or SHOULD, items 9 and 10 in, items 11 and 12 out (user, approved 2026-12-23) | active | [findings.md](../logs/findings.md#2026-12-22--ietf-track-purpose-an-accountable-party-behind-each-chain-x-stays-open) |
| 2026-12-22 | OAuth WG (Madaras) and Arcaeon (Hill) mails answered; one -05 change list replaces the lists in the two 2026-12-21 entries, with promised items, items told as the draft's position that -04 does not state, and items left for the user to decide | active | [findings.md](../logs/findings.md#2026-12-22--thomas-madaras-oauth-wg-and-daniel-hill-arcaeon-answered-the-one--05-change-list) |
| 2026-12-21 | The Attestation Issuer and its accreditation are open per jurisdiction and the answer shape is fixed (a signed yes/no, bound to the verifier's nonce, with an expiry); the floor answer does not point to the grant; three -05 commitments | active | [findings.md](../logs/findings.md#2026-12-21--oauth-wg-jonghak-na-on-the-attestation-issuer-role-issuers-open-per-jurisdiction-one-answer-shape-three--05-commitments) |
| 2026-12-21 | TARA comments on -04 received and answered, with four -05 commitments: a concurrent-admission case, counts do not bound value, an optional verifier-local revoked flag, and automatic suspension left to operator policy | active | [findings.md](../logs/findings.md#2026-12-21--oauth-wg-tara-comments-on--04-budgets-concurrency-revocation-received-and-answered-four--05-commitments) |
| 2026-11-26 | CAMARA v3 posted (SimSwapTimeFrame#4 note, Governance#220, a Commonalities#705 update) and PR #43 merged; no meeting promise, and no APIBacklog#331 post until #705 or Governance#220 has an outcome | active | [findings.md](../logs/findings.md#2026-11-26--camara-v3-posted-governance220-a-705-update-a-simswaptimeframe4-note-pr-43-merged) |
| 2026-11-26 | Sync26 operator limits arrived after #705: Post 2 states the release dates next to the #705 filing date and makes no claim that the releases followed #705 (user choice) | active | [findings.md](../logs/findings.md#2026-11-26--sync26-operator-limits-arrived-after-705-release-dates-checked-post-2-states-the-dates-and-claims-no-cause) |
| 2026-11-25 | v3 spec §4.4 corrected: for the SIM swap age band, the SimSwapTimeFrame band table is the published menu (17 bands plus one value for "never swapped", defined once by CAMARA, full support required); no second band, no operator-chosen bands; the proposal adds only the §4.1 signature and the repeated-query note; spec §7 item 4 settled; PRD §4.4 open item 12 (user decision, "go") | active | [findings.md](../logs/findings.md#2026-11-25--v3-spec-44-the-simswaptimeframe-band-table-is-the-published-menu-no-second-band-no-operator-chosen-bands-spec-7-item-4-settled) |
| 2026-11-25 | V3-M4 first case built: `operatorAnswer` (menu.mjs) joins the menu to the signer, `first-case.mjs` shows a shop verifying answers it did not ask for; `aud` settled with no code change; demo.mjs and m6-check.mjs stay on the raw-Ed25519 core (narrowed, user "go"); user-validated 11/11 | active | [findings.md](../logs/findings.md#2026-11-25--v3-m4-first-case-operatoranswer-joins-the-menu-to-the-signer-first-casemjs-a-shop-verifies-answers-it-did-not-ask-for-aud-settled-with-no-code-change-user-validated-1111) |
| 2026-11-25 | V3-M3 tighten only built: one comparison in `verifyAnswer` (equal entry any answer, stricter entry pass only, looser `LOOSER`); monotonicity spike closed by a source read, not a data run; user-validated 393/393 | active | [findings.md](../logs/findings.md#2026-11-25--v3-m3-tighten-only-one-comparison-in-verifyanswer-equal-entry-any-answer-stricter-entry-pass-only-looser-looser-user-validated-393393) |
| 2026-11-25 | Nonce wording follows the v3 correction: README profile rule 2 and the CLAUDE.md invariant now say verifier's nonce (user, option A); v1 FR2 and frozen records kept; sketch re-validated at f3abde7 (`sketch-check.py` four PASS, exit 0; user-validated) | active | [findings.md](../logs/findings.md#2026-11-25--nonce-wording-follows-the-v3-correction-readme-profile-rule-2-and-the-claudemd-invariant-say-verifiers-nonce-sketch-re-validated-at-f3abde7) |
| 2026-11-25 | v3 spec corrected before V3-M3: the party that relies on the answer (the verifier) issues the nonce; a verifier accepts equal entries (any answer) or stricter entries (pass answer only), never looser; the five v2 verifier steps restored to spec §4.1; spec §7 items 5 and 6 added; sketch `Nonce` description matched; V3-M3 built inside `verifyAnswer`; ten v3 open items recorded in PRD §4.4 (user decision, option B) | active | [findings.md](../logs/findings.md#2026-11-25--v3-spec-correction-before-v3-m3-the-verifier-issues-the-nonce-and-accepts-equal-or-stricter-entries-only-v2-verifier-steps-restored-open-items-recorded-in-the-prd) |
| 2026-11-15/21 | IETF -04 SUBMITTED and posted 2026-11-15 (Datatracker submission 172386, 38 pages, 13600 words; expires 19 May 2027; idnits and idnits3 0 errors, 0 warnings); posted XML byte-identical to `ietf/v5/docs/`; `ietf/v5` frozen. Posted before `/branch-review`, which is still owed | active | [findings.md](../logs/findings.md#2026-11-1521---04-submitted-and-posted-2026-11-15-posted-bytes-match-the-repo-ietfv5-frozen-posted-before-branch-review) |
| 2026-11-25 | PRD step 6 done: OpenAPI sketch at `camara/v3/spec/` on Sync26 SimSwap `/check` and Tenure `/check-tenure`, signed answer and signed refusal; `/retrieve-date` left out (a signed refusal cannot name it; open values wait on SimSwapTimeFrame), which narrows step 6; `400` stays CAMARA `ErrorInfo` plus one `attestation` member; no menu schema (format open); `sketch-check.py` checks it against the v3 PoC (4 checks, 6 mutants red); user-validated (2026-11-25) | active | [findings.md](../logs/findings.md#2026-11-25--prd-step-6-openapi-sketch-on-sync26-simswap-check-tenure-check-tenure-signed-answer-and-signed-refusal-retrieve-date-left-out-user-validated) |
| 2026-11-24/25 | V3-M2b sealed envelope built: JWE (`RSA-OAEP-256` + `A256GCM`) padded to one fixed 1024 B size, so every profile answer and refusal seals to one length (2142 B) and the hub cannot tell true from false; `open()` refuses other lengths before any crypto; demo's old RSA size checks removed (POC A/B); the bucket-edge leak found in review and closed by the fixed size (POC); user-validated 17/17, 385/385 and 48/48 (2026-11-25) | active | [findings.md](../logs/findings.md#2026-11-2425--v3-m2b-sealed-envelope-jwe-rsa-oaep-256--a256gcm-padded-to-one-fixed-1024-b-size-two-pocs-decided-the-demo-guards-and-the-fixed-size-user-validated-1717-385385-and-4848) |
| 2026-11-23/24 | V3-M2 published menu built: default menu SimSwap `P90D`, Tenure `P2Y`, keyed by the CAMARA API path; off-menu refused with `OUT_OF_RANGE`, nothing read; the signed answer names the menu entry only (`maxAge`/`tenureDate` not signed); requester checks it with `expectedEntry`; refusals name a known API; the Tenure envelope gap (461 B > 446 B, since V3-M1) becomes module V3-M2b, a hybrid AES-256-GCM + RSA-OAEP envelope; user-validated 385/385 and 46/46 (2026-11-24) | active | [findings.md](../logs/findings.md#2026-11-2324--v3-m2-published-menu-spike-pass-built-four-review-rounds-the-signed-answer-names-the-menu-entry-only-the-tenure-envelope-gap-becomes-v3-m2b-user-validated-385385-and-4646) |
| 2026-11-23 | V3-M1 signed answer built: signed `api` claim, Tenure on Sync26; a signed response is built from the answer and `attestation` only, so `contractType` is left out; caller migration moved to V3-M4; user-validated 314/314 (2026-11-23) | active | [findings.md](../logs/findings.md#2026-11-23--v3-m1-signed-answer-spike-pass-built-six-review-rounds-the-signed-response-is-built-not-filtered-caller-migration-moved-to-v3-m4-user-validated-314314) |
| 2026-11-23 | CAMARA replies: PR #331 TSC points closed, decision with the Commonalities WG on #705; #705 codeowner: response signing is a Governance/TSC decision, use Sync26, AI contributions need clear human ownership. Sync26 moved toward the proposal (Tenure threshold R, kyc-age-verification `OUT_OF_RANGE`, single-use tokens); no-go 19 added. `camara/v2` frozen; CAMARA v3 spec opened at `docs/product/camara-v3-spec.md` (permanent-spec exception to §3 and no-go 11); precedent moved off `/retrieve-age-band` | active | [findings.md](../logs/findings.md#2026-11-23--camara-replies-on-705-and-pr-331-sync26-moved-toward-the-proposal-camarav2-frozen-camara-v3-spec-opened) |
| 2026-11-21 | CAMARA follow-up: status comment on Commonalities #705 (supporting materials, agenda request) and status note on APIBacklog PR #331 (asks the TSC to confirm its three points), both read back and filed verbatim; 2026 TSC election not entered (Maintainers only). Released as v0.16.2 | active | [findings.md](../logs/findings.md#2026-11-21--camara-follow-up-posted-on-commonalities-705-and-apibacklog-pr-331) |
| 2026-11-15 | IETF -04 document date set to 15 November 2026 for submission; Appendix A CAMARA status re-read and dated 2026-11-15 (#330, PR #331 and Commonalities #705 all open). Released as v0.16.1; `/branch-review` still deferred to before submission; NOT submitted | active | [findings.md](../logs/findings.md#2026-11-15---04-document-date-and-camara-status-date-set-to-2026-11-15-not-submitted) |
| 2026-11-08/09 | IETF -04 opened on branch `ietf/04-rwxlite` as `ietf/v5/`, NOT submitted (Datatracker closed until 2026-11-14). x broadened to the rwxmap D137 test and its access clause, QUERY defaults to r (RFC 10008), Security Considerations corrected to match, rwxmap 0.11.0 + rwxlite 0.3.1 figures from exam #6 (90.3% right, 7.5% tighter, 2.2% looser over 1588 calls from five APIs checked new by provider name), Jev figures removed, RWXLITE and RFC 10008 references, CAMARA status date 2026-11-09. Released as v0.16.0 before submission; `/branch-review` deferred by the user to before submission | active | [findings.md](../logs/findings.md#2026-11-0809---04-opened-broader-x-query-is-r-rwxlite-and-exam-6-figures-not-submitted) |
| 2026-10-22 | IETF -03 SUBMITTED and posted 2026-10-22T21:56:56Z (Datatracker submission 170776, 37 pages, 13022 words, expires 25 April 2027 per the posted text). The archive XML is byte-identical to `ietf/v4/docs` at `403f7c8`. Datatracker's submission checks: idnits 2.17.1 no issues, idnits3 0 errors / 0 warnings / 0 comments. The user submitted before the re-review and author-tools idnits run; the re-review ran after and was ready | active | [findings.md](../logs/findings.md#2026-10-22---03-submitted-and-posted-posted-bytes-match-the-repo-both-idnits-versions-clean) |
| 2026-10-22 | IETF -03 Implementation Status narrowed: the justabit proof-of-concept entry keeps the agent-auth side (attestation core, 114 cases in `camara/v2/poc`; floor comparison, 26 cases in `ietf/v4/poc`, against a voice+data, tenure two years, no swap in 90 days floor), both re-run 2026-10-22 by exit code; the action-class suite (`m7`, 43 cases) is no longer cited, because it tests -01/-02 rules and was not updated. No code changed. Test Vectors now say no code runs them | active | [findings.md](../logs/findings.md#2026-10-22---03-implementation-status-narrowed-to-the-agent-auth-proof-of-concept-the-action-class-suite-no-longer-cited) |
| 2026-10-22 | IETF -03 opened on branch `ietf/03-rwx-reframe` as `ietf/v4/`, NOT submitted. r/w/x redefined to the chmod reading (r reads and changes nothing; w changes something a later call can set back; x cannot be undone), replacing -02's reach definition; DELETE defaults to x; a harness may build and sign a menu for a new API during a job. The Introduction, Publication, Implementation Status (rwxmap exam at `d1367d3`: 82.3% exact, 16.9% tighter, 0.8% looser over 4279 calls; bareguard added) and a "Changes since -02" appendix were placed, each user-approved. The `ietf/v4/poc` code still carries -02's method defaults (DELETE w, PATCH x), which the -03 text states as a gap. Five findings entries, 2026-10-22 | active | [findings.md](../logs/findings.md#2026-10-22---03-opened-rwx-reframed-to-the-chmod-reading-rwxmap-d87-four-rulings-a-d) |
| 2026-09-19/20 | IETF -02 SUBMITTED and posted 2026-09-20T20:38:30Z, 34 pages, expires 2027-03-24 (Datatracker document API, read 2026-10-22). Before posting: the idnits3 items were traced to their rule source and fixed (an explicit `<date>`); `submissionType` was restored, then removed again and settled for -02, because xml2rfc and idnits3 cannot both be silent without declaring the wrong stream; the one remaining error is the registered RFC 6234 downref, kept on purpose. Released as v0.14.1 (2026-09-20) | active | [findings.md](../logs/findings.md#2026-09-20---02-submissiontype-removed-again-and-settled-upload-cleared-for-a-clean-submission-record) |
| 2026-09-13/18 | IETF -02 reduction complete on branch `ietf/02-reduction`: all 28 rows of `ietf/v3/docs/reduction-plan-02.md`'s section table closed, draft-hamr-oauth-agent-delegation-02.xml 2592 -> 1695 lines. The 25-page ceiling was relaxed from a gate to a goal (the author's own target, not an IETF rule) after four consecutive rows missed their line targets without losing normative content. RFC 8941 swapped for RFC 9651 throughout; das-agentic-tool-binding and schrock-ep-authorization-receipts citations bumped to -03/-13 after each was fetched and re-read in full; Sangam Das and Jijie Wei (varwof) added to Acknowledgments alongside Iman Schrock. A whole-document read (plan item F7) found and fixed one contradiction six section-by-section passes had missed (Relationship to Existing Work still called the axis set "the two registries" after Floor Axes and the Changes appendix both say this document has no registry of its own). Every PoC count cited in Implementation Status was re-run by exit code, not taken from the text: camara/v2/poc 20/20 + 94/94 = 114, ietf/v3/poc 26/26 and 43/43. Appendix A's CAMARA state ("both open, neither adopted") re-verified live via `gh` on 2026-09-18: APIBacklog #330 OPEN, PR #331 OPEN/REVIEW_REQUIRED, Commonalities #705 OPEN — unchanged since 2026-09-03. Not yet submitted; `/branch-review` next per plan, no `/release` per the user's 2026-09-15 decision | active | [findings.md](../logs/findings.md#2026-09-18---02-whole-document-read-and-anchor-sweep-one-contradiction-found-and-fixed) |
| 2026-09-03 | asor -01 posted, confirmed live against the fetched bytes (not the email): `min` constraint type present in §4.2, acknowledgment present in Appendix A with the `tenureMin` correction taken, `tenure_years` correctly stays in asor's own example, asor -01 cites the HAMR draft. The -01 XML's "not present ... as posted" sentence (lines 1484-1489) is NOT YET FALSE because the cited reference (lines 1739-1747) is still pinned to asor-00; it becomes false the moment -02 bumps that reference to -01, so -02 must do both together — bump the reference AND rewrite the sentence — as a paired task, or the document contradicts itself. Posted -01 is never edited for this | active | [findings.md](../logs/findings.md#2026-09-03--asor-01-posted-acknowledgment-confirmed-live-against-the-bytes-hamr-02-reference-bump-and-rewrite-pair-identified) |
| 2026-09-03 | CAMARA TSC relay on PR #331 answered: sign-then-encrypt composition order stated as normative for coexisting with GSMA OPG's parallel response-encryption discussion (no OPG seat, cannot carry it there directly); the TSC's aggregator description ("meters and bills without reading the predicate or answer") CORRECTED — that is the deferred blind hub, not the filed scope, which signs but does not encrypt, so an aggregator can still read the identifier and answer; Commonalities confirmed as the home now, with one boundary condition named rather than a migration pre-committed (algorithm set / JWKS discovery / replay window would be Security and Interoperability Profile work, mirroring its request-side `camara:qh`/`camara:bh` DPoP claims). Stated honest limits: no aggregator operator has reviewed the design; companion blind-hub filing may be named publicly | active | [findings.md](../logs/findings.md#2026-09-03--camara-tsc-relay-answered-sign-then-encrypt-order-stated-aggregator-claim-corrected-commonalities-vs-security-profile-boundary-condition-named) |
| 2026-09-02 | Asor ack wording CONFIRMED identical after transmission corruption on the wire between the user and Rafael Asor: he filled two hand-gaps (one from his own earlier sentence, the final word cut at "e" completed as "example"); a `diff` of the sent sentence against his reconstruction reported no content differences. Corruption origin UNKNOWN, not asserted. Separately, an archive check for the same corruption or a delivery failure on the WIMSE/OAuth lists (three messages sent) came back inconclusive from three reads (two live page loads, one 403'd search endpoint) and was correctly reported as a gap in evidence rather than a finding; the user then confirmed the messages did reach both lists, resolving it as a false alarm caused by a fetch/summariser limitation — the -02 citation "settled with both on the WIMSE and OAuth lists in September 2026" (row below) stands unchanged. Rafael also confirmed `tenure_years` stays in asor's own example, names nothing in the HAMR draft, and nothing is needed on the alignment paragraph. No -02 item changed | active | [findings.md](../logs/findings.md#2026-09-02--asor-ack-wording-confirmed-identical-after-transmission-corruption-archive-check-inconclusive-then-resolved-as-false-alarm) |
| 2026-09-02 | OAuth WG thread CLOSED: Jijie Wei and Sangam Das both independently confirmed the per-path/system-wide split (boundary identification per effect-capable path; closure an anti-bypass invariant across all paths) and both converged on reframing the boundary as a ROLE in an effectuation path, not a component. Naming: Sangam Das granted attribution but gave no preferred form; Jijie Wei granted attribution as "Jijie Wei (varwof)". -02's Verifier Placement subsection is now fully specified and REPLACES rather than extends -01's "upstream of that boundary" wording (re-verified verbatim at `draft-hamr-oauth-agent-delegation-01.xml` lines 919-920, not line 917 as this task was briefed). One drafting question left open, not decided: where the closure invariant is placed in -02 text — the main session recommends keeping both statements adjacent in Verifier Placement, and the sent reply already commits to that placement and order | active | [findings.md](../logs/findings.md#2026-09-02--oauth-wg-thread-closed-per-path-identification-and-system-wide-closure-agreed-boundary-reframed-as-a-role-not-a-component-naming-permissions-received--02-verifier-placement-fully-specified) |
| 2026-09-02 | OAuth WG boundary rule RESOLVED: Sangam Das confirmed reading (i) for in-process dispatch, with a general rule ("the relevant boundary is the first point whose successful admission is necessary for the effect to occur") and a bypass test; -02 will add this as an additive check to Verifier Placement, attributed to Jijie Wei (host wrap) and Sangam Das (definition). Separately, Sangam Das corrected this repo's own prior email — not the draft — for conflating tool identity with actionClass; verified against `draft-hamr-oauth-agent-delegation-01.xml` lines 227/243/248 that the draft never made that error. A new drafting problem raised by the user: the boundary property is per path, not per system, where a resource has two disjoint guarded paths. Two questions open: per-path vs per-system confirmation, and permission to name both correspondents | active | [findings.md](../logs/findings.md#2026-09-02--oauth-wg-boundary-rule-resolved-sangam-das-actionclass-predicate-correction-traced-to-the-prior-email-not-the-draft-per-path-drafting-problem-raised-two-questions-still-open) |
| 2026-09-02 | Asor acknowledgment consent sent (private, correcting Rafael's proposed sentence from `tenure_years` to the actual `tenureMin`, duration-typed) and a reply sent on the public OAuth WG thread (Jijie Wei, Sangam Das) offering `actionClass`/`classSource` as shared vocabulary and asking the thread to settle Verifier Placement's in-process-dispatch reading rather than pre-deciding it. Neither reply has a response yet. This entry CORRECTS the "independent convergence" reading recorded in the -01-submission entry below: reading the actual thread messages shows a stated tension the draft's own text does not resolve, not agreement. Two -02 items opened: the min-pending wording goes stale once asor -01 posts (expected Thursday); Verifier Placement needs a sentence choosing between two readings of "boundary" for in-process dispatch, BLOCKED on the thread's answer | active | [findings.md](../logs/findings.md#2026-09-02--asor-acknowledgment-consent-and-oauth-wg-thread-reply-sent-earlier-convergence-reading-corrected-to-a-stated-tension) |
| 2026-09-02 | `draft-hamr-oauth-agent-delegation-01` SUBMITTED and posted — verified live against the Datatracker API: rev 01, state "posted", submission_date 2026-09-02, expires 2027-03-06, 48 pages. User ran author-tools and idnits on the uploaded XML, both CLEAN — the first author-tools schema validation reported this cycle; submitted XML sha256 `cc1f8435231db0fe`, 2364 lines, byte-unchanged from `49e3fab` onward. All seven cited I-D references re-verified live against `bib.ietf.org` on submission day; `asor-wimse-agent-delegation-chain` still rev 00, so the min-pending wording stands as posted. Contents: items 1-4, Appendix A direction 4, vectors V7-V11, two-case omitted-axis rule, Resource Owner defined term, new Verification Procedure step. Release v0.12.0 cut (`851efb4`), PR #22 squash-merged to `main` (`6400324`), tag `v0.12.0` pushed. PoC at submission: `m7-check` 40/40, `m3-check` 26/26, exit 0. Submission is not adoption — remaining: reply to the live OAuth WG thread (Sangam Das, Jijie Wei enforcement-placement convergence, mirrored by -01's Verifier Placement subsection); watch for asor -01 to post and revisit min-pending wording when it does; -01 expires 2027-03-06; CAMARA Commonalities issue #705 still open awaiting a maintainer label | active | [findings.md](../logs/findings.md#2026-09-02--draft-hamr-oauth-agent-delegation-01-submitted-and-posted) |
| 2026-09-02 | Second `/branch-review` ran at HEAD `d5b7194` (target `7384e07..d5b7194`, stage 1 medium, stage 2 security full, tree clean start/exit); found one Critical, two Warnings, one Suggestion, all independently reproduced by the orchestrator. The first review's own fix commit (`e638d6a`) was the previously unreviewed code this round was aimed at. CRITICAL: the first collision fix (strict base64url charset check) closed out-of-alphabet collisions only, leaving the decoder's own truncation open — `deriveChainId('AA')`, `('AB')`, `('AC')`, `('AD')` (and the `'AAA'`/`'AAB'`/`'AAC'`/`'AAD'` set) all decoded to the same digest, because a string 2 or 3 past a multiple of four discards low-order bits of the final group; cases 29-30 could not catch it since both used out-of-alphabet input. Fixed by requiring the CANONICAL unpadded form (decode, re-encode with `toString('base64url')`, reject unless identical); cases 35-37 pin the collider, the mod-4 input, and padded-input rejection. WARNING 1: the `hasOwnProperty` presence guard was correct but undefended — a truthiness test or `in` both left the suite green; closed by case 38 (falsy-but-legitimate `writeBudget` 0) and cases 39-40 (`Object.prototype` polluted with the axis name, cleaned up in a `finally`). WARNING 2: the unpadded contract was untested — widening the alphabet regex to accept `'='` left the suite green; closed by case 37. SUGGESTION (not fixed, recorded): the link-to-link omission rule tests presence by `hasOwnProperty` while per-link default substitution tests `=== undefined`, diverging only for a future non-tightest default — harmless today. Six non-canonical fixtures replaced with canonical base64url; no case's expected result changed. REPORTED, NOT HIDDEN: the charset guard is now subsumed by the round-trip check (removing or widening it leaves the suite green) and is kept as documented defense in depth, per the commit message and `ietf/v2/poc/README.md`. Orchestrator mutation proofs: removing the round-trip check reds case 35; `hasOwn`->truthiness reds 38/39/40; `hasOwn`->`in` reds 39/40; removing the charset guard reds nothing — all at exit 0/1 as expected, every restore byte-identical. `m7-check` 40/40, `m3-check` 26/26 at commit `bb880ed`. Draft XML is byte-identical to the `49e3fab` tree the user ran idnits against (sha256 `cc1f8435231db0fe` both); no author-tools schema validation has been reported at any tree this cycle. USER VALIDATED 2026-09-02 at the tree of `bb880ed` (both suites exit 0, m7 40/40, m3 26/26; the 34-case record is void). Lesson: a fix and its own tests aimed at one narrow class leave the neighbouring class untouched and reading as solved. Remaining: a THIRD `/branch-review` at `bb880ed` (HEAD moved past the reviewed SHA); merge PR #22; re-verify every cited draft revision live on submission day (asor -01 unposted); the user's author-tools run on the final XML; then submit before -00 expiry 2027-03-04; then reply to the live OAuth WG thread citing the layers section and Verifier Placement | active | [findings.md](../logs/findings.md#2026-09-02--second-branch-review-round-on-the--01-poc-one-critical-fixed-suite-34---40-cases) |
| 2026-09-02 | `/branch-review` ran at HEAD `6f40ffc` (target `7384e07..6f40ffc`, stage 1 medium, stage 2 security full, tree clean start/exit); found no Critical, two Warnings, one Suggestion, all three independently reproduced by the orchestrator both before and after the fix. Finding 1 (real defect): `deriveChainId` collided on malformed input because `Buffer.from(s,'base64url')` silently strips out-of-alphabet characters instead of rejecting them — `deriveChainId('abcd')`, `('ab!!cd')` and `('ab cd')` all produced the same digest, defeating the function's one purpose. Fixed with a strict unpadded base64url charset check before decoding, returning `null` on any other character; cases 29-30 pin non-collision. Finding 2 (conformance gap this session's OWN earlier text fix created): the two-case omitted-axis rule written at `49e3fab` was never implemented in `checkActionFloor`, which admitted a declared-menu-omitting child as inherited `method` rather than rejecting. Fixed using `Object.prototype.hasOwnProperty.call` for every presence test (writeBudget 0 and classSource 'method' are legitimate and falsy-adjacent); cases 31-32 pin the rejection, 33-34 pin that link-to-published-floor inheritance still admits. USER DECISION: implement in code, not disclose as a text gap. Finding 3 (test-quality gap): case 27's comment claimed it pinned the enumeration guard against prototype-walking, but swapping `Object.keys` for `for...in` left the suite green (Object.prototype members are non-enumerable). Fixed by adding case 28, which defines a temporary enumerable property on `Object.prototype` inside a try/finally to make the guard falsifiable. Orchestrator mutation proofs on all three: each regression reds only its own case(s) at exit 1, restores are byte-identical exit 0. `m7-check` 34/34, `m3-check` 26/26 at commit `e638d6a`. The review agent's cited-draft-revision gap (no network access) was already closed — the orchestrator had independently re-verified all seven I-D references against `bib.ietf.org` canonical bibxml. USER VALIDATED 2026-09-02 at the tree of `e638d6a` (both suites exit 0; author-tools run not reported this tree; the prior 27-case validation is void). Two standing lessons: a fix round creates orphans of its own (second time this session — the 49e3fab text fix orphaned the code, mirroring the earlier stale 24-case count); a test whose guard mutation leaves the suite green isn't pinning what its comment claims. Remaining: merge PR #22; re-verify every cited draft revision live on submission day (asor -01 unposted); the user's author-tools run on the final XML; then submit before -00 expiry 2027-03-04; then reply to the live OAuth WG thread citing the layers section and Verifier Placement | active | [findings.md](../logs/findings.md#2026-09-02--branch-review-round-on-the--01-poc-three-findings-fixed-suite-27---34-cases) |
| 2026-09-01 | IETF -01 review round: PoC catch-up committed as `47ebce6` (`ietf/v2/poc` cases 22-24 brought up to the -01 text, suite 24 -> 27 cases; case 22 derives the chain identifier via `deriveChainId(rootSignature)` reading no caller-supplied field, case 23 does deterministic path-template matching, case 24 binds the menu's `iss` to the request origin, case 25 is V10's step sequence, case 26 pins the equal-literal fail-closed tie, case 27 pins a literal `__proto__` menu key as a real own property; five agent mutation proofs plus one independent orchestrator proof on the chain identifier). A read-through review found 1 blocker (the omitted-axis rule stated three incompatible ways across attenuation rule 2/V4, the registry's Omitted-axis rule field, and the classSource/writeBudget passages — two conforming verifiers would have disagreed on the same wire input), 4 should-fix, 1 nit. USER DECISION (orchestrator assumption under a "continue" instruction, flagged reversible): the rule is now stated as two distinct cases — link-to-link omission stays a rejection per unchanged rule 2/V4, link-to-published-floor inheritance (no link in the chain constrains the axis) covers the classSource/writeBudget defaults — rather than making omission always mean inheritance, which would have loosened posted -00 rule 2 and deleted V4. Four other fixes: `effective` defined with response encoding out of scope; "Resource Owner" added as a defined term (eleven prose sites capitalized); a Verification Procedure step added for actionClass/menu/writeBudget ordering; the Floor definition now states aggregate per-axis constraints, at most one per axis. Live citation re-verification found `draft-reece-wimse-cross-org-delegation` had moved to rev 02 with a stale -01 `<date>`; corrected, then all seven I-D references re-checked against `bib.ietf.org` on both revision and date (a sweep bounded to the one flagged row would not have been a sweep). A stale-claim sweep caused by this session's own PoC commit found three locations still describing the code as 24 cases/short by three points; all corrected (orphan created by this session's own change, not inherited). Three -01 changes missing from "Changes since -00" added. `m7-check` 27/27, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0; XML 2315 -> 2364 lines. Commits `47ebce6`, `49e3fab`. USER-VALIDATED at the tree of `49e3fab` (both PoC suites exit 0, `idnits` clean; author-tools validator run NOT separately reported this tree). -01 is text-complete for all four scope items plus Appendix A direction 4 and the PoC now matches the text; NOT submitted. Remaining: push and merge the branch; re-verify every cited draft revision live again on submission day (asor -01 not yet posted); an author-tools run on the final XML; then the user submits, before the -00 expiry of 2027-03-04 | active | [findings.md](../logs/findings.md#2026-09-01---01-review-round-poc-catch-up-24---27-cases-one-blocker-and-five-other-review-findings-fixed-citation-and-stale-claim-sweeps-not-submitted) |
| 2026-09-01 | IETF -01 item 4 drafted: a new normative section, anchor `write-budget`, placed after Action Class Floors, specifying `writeBudget` (max, lower only, omitted inherits the published floor, zero by default); Limit and Count (`r` never spends; `w`/`x` reserve-then-decrement as one admission outcome; exhaustion produces the verifier's uniform rejection outcome, count undisclosed — an orchestrator brief that pointed this refusal at the Attestation Issuer's signed-refusal section was escalated by the agent and corrected); Chain Identifier (SHA-256, RFC 6234, this document's first use of any hash function, over L(0)'s signature bytes, verifier-derived, never caller-supplied — the user's chosen option one, a digest of the root link's signature shared by every hop, over a whole-chain digest, because the budget belongs to the delegation as a whole and a per-hop digest would let re-delegation mint fresh budgets); Limits (per-verifier count, N verifiers imply N budgets, cumulative per chain not per action, no writeBudget size named practical). Registry `writeBudget` row's TODO resolved to a cross-reference; the last `<!-- TODO -01 item 4 -->` marker removed. Vectors V10 (positive, sequential admission against a budget of 2) and V11 (negative control: re-presented with a different caller-supplied chain identifier against an already-exhausted chain, refused) added, using a step table rather than the V1-V9 chain-shape table since V10/V11 test sequential admission, not one-shot chain validity — closing PoC case 22 in the text. Implementation Status and Security Considerations paragraphs added; "Changes since -00" bullet appended. Fix round: the exhaustion cross-reference corrected as above, one clause trimmed. `m7-check` 24/24, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0; diff +262/-18; XML now 2315 lines. USER-VALIDATED at the uncommitted tree (both PoC suites exit 0, `idnits` clean; author-tools validator run not reported this tree). All four -01 scope items plus Appendix A direction 4 are now drafted; the draft is NOT submitted. Remaining, in order: a full read-through review round; PoC catch-up for cases 22-24 with fresh user validation at the new count; re-verify every cited draft revision live on submission day; the user's own author-tools and `idnits` run on the final XML; the user submits. Open: asor -01 not yet posted; when it posts, the min-pending wording in the axis-registry alignment paragraph must be revisited | active | [findings.md](../logs/findings.md#2026-09-01---01-item-4-drafted-write-budget-all-four--01-items-and-appendix-a-direction-4-now-in-the-text-user-validated-at-the-uncommitted-tree) |
| 2026-09-01 | IETF -01 item 3 drafted: a new normative section, anchor `action-class`, placed after the Floor Axis Registry, specifying `actionClass` (r<w<x, rank, child may only lower) and `classSource` (registered method < declared, both rank axes tighten by lowering, default method, declared->method the only permitted change — the PoC names the two values in the opposite order with identical semantics, stated in text); Classification (RFC 9110 method default; a verified, resource-bound declared menu replaces rather than combines with it; any menu failure or absence falls back to the method default, never the maximum; a verifier never synthesizes a menu); The Declared Menu (a JWS, RFC 7515, payload `iss` = an RFC 6454 origin plus a `"METHOD path-template"` -> class map; deterministic template matching, more literal segments wins, an equal-literal tie is a miss, fail closed; `iss` must equal the request target's origin; key from a trust source, never the payload; EdDSA/Ed25519 only); Publication (non-normative, out of scope); Verifier Placement; and an honest-limits paragraph backed by the committed 292-op/60-repo survey (57 of 138 POSTs named as reads still classed x under method; survey caveats carried). Registry table's `actionClass`/`classSource` TODO cells now cross-reference the new section (the `classSource` cell had said "item 4", a labelling slip, corrected); `writeBudget`'s TODO remains. Vectors V7 (accept, x->w), V8 (declared menu admits `POST` as r), V9 (negative control: mismatched `iss` falls back to method x and refuses — a verifier skipping the origin check would wrongly admit) added. Implementation Status bullet names 24 PoC cases and three named code-vs-text gaps (caller-supplied chain id, exact-string menu keys, no origin check); text is authoritative. Two orchestrator-ordered fix rounds: rank direction made uniform across both axes; a fail-closed tie-break added; two em dashes removed after the agent's own non-ASCII scan was found structurally unable to fail (a `grep -x` line-anchor paired with a zero-width lookahead), caught by the orchestrator's independent count. `m7-check` 24/24, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0; diff +393/-19; XML now 2071 lines. USER-VALIDATED at the uncommitted tree (both PoC suites exit 0, `idnits` clean, section 9 and V7-V9 read; author-tools validator run not reported this tree). Item 3 done; the PoC's code is behind the text on the three named points — updating the spike to match is a later step, not part of -01 drafting. Next: item 4 (`writeBudget`, option one under consideration: chain identifier = digest of the root link's signature) | active | [findings.md](../logs/findings.md#2026-09-01---01-item-3-drafted-action-class-floors-actionclass-classsource-declared-menu-user-validated-at-the-uncommitted-tree) |
| 2026-09-01 | IETF -01 Appendix A direction 4 (harness-side experience) drafted: three single-author, open-source experiments (bareguard, bareloop, bareagent) added as a fourth, non-normative direction, placed after directions 1-3's summary paragraph, one intro line plus exactly three bullets each, closing on "control sat at the credential boundary or the resource, never in the harness"; explicitly NOT implementations of this profile and so absent from Implementation Status (RFC 7942). Every bullet traces to a local, gitignored research note and through it to a file:line in the three sibling repos. TODO comment in the `layers` section removed; "Changes since -00" bullet added; diff +56/-1. `m7-check` 24/24, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0. USER-VALIDATED at the uncommitted tree (both PoC suites exit 0, `idnits` clean, rendered direction 4 skimmed clean; author-tools validator run not reported this tree). Next: item 3 (`actionClass`/`classSource`, menu JWS shape defined in this document), then item 4 (`writeBudget`) | active | [findings.md](../logs/findings.md#2026-09-01---01-appendix-a-direction-4-harness-side-experience-drafted-user-validated-at-the-uncommitted-tree) |
| 2026-09-01 | IETF -01 item 2 drafted: a new informational section "Position Among Delegation Layers" (anchor `layers`) placed after Motivation, stating three layers (who-may-act, per-invocation binding, receipts), that this document occupies layer (a) plus floors evaluated per link not per call, and naming neighbours RFC 9396, `draft-das-agentic-tool-binding-02`, `draft-schrock-ep-authorization-receipts-12`, and asor -00 §9.1's shared parent-stays-valid-after-attenuation problem (no token-profile fix offered). Citations re-verified live against the Datatracker (das rev 02, schrock rev 12, asor rev 00). `m7-check` 24/24, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0; diff +119/-3. USER-VALIDATED at the uncommitted tree (both PoC suites exit 0, `idnits` clean; author-tools validator run not reported this tree). Next: Appendix A direction 4, then items 3-4 | active | [findings.md](../logs/findings.md#2026-09-01---01-item-2-drafted-position-among-delegation-layers-section-user-validated-at-the-uncommitted-tree) |
| 2026-09-01 | IETF -01 round opened at `ietf/v2/`: item 1 (Floor Axis Registry) drafted in `draft-hamr-oauth-agent-delegation-01.xml` (1528 lines) — four comparators (`min`/`max`/`rank`/`one_of`), eight registered axes (the five -00 §8 axes plus `actionClass`/`classSource`/`writeBudget` with semantics deferred to items 3-4), IANA "HAMR Floor Axis Registry" request, asor -00 §10 cited (never asor -01, unposted). An orchestrator-caught spec error (CAMARA PoC axis names substituted for -00's) was escalated and fixed before build. `m7-check` 24/24, `m3-check` 26/26, xmllint/non-ASCII/forbidden-tag/BCP14 scans all exit 0; USER-VALIDATED at the uncommitted tree (both PoC suites, author-tools validator, `idnits` clean). Items 2-4 next; Appendix A held until all four exist | active | [findings.md](../logs/findings.md#2026-09-01--ietf--01-round-opened-ietfv2-item-1-floor-axis-registry-drafted-user-validated-at-the-uncommitted-tree) |
| 2026-09-01 | Rafael (asor) replied a third time on the EMILIA pre-flight thread: accepts the correction that the registry and fail-closed rule are already in asor -00 §4.1/§10, not -01; reframes `min` as a missing constraint TYPE (not a `max`-over-negation normalization), and says asor -01 (not yet submitted) will add it to the initial registry entries with a mirrored subsumption line (`C.min >= P.min`, non-droppable); confirms §9.1's parent-stays-valid-after-attenuation problem is shared and structural. -01 scope item 1's comparator-registry alignment now includes `min`, gated on asor -01 actually posting — until then, cite asor -00 §10 only. No reply sent yet | active | [findings.md](../logs/findings.md#2026-09-01--rafael-asor-accepts-the--00-10-correction-asor--01-will-register-a-mirrored-min-comparator-91-parent-validity-confirmed-shared) |
| 2026-09-01 | Second EMILIA-thread reply sent (2026-09-01T20:11:29+02:00), against a full read of asor -00 (672 lines): corrects Rafael's registry citation from -01 to -00 §10, names the comparator vocabulary (not shared axis names) as the real bridge between the two drafts, notes asor's `rank` comparator and its missing `min`, and names §9.1 (parent stays valid after attenuation) as a shared, out-of-scope problem for both. Rafael and Iman both replied aligned; a no-menu default state and the non-HAMR-site verifier placement were settled in discussion but not yet written into any draft text. -01 scope item 1 refined: axis names bound to comparator types (`actionClass`=`rank`, `writeBudget`=`max`, duration floors=`min`), aligning with asor's registry. PR #19 (Spike B) merged to `1f3ee21`, `m7-check` re-verified exit 0 on merged main | active | [findings.md](../logs/findings.md#2026-09-01--second-reply-sent-on-the-emilia-pre-flight-thread-after-a-full-read-of-asor--00-rafael-asor-and-iman-emilia-both-aligned-the-no-menu-case-and-who-verifies-settled-in-discussion-pr-19-merged) |
| 2026-09-01 | Spike B built at `ietf/v1/poc/` (actionClass / classSource / writeBudget gate, copied M3 floor machinery plus new `m7-actionclass.mjs`/`m7-check.mjs`), 24/24, USER-VALIDATED at the working tree on tip `ac18310`; three assumptions the spike silently makes were pinned as cases 22-24 (caller-supplied chainId refills the budget, menu keys are exact strings not path templates, menu `iss` is not bound to the target resource) — all three recorded as -01 requirements. Rafael Asor's EMILIA-thread reply confirms asor already has a constraint-type registry with must-understand semantics in -00 (not -01, which is unposted) and the same three-layer boundary; a corrected reply drafted, not yet sent | active | [findings.md](../logs/findings.md#2026-09-01--spike-b-built-at-ietfv1poc-actionclass--classsource--writebudget-gate-2424-user-validated-at-the-working-tree-on-tip-ac18310-three-assumptions-pinned-as-cases-22-24-rafael-asor-reply-aligns-on-registry-shape-and-the-three-layers) |
| 2026-09-01 | IETF track resumed: EMILIA Protocol's private pre-flight source-check (their conformance matrix's reading of draft-hamr-oauth-agent-delegation-00) confirmed accurate and replied to; spike A ran on 292 real operations across the CAMARA catalogue testing whether an `actionClass` method-default hides consequential ops behind safe methods — readout R2 (zero GET-hidden writes, two designed-path tightenings), but 57/138 POSTs (`retrieve-*`/`check`/`verify`/`status` — the predicate catalogue this project targets) default to `x` under a method rule and that cost side was never audited by the agent's own report. User chose Option B: a `classSource` floor axis (`declared < method`, default `method`, monotone, owner-published signed menu, delegator-trusted, agent tightens only) over the stricter Option A; added `writeBudget` to -01 scope (four items total). Spike B (the gate) approved, build in progress, not yet validated | active | [findings.md](../logs/findings.md#2026-09-01--ietf-track-resumed-emilia-source-check-reply-sent-spike-a-on-the-actionclass-method-default-run-across-the-camara-catalogue-readout-r2-cost-side-unaudited-classsource-chosen-for--01) |
| 2026-09-01 | CAMARA v2 filed: `camaraproject/Commonalities#705` open (step 1 of the four-step sequence); author is `pull`-only and cannot apply the `enhancement` label; link-back posted on PR #331 (comment `5493181312`); two of the main session's own earlier retractions (the "#276 precedent" and the "RFC 7515 §2" citation) were themselves wrong and are retracted — the RFC 9449/response-side rewrite happened anyway to match the framing publicly promised to reviewers. Step 2 also complete: supporting material (revised proposal + OpenAPI sketch) posted on APIBacklog #330 (comment `5493292509`); the `.yaml` upload was rejected by GitHub's uploader despite YAML being documented as an allowed type, and succeeded only after renaming to `.txt` — a main-session claim made from memory about `.yaml` being disallowed was itself wrong; the comment also posted with its descriptive text missing and was repaired by PATCH; three-for-three GitHub posts today needed a read-back to catch what actually landed, two of three wrong on the first attempt with no error raised | active | [findings.md](../logs/findings.md#2026-09-01--camara-v2-filed-commonalities705-open-author-pull-only-cannot-label-pr-331-link-back-posted-two-of-the-main-sessions-own-earlier-retractions-were-themselves-wrong-and-are-retracted) |
| 2026-09-01 | docs-builder off-by-one CONFIRMED and fixed upstream (peer-session hypothesis, independently validated on this repo's own data at `9f7a49f`: prd.md 998 real / 999 claimed, findings.md 6340 real / 6341 claimed); root cause is `split('\n')`'s trailing empty element; three existing upstream tests measured expected values with the same broken primitive, which is how the bug survived four fix rounds; `docs/index.md` not yet regenerated | active | [findings.md](../logs/findings.md#2026-09-01--docs-builder-off-by-one-confirmed-and-fixed-upstream-independently-reproduced-on-this-repos-own-data-at-9f7a49f-three-of-the-tests-that-hid-it-measured-with-the-same-broken-primitive-as-the-code) |
| 2026-09-01 | Reply posted on PR #331 confirming the four-step sequence (Commonalities issue first, supporting material on #330, WG slot only after discussion, aggregator item separate); operational finding — the first post was silently truncated by a heredoc paste while `gh` still exited 0, repaired in place by PATCH from a file | active | [findings.md](../logs/findings.md#2026-09-01--reply-posted-on-pr-331-confirming-the-four-step-sequence-first-post-silently-truncated-by-a-heredoc-paste-repaired-in-place-by-patch) |
| 2026-09-01 | User validation run at `0a261e4`: all seven v2 check suites exit 0 at `m1-jws-check` 94/94 (20/20, 94/94, 10/10, 26/26, 42/42, 67/67, 47/47) — first user run covering the equivalent-mutant and empty-answer-schema fixes, supersedes the voided `4ba6f5e` 82/82 record | active | [findings.md](../logs/findings.md#2026-09-01--user-validation-run-at-0a261e4-all-seven-v2-suites-green-at-m1-jws-check-94-first-user-run-covering-the-equivalent-mutant-and-empty-answer-schema-fixes) |
| 2026-09-01 | Fourth `/branch-review` cycle at `f07bf75` came back clean on findings (no Critical, no Warning) but exposed an EQUIVALENT MUTANT: the projection layer had no test that could fail. S1 (deleted `projectClaims` call sites, still 82/82) and S2 (`__proto__`-key answer-schema footgun) both fixed; `m1-jws-check` 82 -> 94; user validation VOID pending a fresh run | active | [findings.md](../logs/findings.md#2026-09-01--fourth-branch-review-cycle-at-f07bf75-came-back-clean-but-found-an-equivalent-mutant-the-projection-layer-had-no-test-that-could-fail-m1-jws-check-82---94) |
| 2026-09-01 | User validation run at `4ba6f5e`: all seven v2 check suites exit 0 at `m1-jws-check` 82/82 (20/20, 82/82, 10/10, 26/26, 42/42, 67/67, 47/47) — first user run covering the prototype-chain fix, supersedes the voided `2c71a20` 39/39 record | active | [findings.md](../logs/findings.md#2026-09-01--user-validation-run-at-4ba6f5e-all-seven-v2-suites-green-at-m1-jws-check-82-first-user-run-covering-the-prototype-chain-fix) |
| 2026-09-01 | Second `/branch-review` at `7bfe111` found a CRITICAL prototype-chain bypass leaking raw values through a signed response; fixed with `hasOwn` + a projection layer; `m1-jws-check` 39 -> 82 | active | [findings.md](../logs/findings.md#2026-09-01--second-branch-review-at-7bfe111-found-a-critical-prototype-chain-bypass-in-checkclosedpayload-raw-values-rode-through-a-signed-profile-mode-response-fixed-with-hasown--a-projection-layer-m1-jws-check-39---82) |
| 2026-09-01 | User validation run at `2c71a20`, first clean-tree run this session: all seven v2 check suites exit 0 at `m1-jws-check` 39/39 (20/20, 39/39, 10/10, 26/26, 42/42, 67/67, 47/47) — supersedes the voided `64f8c26` 33/33 record | active | [findings.md](../logs/findings.md#2026-09-01--user-validation-run-at-2c71a20-first-clean-tree-run-this-session-all-seven-v2-suites-green-at-m1-jws-check-39) |
| 2026-09-01 | `/branch-review` gate at `f1c73a1` — 2 warnings fixed, a regression caught inside the fix round, `m1-jws-check` 33 -> 39, user validation VOID pending a fresh run | active | [findings.md](../logs/findings.md#2026-09-01--branch-review-gate-at-f1c73a1-two-findings-a-regression-caught-in-the-fix-round-itself-m1-jws-check-33---39) |
| 2026-09-01 | User validation run on the uncommitted `camara/v2-rescope` tree at tip `64f8c26`: all seven v2 check suites green (20/20, 33/33, 10/10, 26/26, 42/42, 67/67, 47/47), every one exit 0 — supersedes the voided `8a454c9` nine-suite record | active | [findings.md](../logs/findings.md#2026-09-01--user-validation-run-at-the-uncommitted-camarav2-rescope-tree-all-seven-v2-suites-green-superseding-the-voided-8a454c9-record) |
| 2026-08-31 | Live re-verification vs canonical CAMARA YAML: SimSwap age-band retracted (v2.1.0 has no `/retrieve-age-band`), kyc-match score claim refuted, Commonalities notification-signing precedent found; two candidate no-gos proposed | active | [findings.md](../logs/findings.md#2026-08-31--live-re-verification-against-canonical-camara-yaml-simswap-age-band-retracted-kyc-match-score-refuted-commonalities-notification-signing-precedent-found) |
| 2026-08-31 | kyc-match threshold DECIDED (user's call): operator publishes one threshold, applies it itself — no bisection, no hill-climbing, no new request field; supersedes the `numberMatch` menu for kyc-match only | active | [findings.md](../logs/findings.md#2026-08-31--live-re-verification-against-canonical-camara-yaml-simswap-age-band-retracted-kyc-match-score-refuted-commonalities-notification-signing-precedent-found) |
| 2026-08-31 | Swap-recency bucket set DECIDED (user's call): 30/60/90 days (720/1440/2160h), all under the 2400h cap — implementation deferred to V2-M2 | active | [findings.md](../logs/findings.md#2026-08-31--live-re-verification-against-canonical-camara-yaml-simswap-age-band-retracted-kyc-match-score-refuted-commonalities-notification-signing-precedent-found) |
| 2026-08-31 | Blind-hub scope DECIDED (main session, on the user's delegation): file 2.1/2.2/2.4 only, hold 2.3 for a separate companion filing — supersedes the earlier JWE-riding-along suggestion | active | [findings.md](../logs/findings.md#2026-08-31--live-re-verification-against-canonical-camara-yaml-simswap-age-band-retracted-kyc-match-score-refuted-commonalities-notification-signing-precedent-found) |
| 2026-08-31 | No-gos 17 and 18 CONFIRMED by the user (were candidate) | active | [findings.md](../logs/findings.md#2026-08-31--live-re-verification-against-canonical-camara-yaml-simswap-age-band-retracted-kyc-match-score-refuted-commonalities-notification-signing-precedent-found) |
| 2026-08-31 | Fix round: V2-M1-JWS reserved-claim clobber closed (mutation-proven); 3 items deferred and documented; orphaned-reference sweep (CLAUDE.md repo map, demo.mjs "profile rule 4", m4-facts-mock.mjs spec citation, v2 docs identifier-omission reversal) | active | [findings.md](../logs/findings.md#2026-08-31--v2-m1-jws-fix-round-reserved-claim-clobber-closed-three-items-deferred-and-documented) |
| 2026-08-31 | CAMARA v2 drafted as a Commonalities Scope Enhancement (agent-run, user review pending) | active | [findings.md](../logs/findings.md#2026-08-31--camara-v2-drafted-as-a-commonalities-scope-enhancement-agent-run-user-review-pending) |
| 2026-08-31 | CAMARA feedback and rescoping: Scope Enhancement on Commonalities, use case 2 dropped, layout option B | active | [findings.md](../logs/findings.md#2026-08-31--camara-feedback-on-330331-profile-framing-rejected-use-case-2-charter-excluded-signing-layer-routed-to-commonalities-tenure-api-overlap-missed-by-the-filed-no-overlap-declaration) |
| 2026-08-31 | Draft renamed via replacement: `draft-hamr-...-00` posted, `draft-hassan-...-00` now Replaced | active | [findings.md](../logs/findings.md#2026-08-31--draft-renamed-via-replacement-draft-hamr-oauth-agent-delegation-00-posted-draft-hassan-oauth-agent-delegation-00-now-replaced) |
| 2026-08-31 | IETF draft-00 SUBMITTED — individual, NOT adopted, no formal standing | active | [findings.md](../logs/findings.md#2026-08-31--scope-made-mechanically-decidable-test-vectors-with-a-negative-control-two-cross-repo-handovers-closed) |
| 2026-08-31 | Scope made mechanically decidable; test vectors + negative control; 2 cross-repo handovers closed | active | [findings.md](../logs/findings.md#2026-08-31--scope-made-mechanically-decidable-test-vectors-with-a-negative-control-two-cross-repo-handovers-closed) |
| 2026-08-30 | IETF draft-00 written and VALIDATED (not submitted); RFC 9421 has no delegation vocabulary; 2 ZK attributions corrected | active | [findings.md](../logs/findings.md#2026-08-2930--ietf-draft-00-written-and-validated-rfc-9421-has-no-delegation-vocabulary-two-zk-attributions-corrected) |
| 2026-08-25 | Fold-in-vs-distinguish resolved as HYBRID (klrc-aiagent-auth-03 read) | active | [findings.md](../logs/findings.md#2026-08-25--open-decision-from-the-entry-below-closed-fold-in-versus-distinguish-resolved-as-hybrid-after-a-full-read-of-draft-klrc-aiagent-auth-03-raw-text) |
| 2026-08-25 | AAIF dropped; agent arm re-homed to IETF; no-go 12 retired | active | [findings.md](../logs/findings.md#2026-08-25--submission-strategy-shift-aaif-dropped-agent-arm-re-homed-to-ietf-no-go-12-retired-api-family-owner-decided) |
| 2026-08-18 | Full user validation run, uncommitted tree — BOTH GATES MET | active | [findings.md](../logs/findings.md#2026-08-18--user-ran-the-full-validation-suite-on-their-own-machine-against-the-current-uncommitted-tree-the-tree-the-entries-below-describe-every-suite-clean-zero-fail-zero-typeerror-zero-error-lines-in-either-log-both-gates-met-on-this-tree) |
| 2026-08-18 | code-review --fix on fix round below (agent-run, NOT user-validated) | superseded | [findings.md](../logs/findings.md#2026-08-18--code-review-medium---fix-round-on-the-fix-round-below-agent-run-not-user-validated--g1-and-g2-stay-re-openedpending-at-the-new-counts) |
| 2026-08-18 | Fix round on 5 items at `bb0b52f` COMPLETE (agent-run, not user-validated) | superseded | [findings.md](../logs/findings.md#2026-08-18--fix-round-on-the-five-open-items-recorded-at-bb0b52f-now-complete-agent-run-not-yet-user-validated--g1-and-g2-stay-re-openedpending) |
| 2026-08-18 | Full user validation run on PRIOR tree `bb0b52f` — BOTH GATES MET (does not carry forward) | active | [findings.md](../logs/findings.md#2026-08-18--user-ran-the-full-validation-suite-on-their-own-machine-against-the-current-uncommitted-working-tree-this-record-applies-to-that-prior-tree-at-bb0b52f-only--it-does-not-carry-forward-to-the-fix-round-in-the-entry-above-which-changed-executable-code-both-gates-cover-every-suite-clean-zero-fail-zero-typeerror-zero-error-lines-in-either-log-both-gates-met-on-this-tree) |
| 2026-08-18 | Fixes `m4-check.mjs` case 42 — pinned spelling not behaviour (agent-run, not user-validated) | superseded | [findings.md](../logs/findings.md#2026-08-18--fixes-m4-checkmjs-case-42-itself-it-pinned-the-guards-spelling-not-its-behaviour-agent-run-not-yet-user-validated) |
| 2026-08-18 | Finishes axis-signal unification, all 6 axes (agent-run, not user-validated) | superseded | [findings.md](../logs/findings.md#2026-08-18--finishes-the-axis-signal-unification-the-prior-entry-started-agent-run-not-yet-user-validated-all-six-operator-axes-now-gate-on-predicatesaxesneedxxx-closing-the-two-the-prior-round-left-on-the-old-per-axis-pattern) |
| 2026-08-18 | Closes roaming/reachability unconditional-read item (agent-run, not user-validated) | active | [findings.md](../logs/findings.md#2026-08-18--closes-the-roamingreachability-unconditional-read-open-design-item-agent-run-not-yet-user-validated-both-axes-are-now-conditional-on-getfacts-gated-on-a-factquery-carried-needroaming-needreachability-signal--the-same-pattern-the-simdevice-axes-already-used) |
| 2026-08-18 | Full user validation run at `4446517`/`c921508` — BOTH GATES MET, same commit | active | [findings.md](../logs/findings.md#2026-08-18--user-ran-the-full-validation-suite-on-their-own-machine-at-4446517c921508-log-timestamped-0816-every-suite-clean-zero-fail-zero-typeerror-zero-error-lines-in-the-entire-log-both-gates-met-at-4446517-for-the-first-time-at-the-same-commit) |
| 2026-08-18 | 2nd code-review --fix: cross-requester sealing fixed (m6 45→46); G1/G2 pending | superseded | [findings.md](../logs/findings.md#2026-08-18--second-code-review-medium---fix-round-cross-requester-sealing-fixed-m6-45--46-spec-closure--g1-and-g2-were-pending-at-4446517-until-the-full-user-run-above) |
| 2026-08-18 | code-review --fix + /security: 6 fixes; G1 AND G2 RE-OPENED (PENDING) at `9b04854` | superseded | [findings.md](../logs/findings.md#2026-08-18--code-review-medium---fix-round--security-6-fixes-1-user-approved-behaviour-change-m3-25--26-m5-58--60-g1-and-g2-both-re-opened-pending-at-9b04854) |
| 2026-08-18 | LIVE Orange run 32/33 caught vacuous control; fixed, RE-RUN 33/33 (USER-RUN, `3276ed0`) | active | [findings.md](../logs/findings.md#2026-08-18--a-live-orange-run-at-3233-caught-a-vacuous-negative-control-fixed-and-then-re-run-live-at-3333-user-run-tip-3276ed0) |
| 2026-08-17 | LIVE convergence probe (user-run) settled Admin `location` write shape | active | [findings.md](../logs/findings.md#2026-08-17--a-throwaway-live-convergence-probe-user-run-990100000099-settled-the-admin-location-write-shape-and-moved-two-other-axes-from-assumed-to-measured-good) |
| 2026-08-17 | Live run exposed grounding failure: `m5-check-live.mjs` untouched by 3→6 round | active | [findings.md](../logs/findings.md#2026-08-17--the-same-live-run-exposed-a-grounding-failure-m5-check-livemjs-was-the-one-file-the-3--6-round-never-touched-11--19-cases) |
| 2026-08-17 | First LIVE run of 3→6 tree corrected Admin `location` write shape (user-measured) | active | [findings.md](../logs/findings.md#2026-08-17--the-first-live-run-of-the-3--6-tree-corrected-the-admin-location-write-shape-measured-by-the-user-agent-has-no-credentials) |
| 2026-08-17 | `numberMatch` BUILT; predicate set now signed SIX (agent-run, user validation PENDING) | active | [findings.md](../logs/findings.md#2026-08-17--numbermatch-built-the-wired-predicate-set-is-now-the-signed-six-agent-run-user-validation-pending) |
| 2026-08-17 | `presentIn` BUILT; predicate set 3→5 (agent-run, user validation PENDING) | active | [findings.md](../logs/findings.md#2026-08-17--presentin-built-the-predicate-set-is-3--5-so-far-this-round-agent-run-user-validation-pending) |
| 2026-08-17 | `deviceSwapAge` BUILT; predicate set 3→4 (agent-run, user validation PENDING) | active | [findings.md](../logs/findings.md#2026-08-17--deviceswapage-built-the-predicate-set-is-3--4-so-far-this-round-agent-run-user-validation-pending) |
| 2026-08-17 | Wired predicate set goes 3→6 (user-signed DESIGN, not yet built) | active | [findings.md](../logs/findings.md#2026-08-17-latest--the-wired-predicate-set-goes-3--6-user-signed-design-not-yet-built) |
| 2026-08-17 | `deviceSwapAge` takes identical shape to `simSwapAge` (user-signed DESIGN) | active | [findings.md](../logs/findings.md#2026-08-17-latest--deviceswapage-takes-the-identical-shape-to-simswapage-user-signed-design) |
| 2026-08-17 | `numberMatch`: threshold off published menu; boolean out, score never wired (user-signed) | active | [findings.md](../logs/findings.md#2026-08-17-latest--numbermatch-the-requester-declares-its-threshold-in-the-question-off-a-published-menu-of-60--70--80--90-and-nothing-else-the-operator-compares-internally-and-answers-a-boolean-the-score-never-crosses-the-wire-user-signed-design) |
| 2026-08-17 | `presentIn`: boolean out, `PARTIAL` REFUSES (user-signed DESIGN) | active | [findings.md](../logs/findings.md#2026-08-17-latest--presentin-boolean-out-and-partial-refuses-user-signed-design) |
| 2026-08-17 | Five rules apply to all six predicates, no exceptions (user-signed DESIGN) | active | [findings.md](../logs/findings.md#2026-08-17-latest--five-rules-apply-to-all-six-predicates-no-exceptions-user-signed-design) |
| 2026-08-17 | Probing oracle: residual walk priced/bounded above this profile (user's stance) | active | [findings.md](../logs/findings.md#2026-08-17-latest--on-the-probing-oracle-generally-the-residual-walk-is-priced-and-bounded-at-the-layer-above-this-profile-users-position-recorded-as-the-projects-stance) |
| 2026-08-17 | `/retrieve-age-band` DOES NOT EXIST on Orange Playground — CLOSED unfavourably | active | [findings.md](../logs/findings.md#2026-08-17-latest--retrieve-age-band-does-not-exist-on-the-orange-playground-the-previous-entrys-unverified-is-now-closed-unfavourably) |
| 2026-08-17 | Exit 2 reserved for backend that COULD NOT RUN; crashed mock run is FAILURE (M6) | active | [findings.md](../logs/findings.md#2026-08-17--exit-2-is-reserved-for-a-backend-that-could-not-run-a-crashed-mock-run-is-a-failure-m6) |
| 2026-08-17 | requester nonce store's unbounded growth DOCUMENTED, not built (M6) | active | [findings.md](../logs/findings.md#2026-08-17--the-requester-nonce-stores-unbounded-growth-is-documented-not-built-m6) |
| 2026-08-17 | Four DEPENDENCY-INJECTION seams, one code path each (M6) | active | [findings.md](../logs/findings.md#2026-08-17--four-dependency-injection-seams-one-code-path-each-m6) |
| 2026-08-17 | Why PoC reads a PRECISE SIM-swap date (M5/M6, documentation only) | active | [findings.md](../logs/findings.md#2026-08-17--why-the-poc-reads-a-precise-sim-swap-date-and-what-that-does-and-does-not-say-m5m6-documentation-only) |
| 2026-08-17 | Predicate thresholds QUANTISED to published menu; repeated-query oracle is honest limit (M6 #1) | active | [findings.md](../logs/findings.md#2026-08-17--predicate-thresholds-are-quantised-to-a-published-menu-m6-decision-1-user-signed-and-the-repeated-query-oracle-is-recorded-as-an-honest-limit) |
| 2026-08-17 | Top-level REQUEST field set is CLOSED (M6) | active | [findings.md](../logs/findings.md#2026-08-17--the-top-level-request-field-set-is-closed-m6) |
| 2026-08-17 | Subscriber number rides INSIDE sealed, signed request (M6, user-signed) | active | [findings.md](../logs/findings.md#2026-08-17--the-subscriber-number-rides-inside-the-sealed-signed-request-m6-user-signed) |
| 2026-08-17 | Spec sketch `Predicate` enum trimmed 7→3 (M6, user-signed) | active | [findings.md](../logs/findings.md#2026-08-17--spec-sketch-predicate-enum-trimmed-7--3-m6-user-signed) |
| 2026-08-17 | M1 exports duplicate-key scanner; duplicate-key requests rejected (M6 #2, user-signed) | active | [findings.md](../logs/findings.md#2026-08-17--m1-exports-its-duplicate-key-scanner-duplicate-key-requests-are-rejected-outright-m6-decision-2-user-signed) |
| 2026-08-17 | M3 fix: `checkFloor` never throws on wire input | active | [findings.md](../logs/findings.md#2026-08-17--m3-fix-point-closed-checkfloor-never-throws-on-wire-input) |
| 2026-08-16 | M4 facts-adapter spec signed off (4 user decisions) | active | [findings.md](../logs/findings.md#2026-08-16--m4-facts-adapter-spec-signed-off-4-user-decisions) |
| 2026-08-15 | Versioning scheme corrected (user-decided) | active | [findings.md](../logs/findings.md#2026-08-15--versioning-scheme-corrected-user-decided) |
| 2026-08-15 | M3 floor-gate spec signed off (3 user decisions) | active | [findings.md](../logs/findings.md#2026-08-15--m3-floor-gate-spec-signed-off-3-user-decisions) |
| 2026-08-15 | Both v0.0.3 security Mediums closed now (user-decided) | active | [findings.md](../logs/findings.md#2026-08-15--both-v003-security-mediums-closed-now-user-decided-fix-both-now) |
| 2026-08-15 | Decisions round after M2 gate (all user-decided) | active | [findings.md](../logs/findings.md#2026-08-15--decisions-round-after-the-m2-gate-all-user-decided) |
| 2026-08-15 | M2 envelope shape settled | active | [findings.md](../logs/findings.md#2026-08-15--m2-envelope-shape-settled) |
| 2026-08-15 | M1 built under the ladder; verifier shape settled | active | [findings.md](../logs/findings.md#2026-08-15--m1-built-under-the-ladder-verifier-shape-settled) |
| 2026-08-15 | `findings.md` created (user-ordered) | active | [findings.md](../logs/findings.md#2026-08-15--findingsmd-created-user-ordered) |
| 2026-08-15 | PoC build ROLLED BACK to G0; module ladder made binding | active | [findings.md](../logs/findings.md#2026-08-15--poc-build-rolled-back-to-g0-module-ladder-made-binding-44) |
| 2026-08-14 | Consolidation (this PRD) | active | [findings.md](../logs/findings.md#2026-08-14--consolidation-this-prd) |
| 2026-08-14 | Template re-grounded | active | [findings.md](../logs/findings.md#2026-08-14--template-re-grounded) |
| 2026-08-14 | Core standard = attested windowed disclosure | active | [findings.md](../logs/findings.md#2026-08-14-earlier--core-standard--attested-windowed-disclosure) |
| 2026-08-14 | Two modes; Mode A ships first | active | [findings.md](../logs/findings.md#2026-08-14-earlier--two-modes-mode-a-ships-first) |
| 2026-08-14 | Horizontal profile, not a new vertical API | active | [findings.md](../logs/findings.md#2026-08-14-earlier--horizontal-profile-not-a-new-vertical-api) |
| 2026-08-14 | Two tracks, one seam | active | [findings.md](../logs/findings.md#2026-08-14-earlier--two-tracks-one-seam) |
| 2026-08-14 | Agent-grade floor | active | [findings.md](../logs/findings.md#2026-08-14-earlier--agent-grade-floor) |
| 2026-08-14 | Name: justabit; repo-first, not npm-first | active | [findings.md](../logs/findings.md#2026-08-14-earlier--name-justabit-repo-first-not-npm-first) |

## 10. AGENT_RULES conformance (the caveat, stated)

This repo follows `.claude/remember/AGENT_RULES.md` with one declared
adaptation: **the product is documents; the only code is a small PoC that
must stay shippable/runnable in its simplest form.** Concretely:

- **Applies unchanged:** spec-before-build (this PRD), POC-first aimed at the
  riskiest assumption (§4.4), prove-don't-assert (assertions must show the
  negative), no secrets in the tree, dependency hierarchy (zero deps),
  surgical changes, no papering over (honest limits stay in the text).
- **Merge/release gates:** nothing merges blind — every merge goes through
  code review plus the release flow (`/code-review`; `/security` on anything
  touching credentials or untrusted input; `/ship` pre-release). Outward
  submissions additionally re-verify every grounded claim (no-go 9).
- **Adapted:** the Testing Trophy does not govern prose — a proposal's "test
  suite" is (a) grounded-claim re-verification before every submission and
  (b) WG scrutiny; retractions are the regression fixes. The PoC gets
  assertion-style self-checks in the demo itself (exit code is the test);
  a separate test pyramid would be heavier than the artifact it tests.
- **Unchanged even for the PoC:** it is never shipped as a product (§5.7),
  and a real secret never enters the tree even in a spike.
