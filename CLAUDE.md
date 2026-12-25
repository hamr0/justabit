# CLAUDE.md — agent doctrine for justabit

Repo-only; for whoever is *building* this. Adopters read `README.md` and
`camara/v1/docs/camara-attested-windowed-disclosure.md` (v1, as filed;
v2 frozen under `camara/v2/docs/`; the v3 spec at `docs/product/camara-v3-spec.md`).

This is a **standards repo**, not a software product. The deliverable is text
that survives working-group scrutiny; the PoC exists to make the text
undeniable. Optimize for the reader in a CAMARA/IETF meeting, not for elegance.

## The one invariant

**A profile-mode response is a signed boolean bound to the verifier's nonce
with an expiry — never the underlying raw value.** If a change lets a
timestamp, country, number, or address reach the requester in profile mode,
the change is wrong, however useful. Bands are a declared, transitional
exception (profile rule 7), not a loophole.

## Claims discipline (most-litigated)

- **Mode A is "attested windowed disclosure" and must NEVER be described as
  zero-knowledge** — not in docs, commits, descriptions, topics, or talks.
  ZK language is reserved for Mode B (holder presentment). Inherited from
  zkagent: *the name may be aspirational; the claims may not.*
- **Floors are monotone.** Downstream parties tighten; nothing ever loosens or
  silently widens a window. Widening is an explicit, distinct, consent-visible
  operation (profile rule 8).
- **The hub stays blind.** The aggregator meters and bills; it must never be
  able to read identifiers, predicates, or answers. A readable middle layer
  holds the structural option to accumulate and monetize what it can see, so
  the design removes the capability rather than trusting restraint. Any design
  that "just lets the hub cache/inspect for efficiency" is wrong. (The
  historical "A2P decayed / aggregators monetized subscriber data" framing was
  RETRACTED 2026-08-28 as ungrounded — see `docs/logs/findings.md` — do not
  reintroduce it.)
- **Honest limits stay in the text.** Economic scarcity ≠ uniqueness; Mode A
  retains the operator query log; the trust directory is a centralization
  point; MNP breaks naive tenure. These are stated on purpose — do not
  "clean them up".
- **Never promise what SIMs can't give**: a SIM is not a principal root
  (farmable); "one accountable human" needs a document-rooted layer above.
  Consumer-agent floor (voice+data) and machine-agent profile (M2M) must not
  be conflated.

## Grounding discipline (from 8een's evidence practice)

Every claim about CAMARA/GSMA/IETF state is pinned to a source — spec YAML,
repo, or dated page — and re-verified before any submission. Current verified
baseline (2026-11-23, CAMARA Sync26): SimSwap r4.3 v2.2.0 (`/check`,
`/retrieve-date`), DeviceSwap r4.3 v1.1.0, NumberVerification r4.2 v2.1.1
(`/verify` requires an identifier; `/device-phone-number` takes no request
body and derives the line from the 3-legged token; tokens single use, at
most 300 s), kyc-match r2.3 v1.0.0, kyc-fill-in r2.3 v0.5.0,
kyc-age-verification r2.3 v0.3.0 (Sandbox), Tenure r3.4 v0.3.0. The age
band left SimSwap before r4.1 and is now the Sandbox repository
SimSwapTimeFrame, with no API definition yet. **UPDATED (2026-11-23):**
the baseline before this date was SimSwap v2.1.0, NumberVerification
v2.1.0, kyc-match r1.2 v0.4.0, kyc-fill-in r1.3 v0.4.1,
kyc-age-verification r1.3 v0.2.1 — see `docs/logs/findings.md`
2026-11-23. **RETRACTED (2026-08-31):** the baseline previously
listed `/retrieve-age-band` as part of SimSwap v2.1.0. VERIFIED FALSE
against every tagged release (r3.3/r3.2 both `info.version: 2.1.0`, r3.1
`2.1.0-rc.2`, r2.2 `2.0.0`) — none of them carry `/retrieve-age-band`; it
exists only on unreleased branch `main` (`info.version: wip`). Any
reference to `/retrieve-age-band` must say "unreleased, `main` only," not
"v2.1.0." (Since 2026-11-23 it is not on `main` either: say "moved to the
SimSwapTimeFrame Sandbox, no definition yet.") If a claim dies on re-verification, retract it visibly —
retractions build WG credibility.

**No orphaned references.** Retracting a claim, renaming/moving a file,
dropping a term, or changing a heading is not done until the whole repo is
swept for the old term/path and every hit is classified — corrected, or
kept on purpose as dated history. Sweep: docs/code, generated indexes,
GitHub repo metadata (description/topics), empty directories (invisible to
git diff/status), and internal anchors (a changed heading changes its
slug). Evidence: `docs/logs/findings.md` (2026-08-28).

## Strategy invariants

- **Profile first, API second.** The ask to CAMARA is "finish what Sync26
  started": Tenure's operator threshold date R and kyc-age-verification's
  `400 OUT_OF_RANGE` already refuse what the operator does not allow, and
  `GET /device-phone-number` already takes no request body. Claim only
  what is missing — the signed answer, a published menu, tighten-only,
  ranges on open values (`docs/product/camara-v3-spec.md` §3) — never "approve my API",
  and never claim as new what a release already does. CarrierAttestation as a
  new case exists only for what no existing API covers (agent floors, Mode B).
- **Two tracks, one seam.** CAMARA = operator/attestation side; IETF
  (OAuth WG) = agent/delegation side; they meet at the RFC 9421 header.
  Each cites the other; neither depends on the other's approval. Keep
  submission docs standards-neutral — zkagent/8een are cited as *one
  implementation* of the principal layer, never as dependencies.
- **Mode A ships first** because it preserves per-query billing and the
  aggregator revenue share — the commercial rail is the adoption wedge.
  Do not let Mode B enthusiasm leak scope into Mode A.

## Process facts that gate the work

- CAMARA: proposals freeze after 6+ weeks GitHub inactivity or 3 missed WG
  meetings. Sustained presence is part of the deliverable.
- Author is independent (no member company). **RETRACTED (v0.6.0, no-go 12
  retired):** this line previously read "Supporters must be recruited before
  the APIBacklog PR, not after." That was verified FALSE as a CAMARA
  requirement — the template's own Supporters field is filled by the
  Working Group during evaluation, downstream of filing — and was the
  author's own risk-management judgement, not a process fact. Corrected
  position: file first, network later.
- PoC targets Orange Network APIs Playground (free, instant; +990 test
  numbers, scriptable backstories). Blocked on account credentials.

## Where the reasoning lives

prd.md is the contract: it states what is true NOW — requirements, sequence,
no-go list. The why — reasoned decisions and course-change rationale — lives
in `docs/logs/findings.md`; prd.md §9 is an index into that log, not a
rationale store.

```
docs/product/      prd.md — THE contract: requirements, sequence, no-go list.
                   camara-attested-windowed-disclosure.md — stub: file moved on
                   2026-08-31, kept because filed APIBacklog issue #330/PR #331
                   link to this path and GitHub does not redirect
                   camara-v3-spec.md — the CAMARA v3 spec, opened 2026-11-23 on
                   the Sync26 releases: cites what CAMARA already does, proposes
                   only the gap (signed answer, published menu, tighten-only,
                   ranges); first case Tenure + SimSwap /check, signed; not
                   filed. camara/v3/ gets records and filing text as they
                   arrive; camara/v3/poc holds the v3 code
docs/logs/         findings.md — dated EVIDENCE + DECISION log: evidence is what was
                   RUN and OBSERVED, decisions are reasoned course changes with the why
docs/archive/      aaif-agent-auth.md — SUPERSEDED 2026-08-25, retained as a dated
                   record only
camara/v1/docs/    frozen record of what was actually filed 2026-08-28
                   (camara-attested-windowed-disclosure.md, camara-filing-issue.md,
                   camara-filing-template.md) plus the 2026-08-31 reviewer feedback
camara/v1/poc/     Mode A demo: mock backend default, Orange adapter swappable;
                   four assertions (each with its negative), Node zero-dep, PRD §4
camara/v1/spec/    carrier-attestation.yaml — illustrative OpenAPI sketch, not normative
camara/v2/docs/    FROZEN 2026-11-23: the record of the Commonalities #705 round
                   (rescoped per the 2026-08-31 feedback; #705 filed 2026-09-01;
                   review received 2026-11-23) with all its correspondence
camara/v2/poc/     v1 M1-M6/demo copied unchanged 2026-08-31 (still what M2/M6/
                   demo run on) PLUS a new JWS attestation core built the same
                   day (m1-jws.mjs, m1-jws-check.mjs) — caller migration moved to
                   V3-M4 (2026-11-23)
camara/v2/spec/    working copy of camara/v1/spec/, rewritten 2026-08-31 for the
                   JWS envelope (renamed schemas, required phoneNumber, replaces
                   the old {claims,sig} shape) — 215 -> 319 lines, not unchanged;
                   FROZEN 2026-11-23 with camara/v2/docs and camara/v2/poc
camara/v3/README.md the v3 readout: the idea, the wire, the menu, the
                   verifier steps, what the PoC contains and supports, limits,
                   open items and status (2026-11-25); a guide, not the spec
camara/v3/docs/    correspondence records of the v3 round, filed verbatim
                   as posted: Governance#220, the 2026-11-26 #705 update and
                   the SimSwapTimeFrame#4 note (2026-11-26)
camara/v3/poc/     copied unchanged from camara/v2/poc on 2026-11-23 (a4283fb),
                   then diverged at V3-M1: m1-jws.mjs, m1-jws-check.mjs and
                   README.md (signed `api` claim, TENURE_CHECK,
                   attachAttestation); V3-M2 changed m1-jws.mjs again (signs the
                   menu `entry` only, refusals name their API) and added
                   menu.mjs, menu.json and menu-check.mjs; V3-M2b replaced
                   m2-envelope.mjs with a JWE envelope (RSA-OAEP-256 + A256GCM,
                   padded to one fixed 1024 B size) and changed m2-check.mjs,
                   m6-check.mjs, m1-jws-check.mjs and demo.mjs; V3-M3 changed
                   verifyAnswer (equal or stricter entry); V3-M4 added
                   operatorAnswer to menu.mjs and first-case.mjs; the other
                   modules are still the v2 code, with only their run-line
                   paths changed to camara/v3/poc
camara/v3/spec/    carrier-attestation.yaml — illustrative OpenAPI sketch of
                   the v3 signed answer on Sync26 SimSwap /check and Tenure
                   /check-tenure (2026-11-25), not normative; sketch-check.py
                   checks it against the v3 PoC
ietf/v1/docs/      frozen record of draft-hamr-oauth-agent-delegation-00 as
                   posted 2026-08-31 (agent/delegation side, OAuth WG target);
                   ietf-agent-delegation.md is the companion prose proposal
ietf/v1/poc/       the actionClass floor axis spike (M7) -00 was validated
                   against; copied unchanged into v2, never edit this copy
ietf/v2/docs/      FROZEN record of -01, SUBMITTED and posted 2026-09-02,
                   expires 2027-03-06: all four items and Appendix A
                   direction 4 drafted; two review rounds run and their
                   findings fixed; the PoC catch-up done; byte-identical to
                   the posted bytes
ietf/v2/poc/       FROZEN -01 record: DIVERGED from the frozen v1 copy at
                   the time -01 was drafted (m7-actionclass.mjs and
                   m7-check.mjs carry the -01 text's rules — verifier-
                   derived chain identifier, path-template menu matching,
                   origin binding, the link-to-link omitted-axis rule), 40
                   cases against v1's 24 — v1 stays frozen as the -00
                   record; spike-a/ holds the catalogue-survey dataset
                   (specs/ omitted, reproducible from its SHA column),
                   moved in 2026-09-01; copied unchanged into v3
ietf/v3/docs/      FROZEN record of -02, SUBMITTED and posted
                   2026-09-20, expires 23 March 2027 (Datatracker:
                   2027-03-24): Verifier Placement rewrite (boundary as
                   a role, per effect-capable path, plus the system-wide
                   closure/anti-bypass invariant) done, then reduced
                   2592 -> 1695 lines per reduction-plan-02.md, all 28
                   plan rows closed 2026-09-18; byte-identical to the
                   posted bytes
ietf/v3/poc/       DIVERGED from the frozen v2 copy on 2026-09-06: added
                   `m7-check.mjs` cases 41-43 for -02 Verifier Placement
                   (40 -> 43, all passing) and updated both README.md
                   files to document it; `m3-check.mjs` and spike-a/
                   stay unchanged; copied unchanged into v4
ietf/v4/docs/      FROZEN record of -03, SUBMITTED and posted
                   2026-10-22 (Datatracker submission 170776, 37 pages,
                   13022 words; expires 25 April 2027, per the
                   posted text): opened 2026-10-22 as the
                   posted -02 with only the revision stamps changed,
                   then r/w/x redefined to the chmod reading (r reads
                   and changes nothing; w changes something a later
                   call can set back; x cannot be undone) and DELETE
                   defaulted to x; change-plan-03.md is the approved
                   plan; the -03 XML is byte-identical to the posted
                   bytes; correspondence records filed after posting
                   (EAGF 2026-10-25, OAuth WG post 2026-10-28) sit
                   beside it
ietf/v4/poc/       copied unchanged from v3 on 2026-10-22, no code
                   changed: -03 cites its floor suite (m3, 26 cases)
                   with camara/v2/poc's attestation core as the
                   agent-auth proof-of-concept; the action-class
                   suite (m7) still carries -02's rules and -03 no
                   longer cites it (user decision 2026-10-22)
ietf/v5/docs/      FROZEN record of -04, SUBMITTED and posted
                   2026-11-15 (Datatracker submission 172386, 38
                   pages, 13600 words; expires 19 May 2027, per the
                   posted text; posted before /branch-review, which
                   is still owed): opened 2026-11-09 as the
                   posted -03 with only the revision stamps changed,
                   then x broadened to the rwxmap D137 test (a later
                   call cannot put things back; granting or widening
                   access is x), QUERY defaults to r, and the rwxmap
                   0.11.0 + rwxlite 0.3.1 figures from exam #6 (1588
                   calls, five APIs); change-plan-04.md is the approved
                   plan; the -04 XML is byte-identical to the posted
                   bytes; no poc/ copy: -04 still cites ietf/v4/poc
ietf/v6/docs/      FROZEN record of -05, SUBMITTED and posted
                   2026-12-25 (Datatracker submission 174973, 28
                   pages, 9456 words; expires 28 June 2027, per the
                   posted text): opened 2026-12-23 as the posted -04
                   with only the revision stamps changed;
                   change-plan-05.md is the approved plan (simplified
                   scope, four rule changes); the -05 XML is
                   byte-identical to the posted bytes;
                   correspondence records filed after posting
                   (OAuth WG post and the order 42 thread, 2026-12-25) sit
                   beside it
ietf/v6/poc/       FROZEN with -05: the -05 test program, verifier.mjs and
                   verifier-check.mjs (241 cases, 113 mutants,
                   2026-12-25); new code, not a copy of v4; -05
                   cites it, with camara/v2/poc
.claude/           local session context (gitignored — never publish)
```
<!-- DEV_RULES:START -->
## Dev Rules

**Spec first.** Interview for the decision, not the task. Ask in batched rounds — only questions whose prerequisites are settled, each with your recommended answer; look up facts yourself, ask me only the choices that are mine. Pin module 0, ask what is out of scope, write a PRD (problem, go/no-go, out of scope, modules, open questions). One round is not an interview; never build on an assumed prerequisite.

**Reuse before you add.** Before adding a function, class, file, or dependency, search for the one that already does it, and report what you reused. A near-duplicate needs a stated reason the original couldn't be extended. One thing, one name, repo-wide.

**Don't patch a patch.** A third fix on the same spot means the design is wrong — stop and propose the redesign. A new layer must hide more than its interface costs; otherwise inline it.

**POC first, one module at a time.** Aim each POC at its riskiest assumption (module 0 = go/no-go); the test must be able to fail. Prove, don't assert — measure anything you call cheap or fast. No fitting to pass. Gates (/self-review, /branch-review, /release) run the full suite; coding runs targeted tests only — a gate skips the run and cites the last proof when only docs changed since. A module works alone, then connects to what's built, before the next starts. Never ship the POC.

**No dependencies by default.** Start with the language itself, then its standard library. Add an outside package only when the standard library can't do it in under 100 lines, and say why. Outside packages must be maintained, lightweight, widely used and open-source — no vendor lock-in. Security code (crypto, auth, sanitizing) always uses a vetted library.

**Simple > clever.** Fewer moving parts, fewer deps, less config; readable by a junior beats elegant. Call out overcomplication before building. Express over NestJS, Flask over Django, unless the project needs the framework.

**Every line earns its place.** If you can't say what breaks when it's deleted, delete it. No speculative code, no abstraction for one use case.

**One writer per piece of state.** One function assigns each field; everything else calls it. Grep who writes it before you write it — and if a write can land from a callback, thread, or lifecycle, the reader must tell stale from fresh.

**Surgical changes only.** Touch what the task requires; match existing style. Dead code, nits, bugs you pass: if it's inside or affects the code you're already changing and the fix changes no behavior, fix it and say so — otherwise report it and say what it costs to leave it. A problem you don't fix goes in the report, never in a comment.

**Responsive web UI is mandatory.** Any web UI must work on mobile by default — fluid layouts, viewport meta, breakpoints, no horizontal scroll. Verify in DevTools device emulation before claiming a UI task is done. POCs exempt; real projects are not.
<!-- DEV_RULES:END -->

<!-- MEMORY:START -->
@.claude/remember/MEMORY.md
<!-- MEMORY:END -->

<!-- AGENT_RULES:START -->
Consult when building something new or adding a feature — a standards guide, not hot
context like MEMORY.md above:
.claude/remember/AGENT_RULES.md
<!-- AGENT_RULES:END -->

<!-- DOCS_INDEX:START -->
Docs map: `docs/index.md` — every doc in this project, with line counts.
Search this corpus instead of reading it whole: `/docs-builder search <query words>`
<!-- DOCS_INDEX:END -->
