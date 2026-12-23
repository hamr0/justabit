# Change plan for draft-hamr-oauth-agent-delegation-05

Status: outline and rule changes APPROVED by the user, 2026-12-23. The
section text is not written; each section goes to the user before it is
spliced.

Base: posted -04, `ietf/v5/docs/draft-hamr-oauth-agent-delegation-04.xml`
(frozen). Work copy: `ietf/v6/docs/draft-hamr-oauth-agent-delegation-05.xml`.

Goal: simplify and tighten the scope. About a third fewer words than -04
(about 11,000) is a goal, not a gate.

## The idea in one sentence
For each job, an agent gets a signed grant that says what it may do (r, w or x, open or counted), until when, and, where needed, who stands behind it. Each child agent gets the same or less.

## Section 1, Introduction (proposed text)

An automated agent can act faster than a person can notice or correct. A language model can also go past what the person asked: a person asks an agent to search for a flight, and the agent books one that cannot be refunded. An instruction to the model is a request, not a limit.

The aim of this document is to slow down unattended automation where it can do harm, with an accountable person or organization behind it, and to leave the rest alone. It is not to block agents, and it is not to identify people.

This document defines a chain of signed links, carried in one HTTP header field. A link is written for one job, says what the agent may do, and expires. An agent can pass work to another agent only with the same authority or less.

A floor is the minimum that a request has to meet. It has two parts. The action floor sets which calls are allowed: r (reads), w (changes that can be set back), and x (calls that cannot be undone), each with an optional count. The person floor names the checks that an Attestation Issuer has to answer about the person or organization behind the agent, with a signed yes or no and never the data behind it. A floor starts broad and can always be tightened, never loosened. The same mechanism therefore fits a simple personal automation, a business process, and a regulated transaction.

Authentication is the default: every request that carries a chain is signed (RFC 9421), and the verifier checks that signature. Authorization is added as needed: an r call can be made with or without a chain, a w call can need one where the service or the owner wants it, and an x call is where a chain matters most. It can start with a human act, expire soon, and carry a count. A link that names no class allows only r.

Who may be an Attestation Issuer, how a chain is traced to a person, and who may ask, is for each jurisdiction. Rules on agent identity, sometimes called "know your agent", are still forming and are expected to mature. This document leaves room for them and does not depend on them.

An agent can act through many doors: a shell, files, a browser, a network connection, or an API. This document covers the API calls that a verifier sees, and the agents that make them. The verifier refuses a call outside the floor whatever the reason for it. Calls that do not reach a verifier are out of scope.

## Sections

| New | Content | From -04 | Mail promises |
|---|---|---|---|
| 1 Introduction | Text above | 1, 3 | paragraph on when to use it; authentication required here, defined elsewhere |
| 2 Terms | Fewer terms; issuer open by jurisdiction | 2 | Jonghak |
| 3 The chain | Header, RFC 9421 use, scope, narrowing rules | 4 to 7 | |
| 4 Floors | One rule: tighten only. Action floor, person floor, counts, chain identifier, revoked flag | 8 to 10 | Sai, Thomas, Daniel, grant identifier |
| 5 The class of a call | Trusted menu, else HTTP method; publication; MCP hints | 9.2 to 9.5 | |
| 6 The signed answer | Yes, no, or refusal; nonce; expiry | 11 | |
| 7 Where the verifier sits | Role, check per path, bypass test | 9.6 | |
| 8 Verification steps | Same steps, new floor rules; jurisdiction rules at the trust source | 13 | Jonghak |
| 9 Related work | Layers in one paragraph; receipts can carry the chain identifier | 3, 15 | Daniel, Thomas, Jonghak |
| 10 Implementation status | PoC, rwxmap and rwxlite results with limits, bareguard | 16 | |
| 11 Security, 12 Privacy, 13 IANA | Shorter; QUERY added; no revocation protocol | 14, 17, 18 | Sai |
| A Issuers | Mobile operator, 8een, zkagent, accredited CA or QTSP, harness experience | A | Jonghak |
| B Test vectors | V4 rewritten for named checks; concurrent case added | B | Sai |
| C Changes since -04 | One list | | |

## Rule changes
1. No class in a link means r. x is open only when the link says x.
2. The person floor is a set of named checks. A child can add a check, never remove one. The duration and age axes go; SIM tenure, SIM swap and age become examples in Appendix A.
3. classSource goes. A trusted menu decides if there is one, else the HTTP method.
4. The service that receives the call sets the base floor, not the Attestation Issuer.

## Corrections that follow
- Abstract, Section 1 and Section 17 of -04 say there is no revocation; the local revoked flag makes that too strong. Say "no revocation protocol".
- Section 17 of -04, "too loose for GET", leaves out QUERY.
- The floor code (`ietf/v4/poc`, 26 cases) tests the old axes. Implementation Status says so, or the code is updated first.
- Read the rest of the OAuth list thread on the grant identifier before writing that text (8 of about 40 messages read on 2026-12-22).
- Re-check the version of every cited draft, and the CAMARA status in Appendix A.

## Kept on purpose
The verifier role, the check per path and the bypass test (agreed with Sangam Das and Jijie Wei); the MCP and WebMCP hints; the rwxmap and rwxlite figures with their limits; the honest limits in Security and Privacy.
