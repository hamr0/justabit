# Findings log

Dated, append-only, newest first. `prd.md` states what is true now; this log
states how it got there and why. It holds two kinds of entry, and every
entry carries an explicit label naming which kind it is:

- **EVIDENCE** — something that was RUN and OBSERVED. Never reasoned.
- **DECISION** — a reasoned choice or course change, with the why.

Evidence must never be presented as argument, and argument must never be
presented as evidence. Complements `prd.md` (whose §9 is now only a short
index into this log); this file carries the full rationale and the full
observed record, so nothing gets re-tried or re-argued from memory.

---

## 2026-12-31 — Two verifiers with one shared count: one test vector accepted for -06; full list of changes for -06

**EVIDENCE**

- One OAuth WG list message of 30 December 2026 (Thomas Madaras, 19:41 CET) is added as message 4 to `ietf/v6/docs/oauth-wg-gateway-counts-thread-2026-12-30.md`. The body is taken from the list archive.
- Thomas wrote that the proposed additions address the concerns Thomas raised. Thomas named one case to test: two verifiers admit a request at the same time when only one authorized operation remains. The message asks no question.
- Checked in `-05`: Section 4.3 has the rule ("It MUST check and increase the count in the same step"). Vector V12 sends calls at the same time, but to one verifier. The header of `ietf/v6/poc/verifier-check.mjs` says that a shared count store is not tested.
- Read in the code, not run: `verify(request, config, state)` in `ietf/v6/poc/verifier.mjs` gets its count store as an argument and waits for `state.take`. So two verifiers can share one store with no change to `verifier.mjs`.
- The list archive was read on 2026-12-31. It showed no answer from Kieran Sweeney to the reply of 30 December.

**DECISION**

- The case goes into `-06` as one new vector, V20, in the draft and in the test program (user, 2026-12-31). It is the setup that the new text in Section 11 recommends: verifiers that share one count.
- V20, proposed text:
  - Input: "One link: actionClass x, xBudget 1. Two verifiers share one count. Each gets a different signed x call at the same time."
  - Expected result: "one admitted, one rejected" (Section 4.3).
  - The mistake it finds: "reads the shared count and increases it in two steps".
- In the program, V20 needs two controls. With xBudget 2, both calls are admitted. With a store that reads and increases in two steps, the case must fail. The two calls have different nonces, so that the count rejects the call and not the nonce.
- The test is not written yet. `ietf/v6` is frozen, so the code goes into `ietf/v7`.
- No rule, step or field changes.
- List of changes for `-06`, complete. It replaces the lists in the entries of 2026-12-26 to 2026-12-30.

| # | Where | Change | State |
|---|---|---|---|
| 1 | Section 2.1, after step 6 | Add: "If the broker answers that the outcome is not known, that alone is no reason for the agent to sign the order again." | decided 2026-12-26 |
| 2 | Appendix A, Korea | Replace the sentence with: "In Korea, an accredited CA is required by law to check the identity of each applicant before it issues a certificate. Accreditation is voluntary, and this duty does not apply to a CA without it." | decided 2026-12-28 |
| 3 | Section 11 | Add: "Text from an agent is not authority. What an agent writes about who asked for a call, and why, is context only. It cannot give or widen a grant. The limits come from the verified chain and from the Service's own policy. A Service that needs to know the customer uses the key that signed the root link, not this text." | decided 2026-12-28 |
| 4 | Section 7 | Add: "A gateway in front of a Service protects an effect only if the agent cannot reach that Service in another way. In practice, the gateway holds the credential that the Service accepts, and the agent does not." Point to Section 6 of the WIMSE draft. | decided 2026-12-30 |
| 5 | Section 11 | Add: "Verifiers that share no state do not share their counts. Together they can admit more calls than the link allows. A deployment that needs one total uses one verifier for these calls, or verifiers that share one count." | decided 2026-12-30 |
| 6 | Section 9 | Add: "That draft keeps a server in the path, which holds the credential and the running totals. Here, no issuing server is in the path, and each verifier keeps its own count." | decided 2026-12-30; Kieran Sweeney was asked to correct it, no answer yet |
| 7 | Test vectors appendix and test program | Add V20, above. Remove the shared count store from the "NOT tested" list only as far as V20 tests it. | decided 2026-12-31 |
| 8 | `verifier.mjs` | A signature label that is repeated: use the last value, as RFC 9651 says. | open, for `ietf/v7` |
| 9 | `verifier.mjs` | A signature with one more parameter than Section 3.2 lists is rejected. The draft does not say that it must be. | open, for `ietf/v7` |
| 10 | `verifier.mjs` | Long scope and checks lists are compared in quadratic time. | open, for `ietf/v7` |
| 11 | `verifier.mjs` | A deeply nested link is rejected with an exception, not with a step 1 reason. No case covers it. | open, for `ietf/v7` |

- Work that follows from these changes, when `-06` is written: update the case and mutant figures in Implementation Status from a new run, write the "Changes since -05" appendix last, and check the cited version of `draft-sweeney-wimse-credential-delegation` before the post.
- Dropped or not adopted, do not add again: one run with xBudget 1 in Section 2.1 (2026-12-26), the duty to verify the binding of a named customer (2026-12-28), and the rule that a verifier without the total denies (2026-12-30).
- `-06` is still not opened. It opens on the user's word.

---

## 2026-12-30 — Gateways and counts: three additions accepted for -06 (Sections 7, 9 and 11)

**EVIDENCE**

- Three OAuth WG list messages of 29 and 30 December 2026 are filed in `ietf/v6/docs/oauth-wg-gateway-counts-thread-2026-12-30.md`: two received, one reply sent. The bodies are taken from the list archive. The reply was read back in the archive.
- Kieran Sweeney wrote that a gateway protects an effect only if the agent does not hold a credential that the Service accepts, and that Section 7 should say so. Checked: Section 7 of `-05` says that every path must cross a verifier, but does not name the credential.
- Kieran Sweeney wrote that the limit on counts in Section 4.3 (N verifiers that share no state can admit N times the limit) belongs in Section 11 as well. Checked: Section 11 of `-05` says this for nonces, not for counts.
- Kieran Sweeney asked for a contrast in Section 9. Checked in `draft-sweeney-wimse-credential-delegation-02`: the server holds the credential and makes the call (Section 6.1) and holds the running totals (Section 5.3). Section 5.5 also covers a verifier away from that server, and it denies when it does not hold the total. "At every hop" is therefore too wide.
- Thomas Madaras agrees with both points, and asks to keep the distinction between a copy of a signed request and a new signed request for the same operation. Checked: Section 11 of `-05` has this distinction. Thomas has not yet read Sections 3.2 and 11 again.

**DECISION**

- Three additions go into `-06` (user, 2026-12-30: the reply that promises them was sent as drafted). Text given in the reply:
  - Section 7: "A gateway in front of a Service protects an effect only if the agent cannot reach that Service in another way. In practice, the gateway holds the credential that the Service accepts, and the agent does not." It points to Section 6 of the WIMSE draft.
  - Section 11: "Verifiers that share no state do not share their counts. Together they can admit more calls than the link allows. A deployment that needs one total uses one verifier for these calls, or verifiers that share one count."
  - Section 9: "That draft keeps a server in the path, which holds the credential and the running totals. Here, no issuing server is in the path, and each verifier keeps its own count."
- Not adopted: a rule that a verifier without the total denies. A link does not say how many verifiers there are, so a verifier cannot know if its own count is the total. The deployment knows this.
- No rule, step or field changes, and no new test case.
- List of changes for `-06`, now:
  1. One sentence on an unknown outcome, after step 6 of Section 2.1: decided.
  2. The Korea text in Appendix A: decided.
  3. The paragraph on agent text in Section 11: decided.
  4. The gateway credential in Section 7: decided.
  5. The counts of separate verifiers in Section 11: decided.
  6. The contrast with the WIMSE draft in Section 9: decided.
  7. The fix-ledger items on `ietf/v6/poc/verifier.mjs`: wait for `ietf/v7`.
- Re-check the cited version of the WIMSE draft before `-06` is posted.
- `-06` is still not opened.

---

## 2026-12-28 — Text from an agent is not authority: one paragraph accepted for Section 11 of -06

**EVIDENCE**

- Six OAuth WG list messages of 28 December 2026 are filed in `ietf/v6/docs/oauth-wg-agent-text-thread-2026-12-28.md`: five received, one reply sent. The filed bodies match the list archive (whitespace normalised). The reply was read back in the archive.
- Pavan Kumar Dubasi wrote that the text agents write to each other can lose the original principal while every signature still verifies. Pavan asked for a sentence in the Security Considerations: take the principal and scope only from the chain.
- The study (https://github.com/ascender1729/provenance-handoff-loss, `README.md` and `RESULTS.md`, read 2026-12-28): 480 chains, half without an instruction. The name and identifier survived in 86 of 240 (35.8%) without and 239 of 240 (99.6%) with one instruction. The study was not run here. It measures the name and the identifier, not the limits of the grant (Festus Jejelowo's point).
- Festus Jejelowo wrote that "only from the chain" is too strong, because the root key comes from the verifier's trust source and a broker may not know the customer's name. Festus gave other text, and Pavan accepted it.
- Thomas Madaras supports a clarification that agent content cannot establish or widen authority.
- `-05` already does this but does not say it: step 10 of Section 8 takes the scope from L(n), and Section 3.4 takes the key of L(0) from the trust source.

**DECISION**

- One paragraph goes into Section 11 of `-06` (user, 2026-12-28). Text given in the reply: "Text from an agent is not authority. What an agent writes about who asked for a call, and why, is context only. It cannot give or widen a grant. The limits come from the verified chain and from the Service's own policy. A Service that needs to know the customer uses the key that signed the root link, not this text."
- Left out: Festus's duty to verify the binding of a named customer, because the draft does not identify people.
- How agents pass the purpose of a task stays outside the draft.
- No rule, step or field changes, and no new test case. The core of the draft stays the same (user, 2026-12-28).
- List of changes for `-06`, now:
  1. One sentence on an unknown outcome, after step 6 of Section 2.1: decided.
  2. The Korea text in Appendix A: decided.
  3. The paragraph on agent text in Section 11: decided.
  4. The fix-ledger items on `ietf/v6/poc/verifier.mjs`: wait for `ietf/v7`.
- The run with xBudget 1 stays dropped.
- `-06` is still not opened.

---

## 2026-12-28 — Accredited CAs in Korea: text correction accepted for -06; Thomas Madaras agrees with -05

**EVIDENCE**

- Three OAuth WG list messages of 28 December 2026 are filed in `ietf/v6/docs/oauth-wg-korea-accredited-ca-thread-2026-12-28.md`: two received, one reply sent. The filed bodies match the list archive (whitespace normalised). The reply was read back in the archive.
- Jonghak Na wrote that "some accredited CAs check" in Appendix A is wrong. Every accredited CA must verify the applicant (Article 14 of the Electronic Signature Act). Accreditation is voluntary since the 2020 revision, and Article 14 does not cover a CA without it. The two limits in Appendix A look right to Jonghak.
- Checked at the source on 2026-12-28: the English translation of the Act by the Korea Legislation Research Institute (https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=61441, Act No. 18479, in force 2022-10-20). Article 14: an accredited provider "shall verify the identity of every person who intends to sign up for electronic-signature certification services, as prescribed by Presidential Decree". Article 8(1): a provider "may obtain accreditation". The in-force date follows from the addendum: one year after the promulgation on 2021-10-19.
- NOT checked: the Presidential Decree (the face check and the company check rest on Jonghak's statement), and amendments after 2022.
- Thomas Madaras wrote that the changes in Sections 3.2 and 11 substantially address the concern Thomas raised, and that the limit on counts (Section 4.3) is right to state. The draft should keep the distinction between admission and execution and not grow into a transaction or evidence protocol. Thomas asks for no change.

**DECISION**

- The Korea sentence in Appendix A changes in `-06` (user, 2026-12-28). Text given in the reply: "In Korea, an accredited CA is required by law to check the identity of each applicant before it issues a certificate. Accreditation is voluntary, and this duty does not apply to a CA without it."
- It is a correction of fact in a non-normative appendix. No rule changes, and a check on the person stays optional: a chain needs it only if a link or the base floor names it.
- Changes for `-06` are collected on the local branch `ietf/06-changes`, which stays open (user, 2026-12-28).
- List of changes for `-06`, now:
  1. One sentence on an unknown outcome, after step 6 of Section 2.1: decided.
  2. The Korea text in Appendix A: decided.
  3. The fix-ledger items on `ietf/v6/poc/verifier.mjs`: wait for `ietf/v7`.
- The run with xBudget 1 stays dropped.
- Open: Sai Manjunath Reddy Katha has not answered the question in the `-05` post. The list archive for December 2026 showed no reply on 2026-12-28.

---

## 2026-12-26 — Unknown outcome of order 42: one sentence accepted for -06; -06 waits for more changes

**EVIDENCE**

- Five OAuth WG list messages of 25 and 26 December 2026 are filed in `ietf/v6/docs/oauth-wg-unknown-outcome-thread-2026-12-26.md`: four received, one reply sent. The filed bodies match the list archive (whitespace normalised).
- Iman Schrock tried the handoff case against Section 2.1, step 6 of `-05`. It works for the repeated order. Iman proposed text after step 6 for an unknown outcome.
- Thomas Madaras separated three numbers: calls admitted, submissions to the supplier, and completed effects. Thomas wrote that the clarifications do not necessarily require OAuth to define transaction semantics.
- Festus Jejelowo wrote that the lookup names the delegate and the grant that authorized the read. The broker's submission count stays at one. The verifier's x count stays internal. This agrees with Section 4.3 of `-05`: the verifier MUST NOT disclose the count.
- A new root link gives a new chain identifier (Section 4.5). So a replacement with a new root grant has its own x count. The count of the first grant does not stop it from sending the order again. Only the broker can, by the order number.
- The reply was sent and read back in the list archive. It says "I will consider it for -06". The decision below is firmer than the sent text.

**DECISION**

- The clarification goes into `-06` (user, 2026-12-26): one sentence after step 6 of Section 2.1, in the draft's own words. Text given in the reply: "If the broker answers that the outcome is not known, that alone is no reason for the agent to sign the order again."
- Why: step 6 shows the agent that got no response signing the same order again. It does not say what an unknown outcome means. The sentence adds no rule, because Section 2.1 is non-normative.
- `-06` is not opened now. Changes are collected until there are enough to justify a new version (user, 2026-12-26). `ietf/v7` opens then.
- Order states stay with the service. No citation of another draft is promised.
- List of changes for `-06`:
  1. The sentence above: decided.
  2. One run with xBudget 1 in Section 2.1 (asked by Festus on 2026-12-25): dropped (user, 2026-12-26). Why: the sentence above closes the gap, and a second run makes the example longer. The reply to Festus of 2026-12-25 promised nothing.
  3. The fix-ledger items on `ietf/v6/poc/verifier.mjs`: wait for `ietf/v7`.
  4. The text on accredited CAs in Korea (Appendix A): waiting. The `-05` post asked Jonghak Na if it is right; no answer yet.
- No other change to the draft, the example or the test program is open now.

---

## 2026-12-25 — Handoff trace mail filed; the user's -05 test run confirmed; three older statements corrected

**EVIDENCE**

- Festus Jejelowo sent one more OAuth WG list message on 2026-12-25 (20:41 CET). It is filed in `ietf/v6/docs/oauth-wg-handoff-trace-received-2026-12-25.md`. The body matches the list archive.
- Festus would record the acting delegate next to the Section 4.5 chain identifier in the handoff trace. A different child link under the same root gives the same chain identifier and a different delegate. A new root grant changes the chain identifier, and the order number stays 42.
- This agrees with Section 4.5 of `-05`: every link of a chain gives the same chain identifier, and a new root link gives a new one.
- The message asks no question. No reply was sent.
- USER RUN: the user ran `node ietf/v6/poc/verifier-check.mjs` on 2026-12-25 and pasted the last lines: `MUTANTS KILLED: 113/113`, `RESULT: 242/242`, `exit 0`. The working tree was main at e2d3b85. `git diff ccc3cc0 e2d3b85 -- ietf/v6/poc` shows no difference. This closes the open point of the earlier entry, which stays as written on its date.
- Tags v0.17.0 (40d963e) and v0.18.0 (e2d3b85) were created and pushed on 2026-12-25. Both were missing.
- Live on 2026-12-25: Commonalities issue #705 is open with no labels. Governance issue #220 is open with no comments.

**DECISION**

- Corrected "reviewed by no one" in the PRD (row D6 and Section 8). It was stale because individuals commented on the draft on the OAuth WG list. The working group has not formally reviewed it.
- Corrected the IETF 127 plan in the PRD (Phase B and key dates). It was stale because the cutoff, the Hackathon and the meeting are past. The user did not attend IETF 127 (user, 2026-12-25). The sentence about the registration fee was removed because the meeting is past.
- Corrected the Commonalities #705 status in the README. It was stale because a Commonalities codeowner reviewed the issue on 2026-11-23, and Governance issue #220 was opened on 2026-11-26.
- No change to `-05`.

## 2026-12-25 — Repeated order (order 42): both replies sent; order identity stays with the service

**EVIDENCE**

- Three list messages filed in `ietf/v6/docs/oauth-wg-repeated-order-thread-2026-12-25.md`: two replies sent, one message received from Festus. The user confirmed "sent as is".
- Iman asked what the order service uses to see a second request as a retry, and what it does if the quantity changes under the same order ID.
- Festus asked for a run in Section 2.1 with xBudget set to 1.

**DECISION** (what the sent replies say)

- The order number in the content stays the same.
- A changed quantity under the same number is for the service (a conflict).
- A second request is a new x call and uses the count. So asking for the status (an r call) comes first.
- The draft stops at admitting or refusing the call.
- No change to -05 (posted and frozen). No added example and no citation is promised.
- A possible item for -06, not decided: one run with xBudget 1 in Section 2.1.

---

## 2026-12-25 — -05 announced on the OAuth WG list; two replies on the repeated order received

**EVIDENCE**

1. The -05 post went to the OAuth WG list on 2026-12-25. Its premise is authentication by default, authorization as needed. It shows the role table of Section 2.1. It asks questions to Jonghak Na, Thomas Madaras and Sai Manjunath Reddy Katha. Record: `ietf/v6/docs/oauth-wg-post-sent-2026-12-25.md`.
2. Two replies on the repeated order were received the same day. Record: `ietf/v6/docs/oauth-wg-repeated-order-replies-received-2026-12-25.md`.
3. Iman Schrock asks which field stays the same when a replacement agent signs order 42 again, and what the service does if the quantity changes under the same order ID. Iman points to `draft-schrock-agent-operation-continuity`.
4. Festus answers: keep the buyer's order ID stable, return the recorded status, and answer a changed quantity with a conflict.

**DECISION**

None yet. The reply is open.

---

## 2026-12-25 — -05 SUBMITTED and posted; posted bytes match the repo; ietf/v6 frozen

**EVIDENCE**

1. User, 2026-12-25: "posted". The user submitted -05.
2. Datatracker submission API, read 2026-12-25 about 20:00 CET: submission 174973, rev 05, state `posted`, submission date 2026-12-25, document date 2026-12-25, 28 pages, 9456 words. -04 had 38 pages and 13600 words. The document API still showed rev 04 at that time; it lags after a posting.
3. Datatracker submission checks on 174973: idnits passed, 0 errors, 0 warnings, "No nits found"; idnits3 passed, 0 errors, 0 warnings, with the known SUBMISSION_TYPE_UNEXPECTED comment. These are the only idnits record for -05. The user gave no separate author-tools output.
4. The posted XML at `https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-05.xml` was compared with `ietf/v6/docs/draft-hamr-oauth-agent-delegation-05.xml`: `cmp` exit 0; SHA-256 `13f7eda58b11ddf30742dece07b1fd6b7f125e82ef03b55a545281329ee468f7`. The posted text reads "25 December 2026" and "Expires: 28 June 2027".
5. Order of events: `/branch-review` gave ready at `ccc3cc0` (third round); pull request #46 was merged into main (`d7fc934`, admin override because of the one-approval rule); then the submission. This time the review and the merge came before the submission.
6. The user has not yet pasted the output of their own run of `ietf/v6/poc/verifier-check.mjs` at 241 cases and 113 mutants. The last runs were by the main session and by the review worker (242/242 and 113/113, exit 0).

**DECISION**

1. `ietf/v6` (docs and poc) is now the FROZEN record of -05. The XML is byte-identical to the posted bytes.
2. A new revision opens `ietf/v7`. The open notes on `verifier.mjs` in the local fix ledger are for that revision.

---

## 2026-12-25 — IETF -05: the test program checks the base floor, and long spaces are no longer slow

### Evidence

- The second `/branch-review` (at `93d3bff`, verdict ready) found two medium
  gaps in `ietf/v6/poc/verifier.mjs`. The draft text was correct.
- Base floor: its values and members were not checked. The program now uses one
  check for the floor of a link and for the base floor. It rejects a base floor
  that is not an object, that has an invalid value, or that has an unknown member.
- Long spaces: the removal of spaces around each chain member took quadratic
  time (16,000 spaces: 0.6 s of processor time) before any signature was
  checked. One anchored match replaces it. On 29 odd inputs and 300,000 random
  inputs, the old and the new code gave the same result (run by the worker).
- 24 new cases and 5 new mutants. With the old program, the 12 new bad cases
  fail and all other cases pass (229 of 241, exit 1).
- With the new program: 241 cases, 113 of 113 mutants killed, exit 0, run by
  the main session. The 29 independent mutants all fail a named case (run by
  the worker).

### Decision

- The user chose to correct the program before the submission of -05, and not
  after it. Section 10 of the draft has the new numbers. No rule changed.
- Open: the narrowing check compares lists of checks and of capabilities in
  quadratic time. It runs after the signatures. Two links with a 16 KiB list
  took about 9 ms, so it stays as it is.

## 2026-12-25 — IETF -05: the test program does not check the base floor; one claim corrected

### Evidence

- Second `/branch-review`, at `93d3bff`. `verifier.mjs` checks the values of the
  floor in each link, but not the values of the base floor.
- Reproduced on a copy of the program: a base floor with `xBudget: "one"`,
  `xBudget: NaN`, a misspelled member (`xbudget`) or an unknown member admits
  three x calls in a row.
- So "The program already did all three", in the entry below, is right for the
  floor of a link and not right for the base floor.
- This review changes no draft text and no code. The gap is open.

## 2026-12-25 — IETF -05: branch review ready; six text changes; 38 new test cases and 20 new mutants

### Evidence

- `/branch-review` at `b475456` (level medium): ready, no Critical or High
  finding. All suites exit 0; no real secret in the history of all branches.
- The verifier code was correct, but 20 of the reviewer's 29 own mutants passed
  the 179 cases. Examples: the narrower class of a child link ignored; one count
  for all classes. The main session reproduced the result.
- After the new tests: 217 cases, 108 of 108 mutants killed, exit 0, run by the
  main session on 2026-12-25. `verifier.mjs` is not changed. Not yet run by the
  user at these counts.
- One new mutant ("expiry of the last link only") changes only the reason of the
  rejection, because step 5 already keeps the expiry of a child at or before that
  of its parent.
- Reproduced: with a menu that says `POST /reports/{id}` is r, the path
  `/reports/..%2Fpayments` is admitted as r.

### Decision

The user approved the new tests and these changes to the draft:

- Section 11, "Menus": a segment such as "..%2Fpayments" gets the class of the
  menu parameter. A Service that decodes %2F should reject such a path. This is a
  stated limit, not a new rule, because some APIs need %2F.
- Section 8, step 9: names the exact path rule of Section 5.2.
- Section 3.2: a signature that lacks a required parameter is rejected.
- Section 3.4: a link with a missing or invalid expiry has expired. Section 4.1:
  a floor with an invalid value is rejected. The program already did all three.
- Section 2: the verifier is a role, not a component.
- Appendix C: the menu algorithm is named Ed25519, not EdDSA.
- Steps 3 and 6 name the new rules. This goes beyond the approved text, and the
  user was told.

Not changed: "accredited CAs" in Korea (Appendix A). Korea ended its old
accredited system in December 2020; Jonghak Na can confirm the term in the review
of -05. Left in the fix ledger: the verifier does not use the last value of a
repeated signature label, as RFC 9651 says; this gives no new authority.

## 2026-12-25 — IETF -05: example with the roles added; the nonce does not stop a repeated order; third full read

### Decision

- The user approved a new Section 2.1, "An Example": a table that shows who has
  each role when an agent buys shares through a broker, and the steps of one
  order. Reason: the roles and the two nonces were clear only when they were
  explained with a real case. The other section numbers do not change.
- Section 11, "Replay", now states a limit: the nonce stops a copy of a signed
  request, not a second request for the same action. The Service has to recognize
  a repeated action. No new rule.
- The full read after this change gave two small corrections. Section 2: an
  answer is also bound to a chain, as Section 6.1 already requires. Appendix A:
  the check of a CA is about the person who holds the certificate. The old text
  said that it "shows who holds the certificate", but a yes does not show who.
- Two sentences in Section 2.1 go beyond the text that the user approved: the
  customer's key is one that the verifier trusts, and no Attestation Issuer gives
  this answer today.

### Evidence

- Thomas Madaras's mail and the user's reply:
  `ietf/v5/docs/oauth-wg-madaras-repeated-order-thread-2026-12-25.md`.
  CORRECTED there: the user's earlier mail of the same day said that a hash of
  the signed request "identifies one order"; it identifies one signed request.
- The example was run through the unchanged `ietf/v6/poc/verifier.mjs` with a
  script outside the repo, exit 0: first order admitted, copy rejected (nonce
  seen), same order signed again admitted, third signing rejected (count), issuer
  asked once. Controls: a signed no is rejected, and a link that allows only r is
  rejected.
- xmllint exit 0; no dangling, duplicate or uncited reference (exit 0). The test
  program is not changed and was not run again.

## 2026-12-25 — IETF: who signs the evidence of an order; reply sent; -05 dated 25 December, no rule changed

### Evidence

- Four list messages: `ietf/v5/docs/oauth-wg-evidence-signers-thread-2026-12-25.md`.
  Jonghak Na and Thomas Madaras agree that each party signs what it did or saw,
  and that all statements refer to the same signed order request.
- The user's reply is in the list archive and matches the approved text:
  https://mailarchive.ietf.org/arch/msg/oauth/yRjr1nT2kIwfDA7oXMuynedZQT8/
- The reply of 2026-12-23 to Jonghak
  (`ietf/v5/docs/oauth-wg-jonghak-agent-signature-reply-sent-2026-12-23.md`) was
  not found in the list archive on 2026-12-24 and 2026-12-25. The user says that
  it was sent. The new reply says the same on the list.
- Checked on 2026-12-25: every cited Internet-Draft is at its latest revision,
  and the three CAMARA issues in Appendix A are open.

### Decision

- No rule in -05 changes. Section 3.2 already requires the agent to sign every
  request that carries a chain; execution, settlement and partial fills belong in
  the receipt format or in the use case.
- The user will submit -05 on 2026-12-25. The date of the draft is 25 December
  2026, and the CAMARA status in Appendix A has the same date.

## 2026-12-23 — IETF: Thomas Madaras agrees with the evidence split; no reply now; no change to -05

### Evidence

- Received text: `ietf/v5/docs/oauth-wg-madaras-evidence-received-2026-12-23.md`.
- It agrees that the customer's signature, the broker's signature and the
  timestamp each prove a different thing. It adds that to admit an order is not
  to execute or settle it. It asks no question.
- -05 already fits this: the verifier only admits or refuses a call (Section 2),
  and a counted call stays counted if it fails or its result is not known
  (Section 4.3).

### Decision

- The user approved: no reply now, and no change to -05.
- The mail calls this a point of alignment between the delegation and receipt
  specifications, and names GNA and PRE-RCT. The decision of 2026-12-22 stands:
  no promise to cite them. Evidence of settlement belongs in the receipt format.

## 2026-12-23 — IETF: Jonghak Na on the agent's signature for x calls; reply sent; no change to -05

### Evidence

- Received and sent texts: `ietf/v5/docs/oauth-wg-jonghak-agent-signature-received-2026-12-23.md`
  and `ietf/v5/docs/oauth-wg-jonghak-agent-signature-reply-sent-2026-12-23.md`.
  The user confirmed "sent as is" and did not paste the sent text back.
- Jonghak asked if the agent's signature is a requirement for x calls or is left
  to the use case. -05 Section 3.2 already requires it on every request that
  carries a chain.
- author-tools, reported by the user on 2026-12-23 for the draft at `498f4d0`:
  "Expected a valid submissionType (stream) setting, one of IETF, IAB, IRTF,
  independent, editorial, but found None. Will use 'IETF'" at line 2. This is the
  known warning; `submissionType` stays absent by the 2026-09-20 decision. The
  idnits summary and the page count were not pasted, so this is not a clean
  idnits record.

### Decision

- The reply states the existing rule: authentication is the default, and
  authorization and evidence are for the use case. The hash of the signed request
  belongs in the receipt format, so the draft does not change.
- Promised in the reply: tell Jonghak when -05 is posted. Jonghak offered to
  review the accredited CA and QTSP text.

## 2026-12-23 — IETF -05: second whole-document read; six corrections

### Decision

The user approved six corrections after a second read of the whole draft:

- Section 9: the counts do not follow the "max" constraint of
  draft-asor-wimse-agent-delegation-chain. The comparison of actionClass follows
  its rank constraint; its limits on a count apply per token or per subtree.
  RETRACTED: the earlier sentence, which said that the counts follow "max".
- Section 11: new item. An agent can leave out its chain, so the limits of a
  chain hold only for the classes of call that need one.
- Section 5.2: new MUST. If the class of an operation depends on its query or
  content, the menu gives the highest class it can have. Appendix C lists it.
- Section 4.4: a signed yes shows that the person or organization passed the
  check, not who they are.
- Section 5.3: the match with MCP is not exact. There, destructiveHint false
  means only additive updates, and w can also replace a value.
- Section 8: steps 1 and 8 now name the rules on repeated keys and on unknown
  answer members, which Sections 3.1 and 6.1 already had.

### Evidence

- draft-asor-wimse-agent-delegation-chain-04, Section 4.2, fetched today: a
  per-action "max" on a count of calls "bounds nothing"; a count is bounded with
  "max_lifetime" or "max_subtree".
- MCP schema 2026-07-28, fetched today: destructiveHint false is "the tool
  performs only additive updates".
- The verifier in `ietf/v6/poc` finds the class from the method and the path
  only, so it cannot separate operations that share one path.
- The cited Internet-Drafts are at their latest revisions in the Datatracker.
- xmllint exit 0; no dangling, duplicate or uncited reference (exit 0). The test
  program is not changed and was not run again.

### Open before submission

author-tools (the user); `/branch-review`; push and merge, so that the link to
the test program works.

## 2026-12-23 — IETF -05: grant identifier thread read in full; five changes; whole-document read

### Decision

The user approved five changes after the OAuth list thread "Grant identifier
for delegated grants":

- Section 4.5: a new grant MUST have a root link that differs from every earlier
  one, also when its terms are the same.
- Section 4.5: a link is never changed in place, so new terms for the first
  grant give a new chain identifier.
- Section 4.5, honest limit: the revoked mark stops the whole chain and cannot
  stop one child link alone.
- Section 9: cites draft-ietf-oauth-actor-profile-00, now a working group
  document. It names the actors; this draft limits what the agent can do.
- Section 9: cites draft-jejelowo-oauth-delegated-grant-chains-03.

The whole-document read found three places where the text did not match an
approved rule. Step 2 now points to the one accepted form of the root signature,
step 9 to the path rule, and Appendix C says "counted call". Date set to
23 December 2026; it has to match the day of submission.

### Evidence

- The thread has 32 messages (2026-12-18 to 2026-12-23 01:56 UTC), read in full
  in the archive. Earlier entries say "about 40"; that number was an estimate.
  Not read: the review texts attached to three messages.
- The thread agrees that a grant identifier gives no authority, that a new grant
  gets a new identifier even on the same terms, and that an identifier does not
  show which terms were approved.
- Arjun Garg will write a short companion draft and show it on the list first.
- xmllint exit 0; no dangling, duplicate or uncited reference (exit 0). The test
  program is not changed.

### Open before submission

author-tools (the user); `/branch-review`; push and merge, so that the link to
the test program works.

## 2026-12-23 — IETF -05 test program built; seven gaps in the text closed

### Decision

The user approved all the corrections that the test program found, and two
references to the program in the draft (Section 10 and Appendix B). The program
is cited and not attached, and it is not required for conformance. Rules added:

- Step 2 compares the parent digest. The text said that a signature covers it,
  and no step compared it.
- The nonce is checked and recorded in one step.
- Step 8 compares the name of the check.
- A covered Content-Digest is always compared, also when no content arrived.
- A tie in a menu gives the highest class of the tied keys.
- A repeated key makes a link or an answer rejected and a menu untrusted.
- A path with a dot segment or a percent-encoded unreserved character is
  rejected.

Clearer wording: a separate chain needs a new Delegate key; a call with no limit
is not counted; exactly one signature has the tag; the menu algorithm is Ed25519
(RFC 9864); V4 and V16 corrected; V18 and V19 added. Section 11 warns that a
Service can accept one operation under two paths.

`%2F` is not forbidden, because some APIs need it in a path.

### Evidence

- `node ietf/v6/poc/verifier-check.mjs`: RESULT 180/180 (179 cases and one
  summary line), 88 of 88 mutants killed, exit 0. The user ran it on 2026-12-23
  at these counts and pasted the output. The first version (ad6d7dd, 141/141,
  73/73) was also run by the user.
- Each reject case has a control that is admitted. Each Appendix B vector has a
  mutant with its named mistake, and that mutant changes admit or reject.
- V16 as first written did not find its mistake: a verifier that does not
  require the method to be covered also rejected it, because the signature did
  not verify.
- With a nonce check in two steps, two copies of one x call at the same time
  were both admitted.
- The signature base gives the signature of the example in RFC 9421, Appendix
  B.2.6.

### Not tested

A real server or Attestation Issuer; more than one process or a shared store;
the maximum time between created and expires; how answers are fetched; a second
signature in a form that the strict parser does not have (the program rejects
the request, the draft does not ask for this). No external review.

## 2026-12-23 — IETF -05 correction set: links tied to the parent, request signature covers the call

### Decision

The user approved the correction set on 2026-12-23. An end-to-end read of the
-05 text, done as an implementer would read the verification steps, found it.
Four rules added:

- **A link is tied to its parent.** The signature of a link covers its scope,
  floor, expiry and Delegate key and, after the root, the SHA-256 digest of the
  parent link as sent. Without this, a link could be moved under another parent
  that names the same key.
- **The request signature covers the call:** the Agent-Delegation field, the
  method, the target and, if there is content, the Content-Digest field
  (RFC 9530). The class of a call depends on its method, so a signature that
  leaves the method out could be used again for a call of a higher class.
- **A repeated nonce on an x call is rejected** (MUST; SHOULD for r and w). This
  holds at one verifier only, and the text says so.
- **Links with the same root share one count** of admitted calls. A Delegator
  that wants separate counts starts separate chains.

Smaller corrections: a simpler definition of "floor"; the scope check is its own
step; "trust source" and "harness" are defined; a refusal is a third result of a
signed answer; Security warns that some PUT and PATCH calls are really x; vectors
V16 and V17 added.

### Evidence

- The four gaps are read from the text, not run. No code tests the new rules at
  the time of this entry.
- The corrected XML is well formed (xmllint exit 0) and has no dangling
  reference, duplicate anchor or uncited reference (exit 0). It has 5,762 words,
  against 11,172 in -04, counted the same way.

## 2026-12-23 — IETF -05 full text in the working copy: three security gaps of -04 closed

### Decision

The user approved the -05 text in rounds on 2026-12-23. Rules added to the four
in the entry below:

- **Base floor and chain:** where they differ, the tighter value applies. In
  -04 a link looser than the published floor was rejected. An agent that calls
  several Services cannot know every base floor.
- **Delegate key.** Each link names the key of its Delegate; that key signs the
  next link or the request.
- **Chain identifier in the signed answer**, so a yes cannot move to another
  chain. The answer stays a yes or no.
- **One form of the L(0) signature** (ECDSA: low s only).
- The count is the last verification step. The Agent Identifier section is
  removed; Privacy states what Services can compare.
- A base floor that names no actionClass adds no limit of its own.

### Evidence

- -04 has no statement on which key signs L(i) or the request (read, and
  searched for "delegate" with key, sign or bind). Nor does it tie a floor
  attestation to a chain. These two are read from the text, not run.
- ECDSA: with node:crypto on P-256, a signature with s replaced by n-s still
  verified and its SHA-256 differed. For Ed25519, S+L did not verify.
- Words, abstract to end of the body and the appendices: 11,172 in -04, about
  5,300 in -05.
- Read on 2026-12-23: draft-asor-wimse-agent-delegation-chain-04 cites -04 and
  binds each token to its holder's key; draft-schrock-ep-authorization-receipts-14
  has a delegation member (scheme, ref, hash) that can hold the chain
  identifier. CAMARA #330, PR #331, Commonalities #705 and Governance #220 are
  all open.
- No code tests the new rules. Implementation Status says so.

### Open before submission

The rest of the "grant identifier" list thread (15 of about 40 messages read);
a whole-document read; author-tools; `/branch-review`; the document date.

## 2026-12-23 — IETF -05 opened as `ietf/v6`: simplified scope, four rule changes

### Decision

The user approved the outline and four rule changes. Plan:
`ietf/v6/docs/change-plan-05.md`.

- **Scope.** Secure by default, authenticated by default, authorized as
  needed, one grant per job. The draft covers the API calls that a verifier
  sees and the agents that make them; shell, files, browser and hidden traffic
  are out of scope. The aim is to slow down unattended automation where it can
  do harm, not to block agents or to identify people.
- **1. A link that names no class allows only r.** -04 does not clearly say
  what such a link allows. x stays open when the link says x.
- **2. Named checks replace the fixed person axes** (subjectClass, tenureMin,
  credentialAgeMin, ageMin). The list was mostly telecom, and a CA's "real,
  verified person" had no place in it. A child can add a check, never remove
  one. Cost: the draft no longer compares durations itself.
- **3. classSource is removed.** A trusted menu decides if there is one, else
  the HTTP method. Cost: a link can no longer forbid a menu.
- **4. The service that receives the call sets the base floor**, not the
  Attestation Issuer: it carries the risk, and a CA cannot know which calls a
  service should allow.

"Floor" stays as the one term, with two parts: an action floor and a person
floor.

### Evidence

PR #45 merged to main as `b4d6de5` on 2026-12-23 with the administrator
override, on the user's word; the branch policy blocked a normal merge.
`/branch-review` was not run on it (documents only).

## 2026-12-22 — IETF track purpose: an accountable party behind each chain; x stays open

### Decision

The user decided on 2026-12-22 and approved the text on 2026-12-23, after a
second mail from Jonghak Na (who signs a receipt that ties the grant to the
chain) and one from Thomas Madaras:

- **Purpose.** Slow down unattended automation where it can do harm, and put
  an accountable person or organization behind it. PRD §1.1 states it.
- **An additional layer, set by risk.** r with or without a chain, w where the
  service or the owner wants one, x where it matters most. A personal agent on
  general APIs may never need one. -04 fits this: its verification procedure
  applies to a request that carries an Agent-Delegation field.
- **x stays open.** The session first advised a SHOULD for a human start, a
  short expiry and an xBudget on chains that allow x. The user rejected a
  required count: a standard is broad by design, with options to tighten. The
  session withdrew the advice. No number still means no limit.
- **The floor on the person covers the whole chain.** This stays. A
  deployment that wants a stricter check for x can start a separate chain
  with a tighter floor.
- **KYA (know your agent)** rules are expected to form later. The draft leaves
  room for them and does not define them.
- **One person with two identities is not a goal**, as -04 Section 1 says.
  Distinct approvers are a matter for receipt formats.
- **Receipts stay outside the draft.** The position given to Jonghak: the
  customer signs the grant with the chain identifier at the start, the broker
  signs a receipt per order, and an independent timestamp (RFC 3161 from an
  accredited CA or QTSP, or OpenTimestamps) proves only the time.

### The -05 change list, settled

Items 1 to 8 of the list in the entry below stand. Items 9 (a receipt can
carry the chain identifier) and 10 (relate it to the "grant identifier"
thread, read first) are in. Items 11 (one limit across several verifiers) and
12 (fwdloop) are out. New:

13. Section 1, one paragraph, no MUST or SHOULD:

> This profile is an additional layer, used where the risk calls for it. Its
> aim is to slow down unattended automation where it can do harm, and to put
> an accountable person or organization behind it. An r call can be made with
> or without a chain. A w call can need one where the service or the owner
> wants it. An x call is where a chain matters most: it can start with a human
> act, expire soon, and carry a count. The service, the owner, or a rule that
> applies to them decides what is required. Rules on agent identity, sometimes
> called "know your agent", are still forming, and this document leaves room
> for them.

### Limits, stated on purpose

- Tracing is indirect: the verifier sees a yes/no, and only an issuer that
  kept a record can name the person. The draft does not require that record.
- An open x chain has no brake on x calls after the start, except its expiry.
- The flight example in -04 is a personal agent that makes an x call, so the
  text says a personal agent "may never need" a chain, not that it never does.

## 2026-12-22 — Thomas Madaras (OAuth WG) and Daniel Hill (Arcaeon) answered; the one -05 change list

### Evidence

- Thomas Madaras, OAuth list, 2026-12-21:
  `ietf/v5/docs/oauth-wg-madaras-binding-received-2026-12-21.md`; the reply:
  `ietf/v5/docs/oauth-wg-madaras-binding-reply-sent-2026-12.md`. His three
  drafts (GNA, PRE-RCT, HAE, all -00) were read in full: expired June 2026,
  no mention of delegation or a chain. The IETF IPR search page blocked the
  automated read, so IPR on them is NOT checked.
- Daniel Hill, direct email, four messages:
  `ietf/v5/docs/arcaeon-correspondence-2026-12.md`. His README (arcaeon
  0.11.1) was read, not run: the chain has no key, so a full rewrite from the
  first row verifies; only a pin held outside catches it.
- The Jonghak reply record says date and channel were not given. The list
  archive now shows both: 2026-12-21, OAuth list,
  https://mailarchive.ietf.org/arch/msg/oauth/yyIXUXRWyYZraCVNWNVVuDMjjEk/
  (it also carries a second sign-off line, "Ciao, Amr"). His question:
  https://mailarchive.ietf.org/arch/msg/oauth/IEu6RiBE92iP62vL9rLvQl_UeL8/

### The -05 change list (replaces the lists in the two 2026-12-21 entries)

Promised in public or in a reply:

1. Appendix B: concurrent-admission case, N simultaneous requests against a
   budget of N-1, exactly one rejected. (Sai)
2. Section 10.4: counts do not bound value; point to RFC 9396. (Sai)
3. Sections 10 and 17: optional MAY, a revoked flag keyed on the chain
   identifier, local to one verifier, and the text says so. A revoked chain
   gets the uniform rejection of Section 13. (Sai, Thomas)
4. Section 2: the Attestation Issuer is open per jurisdiction; the answer
   shape is fixed. (Jonghak)
5. Section 13 step 5: the trust source is where a deployment applies its
   accreditation and liability rules; the draft does not define how an issuer
   checks the person. (Jonghak)
6. Appendix A: a new direction, an accredited CA or QTSP, with what it lacks
   and its two limits. (Jonghak)

Told to someone as the draft's position, but -04 does not state it:

7. Section 10.2: a count spent at admission is not restored when the call
   fails or its outcome is unknown. (Daniel)
8. Section 3 or 6: authentication is out of scope. (Sai)

Not promised, for the user to decide:

9. Section 3: one sentence, a receipt or record can carry the chain
   identifier; a signature over both is what binds them.
10. Section 10.3: read the OAuth list thread "Grant identifier for delegated
    grants" (from 2026-12-18) and state how the chain identifier relates.
11. Section 10.4: one limit across several verifiers by splitting the budget
    at delegation. Needs a link bound to one verifier, which -04 lacks.
12. Appendix A direction 4: add fwdloop.

At opening: re-check the version of every cited draft.

### Decided against

A value-weighted budget; automatic suspension; a grant pointer in the floor
answer; a requirement that binds the chain to the action, policy decision and
receipt; defining records; a promise to cite GNA, PRE-RCT or HAE; adding
Arcaeon to bareloop.

## 2026-12-21 — OAuth WG: Jonghak Na on the Attestation Issuer role; issuers open per jurisdiction, one answer shape; three -05 commitments

### Evidence

- Received on or before 2026-12-21 (no date given):
  `ietf/v5/docs/oauth-wg-jonghak-issuer-received-2026-12.md`. Accredited
  Korean CAs (Electronic Signature Act) and EU QTSPs already verify legal
  real-name identity; asks whether issuer trustworthiness can be stated, and
  whether the floor answer should point to the person's signed grant. His
  linked list message (read 2026-12-21) proposes a use case on
  draft-chen-oauth-agent-authz-use-cases: agent grants signed with a legally
  recognized e-signature, a broker checking each order against a KRW limit.
- The user's reply, confirmed copied as is from the session draft:
  `ietf/v5/docs/oauth-wg-jonghak-issuer-reply-sent-2026-12.md`.

### Decision

- The first draft said accreditation and liability would not be stated. The
  user disagreed: the issuer must be open per country, using whatever
  accreditation that country requires, as CAMARA and zkagent already are.
  Settled as: the issuer and its accreditation are open per jurisdiction; the
  answer shape is fixed (a signed yes/no, bound to the verifier's nonce, with
  an expiry), so one verifier can accept issuers from many countries and no
  raw value is disclosed. No registry of accreditation schemes.
- The floor answer stays a bare yes/no; it does not point to the grant,
  because a grant reference identifies the person to every verifier (-04
  Section 1). A broker can keep the verifier-derived chain identifier
  (Section 10.3) next to the signed grant. Per-order checks are per-call
  argument binding, left to RFC 9396 (same answer as to TARA on value).
- No update to the TARA reply: nothing told to Sai changes.

### Commitments made in the reply (for -05)

1. Section 2: the Attestation Issuer role is open per jurisdiction; the
   answer shape is fixed.
2. At Section 13 step 5: the trust source is where a deployment applies its
   jurisdiction's accreditation and liability rules; the draft does not
   define how an issuer checks the person.
3. Appendix A: a new direction, an accredited CA or QTSP. Lacks today: an
   online service that signs a yes/no bound to the verifier's nonce. Keep
   both limits: the issuer-side query log (Section 14), and that a real-name
   check shows who holds the certificate, not who controls the agent now.

## 2026-12-21 — OAuth WG: TARA comments on -04 (budgets, concurrency, revocation) received and answered; four -05 commitments

### Evidence

- Received 2026-12-13 on the OAuth list from Sai Manjunath Reddy Katha
  (TARA): `ietf/v5/docs/oauth-wg-tara-comments-received-2026-12-13.md`.
- The user's reply, pasted 2026-12-21, send date not given:
  `ietf/v5/docs/oauth-wg-tara-reply-sent-2026-12.md`.
- The reply was checked against the posted -04: section numbers 3, 10.1-10.4,
  17 and Appendix B match; §3 excludes per-call argument binding and cites
  RFC 9396; §17 says the profile defines no revocation. Not checked: that
  RFC 9396 work on value limits is "already being discussed on the list".

### Commitments made in the reply (for -05; no ietf/v6 working copy yet)

1. Appendix B: a concurrent-admission case: N simultaneous requests against
   a budget of N-1, exactly one rejected.
2. §10.4: say that counts do not bound value, as it already says for read
   size, and point to RFC 9396 for value limits. No value-weighted budget.
3. §17 (and §10): an optional MAY, a verifier-local revoked flag keyed on
   the §10.3 chain identifier, with the per-verifier caveat of §10.4.
4. Automatic suspension after repeated denials is left to operator policy.

## 2026-11-26 — CAMARA v3 posted: Governance#220, a #705 update, a SimSwapTimeFrame#4 note; PR #43 merged

### Evidence

- PR #43 (`docs/camara-replies-2026-11-23`) merged to `main` as `7017604`
  by the user, after `/self-review` (no Fix-now items) and `/branch-review`
  (medium, ready, no blockers) at `a872300`. Order kept: review, Post 3,
  merge, Post 1, Post 2.
- Post 3, camaraproject/SimSwapTimeFrame#4, comment 7186218051,
  2026-11-26T08:07:38Z. Record:
  `camara/v3/docs/simswaptimeframe-4-note-posted-2026-11-26.md`.
- Post 1, camaraproject/Governance#220, 2026-11-26T08:11:48Z. Record:
  `camara/v3/docs/governance-220-filed-2026-11-26.md`.
- Post 2, camaraproject/Commonalities#705, comment 7186695882,
  2026-11-26T08:31:22Z. Record:
  `camara/v3/docs/commonalities-705-update-posted-2026-11-26.md`.
- Each post was read back with `gh api` and compared with the sent text
  by `cmp`: exit 0 for all three.

### Decisions

- The AI-use line in Post 2 points back to the 2026-11-23 reply instead of
  repeating it in the same thread (user choice, 2026-11-26).
- No meeting promise: Post 2 says "I will attend the Number Insights
  meetings where possible" (user, 2026-11-26: "i will attend where
  possible, don't commit").
- APIBacklog#331 gets no post until #705 or Governance#220 has an outcome.

## 2026-11-26 — Sync26 operator limits arrived after #705: release dates checked; Post 2 states the dates and claims no cause

### Evidence (run 2026-11-26, `gh api`, tagged releases only)

Commonalities#705 was created 2026-09-01T11:15:19Z. For each API, the
release that first carries the operator's own limit, counted with
`grep -c` on `code/API_definitions/<file>` at each tag:

| API | Marker counted | Last tag with 0 | First tag with it | Release date |
|---|---|---|---|---|
| SimSwap | `BadRequestWithRange400` | r4.1 (0) | r4.2 (2) | 2026-10-20 |
| Tenure | "not part of the API request" (threshold date R) | r3.2 (0) | r3.3 (1) | 2026-11-06 |
| kyc-age-verification | "agreed during onboarding" | r2.1 (0) | r2.2 (2) | 2026-11-19 |

The `OUT_OF_RANGE` code itself is older: it is already in SimSwap r3.3,
Tenure r2.2 and kyc-age-verification r1.3. Only the operator's own limit is
new after #705.

Same day, the baseline was re-read at each tag (`info.version`): SimSwap
r4.3 2.2.0, DeviceSwap r4.3 1.1.0, NumberVerification r4.2 2.1.1, Tenure
r3.4 0.3.0, kyc-age-verification r2.3 0.3.0, kyc-match r2.3 1.0.0,
kyc-fill-in r2.3 0.5.0. `retrieve-age-band` has 0 hits in SimSwap r4.3.
All match the CLAUDE.md baseline of 2026-11-23.

### Decision

The user asked that Post 2 say the later releases converged on what #705
proposed, so the proposal was re-based on them. Post 2 states the release
dates next to the #705 filing date and makes no claim that the releases
followed #705 (user chose this option, 2026-11-26). The dates show order,
not cause; a credit claim cannot be proven and would draw a challenge.

## 2026-11-25 — v3 spec §4.4: the SimSwapTimeFrame band table is the published menu; no second band, no operator-chosen bands; spec §7 item 4 settled

**EVIDENCE**
Read 2026-11-25 with `gh`: camaraproject/SimSwapTimeFrame README (Sandbox, created 2026-10-09, no release, no API definition) and issue #4 (open, 0 comments, by hdamker: carry the band over from SimSwap); SimSwap#277 (closed; consensus in its thread: keep the integer enum and the `111` sentinel, drop minimum/maximum, S-311 as a documented exception); the removed definition at SimSwap `05d46bf` (parent of `7b7e46e`), `sim-swap.yaml` lines 50-72: 17 bands from "0h ≤ d < 4h" to "3y+" plus `111`, and "A provider that exposes this operation MUST support the complete standardized band model; partial support is not permitted". Neither that file nor `sim-swap-retrieveSimSwapAgeBand.feature` mentions repeated queries.

**DECISION** (user, "go", 2026-11-25)
v3 spec §4.4 said "a range from its published menu", which conflicts with the full-table rule. §4.4 now says the band table is the menu, defined once by CAMARA; the proposal adds only the §4.1 signature (if Governance/TSC allows) and the repeated-query note. Spec §7 item 4 settled. The orchestrator first proposed contributing a range shape for the #277 sentinel; after reading #277 that was dropped, because the thread had already converged and a newcomer reopening it is not simple over clever. A short comment on SimSwapTimeFrame#4 (the repeated-query note) is drafted locally, not posted.

**OPEN ITEMS**
None new.

## 2026-11-25 — V3-M4 first case: operatorAnswer joins the menu to the signer; first-case.mjs, a shop verifies answers it did not ask for; aud settled with no code change; user-validated 11/11

**EVIDENCE**

Spike (scratch, not in the repo), readout S1 WORKS: the existing exports,
unchanged, let a shop that did not call the operator verify both answers
(its own nonce store; `aud` = the caller identity the agent declares;
`expectedEntry` P60D against a signed P90D accepted; replay rejected
`NONCE_REJECTED`).

Build: `menu.mjs` adds `operatorAnswer` (`answerWithMenu`, then
`attachAttestation` with the entry the menu returned, so the signer never
takes an entry from the request; off menu with a nonce -> signed
`OUT_OF_RANGE` refusal naming the API). `first-case.mjs` (11 checks):
P1 SimSwap P90D accepted for a shop needing P60D, response keys only
`swapped` + `attestation`; P2 Tenure P2Y accepted, no `contractType`;
N1/N2 replay; N3 a changed byte; N4 shop needs P120D -> LOOSER; N5 recent
swap, `swapped:true` at P90D for P60D -> NOT_PASS; N6 off-menu `maxAge`
1440 -> signed refusal verified, 0 backend reads; L1 leak scan (swap
dates, tenure start, `tenureDate` sent, `maxAge`, `contractType`) clean;
L2 the scan flags a leaky object; E1 `entryFor` maps the request to P90D.
Demo data are two scripted lines inside the file (Tenure rule start <=
`tenureDate`; not a test of CAMARA's table); `m4-facts-mock.mjs` unchanged.

Mutation (main session, exit codes read directly): shop P30D in N4 ->
10/11, exit 1; menu refusal switched off -> crash, exit 1 (red as a crash,
not a clean check failure); both restored, `cmp` identical.

All suites exit 0 (main session): first-case 11/11, m1-jws-check 393/393,
menu-check 46/46, m1-check 20/20, m2-check 17/17, m3-check 26/26,
m4-check 42/42, m5-check 67/67, m6-check 48/48, demo 34/34.

**EVIDENCE: USER VALIDATION**

2026-11-25: `node first-case.mjs` RESULT 11/11, exit 0.

**DECISION**

1. (User, "go", 2026-11-25.) V3-M4 narrowed on simple over clever. The PRD
   row also asked to move `demo.mjs` (1582 lines) and `m6-check.mjs`
   (1332 lines) from the raw-Ed25519 core onto the JWS core; that rewrite
   shows nothing new about the proposal and is not done. Both stay on the
   raw core as v2 code: a recorded limit.
2. Open item 1 (`aud`) is settled with no code change: a verifier that did
   not call passes, as `expectedAud`, the caller identity it is told; the
   binding to the verifier comes from the verifier's own nonce. Shown by
   the spike and P1/P2.

**OPEN ITEMS**

- The leak scan does not cover the recent-swap response (it carries only
  `swapped:true` and the token).
- The SimSwap demo rule is swap days < entry days (demo data; the
  exact-boundary choice stays CAMARA's).

## 2026-11-25 — V3-M3 tighten only: one comparison in verifyAnswer (equal entry any answer, stricter entry pass only, looser LOOSER); user-validated 393/393

**EVIDENCE**

`m1-jws.mjs` adds a frozen `pass` value per schema (SimSwap `swapped: false`, Tenure `tenureDateCheck: true`) and replaces the entry equality check in `verifyAnswer`: an invalid entry gives `ENTRY_MISMATCH`; E < R gives `LOOSER`; E > R without the pass answer gives `NOT_PASS`. `m1-jws-check` went 385 -> 393 (8 cases: equal entry pass and fail, stricter pass, stricter fail, looser P60D vs P90D, P1Y = P365D, P2Y vs P731D, negative control). Existing expectations changed because the rule decides them: R9 and menu-check M29 (asked P90D, signed P30D) `ENTRY_MISMATCH` -> `LOOSER`; 11 verify-side bad-entry cases `WRONG_TYPE` -> `ENTRY_MISMATCH` (the entry is now parsed before the type check). Mutation: the real comparison reversed gave 390/393 (the three looser cases red); restored, `cmp` identical. `m2-check.mjs` comment now says "verifier's nonce". The main session re-ran all suites, each exit 0: m1-jws-check 393/393, menu-check 46/46, m1-check 20/20, m2-check 17/17, m3-check 26/26, m4-check 42/42, m5-check 67/67, m6-check 48/48, demo 34/34, sketch-check exit 0.

**EVIDENCE: USER VALIDATION**

(2026-11-25) m1-jws-check RESULT 393/393, exit 0.

**DECISION**

The monotonicity spike is a source read, not a data run. SimSwap `/check` `swapped` is "swapped during the period within the provided age" (sim-swap.yaml r4.3 lines 37, 252), so a bigger window contains a smaller one. Tenure's decision table (kyc-tenure.yaml r3.4 lines 27-52) is monotone row by row, and a date before the threshold R is a refusal, never a pass. A data spike was dropped: the mock has no Tenure fact and no `/check` answer, so any data would be written to contain the rule (vacuous). The user chose option B (mock answers first) and then, on the simple-over-clever rule, the small build. The orchestrator had recommended the larger option several times before the user asked; recorded here plainly.

**OPEN ITEMS**

CAMARA Tenure's table has no row for a subscription that starts exactly on the threshold date (S = R: row 3 needs R < S, row 5 needs S < R). A possible comment to CAMARA, not built.

## 2026-11-25 — nonce wording follows the v3 correction: README profile rule 2 and the CLAUDE.md invariant say verifier's nonce; sketch re-validated at f3abde7

**EVIDENCE: USER VALIDATION**

(2026-11-25, after commit f3abde7 changed the sketch Nonce description) the user ran `python3 camara/v3/spec/sketch-check.py` (four PASS, exit 0) and `git status --short` (clean). The earlier step 6 validation covered only the file before f3abde7.

**DECISION**

(user, 2026-11-25, option A) The sweep in the previous entry left two hits saying "requester's nonce": README.md profile rule 2 (line 78) and the CLAUDE.md invariant. Both now say "verifier's nonce", to match v3 spec §4.1 (the party that relies on the answer issues the nonce). The README rule mirrors the v1/v2 profile text; v2 already said the nonce is one "the verifier itself (or its principal) issued" (`camara/v2/docs/camara-attested-windowed-disclosure.md` line 310), so the meaning does not change for v2. Kept on purpose: `docs/product/prd.md:93` (FR2, the v1 requirement, where the requester is the verifier); frozen camara/v1 and camara/v2 records; dated findings history. Still stale, fixed in the V3-M3 build: the "requester's nonce" comment in `camara/v3/poc/m2-check.mjs`.

## 2026-11-25 — v3 spec correction before V3-M3: the verifier issues the nonce and accepts equal or stricter entries only; v2 verifier steps restored; open items recorded in the PRD

**EVIDENCE**

1. The first V3-M3 draft spec (local, `.claude/scratch`) put a separate `checkTighten` function on top of verified claims. It asked the user (D1) how a party that did not call the operator verifies a forwarded token, since that party cannot consume the requester's nonce. The user asked "are we patching and need to redesign?".
2. The orchestrator then read the v2 text. `camara/v2/docs/camara-attested-windowed-disclosure.md` lines 303-315 already state the verifier steps ("nonce matches one the verifier itself (or its principal) issued"; "tighter is acceptable, looser is not"). v3 §4.1 had changed this to "a `nonce` chosen by the requester" and left the verifier steps out. v3 §4.3 said "the next party compares the signed menu entry" with no freshness check. The first V3-M3 draft was a patch on that gap.

**DECISION**

1. (user, 2026-11-25) Correct the spec first. Texts: verifier-issued nonce (§4.1); five verifier steps (§4.1); the equal, stricter, looser rule (§4.3); §7 items 5 and 6. The sketch `Nonce` description changes to match; this changes a user-validated file, so the user re-runs `sketch-check.py`.
2. V3-M3 is built inside `verifyAnswer`, not as a function on top. The draft decisions D1 (forwarded token) and D2 (fail inference) are dissolved: D1 by the restored flow, D2 by the rule "stricter entry, pass answer only".
3. (user, 2026-11-25) The user first asked for the open items under `docs/wiki/`. The orchestrator raised the conflict with PRD §3 and no-go 11 (no fourth document) and recommended the PRD; the user chose the PRD (option B). The open items are in PRD §4.4 "v3 open items".

**OPEN ITEMS (documented, not fixed)**

PRD §4.4 "v3 open items" holds 10 items. Item 1 (`aud` when the caller and the verifier differ) must be decided before V3-M4.

**SWEEP (2026-11-25)**

Searched the repo (excluding `.git` and `.claude`) for "chosen by the requester", "requester's nonce", "requester-supplied nonce", "requester-supplied freshness", "next party" and "requester's challenge".

| Hit | Class | Note |
|---|---|---|
| `docs/product/camara-v3-spec.md` §4.1 "chosen by the requester" | corrected by this change | verifier-issued nonce |
| `docs/product/camara-v3-spec.md` §4.3 "the next party compares" | corrected by this change | equal or stricter rule |
| `docs/product/prd.md` V3-M3 row "the next party checks" | corrected by this change | |
| `camara/v3/spec/carrier-attestation.yaml` Nonce "requester's challenge" | corrected by this change | |
| `docs/product/prd.md` FR2 "echoes the requester's nonce" | kept, reported | v1 Mode A requirement, where the requester is the verifier; not wrong as written; the main session decides whether to reword |
| `README.md` line 78 "echo the requester's nonce" | stale, out of scope, reported | not fixed |
| `CLAUDE.md` invariant "bound to the requester's nonce" | reported to the user, NOT edited | |
| `camara/v1/docs/camara-attested-windowed-disclosure.md` lines 176, 200 | frozen, keep | filed record |
| `camara/v2/docs/camara-attested-windowed-disclosure.md` lines 89, 289; `camara/v2/docs/commonalities-705-status-posted-2026-11-21.md` line 18 | frozen, keep | v2 record |
| `camara/v1/poc/m2-check.mjs`, `camara/v2/poc/m2-check.mjs`, `camara/v3/poc/m2-check.mjs` comments | PoC comment, keep | v3 poc not edited by this change |
| `docs/logs/findings.md` line ~3995 | dated history, keep | |

## 2026-11-25 — PRD step 6: OpenAPI sketch on Sync26 (SimSwap /check, Tenure /check-tenure), signed answer and signed refusal; /retrieve-date left out; user-validated

**EVIDENCE**

1. Sources fetched with `gh` on 2026-11-25: `camaraproject/SimSwap` r4.3 `sim-swap.yaml` (`info.version` 2.2.0, line 95; `CreateCheckSimSwap` 259-273; `CheckSimSwapInfo` 244-252; `ErrorInfo` 286-307; `GENERIC_400_OUT_OF_RANGE` 393-398; `BadRequestWithRange400` 544-567) and `camaraproject/Tenure` r3.4 `kyc-tenure.yaml` (`info.version` 0.3.0, line 120; `Tenure` 186-200; `TenureInfo` 201-225; `ErrorInfo` 238-259, identical to SimSwap's; `GENERIC_400_OUT_OF_RANGE` 279-284; `BadRequestWithRange400` 328-351). The main session re-checked the line ranges against the fetched files.
2. `camara/v3/spec/sketch-check.py` runs four checks: (1) the YAML parses and every `$ref` resolves; (2) drift: the sketch matches the REAL `attestAnswer` and `attestRefusal` output and `menu.json`; (3) a leak guard on the payload schemas; (4) no `contractType` in any response. Six mutants (add `maxAge`; drop `api`; a third refusal reason; `contractType` in the Tenure 200; menu `P60D`; a broken `$ref`) each exit 1 and each differs from the original by `cmp`. The real file exits 0.
3. Main-session review found two nits, fixed in one round: the `maxAge` example changed from 240 to 2160, and the sketch now says so; `x-camara-commonalities: 0.9.0` was removed, because the added `attestation` member is not part of Commonalities 0.9.0. Accepted as they are: `TenureInfoAttested` has no `contractType` (the no-nonce response is today's `TenureInfo`, stated in the description); the full paths equal the signed `api` claim (CAMARA writes `{apiRoot}/sim-swap/v2` plus `/check`); the HTTP status of a signed `UNAVAILABLE` refusal is open.
4. USER VALIDATION (2026-11-25): the user ran `sketch-check.py` on the real file (exit 0, four PASS) and on a `maxAge`-leak mutant (`cmp` different, checks 2 and 3a FAIL, exit 1). `git status` showed only `camara/v3/spec/`. Step 4 of the runbook (a read of the sketch) was not reported. Step 2 of the runbook carried a `sed` line that does nothing; it was harmless, its output went to `/dev/null`.

**DECISION**

1. The spec was approved by the user on 2026-11-25. The draft stays local in `.claude/scratch` (gitignored).
2. D1 = B: `/retrieve-date` is not in the sketch. A signed refusal could not name it, because `KNOWN_APIS` in `camara/v3/poc/m1-jws.mjs` lists only `/check` and `/check-tenure`. Open values wait on SimSwapTimeFrame (spec §4.4). This NARROWS PRD §6 Phase 4b step 6, which named `/retrieve-date`.
3. D2 = A: a `400` is the CAMARA `ErrorInfo`, unchanged, plus one `attestation` member.
4. D3 = B: no menu schema. `menu.json` is shown as an example in the operation descriptions. The menu format stays open (spec §7.2).
5. The user asked whether the first recommendation (A, A, A) was simple over clever. It was not for D1 and D3. The recommendation was revised.
6. Correction: the orchestrator first said V3-M2b changed the wire shape the sketch must show. That was wrong. V3-M2b changed only the blind-hub envelope, which the sketch leaves out (spec §6).

**OPEN ITEMS (documented, not fixed)**

- The HTTP status of a signed `UNAVAILABLE` refusal is open.
- The nonce maximum length of 256 is a sketch value (spec §7.3).
- PRD §6 Phase 4b step 6 named `/retrieve-date`; D1 narrows it.

---

## 2026-11-24/25 — V3-M2b sealed envelope: JWE (RSA-OAEP-256 + A256GCM) padded to one fixed 1024 B size; two POCs decided the demo guards and the fixed size; user-validated 17/17, 385/385 and 48/48

**EVIDENCE**

1. Spec (`.claude/scratch/camara-v3/v3-m2b-spec.md`), approved by the user on condition of a simplicity review; the review the same day removed a JSON header parser (the header is one constant compared as text), the RFC 7516 §11.5 random-key fall-through (one straight path in one try/catch instead), and a test-only hash option (the RFC check runs in the spike only).
2. Spike (`.claude/scratch/camara-v3/spike-m2b/spike.mjs`): the candidate as specified FAILED check 3 — Node's base64url decoder is lenient (ignores unused trailing bits, accepts `+` and `/`), so 19-24 of 10,008 changed messages opened. With one strict-decode line (each part must re-encode to the same text) all five checks PASS: the RFC 7516 A.1 example decrypts to the RFC plaintext (values parsed from the saved RFC text, lines 1749-1988); true/false/refusal seal to one length; 10,008 faulty inputs give one reason and never throw; 10,000 seals give distinct keys and IVs; 0-5000 B round-trip. Reading the wire as `ascii` hid a bit and let a 0x80 flip through; `latin1` fixed it. Five mutants each red. The main session re-ran the candidate (exit 0), the as-specified version (exit 1) and the header-check mutant (exit 1).
3. Build, tests first: the new cases were run against the OLD RSA-only envelope and failed where expected (large payloads, fixed length, JWE form) and passed where expected (malformed, tamper, wrong recipient, hub blind). `m6-check` cases 20 and 30 asserted the removed RSA seal limit and went red; the spec's "m6 unchanged" was wrong.
4. Review round 1 (`/code-review medium`): 9 findings. Confirmed by a main-session probe: `open()` accepted a 1-byte IV and an unpadded body. Also: `demo.mjs` kept its old size checks, which refused answers the new envelope could seal and signed a now-false reason ("answer does not fit one envelope").
5. POC A/B (`.claude/scratch/camara-v3/poc-ab/RESULTS.md`, rule written before measuring): A (remove the old checks) and B (keep them until V3-M4). B kept three false lines in the demo output, so only A was eligible; with B's text corrected (B2) A still won on stale references (4 against 20). Main session re-ran A: all suites exit 0; the old envelope swapped in turns `m6-check` red.
6. Review round 2: padding to the NEXT multiple of 1024 lets the hub read the boolean at a bucket edge, and `open()` had no size bound. POC (`.claude/scratch/camara-v3/poc-fixed/RESULTS.md`, rule written before measuring): on the bucket version a 79-code `roamingIn` set with a 35-character nonce gives a true answer of 1020 B (sealed 2142) and a false one of 1024 B (sealed 3507) — the leak is real; on one fixed size, 0 of 40 nonce lengths differ. The main session re-ran the probe on both (1 pair, 0 pairs). A 100 MB JWE: decrypted in 1162 ms on the bucket version, refused without decryption on the fixed one. Two readings stated, not re-ruled: the first 100 MB refusal took 23-34 ms against a pre-registered 5 ms (attributed to a GC pause from the probe's own buffers; under 1 ms with a forced GC; case 17 now asserts the minimum of 3 calls under 100 ms, about 0.04 ms measured); and the "pad to next multiple" mutant with the throw kept is equivalent.
7. Review rounds 3 and 4: an RSA modulus not a multiple of 8 (e.g. 2052) could never open (fixed with `ceil`); the AES-key reuse test counted RSA-randomised wrapped keys, not keys (now decrypts and counts); DSA keys passed the RSA check; the worst admissible refusal frame was no longer asserted (now 444 B ≤ 1023, mutation-proven); after the exact-length check was added first, cases 15 and 16 no longer reached the checks they are named for (rebuilt at the exact sealed length; main-session mutants: IV check removed → case 15 red, body check removed → case 16 red). The tag-length half of the IV/tag check is not mutation-provable: Node's `setAuthTag` refuses a 15 B tag by itself.
8. Final run by the main session, every exit 0 under UTC, Pacific/Kiritimati and America/Adak: `m1-jws-check` 385/385, `m2-check` 17/17, `m6-check` 48/48, `menu-check` 46/46, `m1-check` 20/20, `m3-check` 26/26, `m4-check` 42/42, `m5-check` 67/67, `demo.mjs` 34/34; the edge probe on `camara/v3/poc` reports 0 pairs. `m5-check-live` needs a live backend and was not run. Frozen `camara/v2` unchanged.
9. USER VALIDATION (2026-11-25): the user ran the runbook at this tree and pasted the output: `m2-check` `RESULT: 17/17`, `exit=0`; `m1-jws-check` `RESULT: 385/385`, `exit=0`; `m6-check` `RESULT: 48/48`, `exit=0`; `m1-check`, `m3-check`, `m4-check`, `m5-check`, `menu-check` and `demo` each `exit=0`; the edge probe `poc-fixed/straddle.mjs` on `camara/v3/poc`: "nonce lengths with differing true/false sealed length: 0"; and `.claude/scratch/camara-v3/show-m2b.mjs`: SimSwap and Tenure true/false answers (435-461 B) and a refusal (441 B) all sealed to 2142 B, each opened by the requester to the same bytes and by the hub not at all, "distinct sealed lengths: 1", a 1024 B payload refused at `seal()`, a 10 MB input refused `undecryptable` in 0.05 ms, `SHOW-M2B OK`, `exit=0`. Runs were in the user's default time zone; the three-zone runs are the main session's (item 8). The V3-M2 record (2026-11-24) does not carry over.

**DECISION**

1. The envelope is a JWE in compact form, `RSA-OAEP-256` + `A256GCM`, built with `node:crypto` only (user, 2026-11-24, D1). Why: the module's own rule asked for a vetted AEAD hybrid scheme, not primitives glued by hand; JWE is the JOSE family of the signed answer, keeps the RSA keys in the trust directory, and CAMARA's CloudEvent guide already recommends JWS/JWE. HPKE needs X25519 keys and is not in `node:crypto`. This replaces "the HPKE pattern" wording of the 2026-11-23/24 V3-M2 entry's decision 2; that entry stays as written on its date.
2. Every message is padded to ONE fixed size, 1024 B (`MAX_PAYLOAD` 1023); `seal()` throws above it; `open()` refuses any input not exactly the sealed length before any crypto (main session, 2026-11-24, from the POC in evidence 6, as the user asked: "decide based on pocs"). This changes the approved D2 ("a multiple of 1024"). Why: buckets leak the boolean at an edge the requester can reach, and an unbounded `open()` decrypts any size. The sealed length is derived from the key (2142 B for RSA-4096).
3. `demo.mjs`'s old RSA size checks are removed (option A, from the POC in evidence 5); its answer guard stays and now checks `MAX_PAYLOAD` with a true signed reason, "answer over the envelope size". `OAEP_CAPACITY` is removed. `clampReason` and `NONCE_JSON_MAX` stay: they bound signed refusals built from wire input.
4. One strict base64url decode, `latin1` wire reading, and IV 12 / tag 16 / body 1024 checks, all inside the one try/catch with one reason. Cases the spec left open were settled fail-closed.

**OPEN ITEMS (documented, not fixed)**

- The "pad to the next multiple of 1024" mutant with the size throw kept is equivalent (it cannot fail for payloads ≤ 1023 B).
- At the size edge a true answer can fit while the 4 B longer false answer is refused. The hub sees one length either way; the requester sees answer against refusal (it is entitled to the bit).
- `clampReason` / `NONCE_JSON_MAX` numbers (122 / 70) were derived from the old 446 B limit and are kept as they are.
- The tag-length half of `open()`'s IV/tag check is not mutation-provable (Node refuses a short tag itself).
- No timing-oracle defence is claimed (JS is not constant-time; RFC 7516 §11.5's fall-through left out on purpose).
- Project memory (`.claude/remember/MEMORY.md`) still says "RSA-4096 OAEP" and "capacity = bits/8 − 66"; `/remember` updates it.

---

## 2026-11-23/24 — V3-M2 published menu: spike PASS, built, four review rounds; the signed answer names the menu entry only; the Tenure envelope gap becomes V3-M2b; user-validated 385/385 and 46/46

**EVIDENCE**

1. V3-M2 spike (`.claude/scratch/camara-v3/spike-m2/spike.mjs`): pre-registered readout PASS. Only menu values are accepted; across about 13,000 requests no refusal read the backend; at UTC midnight it never answers for the wrong day; a scripted search learns only the menu band, never the raw date. Exit 0 under the default TZ, Pacific/Kiritimati and America/Adak; the mutants local-time, 729-days and read-before-check each differ (`cmp`) and exit 1. The main session re-ran all of it.
2. Build (`camara/v3/poc/`): new `menu.mjs` (default menu SimSwap `P90D`, Tenure `P2Y`; `loadMenu` throws on an unusable entry; `checkMenu`, `entryFor`, `answerWithMenu`), `menu.json`, `menu-check.mjs`. `m1-jws.mjs`: the signed question is `entry` only (decision 1); refusals name their API; the refusal reason `OFF_MENU_THRESHOLD` is renamed Sync26's `OUT_OF_RANGE`. Spec §4.2 and §6 spliced from main-session text.
3. The build stopped on case 33 (SIZE GUARD): with `entry` added beside `maxAge`, the worst-case SimSwap JWS was 455 B against the 446 B RSA-4096 OAEP capacity of the v2 envelope. Decision 1 brought it to 437 B.
4. Main-session check of the build: the worst-case Tenure answer stays over the cap (about 460 B, measured 459-461 B by key and nonce). Measured on the V3-M1 commit `888ef70`: 475 B. So the gap dates from V3-M1; case 33 tested SimSwap only, so no test caught it. Decision 2.
5. `/code-review medium`, round 1: 7 findings, all confirmed and fixed. Most serious: the requester could not check that the signed `entry` was the question it asked (now `verifyAnswer` requires `expectedEntry`, else `ENTRY_MISMATCH`; `entryFor` gives the requester its expected entry); a signed refusal accepted free text as `api` (now a closed list, `KNOWN_APIS`, at sign and verify). Also: duplicates by days, one duration parser, spec §4.1 wording, CLAUDE.md file map.
6. `/code-review medium`, round 2 (on the fix round): 7 findings, all confirmed and fixed. The menu keyed APIs as `simSwap`/`tenure` while the signer used the CAMARA paths, so `entryFor` with the signer's name returned null; the menu is now keyed by the schema `api` value (one name for one thing). Tenure entries capped at `P100Y`; the threshold date R must be a real calendar date; new cases 33c/33d show the envelope REFUSES the large Tenure answer and never truncates it, with SimSwap as the negative control; spec §4.3 and the V3-M3 row now say "signed menu entry".
7. `/code-review medium`, round 3: no invariant break. 5 code items fixed: `checkMenu` now takes the whole request body and reads only its one field as an own property (a real body with `phoneNumber` and `nonce` was refused); an absent field is refused, Sync26's 240 h default is not applied; a given menu runs through `loadMenu`; an API may be absent from a menu; a missing or invalid `today` for Tenure throws `TypeError` outside the wire-input catch. 2 doc items: this entry, and `docs/index.md` (regenerated before `/branch-review`).
8. `/code-review medium`, round 4: no code defect. Text-only fixes: the `KNOWN_APIS` comment says a new schema must add its `api`; the `today` rule holds whatever the menu offers; a README call signature; the V3-M4 row now owns joining `answerWithMenu` to `attachAttestation`.
9. Every new guard was mutation-tested (cp backup, `cmp` differs, red, cp restore, `cmp` equal, green), by the agents and, for read-before-check and `expectedEntry`, by the main session.
10. Final run by the main session, every exit 0 under UTC, Pacific/Kiritimati and America/Adak: `m1-jws-check` 385/385, `menu-check` 46/46, `m1-check` 20/20, `m2-check` 10/10, `m3-check` 26/26, `m4-check` 42/42, `m5-check` 67/67, `m6-check` 47/47. `m5-check-live` needs a live backend and was not run.
11. USER VALIDATION (2026-11-24): the user ran the runbook at this tree and pasted the output: `m1-jws-check` `RESULT: 385/385`, `exit=0`, with `PASS 33c KNOWN GAP (closed by V3-M2b)`; `m1` to `m6` `-check` each `exit=0`; `menu-check` under `TZ=Pacific/Kiritimati` `RESULT: 46/46`, `exit=0`; and `.claude/scratch/camara-v3/show-m2.mjs` ending `SHOW-M2 OK`, `exit=0`, whose signed payloads carry `api`, `entry` (`P90D`, `P2Y`) and the boolean only, and whose two off-menu requests show `{"refused":"OUT_OF_RANGE"}` with `backend reads=0`. The first `show-m2.mjs` run failed with `ERR_MODULE_NOT_FOUND`: a defect in the main session's helper (it resolved the modules from the working folder), not in V3-M2; fixed to resolve from its own file, and the user re-ran it. No output of step 1 (`menu-check` in the default time zone) was pasted; the main session ran it at this tree (46/46, exit 0, in UTC, Pacific/Kiritimati and America/Adak). The V3-M1 record (314/314, 2026-11-23) does not carry over.

**DECISION**

1. The signed answer names the menu entry only (`entry`, for example `P90D`, `P2Y`); `maxAge` and `tenureDate` are not signed (user, 2026-11-23, "option 1"). Why: the two claims said the same thing twice, the user's aim is "the signed question should be 'is it P90D?', not a raw value or a date", and the smaller token fits the SimSwap envelope. The requester still sends the Sync26 field; the operator maps it to the entry before any read. Consequence: the V3-M1 signed shape the user validated on 2026-11-23 changes; that record stays as written on its date, and this module is validated again at its own count.
2. The Tenure envelope gap is closed by a new module, V3-M2b, directly after V3-M2 (user, 2026-11-24, "option 1"): a hybrid envelope, a fresh AES-256-GCM key per message for the signed answer and RSA-OAEP for that key only (the HPKE pattern; `m2-envelope.mjs` line 8 already named it). Why: shortening the claims only moves the limit to the next API with a long path; V3-M4 was too late because the gap already exists in committed code; a separate module keeps a security change in its own small diff and its own checkpoint. Numbered step 5b in prd §6 Phase 4b so cited step numbers do not change.
3. The menu is keyed by the CAMARA API path (`sim-swap/v2/check`, `kyc-tenure/v0.3/check-tenure`), the same value the signer signs (main session, review round 2; told to the user 2026-11-24). This is the menu format later offered to SimSwapTimeFrame.
4. Cases the spec left open were settled fail-closed: an absent request field refuses (no Sync26 default); an unusable `thresholdR` refuses; an unloadable menu refuses; a bad `today` is a caller bug and throws.

**OPEN ITEMS (documented, not fixed)**

- The signer checks the entry's type only; an operator must call `answerWithMenu` first. V3-M4 joins them (prd §4.4).
- A signed Tenure answer cannot be sealed for the blind hub (cases 33b/33c). V3-M2b closes it.
- A requester that asks the same question every day sees the day the answer changes (spec §6). Only billing and per-line query limits help.
- V3-S0 live half: still not run.

---

## 2026-11-23 — V3-M1 signed answer: spike PASS, built, six review rounds; the signed response is built, not filtered; caller migration moved to V3-M4; user-validated 314/314

**EVIDENCE**

1. V3-S0, first half (public documentation only, 2026-11-23): Orange Playground documents a mock KYC Tenure (`light/kyc-tenure/v0.2/check-tenure`, `tenureDateCheck`) and SIM Swap (`sim-swap/v1/check`, `maxAge`, and `/retrieve-date`). Both paths are older than Sync26 (Tenure v0.3.0, SimSwap v2.2.0). Orange states the "Light" tenure check is limited to 30 days. Not checked: that the account can call Tenure (each API is attached to the app separately); no live call was made.
2. V3-M1 spike (`.claude/scratch/camara-v3/spike-m1/spike.mjs`, against the frozen v2 core): pre-registered readout PASS. The Sync26 answers are unchanged when `attestation` is added; `contractType` and `latestSimChange` are rejected at sign (6 cases) and verify (8 cases, two key orders). Exit 0; with the closed-set guard removed (`cmp` differs at line 265), exit 1 with 15 FAIL. The main session re-ran both. The spike found that the v2 core rejects an `api` claim and does not check its value.
3. Build (`camara/v3/poc/`, copied unchanged from `camara/v2/poc/` in `a4283fb`): `m1-jws.mjs` gains a signed `api` claim (`sim-swap/v2/check`, `kyc-tenure/v0.3/check-tenure`), an exported `TENURE_CHECK`, `API_MISMATCH`, a `date` type for `tenureDate`, and `attachAttestation`, which signs the answer it takes from the body and throws only `TypeError` or `AttestationFailed`. Only `m1-jws.mjs`, `m1-jws-check.mjs` and `README.md` differ from v2.
4. Main-session check of the build: `attachAttestation` returned the answer UNSIGNED when a nonce was given and signing failed, while its comment called that fail-closed. Fixed: it throws `AttestationFailed`.
5. `/code-review medium`, round 1: 8 findings, all confirmed against the code and fixed. Most serious: `attachAttestation` attached any token string the signer returned, so a signature for another answer or nonce could be attached.
6. `/code-review medium`, round 2 (on the fix round): 10 findings, all confirmed and fixed. Most serious: a non-string nonce (for example `12345`) produced an unsigned answer with no error; and fields outside the answer (for example a raw `latestSimChange`) passed through unsigned beside the signature. Now only an absent nonce means "do not sign", and each schema listed its allowed unsigned fields (`contractType` for Tenure, none for SimSwap) — a filter later replaced, see decision 5. Also fixed: a Proxy trap escaping untyped, an inherited `api` on a polluted `Object.prototype`, `tenureDate` format, and the v3 spec §4.1 wording (the signature repeats the requester's own question, never the subscriber's raw value).
7. `/code-review medium`, round 3: 7 findings, all confirmed. Fixed: a body field with a getter could give the response and the signature different values (the body is now read once, into a snapshot, and a case checks every response answer value equals the verified claim); the allow-list applied with or without a nonce (later replaced, decision 5); a negative control that could not fail now can (proven); run-line and usage paths in the copied files now name `camara/v3/poc` (the 8 non-M1 files differ from v2 in those path strings only — 0 other lines, checked by the main session). Moved to V3-M2: the `tenureDate` range. (`/code-review low` before it returned no findings after one tool call in 4 seconds; not counted as a review.)
8. `/code-review medium`, round 4: two more paths past the filter — plain-field VALUES were unchecked (a `contractType` object could carry a raw date) and Symbol keys skipped the allow-list; fixed with value enums and a Symbol check. Round 5: an options-object getter escaped untyped; with no nonce an answer value was not type-checked (found by the main session); the review also asked whether `contractType` may travel unsigned beside a signature at all. That led to decision 5.
9. Spike of the build design, then the rewrite: see decision 5. `/code-review medium`, round 6 (on the rewrite): no new leak path. One defect: a schema with an answer field named `attestation` lost its signed value in the response; fixed by reserving `attestation` like `api` (`RESERVED_CLAIM`, mutation-proven: 7 cases red, restored green). Spec §4.1 now says a present but non-string or empty `nonce` (for example `null`) is refused.
10. Final agent run, re-run by the main session: `m1-jws-check` 314/314 (94 in v2), `m1-check` 20/20, `m2-check` 10/10, `m3-check` 26/26, `m4-check` 42/42, `m5-check` 67/67, `m6-check` 47/47, `demo` 35/35; every exit code 0. Every new guard was mutation-tested (cp backup, `cmp` differs, red case named, cp restore, `cmp` equal, green).
11. USER VALIDATION (2026-11-23): the user ran the runbook at this tree — `m1-jws-check` (expected `RESULT: 314/314`, exit 0), the other v3 suites and `demo` (exit 0 each), the frozen v2 `m1-jws-check` (94/94, no diff under `camara/v2`), and `.claude/scratch/camara-v3/show-signed.mjs` (a signed Tenure response has only `tenureDateCheck` and `attestation`) — and replied "V3-M1 validated". The output was not pasted; the user's statement is the record. The main session had run the same four steps first, each with the expected result. Earlier v2 user runs do not carry over.

**DECISION**

1. Caller migration (moving M2/M6/demo from the raw-Ed25519 core onto JWS, the never-run V2-M3) moves to V3-M4, not V3-M1 as decision 5 of the entry below says (user, 2026-11-23). Why: V3-M1 must work alone; the migration touches about 3,000 lines of integration code (`demo.mjs` 1611, `m6-check.mjs` 1323), which is the joining module's job. The entry below stays as written on its date.
2. The "threshold above the cap" leak test moves from V3-M1 to V3-M2 (spec approved by the user, 2026-11-23). Why: M1 has no cap, so the test would be vacuous there (MEMORY: a leak-control test must pick a threshold above the cap). M1 tests that no raw field enters the signature.
3. If the Playground cannot check 2 years of tenure, the docs show that floor in principle and the item stays open (user, 2026-11-23).
4. Every case the spec left open was settled fail-closed (repo rule): an absent nonce is the only "do not sign"; `null` or `""` is refused (spec §4.1).
5. `attachAttestation` BUILDS the signed response instead of filtering the body (user, 2026-11-23: "simple > clever"). Why: review rounds 1 to 5 each found a new path past the filter (extra fields, field values, Symbol keys, getters, answer values without a nonce), all in the same helper, while the core had no new finding after round 1. A signed response is now only the answer field and `attestation`; nothing else from the body is copied. Consequence: Tenure's `contractType`, a raw subscriber value that would have travelled unsigned beside the signature, is left out of a signed response; a request without `nonce` gets today's Sync26 response unchanged. Proven first by a spike (`.claude/scratch/camara-v3/spike-m1b/spike.mjs`): 61/61 PASS over every leak probe from the five rounds, exit 0; the mutant that returns the whole body plus the signature (one line differs) exits 1 with 21 FAIL. The main session re-ran both. The filter code (`plain` map, enums, allow-list, Symbol check) was removed.

**OPEN ITEMS (documented, not fixed)**

- The missing-answer-key guard in `attachAttestation` is an equivalent mutant: removing it leaves the suite green, because `attestAnswer`'s type check rejects the same input. It stays as defense in depth.
- Signed refusals still do not name the API they refuse. This is V3-M2 scope (prd §4.4).
- M1 checks the question's type only: `tenureDate` `0000-01-01` or a future date, and `maxAge` 0, negative or above 2400, all sign (review rounds 3 and 4). The allowed range (Tenure's threshold R up to today; `maxAge` 1 to 2400 h; else `400 OUT_OF_RANGE`) is the operator's limit, so it is V3-M2 scope, not M1.
- V3-S0 live half: not run. It needs the user to confirm KYC Tenure is attached to the app.

---

## 2026-11-23 — CAMARA replies on #705 and PR #331; Sync26 moved toward the proposal; camara/v2 frozen, CAMARA v3 spec opened

**EVIDENCE**

1. Replies, read 2026-11-23 via `gh`, filed verbatim: APIBacklog PR #331 comment 7095374989 (albertoramosmonagas, 08:22:36Z): the 2026-09-03 replies "cover the three TSC points"; the decision sits with the Commonalities WG on #705; post the outcome on #331. Commonalities #705 comment 7100177380 (rartych, 11:51:29Z): response signing "has not been decided yet" and is a Governance/TSC question; use the Sync26 definitions (the age band moved to the Sandbox repo SimSwapTimeFrame); "fully AI-generated contributions" need "clear human involvement, technical understanding, and ownership"; windowed disclosure is worth discussing after the overall direction is agreed. Records: `camara/v2/docs/pr331-comment-received-2026-11-23.md`, `camara/v2/docs/commonalities-705-comment-received-2026-11-23.md`.
2. The user's reply was posted on #705 on the user's instruction ("post it"): comment 7101615313, 12:46:54Z, read back identical except one trailing newline. Record: `camara/v2/docs/commonalities-705-reply-posted-2026-11-23.md`.
3. Releases, read 2026-11-23 via `gh`: SimSwap r4.3 (v2.2.0), DeviceSwap r4.3 (v1.1.0), NumberVerification r4.2 (v2.1.1), KnowYourCustomerMatch r2.3 (v1.0.0), KnowYourCustomerFill-in r2.3 (v0.5.0), KnowYourCustomerAgeVerification r2.3 (v0.3.0), Tenure r3.4 (v0.3.0), DeviceLocation r4.3 (location-verification v3.1.0). `/retrieve-age-band` is absent from SimSwap r4.3 and from `main`; the SimSwapTimeFrame README says the TSC moved it on 2026-09-17 and SimSwap#292 removed it before r4.1. SimSwapTimeFrame `code/API_definitions/` holds only the template README (last commit 2026-10-20).
4. Shape diff, old cited version against Sync26 (agent summary, main session spot-checked each cited line): Tenure r3.4 `kyc-tenure.yaml:27-52` adds an operator regulatory threshold date R, "not part of the API request", with `400 OUT_OF_RANGE`; kyc-age-verification r2.3 `:57` adds `400 OUT_OF_RANGE` outside "the narrower range or set of values agreed during onboarding" (the old version named no error); NumberVerification r4.2 `:30-34` adds single-use, non-refreshable, at most 300 s tokens "to prevent replay attacks"; SimSwap r4.3 `:544` and DeviceSwap r4.3 `:494` add `BadRequestWithRange400`; `maxAge` unchanged (hours, 1-2400); kyc-match score now 0-99. No Sync26 file of the six contains "jws", "signature", "nonce" or "attest" (case-insensitive grep, 0 hits each).

**DECISION**

1. CAMARA moved toward the proposal on its own: operator-set limits refused with `OUT_OF_RANGE`, yes/no answers, `not_available`, token replay protection. These are cited as CAMARA's work and no longer claimed as new (new no-go 19). What stays ours: the signed answer, a published menu, tighten-only, ranges on open values (v3 §3). The next #705 comment says that the floor moved toward the proposal (user, 2026-11-23).
2. The "finish what they started" precedent moves from `/retrieve-age-band` to Tenure's threshold R and kyc-age-verification's `OUT_OF_RANGE`, both released (user approved the plan, 2026-11-23).
3. `camara/v2/` is FROZEN as the record of the #705 round, to keep the CAMARA history (user, 2026-11-23). The v3 spec is a permanent document at `docs/product/camara-v3-spec.md` (user chose option A over `camara/v3/docs/`, 2026-11-23); §3 and no-go 11 gain a stated exception for one permanent spec per major project version. `camara/v3/` gets the CAMARA-facing records and filing text as they arrive; v3 cites `camara/v2/poc/` until code changes; the OpenAPI sketch is rewritten in `camara/v3/spec/` as a separate step, on Tenure `/check-tenure`, SimSwap `/check` and `/retrieve-date`.
4. The route follows the codeowner: response signing to Governance/TSC first, with Tenure + SimSwap `/check` signed as the first case (v3 §4.5); Commonalities guidance after; ranges as a contribution to SimSwapTimeFrame.
5. The v3 work is broken into modules, each POC-first and user-validated, with doc steps between them in dependency order (prd §4.4 v3 ladder, §6 Phase 4b): V3-S0 Orange check, V3-M1 signed answer, V3-M2 published menu, the OpenAPI sketch, V3-M3 tighten only, V3-M4 first-case demo, the Governance/TSC ask, V3-M5 live, the SimSwapTimeFrame contribution, V3-M6 range. The first drafts had no modules; the user asked for this break-down (user, 2026-11-23). The open V2-M3 items (caller migration, off-menu `maxAge`) move to V3-M1 and V3-M2, because `camara/v2/poc/` is frozen.

---

## 2026-11-15/21 — -04 SUBMITTED and posted 2026-11-15; posted bytes match the repo; ietf/v5 frozen; posted before /branch-review

**EVIDENCE**

1. User, 2026-11-15: "submitted". The user submitted before `/branch-review` ran and before any author-tools output was pasted into the session.
2. Datatracker submission API, read 2026-11-15: submission 172386, rev 04, state `posted`, submission date 2026-11-15, document date 2026-11-15, 38 pages, 13600 words, `draft` field set to the document. An earlier upload the same day, submission 172382 (rev 04, 38 pages, 13600 words), is in state `cancel`. Document API: rev 04, expires 2027-05-19T13:58:20Z; re-read 2026-11-21, unchanged.
3. Datatracker submission checks on 172386: idnits passed, 0 errors, 0 warnings; idnits3 passed, 0 errors, 0 warnings. These are the only idnits record for -04.
4. The posted XML was fetched from `https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-04.xml` and compared with `ietf/v5/docs/draft-hamr-oauth-agent-delegation-04.xml` at main: `cmp` exit 0; both SHA-256 `a97bbf3a878b6e38cbad9888951b3b708e23e9a001f915bb080104cb3ef3e7fd`. The posted text reads "15 November 2026" and "Expires: 19 May 2027".

**DECISION**

1. `ietf/v5` is now the FROZEN record of -04, byte-identical to the posted bytes; a new revision opens `ietf/v6` (user, 2026-11-21: "1 and commit/push in main").
2. The order is recorded as it happened: -04 was posted before `/branch-review`. The review is still owed on the -04 changes (`72f5df9..0078804`) and runs after posting.
3. Committed directly to main, without a pull request or a version bump, by the user's instruction (2026-11-21). The next release's CHANGELOG entry covers it.
4. Not fixed, flagged: prd.md D6 and the IETF key-dates paragraph (§9 area, "The live document expires 4 March 2027") still state the -00 expiry as current. Pre-existing since -01, outside this sweep.

---

## 2026-11-21 — CAMARA follow-up posted on Commonalities #705 and APIBacklog PR #331

**EVIDENCE**

1. `gh`, read 2026-11-21: Commonalities #705 OPEN with no comments since it was filed on 2026-09-01; APIBacklog PR #331 OPEN, last comment 2026-09-03 (the user's reply to the TSC's three points). Both were past CAMARA's 6-week inactivity limit.
2. The earlier #705 draft (agreed 2026-11-09) was not found in the repo or in any scratchpad; it was written again on 2026-11-21 from the live #705 and #331 text.
3. Posted 2026-11-21 on the user's instruction ("post both"): #705 comment 7065696847 at 16:30:24Z; #331 comment 7065699165 at 16:30:35Z. Each was read back from GitHub and diffed against its draft: identical except one trailing newline from the read-back. Every link in the #705 comment returned HTTP 200 before posting. Records: `camara/v2/docs/commonalities-705-status-posted-2026-11-21.md`, `camara/v2/docs/pr331-status-posted-2026-11-21.md`.

**DECISION**

1. Follow up on #705 first and on #331 second, because the agreed 2026-09-01 route made #705 the active step (user, 2026-11-21).
2. The 2026 TSC election was not entered: it fills Sub Project seats with Maintainers, and the user is not a Maintainer of any `camaraproject` repository (no hit for `hamr0` in a GitHub code search on 2026-11-21; default branches only, so not proof).
3. Released as v0.16.2 with these two records only (user, 2026-11-21). The -04 posting record and the `ietf/v5` freeze follow separately.

---

## 2026-11-15 — -04 document date and CAMARA status date set to 2026-11-15; not submitted

**EVIDENCE**

1. User, 2026-11-15: "update v5 with today's date as submission has to be within 3 days from last edit", then "option 2, then changelog", then "pr and merge directly".
2. The -04 XML has one document date, line 17. It changes from `day="9"` to `day="15"`. The file has no hard-coded expiry; xml2rfc derives it from the document date. `xmllint` exit 0; ASCII only.
3. CAMARA, read 2026-11-15 via `gh`: APIBacklog #330 OPEN, last comment 2026-09-01; PR #331 OPEN, not merged, review decision REVIEW_REQUIRED, label "API Proposal", last comment 2026-09-03, last update 2026-09-28; Commonalities #705 OPEN, no comments, no labels, last update 2026-09-01. Appendix A's sentence "both are open, and neither is accepted or adopted" stays true.

**DECISION**

1. Appendix A's CAMARA status date and its Changes-since-03 row move to 2026-11-15 (user chose option 2 over keeping 2026-11-09), on EVIDENCE 3.
2. Released as v0.16.1 through a pull request merged directly; `/branch-review` is still deferred to before submission (user, 2026-11-15). Submission must happen by 2026-11-18, or the document date is set again.

---

## 2026-11-08/09 — -04 opened: broader x, QUERY is r, rwxlite and exam #6 figures; not submitted

**EVIDENCE**

1. User scope, 2026-11-08: "add that model, the new numbers and broadening of x to ietf, nothing more than that."
2. rwxmap, read 2026-11-08 at tag v0.11.0 (commit `feff27a`, 2026-11-07): `docs/product/prd.md:104-138` carries D137, "x is widened to one test ... the definition does not change"; `docs/wiki/decisions-log.md:148-153` carries D134 (QUERY is r, user ruling 2026-11-04) through D139. rwxlite tag v0.3.1, commit `5069dfa`; fp32 model sha256 `bbe1997d43020724f9eab9e42e8f6337e9640fe46f764b6fceac1eb1d000a3cf`.
3. The rwx session answered six questions on 2026-11-08 and corrected itself the same day: cite exam #6, not exam #5. The main session read the exam #6 record on rwxmap local branch `exam6-prep`, commit `ba07cc2`, `docs/wiki/exam-prereg-exam6.md:163-173,257`: 1588 operations, five APIs (Grafana, NocoDB, Radarr, Cloudsmith, Invoice Ninja), scored once 2026-11-08 from the npm install, truth sha256 verified before scoring. Mode a (default, threshold 0.90) 1434 / 35 / 119 (90.3% right, 2.2% looser, 7.5% tighter); mechanical 1305 / 43 / 240; rwxlite alone at 95 1288 / 13 / 287. Two blind Sonnet labellers agreed on 1564 of 1588; the user ruled the 24 others. The record was not on GitHub when read.
4. Leakage: the exam #6 pre-registration checked provider names and brand aliases only (`exam-prereg-exam6.md:45-49`). On 2026-11-09 the main session compared every provider and vendor name in rwxlite `data/round13` train, val and v3eval with `poc/exam6-shortlist/excluded-vendors.txt` at `ba07cc2` (6,499 names, `LC_ALL=C` sort): 0 missing in each; none of the five exam providers is in the list.
5. RFC 10008, "The HTTP QUERY Method", fetched from rfc-editor.org and bib.ietf.org on 2026-11-08/09: QUERY is safe and idempotent.
6. Build: `8aa4216` opens `ietf/v5/docs` (diff against -03: docName, seriesInfo, date only); `a6c813d`, `046e218` and `d793718` apply the approved rows by script. Each committed XML was `cmp`-identical to a dry run the main session checked; `xmllint` exit 0; every xref resolves; ASCII only. `032b735` merges `docs/eagf-correspondence` (five correspondence records).
7. CAMARA, read 2026-11-09 via `gh`: APIBacklog #330 OPEN, PR #331 OPEN, Commonalities #705 OPEN with no comments and no activity since 2026-09-01.
8. author-tools render, reported by the user on 2026-11-09: "(2) Expected a valid submissionType (stream) setting, one of IETF, IAB, IRTF, independent, editorial, but found None. Will use 'IETF'". The user reported two warnings and pasted one; the idnits summary and page count were not pasted. Not a clean idnits record.

**DECISION**

1. x keeps "cannot be undone" and gains the D137 test and the access clause, because D137 states the definition does not change; access grants become x, narrowing stays w.
2. QUERY defaults to r (user, 2026-11-09). This loosens -03's default for one method, on the ground that RFC 10008 defines QUERY as safe.
3. Cite exam #6, the released configuration scored once; exam #5 figures are history. Jev figures removed (user, 2026-11-09): Jev was not scored on the new truth.
4. "Had not seen" narrowed to a provider-name check, and named as a third limit (user approval 2026-11-09), because the check compares names, not calls (EVIDENCE 4).
5. Security Considerations corrected: setting another person's password, or granting or widening their access, is x (user approval 2026-11-09). Appendix A's CAMARA date moves to 2026-11-09 (EVIDENCE 7).
6. bareguard text unchanged, still pinned at `962ed98`, per the "nothing more" scope.
7. Release v0.16.0 cut before submission and `/branch-review` deferred to before submission (user, 2026-11-09, "1b, 2b"). The user has not yet read the full -04 text; that read, the review, a dated author-tools idnits run, and the document date are open before submission on or after 2026-11-14.

---

## 2026-10-22 — -03 SUBMITTED and posted; posted bytes match the repo; both idnits versions clean

**EVIDENCE**

1. The user submitted `ietf/v4/docs/draft-hamr-oauth-agent-delegation-03.xml` at `403f7c8` on 2026-10-22, before the re-review of `403f7c8` and before a full author-tools run. The user reported this after the fact ("already submitted").
2. Datatracker submission API, read 2026-10-22: submission id 170776, state `posted`, submission_date 2026-10-22, document_date 2026-10-22, 37 pages, 13022 words, title "An Attenuated Delegation Profile for Automated Agents". New-revision events: rev `03` at `2026-10-22T21:56:56Z`. The document API still showed rev `02` when read on 2026-10-22 and again on 2026-10-23.
3. `https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-03.xml` (HTTP 200) is byte-identical to the repo file at `403f7c8` (`cmp` exit 0; sha256 `e8b9595e913f386db945480765bbc37fc20a9fada61956b972004c17db493455`).
4. `https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-03.txt` (HTTP 200, sha256 `792737844b5180beff5247dea6c6d74a9582fd3c56b4bac70e98b4e29e8ccb23`): header "Expires: 25 April 2027", dated "22 October 2026", last footer "[Page 37]".
5. The submission status page `https://datatracker.ietf.org/submit/status/170776/`, fetched 2026-10-22. Verbatim:
   - "Your Internet-Draft has been verified to pass the submission checks."
   - idnits 2.17.1: "Checking boilerplate required by RFC 5378 and the IETF Trust ... No issues found here." "Checking nits according to https://www.ietf.org/id-info/1id-guidelines.txt: ... No issues found here." "Running in submission checking mode -- *not* checking nits according to https://www.ietf.org/id-info/checklist . ... No nits found."
   - idnits3: "idnits 3.1.0 (submission mode): 0 errors, 0 warnings, 0 comments" ... "No nits found."
6. `/branch-review` re-review of `8b1f949..403f7c8` ran after the posting: verdict ready, no blockers, all 11 security lines ran; its docs sweep committed `deaadf6`.

**DECISION**

1. `ietf/v4/docs` is now the frozen -03 record. EVIDENCE 3 shows it is the posted bytes.
2. The expiry in `CLAUDE.md`, `README.md`, and `prd.md` changes from "2027-04-25, computed, not yet shown by Datatracker" to "25 April 2027, per the posted text" (EVIDENCE 4).
3. The two gates the user skipped before submitting were run afterwards: the re-review (EVIDENCE 6) and the idnits record (EVIDENCE 5, from Datatracker's own checks rather than an author-tools run). Neither found an issue. The RFC 6234 downref that idnits 2.17.1 listed for -02 does not appear for -03.

---

## 2026-10-22 — -03 render checked (37 pages); document date set for submission; the "unsure means x" sentence names who acts

**EVIDENCE**

1. `/branch-review` ran at `8b1f949` (whole branch `770ba29..8b1f949`, level medium): verdict ready, no blockers, all 11 security lines ran, every suite exit 0 (`m5-check-live.mjs` exit 2 by design). It logged one nit: §actionClass said "Where it is not clear whether a call can be undone, the call is x", while §Classification gives PUT and PATCH a starting class of w, and the sentence did not say who it binds.
2. The user rendered `ietf/v4/docs/draft-hamr-oauth-agent-delegation-03.xml` at `8b1f949` with author-tools (render only, no idnits) on 2026-10-22 and pasted the warnings. Verbatim:
   - "(2) Expected a valid submissionType (stream) setting, one of IETF, IAB, IRTF, independent, editorial, but found None. Will use 'IETF'"
   - "(17) The document date (2026-09-19) is more than 3 days away from today's date"
3. The user reported the rendered text at 37 pages, read from the last page footer. -02 was 34 pages (Datatracker, 2026-09-20). This is the user's reading of the render, not a Datatracker count.
4. The change was built in a scratchpad copy of `8b1f949` and checked: `xmllint --noout` exit 0; no non-ASCII character; BCP 14 keyword count 91 before and after; the diff is the date line and the one sentence.

**DECISION**

1. Warning (2) is expected and stays: `submissionType` was settled as absent for -02 on 2026-09-20, because with it present idnits3 raises `SUBMISSION_TYPE_UNEXPECTED` on an unadopted draft.
2. Warning (17) is cleared: the user will submit today, so the document date is set to 22 October 2026 (plan row 2).
3. The user approved the nit fix ("fix nit yes"). The sentence now reads "Where the party that declares a class is not sure whether a call can be undone, it declares x." It binds the menu signer, not a verifier using the method default, so the two sections can no longer be read two ways. No BCP 14 keyword was added.

---

## 2026-10-22 — -03 Implementation Status narrowed to the agent-auth proof-of-concept; the action-class suite no longer cited

**EVIDENCE**

1. The 43 cases of `ietf/v4/poc/m7-check.mjs` were read on 2026-10-22. Every method case uses GET or POST, plus one case with an unknown method (BREW). No case tests the PUT, PATCH, or DELETE default. So the -02 defaults were never pinned by a test, and changing them alone would have left the suite green.
2. Suites re-run on 2026-10-22 at `5e2c8b5`, by exit code: `camara/v2/poc` m1 20/20, m1-jws 94/94 (the 114 cited), m2 10/10, m3 26/26, m4 42/42, m5 67/67, m6 47/47, all exit 0; `m5-check-live.mjs` exit 2, by design, with no live backend. `ietf/v4/poc/m3-check.mjs` 26/26, exit 0, published floor `{ simType: 'voice+data', tenureMin: 'P2Y', swapAgeMin: 'P90D' }` (line 11).
3. The -02 text said the PoC runs V9, a two-request form of V11, and the V4 rule on classSource and writeBudget. All three are `m7` features. `m3` has no credentialAgeMin axis. So with `m7` not cited, no cited code runs any vector.
4. The text was built in a scratchpad copy of `5e2c8b5` and checked: `xmllint --noout` exit 0; no non-ASCII character; BCP 14 keyword count 91 before and after; every `xref` resolves.

**DECISION**

1. The user asked what value the PoC adds to -03, and first said to drop it. They then clarified ("keep camara agent auth part, it hasnt changed in code so no code needs to change, keep its mentions and its place for ref"). They had taken the PoC to be the rwxmap side. The user approved the narrowed text ("approve").
2. Placed: the PoC entry is kept in its place and covers the agent-auth side only, the attestation core (114) and floor comparison (26), with the date re-run 2026-10-22. The action-class bullet (43) is removed. The gaps go from four to two: the -01 axis names, and no end-to-end run. A new paragraph says no code implements action classes, a signed menu, or the budgets, and no code runs the vectors. Test Vectors says no code runs them. "Changes since -02" gains one bullet.
3. No code changed. The PoC spec for DELETE x / PATCH w (cases 44-50) was written and not built; it is withdrawn. Plan row 13 ("state the PoC's class defaults") is superseded by this entry. `change-plan-03.md` stays as a dated record.
4. `ietf/v4/poc` stays in the repo unchanged, `m7` included. Its README and the layout rows say what -03 cites.

---

## 2026-10-22 — -02 posting confirmed against Datatracker; prd.md §9 row for 2026-09-19/20 added

**EVIDENCE**

1. The Datatracker document API (`/api/v1/doc/document/draft-hamr-oauth-agent-delegation/`), read on 2026-10-22, gives rev `02`, time `2026-09-20T20:38:30Z`, expires `2027-03-24T20:38:30Z`, pages 34, stream None. The new-revision events give `02` at `2026-09-20T20:38:30Z`, `01` at `2026-09-02T10:58:54Z`, and `00` at `2026-08-31T14:17:34Z`.
2. Before this entry, no findings entry recorded the -02 posting itself. The four entries of 2026-09-19 and 2026-09-20 record the idnits3 work up to the upload. `prd.md` §9 had no row for those four entries; its newest row before 2026-10-22 was 2026-09-13/18.
3. `CHANGELOG.md` has "## 0.14.1 — 2026-09-20", and tag v0.14.1 points at `770ba29`.

**DECISION**

1. The user approved adding the missing §9 row on 2026-10-22 ("2 yes"). One row indexes the four 2026-09-19/20 entries and states the posting from EVIDENCE 1. It links to the newest of them.
2. The posting facts in `CLAUDE.md`, `README.md`, and `prd.md` D3 ("posted 2026-09-20", "expires 23 March 2027 (Datatracker: 2027-03-24)") match EVIDENCE 1. No change is needed there.

---

## 2026-10-22 — -03 row 18 sweep: old r/w/x wording classified; layout blocks, prd.md, and the v4 PoC README brought up to -03

**EVIDENCE**

1. The sweep ran at `648d129` over every tracked file outside the frozen and dated trees (`ietf/v1-v3/`, `camara/v1/`, `docs/logs/`, `docs/archive/`, `.claude/`). Terms: "own things", "own stuff", "beyond the caller", "reaches beyond", "repeatable", "by effect", "be undone", "another party", 78.4, 17.5%, 4.2%, 5465, `56b3310`, DELETE near w, PATCH near x. A second pass read `README.md`, `CLAUDE.md`, `docs/product/prd.md`, `docs/index.md`, `ietf/v4/poc/README.md`, and `ietf/v4/docs/change-plan-03.md` for wider terms (reach, effect-capable, actionClass, r/w/x, -02, -03, v4, rwxmap, bareguard). GitHub description and topics were read with `gh repo view`.
2. Hits and classes:
   - Out of date, fixed here: the layout blocks in `README.md` and `CLAUDE.md` had no `ietf/v4` row; the `prd.md` D3 row named v1 to v3 only; `prd.md` §9 had no row for the -03 work; `ietf/v4/poc/README.md` was titled `ietf/v3/poc` and its run commands, and the run-path comment in `ietf/v4/poc/m7-check.mjs`, pointed at `ietf/v3/poc`.
   - PoC module, not changed here: `ietf/v4/poc/m7-actionclass.mjs:225-230` carries DELETE w and PATCH x. The -03 XML (Implementation Status) states this gap, which is true today.
   - At submission: `README.md:44` names `-02` as the current IETF draft, which stays true until -03 is posted.
   - Kept as dated history: "Defined r, w, and x by effect" in the XML's "Changes since -01" (Q3); `ietf/v4/poc/spike-a/` (the 2026-09-01 dataset: CSVs, `judge.py`, `disagreements.md`); `ietf/v4/poc/README.md:308` (inside a dated 2026-09-06 section); `change-plan-03.md`, `findings.md`, and `docs/index.md` rows.
   - Correct as is: the XML's "undone" hits at lines 165, 698, 704, 1312 use the new definition; the GitHub description and topics name no r/w/x wording.
   - The old figures (78.4, 17.5, 4.2, 5465, `56b3310`) appear in no live file.
3. `diff -rq ietf/v3/poc ietf/v4/poc` was empty before this change, so "copied unchanged" was exact. At `648d129`, `node ietf/v4/poc/m7-check.mjs` gave 43/43 and `m3-check.mjs` 26/26, both exit 0.
4. The new `prd.md` §9 link anchor was derived from the heading with the same rule that reproduces an existing §9 anchor (`2026-09-18---02-whole-document-read-...`).
5. Found, not fixed: `prd.md` §9 also has no row for the -02 submission and idnits3 work of 2026-09-20 (four findings entries). This predates -03.

**DECISION**

1. The user asked to "fix all docs" on 2026-10-22. Fixed: the two layout blocks (a v4 docs row and a v4 poc row; v3 poc now says "copied unchanged into v4"); the D3 row and its artifact list; a new §9 row for 2026-10-22; "Last updated" to 2026-10-22; the v4 PoC README title, a -03 status paragraph, and its run paths; the run-path comment in `m7-check.mjs` (a comment only; the v3 copy carried the same kind of change, 2026-09-04).
2. The PoC code and `README.md:44` stay as they are, for the reasons in EVIDENCE 2. The missing 2026-09-20 §9 row goes to the user.

---

## 2026-10-22 — -03 Changes since -02 appendix and RWXMAP date placed; Test Vectors checked, no change

**EVIDENCE**

1. Row 15, Test Vectors. The four kept vectors (V4, V6, V9, V11) and the full V1-V11 set cited from posted -01 were checked against the new definition and the DELETE default. No vector uses the PUT, PATCH, or DELETE method default. Only V9 uses a method default, and it is POST, which stays x. No vector rests on the reach definition.
2. Each bullet of the new appendix was checked against the -03 XML at `f94b735`: the chmod definition is in §action-class; "DELETE, ... default to x" is in §classification; the harness sentence ("A harness that meets a new API during a job may build ...") is in §classification; "A w call can change another person's ..." is in §security; the GitHub, Cloudflare, and AWS comparison is in the Introduction; the MCP and WebMCP mapping is in §menu-publication. The reference anchors BAREGUARD, WEBMCP, GITHUB-TOKENS, CLOUDFLARE-TOKENS, and AWS-IAM are in -03 and not in posted -02.
3. The text was built in a scratchpad copy of `f94b735` and checked: `xmllint --noout` exit 0; no non-ASCII character; BCP 14 keyword count 91 before and after; every new `xref` resolves (the RFC targets come from `xi:include`, as before); the diff is the one date line and the 18 added appendix lines.

**DECISION**

1. The user approved rows 15-17 on 2026-10-22 ("approve 15-17"). Placed as approved: a new non-normative appendix "Changes since -02", directly before "Changes since -01", with eight bullets; the RWXMAP reference date set from September to October 2026, because the draft cites rwxmap at `d1367d3` (commit date 2026-10-04). The RWXMAP title stays.
2. Row 15 needs no text change. The "Changes since -01" appendix stays as it is (Q3); its bullet "Defined r, w, and x by effect" is kept as a dated record of what -02 did.

---

## 2026-10-22 — -03 Publication and Implementation Status approved and placed; bareguard does not ask on over-tight calls

**EVIDENCE**

1. rwxmap's steps were read from its code at `d1367d3` (`src/flow.js`, `src/step1.js`, `src/step3.js`): step 1 gives r by method (GET, HEAD, OPTIONS) or by a read verb leading a POST; step 2 gives x to every DELETE, by method, and to a can't-undo lead verb on any write method; step 3 gives w to PUT and PATCH by floor and to a set-back verb; an unclaimed row floors at x. `reviewHint()` marks `tight` (x on a POST) and `loose` (w on a PUT or PATCH from the method floor).
2. bareguard was read at `962ed98` (npm 0.25.1). `bareguard.context.md`: `clampRwxLetters` attenuates a child's letters, "never wider than this gate's own grant"; `rwx.unlisted`, "denied, never asked"; `askOn` is `"none"` (default) or `"loose"`; `rwx.ask` fires only "under `askOn:"loose"`" when "the letter IS covered, but the matched entry's marker is `"loose"`", and "never fires for a letter that would otherwise deny". Lines 476-478: "The marker only ever tightens. It never grants a letter a bare `rwx.denied` would still deny, never skips a deny, and never turns a deny into an ask or an allow. `tight` and `settled` never ask, no matter what `askOn` is set to." No grant expiry was found in `README.md` or `bareguard.context.md`. bareguard's letters are independent (`clampRwxLetters("rwx")` on an `r-x` parent gives `"r-x"`).
3. The draft's budgets are each "a non-negative integer", so a wBudget of 0 is valid, and "actionClass x with wBudget 0" allows r and x calls and no w call.
4. The text was built in a scratchpad copy of `b9e743a` and checked: `xmllint --noout` exit 0; no non-ASCII character added; BCP 14 keyword count 91 before and after; every new `xref` resolves; no `ietf/v3/poc` path is left. The bareguard reference title is the repository name only, because the repository has no short title.

**DECISION**

1. The user approved the review file on 2026-10-22, including the optional sentence that "r-x" is actionClass x with wBudget 0. Placed as approved: the Publication paragraph (chmod reading, a menu built when a job starts, spec discovery as the hard part, the M3 figures); a new Publication paragraph on MCP and WebMCP hints and why a signed menu gives them a trusted source; the rwxmap entry replaced; a new bareguard entry and reference; the PoC paths moved to `ietf/v4/poc`, and its lag bullet now names DELETE as well as PATCH.
2. One sentence the review file did not show was also changed, because it would otherwise be false: the Implementation Status opening said "Both implementations below" and "Neither"; with bareguard there are three, so it now says "All three implementations below" and "None".
3. The user asked to "clarify bareguard does that", meaning asking a person about a call that may be classed too tight (EVIDENCE 2). bareguard's own documentation says it does not: a marker "never turns a deny into an ask", and `tight` "never ask[s]". The bareguard entry states only what bareguard does today. The Introduction's "the harness can ask a person instead of refusing" makes no claim about bareguard and stays as approved. Whether to add that behaviour to bareguard is the user's decision in the bareguard repository, which this session does not edit.

---

## 2026-10-22 — -03 normative change approved and placed: chmod r/w/x, DELETE to x, the C1 sentence, the A1 limit

**EVIDENCE**

1. The text was built in a scratchpad copy of the committed `-03` (`16b87c6`) and checked before placement: `xmllint --noout` exit 0; no non-ASCII character in any added line; the document's count of BCP 14 keywords is 91 before and after, because the only keyword in the added lines is the existing "MUST NOT be higher", re-wrapped.
2. On the rwxmap M3 exam (findings, 2026-10-22, EVIDENCE 11), the DELETE-to-x method default was right for 548 of 558 DELETE calls and loosened none.
3. A search of the new text for the old rule's wording finds it in two places only: the rwxmap paragraph of Implementation Status (plan row 12, not yet edited) and the "Changes since -01" appendix, which is a dated record of `-02` and is kept as it is.

**DECISION**

1. The user approved the normative review file on 2026-10-22 ("approved"). Placed as approved:
   - §actionClass: r reads and changes nothing; w changes something a later call can set back; x cannot be undone. "Whose resource a call changes does not change its class." Unsure is x. The "MUST NOT be higher than its parent's" rule is unchanged.
   - §Classification: DELETE moves from the w default to the x default; the text names a delete to a restorable trash as a DELETE that is really w.
   - §Classification: the C1 sentence, so a harness may build and sign a menu for a new API during a job, before it admits that API's first call.
   - §Security Considerations: the A1 limit, a w call can change another person's setting, and a menu may declare such a call x.
2. The PoC still classes DELETE as w and PATCH as x. Implementation Status will say so until the PoC module is done.

---

## 2026-10-22 — -03 Introduction approved and placed; AWS and Cloudflare sources checked

**EVIDENCE**

1. P5, AWS, fetched 2026-10-22. Page title confirmed by `curl`: "Access levels in policy summaries", `https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_understand-policy-summary-access-level-summaries.html`. "AWS defines the following access level classifications for the actions in a service": List, Read, Tagging, Write, Permissions management. Write: "Permission to create, delete, or modify resources in the service. For example, the Amazon S3 actions `CreateBucket`, `DeleteBucket` and `PutObject` have the **Write** access level." The per-service action tables for Lambda and S3 did not load, so no per-action Lambda row is cited. `AssumeRole` `DurationSeconds`: "Minimum value of 900. Maximum value of 43200", default 3600, capped by the role's maximum session setting of 1 to 12 hours.
2. P6, Cloudflare, fetched 2026-10-22. "Create API token" (title confirmed by `curl`; "Last updated Apr 20, 2026"): "Most groups offer `Edit` or `Read` options. `Edit` is full CRUDL (create, read, update, delete, list) access, while `Read` is the read permission and list where appropriate." Permissions are segmented into zone, account, and user categories. "Restrict tokens": "By default, tokens do not expire and are long lived"; a TTL sets `notBefore` and `notAfter`. The permissions page shows both "Edit" and "Write" for the same groups in duplicated tables, so the draft cites the create-token page only.
3. GitHub page title confirmed by `curl`: "Permissions required for fine-grained personal access tokens - GitHub Docs".
4. The new Introduction text was built in a scratchpad copy of the `-03` file and checked before placement: `xmllint --noout` exit 0; every new `xref` resolves to exactly one anchor; no non-ASCII character and no capitalised BCP 14 keyword in any added line.

**DECISION**

1. The user approved the Introduction review file on 2026-10-22 ("all approved"). It was drafted by the agent from the user's own points of the same day and only from them. Placed as approved: three new paragraphs (how providers limit access today; why that does not fit per-job agents; the per-job scope, with the read-only Lambda and S3 example), the class bullet in the chmod reading, the menu bullet with the M3 exam figures and the ask-a-person widening, one clause in the flight example, and two sentences in the Abstract.
2. The user's framing of the GitHub example, 2026-10-22: it is "not necessarly to match rwxmap but to give a sense of how fragmented solutions are out there and complicated and completly unready for agentic automation as at still assumes humans consuming apis and not agents". The text compares GitHub, Cloudflare, and AWS on that basis, and adds one fact all three sources state: delete sits in the same level as edit.
3. "Ask on over-tight" is written as a harness design ("the harness can ask a person instead of refusing"), tied to the existing widening rule. It is not attributed to bareguard, which today asks on rwxmap's `loose` marker; the bareguard entry in Implementation Status will state what it does.
4. Four informative references are added: WEBMCP, GITHUB-TOKENS, CLOUDFLARE-TOKENS, AWS-IAM. The two undated vendor pages carry an access date.

---

## 2026-10-22 — -03 opened: r/w/x reframed to the chmod reading (rwxmap D87); four rulings A-D

**EVIDENCE**

1. Sources read on 2026-10-22, not memory: the posted `-02` at `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`; rwxmap at commit `d1367d3` (v0.7.2) — `README.md`, decisions D87, D88, D100, D104 and D119 in `docs/wiki/decisions-log.md`, and the M3 exam record in `docs/logs/learnings.md`; bareguard at commit `e8ec809` — `README.md`, section "rwx and rwxmap".
2. `-02` defines the classes by reach. Its §actionClass says "Deleting the caller's own thing is w, even if it cannot be undone" and "Whether a call can be undone is not the test". Its §Classification gives DELETE a method default of w.
3. rwxmap D87 (the user's ruling, 2026-09-22) replaces that definition with the chmod reading: r changes nothing; w changes things in a way a later write can set back; x cannot be undone. Unsure goes to x. D87 states its own cost: PUT/PATCH calls that change another person's setting (a password, a role, collaborator permissions) move from x to w. D87 also states that it changed the truth labels, and that the change must be shown as a definition change with its own number, not as a fix.
4. rwxmap M3 exam: cloudflare, pagerduty and sentry, 4279 operations the rules had never seen, labelled blind by nine model labellers under BRIEF-v3, with the user ruling disputes; scored once on 2026-09-23 and now burned. Mechanical: 3520 right (82.3%), 34 looser (0.8%), 725 tighter (16.9%). Per vendor, right class: cloudflare 81.8% (n=3575, 84% of rows), pagerduty 83.2% (n=465), sentry 87.4% (n=239). With the optional Jev model pass, thresholds frozen before any exam row was read: 93.0% right, 0.5% looser, 6.5% tighter. rwxmap's own record states the limit that Jev and the labellers are both models reading the same brief, so their agreement can be a shared reading rather than independent truth.
5. The user's working figures (83%, 15% tighter, under 1% looser) differ from the source (82.3%, 16.9%, 0.8%). The draft uses the source figures.
6. bareguard asks a human on rwxmap's `loose` marker (`askOn: "loose"`), not on over-tight rows. It has budgets and limits, and no expiry. `-02` already requires an expiry on every link.
7. bareguard adds a per-request key with `gate.add()` before the matching `gate.check()`. That is the order `-02` §Classification requires: a menu is built before it is used, never during admission.
8. P1, GitHub, fetched 2026-10-22. `https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens`: "Valid access levels are `read`, `write`, and `admin`, but not every permission supports every level", and "`write` always includes `read`, and `admin` always includes `write`." A fine-grained token is "limited to access resources owned by a single user or organization" and "can be further limited to only access specific repositories". The page the user gave (`.../permissions-required-for-fine-grained-personal-access-tokens?apiVersion=2026-03-10`) lists `DELETE /repos/{owner}/{repo}` under "Administration" at `write`, and `DELETE /repos/{owner}/{repo}/actions/caches/{cache_id}` under "Actions" at `write`. There is no separate delete level. Neither page shows a date; the API version comes from the URL only. The fetch returned that page verbatim only up to part of the "Administration" table.
9. P2, WebMCP, read from the spec source `index.bs` at `webmachinelearning/webmcp` commit `51ed756` (2026-10-20), "Draft Community Group Report, 20 October 2026", Web Machine Learning Community Group, not on the W3C Standards Track. IDL: `dictionary ToolAnnotations { boolean readOnlyHint = false; boolean untrustedContentHint = false; boolean consequentialHint = false; boolean debugging = false; }`. No `destructive` term appears in the source. §"Consequential Annotation for Tool Executions": "a signal that a tool's execution results in significant, real-world, or non-reversible consequences", "such as booking a flight or transferring money". The same source says agents "cannot rely solely on site-asserted tool descriptions or annotations for security."
10. P3, MCP, specification version `2026-07-28`, schema page. `ToolAnnotations` fields: `title`, `readOnlyHint` (default false), `destructiveHint` (default true, "meaningful only when `readOnlyHint == false`"), `idempotentHint` (default false), `openWorldHint` (default true). Tools page: "clients **MUST** consider tool annotations to be untrusted unless they come from trusted servers." `_meta` keys SHOULD use reverse DNS notation.
11. P4, rwxmap, `tools/score-exam-2026-09-22.js` run on 2026-10-22 from a clean clone at `d1367d3`, exit 0, writes no files: 4279 rows, exact 3520 (82.3%), leaks 34 (0.8%), over-tight 725 (16.9%); cloudflare 81.8 / 0.9 / 17.3; pagerduty 83.2 / 0.4 / 16.3; sentry 87.4 / 0.4 / 12.1; DELETE n=558, exact 548 (98.2%), 0 leaks. This matches the record of 2026-09-23. The Jev figure (93.0 / 0.5 / 6.5) is a recorded result and was not re-run: it needs the user's key, and Jev's answers are not deterministic.

**DECISION**

1. **A — Option 1, as a reframe.** The user, 2026-10-22: "it's a whole reframe, we matched standard classic chmod rwx, it's a simpler model nothing new to remember ... it matches what most providers do like github when they give you ability to turn api knobs per read, write, delete/admin, so, its a gain not a loss." `-03` presents D87 as a reframe to the chmod reading. Security Considerations keeps one plain sentence: a w call can change another person's setting, and a menu signer may class such a call as x. That sentence is an honest limit, kept by project doctrine, not stated as a loss. The GitHub comparison is fetched and checked before it enters the text.
2. **B — Option 1.** The mechanical figure leads. The Jev figure appears only in Implementation Status, with the shared-brief limit stated.
3. **C — Option 1.** The rule stays: a verifier MUST NOT build or change a menu while it admits a request. `-03` adds one sentence: a harness may classify a new API during a run, provided it does so before it admits that API's first call.
4. **D — no `destructive` axis.** The user: "read my comment with A1, it's a simpler model". rwxmap's `destructive` flag stays rwxmap metadata only.
5. The work goes in `ietf/v4/` per the one-directory-per-revision rule; `ietf/v3/` stays the frozen `-02` record. The change plan is `ietf/v4/docs/change-plan-03.md`. No XML change is made until the user approves that plan.
6. The user approved the change plan the same day and answered its three questions: "rewrite it based on what i have given you, bareguard add intro to what it does today, changes keep updating as it fits". The agent drafts the Introduction from the user's own points, and only from them, and the user approves it before it is placed. bareguard gets an Implementation Status entry that describes what it does today. The Changes appendices stay and are updated as the edit goes.
7. The user gave the source for the GitHub comparison: https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens?apiVersion=2026-03-10. It is fetched and read before any sentence cites it.

---

## 2026-09-20 — -02: `submissionType` removed again and settled; upload cleared for a clean submission record

**EVIDENCE**

1. With `submissionType="IETF"` restored, author-tools reported "idnits 3.1.0 (submission mode): 1 error, 0 warnings, 0 comments", the one error being `SUBMISSION_TYPE_UNEXPECTED`. The explicit `<date>` fix held: `MISSING_DOC_DATE` did not return.
2. The Datatracker submission status page was fetched and parsed on 2026-09-20. Its "Submission checks" section carries exactly two reports, idnits 2.17.1 and idnits3. There is no xml2rfc section. The xml2rfc `submissionType` warning therefore appears only in the author-tools preview and never on the submission record a reviewer sees.
3. The two settings are therefore not equivalent in effect: with the attribute absent the submission record reads 0 errors and 0 warnings, while with it present the record carries an error plus the sentence "this Internet-Draft would then be rejected" once idnits3 becomes required.

**DECISION**

1. `submissionType` is removed again, and this is final for `-02`. The explicit date stays. The rendered document is IETF-stream either way, because xml2rfc says so in the warning itself.
2. The main session changed its recommendation three times across 2026-09-19 and 2026-09-20. That churn is recorded rather than hidden: position one was set before any author-tools output existed, position two after the full readout named idnits 2.17.1, position three after the submission page was parsed and shown to carry no xml2rfc section. Only the third rests on what the submission record actually contains. The cost of the churn was the user's time, and the lesson is that the tradeoff should have been put as a choice at the first edit, not after it.
3. Prior revision `-02` was never posted. Datatracker held it at state `uploaded` with `draft: None`, its History showed only "Uploaded submission" and "Completed submission validation checks", and both `-02` archive URLs returned 404. It was cancelled from the keyed status URL so the corrected file can go up as `-02`. Datatracker accepts only the revision one above the posted one, which is `02`; a `-03` would have been rejected.
4. Datatracker measured the uploaded file at **34 text pages** and 11663 words. That is a measured count, not the line-based estimate, and it is well above the 25-page target relaxed to a goal on 2026-09-18.

Source: user messages and pasted author-tools output, 2026-09-20; the Datatracker submission API and status page.

---

## 2026-09-20 — -02: `submissionType="IETF"` restored; the two tools cannot both be satisfied honestly

**EVIDENCE**

1. After the 2026-09-19 edit removed `submissionType`, the author-tools run still reported one warning, verbatim: "(2) Expected a valid submissionType (stream) setting, one of IETF, IAB, IRTF, independent, editorial, but found None. Will use 'IETF'". The user asked for the warnings to be gone.
2. The two checks are in direct opposition, and this was established from their source, not reasoned:
   - xml2rfc requires one of `IETF`, `IAB`, `IRTF`, `independent`, `editorial`, and warns when the attribute is absent.
   - idnits3 `validateSubmissionType` (`ietf-tools/idnits`, `lib/modules/xml.mjs`) raises `SUBMISSION_TYPE_UNEXPECTED` on `if (!existingStream && ['ietf', 'iab', 'irtf'].includes(submissionType))`. Datatracker records `stream: None` for this draft because it is not adopted.
3. There are therefore exactly three settings, and no silent honest one:
   - `IETF` — xml2rfc silent, idnits3 raises one error.
   - absent — idnits3 silent, xml2rfc raises one warning; the render is `IETF` either way.
   - `independent` or `editorial` — both tools silent, but the document would declare the Independent Submission Stream and its status boilerplate would change. That is the wrong stream for a draft targeting the OAuth Working Group.
4. The full readout of 2026-09-20 showed the idnits section is **idnits 2.17.1**, not idnits3. idnits 2.17.1 does not check `submissionType` at all. So with the attribute restored, the observed output is zero warnings and one error, that error being the registered RFC 6234 downref recorded in the entry below.

**DECISION**

1. `submissionType="IETF"` is restored. Line 2 of the draft is now byte-identical to what `-00` and `-01` were posted with. The explicit date added on 2026-09-19 is kept; that fix had no tradeoff.
2. The `independent` and `editorial` values were rejected outright. Declaring a stream the document does not target, in order to silence a checker, is the kind of claim this repo does not make.
3. The main session recommended restoring on 2026-09-19, reversed to "leave it absent" on 2026-09-20 once the full readout arrived, and has now reversed back on the user's instruction "i want warnings gone". Both reversals are recorded rather than smoothed over, because the second one was driven by a fact the first reading did not have: that the idnits actually running is 2.17.1.
4. The consequence accepted with this choice, stated so it is not a surprise later: if author-tools ever switches its idnits section to idnits3 while the draft is still unadopted, `SUBMISSION_TYPE_UNEXPECTED` returns. It clears itself at adoption, when Datatracker sets the stream.
5. What is still unverified: nobody has diffed the rendered text against what `-01` produced. The date deadline of 2026-09-22 from the entry below still stands.
6. Next: a fresh author-tools run by the user to confirm zero warnings, then `/branch-review`.

Source: user messages, 2026-09-20; `ietf-tools/idnits` source; the Datatracker document API.

---

## 2026-09-20 — -02: the idnits3 fixes confirmed by a second author-tools run; the one remaining error is a registered downref

**EVIDENCE**

1. The user ran author-tools a second time, on the edited draft at commit `51e7d68` on branch `ietf/02-idnits3-fixes`, and pasted the full readout. This entry records that readout rather than a summary of it, because the 2026-09-15 run showed a user's "clean" report and the actual output disagreeing.
2. The xml2rfc conversion produced exactly one warning, verbatim: "(2) Expected a valid submissionType (stream) setting, one of IETF, IAB, IRTF, independent, editorial, but found None. Will use 'IETF'". The `(2)` is the line number, not an item number; line 2 is the `<rfc>` tag edited on 2026-09-19.
3. That warning establishes something the 2026-09-19 entry could not verify: with the attribute absent, xml2rfc falls back to `IETF`, so the rendered document is IETF-stream either way. Removing the attribute changed which tool reports an item, not the rendered output.
4. The idnits section of this run is **idnits 2.17.1**, a different checker from the **idnits 3.1.0 (submission mode)** that produced the 2026-09-19 items. Its verbatim result: "Checking boilerplate required by RFC 5378 and the IETF Trust" — No issues found here. "Checking nits according to 1id-guidelines.txt" — No issues found here. "Checking nits according to the id-info checklist" — No issues found here. "Miscellaneous warnings" — No issues found here. "Checking references for intended status: Proposed Standard" — one item: "** Downref: Normative reference to an Informational RFC: RFC 6234". Summary line, verbatim: "1 error (**), 0 flaws (~~), 0 warnings (==), 0 comments (--)."
5. This readout carries no idnits3 block at all, where the 2026-09-19 readout led with "idnits 3.1.0 (submission mode): 1 error, 1 warning, 0 comments". The reading is that idnits3 now reports nothing, so `SUBMISSION_TYPE_UNEXPECTED` and `MISSING_DOC_DATE` are both cleared. **This is an inference from the page's shape, not a printed result.** No line in either paste states "idnits3: 0 errors". Recorded as an inference on purpose.
6. The RFC 6234 downref was verified against the authoritative registry on 2026-09-20, not taken from memory or from the prior entry: `https://datatracker.ietf.org/doc/downref/` was fetched and parsed, and exactly one row matches — "RFC 6234, US Secure Hash Algorithms (SHA and SHA-based HMAC and HKDF)", registered via `draft-schaad-pkix-rfc2875-bis`. A normative reference to a registered downref is pre-approved and needs no Last Call action. idnits 2.17.1 flags it regardless because that version does not consult the registry.

**DECISION**

1. Nothing in the draft changes as a result of this run. Zero items require an edit.
2. `submissionType` stays removed. The main session had recommended restoring it before the full readout was available, on the reasoning that the idnits3 error was a question about an unadopted draft rather than a gate. The full readout changed that: restoring the attribute would reintroduce the one error the user asked to clear, and evidence item 3 shows the rendered output is identical either way. The recommendation was reversed before any edit was made, and the reversal was told to the user with its reason.
3. The RFC 6234 downref is left exactly as it is. It is correct, it is registered, and it is the kind of honest limit this repo states on purpose rather than cleans up.
4. The hard document date creates a deadline, restated here because it is now live: the draft says 2026-09-19 and idnits3 allows plus or minus 3 days, so the date is valid through **2026-09-22**. Submitting after that requires re-dating the `<date>` element first, or `MISSING_DOC_DATE` is traded for `DOC_DATE_IN_PAST`.
5. What this run still could not establish: that the rendered boilerplate is byte-identical to what `-01` produced. Nobody diffed the two rendered texts. The xml2rfc fallback makes divergence unlikely, not impossible.
6. Next: `/branch-review` on `ietf/02-idnits3-fixes`. Submission is decided after that, and Appendix A's CAMARA state must be re-verified live on the day of submission, as the 2026-09-18 entry already requires.

Source: user message pasting the full author-tools readout, 2026-09-20; the IETF downref registry.

---

## 2026-09-19 — -02: first idnits3 run; both items traced to their rule source and fixed

**EVIDENCE**

1. The user ran author-tools on `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` and pasted the output verbatim. idnits 3.1.0 (submission mode): 1 error, 1 warning, 0 comments. The error is `SUBMISSION_TYPE_UNEXPECTED`, path `rfc.submissionType`, "A document stream is specified in the rfc tag but the existing version has no stream on Datatracker. Is this intentional?". The warning is `MISSING_DOC_DATE`, "The document date could not be determined.". The run's own header states "These results do not affect this submission. Errors reported here are expected to prevent submission once idnits3 becomes a required check."
2. Datatracker was queried live on 2026-09-19, not inferred: `https://datatracker.ietf.org/api/v1/doc/document/draft-hamr-oauth-agent-delegation/?format=json` returns `rev: 01` and `stream: None`. The document has no stream because it has not been adopted. That is the exact condition the error names.
3. The idnits3 rule was read at its source rather than guessed, from `ietf-tools/idnits`, `lib/modules/xml.mjs`, function `validateSubmissionType`. The error fires on one condition only: `if (!existingStream && ['ietf', 'iab', 'irtf'].includes(submissionType))`. With no stream on Datatracker, any of those three values raises it. Omitting the attribute leaves `submissionType` undefined, which is not in that list, so the check does not fire.
4. The date rule was read the same way, from `lib/modules/metadata.mjs`, function `validateDate`. For an XML document it reads `rfc.front.date._attr`. The draft carried a bare `<date/>` with no attributes, so the value is undefined and the warning fires. The same function applies a `DATE_THRESHOLD` of 3 days: a date more than 3 days old raises `DOC_DATE_IN_PAST`, and more than 3 days ahead raises `DOC_DATE_IN_FUTURE`.
5. Both `-00` (posted 2026-08-31) and `-01` (posted 2026-09-02) carry the identical header, `submissionType="IETF" consensus="true"` with a bare `<date/>`, and both posted without objection. idnits3 is new; this is the first run that has judged this header.
6. Neither `xml2rfc` nor `idnits` is installed on this machine, so no local A/B of the fix is possible. Only the user's author-tools run can confirm that the two items are cleared and that the rendered boilerplate is unchanged.

**DECISION**

1. `submissionType="IETF"` is removed from the `<rfc>` tag. RFC 7991 makes `IETF` the default for that attribute, so the rendered document should be unchanged, while the explicit assertion that idnits3 compares against Datatracker is gone. `consensus="true"` is left in place; idnits3 does not test it, and removing it would be an unforced change.
2. The alternative, setting `submissionType` to `independent`, was rejected. That names the Independent Submission Stream, a different publication path. This draft targets the OAuth Working Group, so the value would be factually wrong in order to silence a check.
3. The bare `<date/>` is replaced with `<date year="2026" month="September" day="19"/>`. This clears `MISSING_DOC_DATE`.
4. This creates a standing obligation, recorded here so it is not discovered late: **the date must be re-set to within 3 days of the actual submission date.** A bare `<date/>` lets xml2rfc stamp the render date and can never go stale; a hard date can, and at more than 3 days it trades `MISSING_DOC_DATE` for `DOC_DATE_IN_PAST`. The hard date is only correct while submission is imminent.
5. What this change could not verify: that the two items are actually cleared, and that removing `submissionType` leaves the rendered boilerplate identical. Both need a fresh author-tools run by the user on the edited file. `xmllint` proves well-formedness only.

Source: user message pasting the author-tools output, 2026-09-19; Datatracker API; `ietf-tools/idnits` source.

---

## 2026-09-18 — -02: whole-document read and anchor sweep; one contradiction found and fixed

**EVIDENCE**

1. A whole-document read of all 1694 lines was run by the main session in one pass, after every rewrite row was closed. It found one defect that six section-by-section passes could not see, because the two halves of it live 600 lines apart.
2. The defect: Relationship to Existing Work said "`floors` states how the two registries relate", while Floor Axes says "This document names its own closed set of axes rather than a registry" and the Changes since -01 bullet says "Dropped the floor axis registry, which the registry of [asor] already covers". This document has no registry, so "the two registries" contradicted both other statements. It was introduced on 2026-09-17, in this reduction, when the asor paragraph was compressed to one sentence.
3. Anchor and orphan sweep, plan item F7, run on a whitespace-flattened copy so a line-split xref cannot hide: xrefs to the cut anchors `example`, `appendix-b`, `changes-since-00`, `axis-registry`, `monotone` and `action-class-limits` are 0 each. "extensible registry" and "Worked Example" are absent. `accountClass` appears once and `partialPolicy` twice, only in the Implementation Status gap list and the Changes bullet, which describe the proof-of-concept and the history, not the draft. "Resource Owner" appears once, only on the Changes bullet recording the rename. Seven anchors are defined without an inbound xref (`acknowledgments`, `changes-since-01`, `class-source`, `conventions`, `iana`, `introduction`, `menu-publication`); all are top-level sections, which need none.
4. Repo-wide sweep outside the draft found two hits, both correct as dated history and left alone: `docs/index.md` line 35 and `CHANGELOG.md` line 82 both name the sections cut on 2026-09-17.
5. Every case count cited in Implementation Status was re-run today, not taken from the text. camara/v2/poc m1-check 20/20 and m1-jws-check 94/94 make the cited 114; ietf/v3/poc m3-check 26/26 and m7-check 43/43 match the cited 26 and 43. All exit 0. camara/v2/poc/m5-check-live exits 2 for missing credentials, which is its documented no-mock-fallback behaviour and is not one of the cited suites.
6. The rwxmap table's arithmetic checks out: 4282 + 955 + 228 = 5465, and 78.4%, 17.5% and 4.2% are each correct to one decimal. The leak breakdown, 17 GET calls and 179 of the 1998 marked calls, does not sum to 228, but the sentence does not claim it does; it says "17 are" and "179 are among", which is faithful to the source.
7. Agreements re-checked in place during the read: A1, A2, A5, A7, A9 and A12 all present word for word; A8's two names in the Acknowledgments; A4's substance in Changes bullets 2 and 3. No `MUST` was weakened anywhere in this reduction, and the personal-data rule survives in the header field section after the Privacy repeat was cut.
8. Main-session checks of the fix (script `check-fix.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `8a8aa08`; line count 1695; zero non-ASCII characters; `xmllint --noout` exit 0; "the two registries" absent; the new sentence present; Floor Axes still says "rather than a registry"; the Changes bullet still says the registry was dropped; every xref resolves; every reference is cited. The script exits 1 on six real mutants, each first confirmed by `cmp` to differ: the contradiction restored, Floor Axes made to claim a registry, the Changes bullet deleted, a line deleted far outside the section, a broken XML tag, and an xref pointed at a missing anchor. It exits 0 on the unmutated file.

**DECISION**

1. The one-sentence fix was applied and nothing else was changed. The sentence now reads "It takes its comparators from the first of the three, and `floors` states how its axes relate to that draft's registry." User: "fix the one registry line" (2026-09-18).
2. The author block keeps `avoidaccess@msn.com`, the address -01 was posted with. User: "keep whichever email we used" (2026-09-18).
3. Two dated claims are left standing because each names its own date and each was true on it. Implementation Status says the suites passed on 2026-09-14; they also pass today, so the claim is not stale. Appendix A says "On 2026-09-15 both are open" for the two CAMARA filings; CAMARA state can move, so this one MUST be re-verified live on the day of submission.
4. What this read could not check: `xmllint` proves the file is well-formed XML, not that it is valid RFCXML. Only an author-tools run by the user gives the schema check, the idnits pass and the real text-page count. That run stays outstanding.
5. Next: `/branch-review`, which also does the docs sweep. No `/release`, per the user's decision of 2026-09-15. Submission is decided after the review.

Source: user messages, 2026-09-18.

---

## 2026-09-18 — -02: the last three rows closed in one batch; the 25-page ceiling relaxed to a goal

**EVIDENCE**

1. IANA needed no edit. The plan row said 34 lines against a target of 18. The section is 19 lines and has been since an earlier round; the row was never updated. Nothing was changed there.
2. Privacy carried the same rule twice. Its fourth paragraph said links "MUST NOT carry personal data belonging to the Delegator, any intermediate Delegate, or any subject the floor condition concerns". The Agent-Delegation Header Field section already says "A link MUST NOT carry personal data of the Delegator, the Delegate, or any subject the floor condition concerns", and already cross-references Privacy. The header rule binds every link, so it covers intermediate Delegates too and no coverage is lost. The Privacy paragraph was deleted; the header rule and the `privacy` anchor both stay.
3. Both stale Internet-Draft revisions were fetched in full from ietf.org and read before either was bumped, because bumping a cited revision and re-checking every claim about it are one unit of work. das-agentic-tool-binding -03 (5 September 2026) still binds the tool name and arguments per call, after the model has chosen what to invoke; the draft's claim about it holds. schrock-ep-authorization-receipts -13 (11 September 2026) still defines a Pre-Execution Authorization Bundle (Section 6) and terminal consumption (Section 7), and still distinguishes itself from formats that assert an event occurred. Agreement A2's sentence, which Iman Schrock approved against -12, remains accurate against -13 and was not touched. Both titles are unchanged in the new revisions, so only the version string, the URL and the date moved.
4. One trap was avoided by construction. Line 1432 carried the same date string as the das reference, `day="31" month="August" year="2026"`, but belongs to the AEB -05 reference, which is current. Every edit was anchored to one line number; no global search-and-replace was used. The check counts `schrock-action-evidence-boundary-05` at 2 and that date at 1, and fails if either moves.
5. Sizes: the file goes from 1701 to 1694 lines. Privacy goes from 38 lines to 31, against a target of 30.
6. Main-session checks of the batch (script `check-batch.sh`, scratchpad): the whole file is byte-identical to an expected file rebuilt independently from `9667b32` by applying the same nine edits; line count 1694; zero non-ASCII characters; `xmllint --noout` exit 0; `RFC8941` absent and `RFC9651` present once in the text and once in bibxml; both das strings at -03 and both receipts strings at -13; the AEB reference and its date untouched; the Privacy repeat gone and the header rule present; the issuer query-log limit present; agreement A2's sentence present word for word; every xref resolves; every reference is cited. The script exits 1 on seven real mutants, each first confirmed by `cmp` to differ from the live file: the obsolete RFC put back, only one of the two das strings bumped, the AEB reference dragged to -06, the surviving header rule deleted, A2's sentence reworded, the issuer query-log limit deleted, and a broken XML tag. It exits 0 on the unmutated file.
7. Two of the first mutants were void, from `sed` patterns that matched no line: A2's sentence wraps across lines, and the line number used for the XML mutant no longer held a `<t>` after the deletion. The `cmp` guard caught both. That guard has now caught five void mutants in this reduction.
8. idnits state after this batch, by construction rather than by a run: the RFC 8941 obsolescence error is cleared, and both newer-revision warnings are cleared. The RFC 6234 downref warning stays and is correct, because RFC 6234 is in the downref registry. Only an author-tools run by the user can confirm this.

**DECISION**

1. The three remaining rows were done as one batch rather than three cycles. Four rows on 2026-09-17 and 2026-09-18 had taken the file from 1776 to 1701 lines, about 1.4 text pages, while the three remaining rows were worth about 15 lines between them. Running three more spike, splice, verify and commit cycles for under a third of a page was not justified. The verification itself was not reduced: one rebuilt-from-git byte check and one seven-mutant proof covered all three rows. User: "batch" (2026-09-18).
2. The 25-page ceiling is relaxed from a gate to a goal. It was the author's own target, set after the OAuth WG AI notice, not an IETF requirement; there is no page limit on an Internet-Draft. Four consecutive rows missed their line targets because the targets were set on 2026-09-13, before agreements were mapped to sections and before term and keyword usage was counted. The user's instruction: "the cut to 25 pages doesn't necessarily needs to be exact ... i don't want to cut at the expense of losing context/meaning" (2026-09-18).
3. The Introduction cut is therefore dropped from the plan. It existed only to reach 25 pages. If the author-tools page count still reads too long for the user, the next cut is moving the vector table to the repo, which loses no argument.
4. Remaining work, in order: a whole-document read; the anchor and orphan sweep (plan item F7); `/branch-review`, which also does the docs sweep; and one author-tools run by the user, now a measurement rather than a gate. No `/release`, per the user's decision of 2026-09-15. Submission is decided after the read.

Source: user messages, 2026-09-18.

---

## 2026-09-18 — -02: Scope tightened; normative content held constant and proven so

**EVIDENCE**

1. The section carried three `MUST NOT` statements and no other normative keyword before the change, counted on a whitespace-flattened copy. It carries three `MUST NOT` and no other normative keyword after it. The check script fails if the count changes, if a keyword is weakened, or if any other normative keyword appears.
2. All six items of the forbidden-matching list survive: wildcard or prefix matching, hierarchical or namespace containment, case folding, Unicode normalisation, whitespace trimming, and any other canonicalisation. The exact-containment rule survives word for word: "if and only if every member of S1 is octet-for-octet identical to some member of S2".
3. Sizes: the section goes from 51 lines to 44, against a target of 30. The file goes from 1708 to 1701 lines.
4. Main-session checks of the splice (script `check-scope.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `33d05c7`; line count 1701; zero non-ASCII characters; `xmllint --noout` exit 0; three `MUST NOT` and zero other normative keywords inside the section; all six list items present; the containment rule unaltered; every xref resolves; every reference is cited. The script exits 1 on six real mutants, each first confirmed by `cmp` to differ from the live file: a `MUST NOT` weakened to `SHOULD NOT`, a list item deleted, the containment rule loosened from "octet-for-octet identical" to "equal", a line deleted far outside the section, a broken XML tag inside the section, and an extra `SHOULD` added inside the section. It exits 0 on the unmutated file.

**DECISION**

1. The cuts are wording only. "Comparison is by exact set containment over case-sensitive, octet-for-octet string equality" loses its second clause, which the following sentence already states. The hierarchical bullet's parenthesis becomes a colon clause. The rationale paragraph loses the tail "in exactly the way this profile exists to prevent", because the same sentence already states the harm. The empty-set paragraph and the future-work paragraph are merged. "OUT OF SCOPE" in capitals is lowercased, because it is not a BCP 14 keyword and capitals there invite a misreading. User: "approve" (2026-09-18).
2. The target of 30 is missed by 14. The forbidden-matching list alone is 11 lines and is the normative core of the section. It was not cut to reach a number.
3. Row-by-row reduction has largely stopped paying. Four rows on 2026-09-17 and 2026-09-18 took the file from 1776 to 1701 lines, about 75 lines, which is about 1.4 text pages at the measured 53 lines per page. The three remaining rows are worth about 15 lines between them, under a third of a page. The gap to the 25-page ceiling is about 370 lines. The remaining rows cannot close it; the Introduction cut and, if needed, moving the vector table to the repo are the instruments that can.

Source: user messages, 2026-09-18.

---

## 2026-09-18 — -02: Conventions and Terminology tightened; the line targets restated as a page proxy

**EVIDENCE**

1. Every one of the eight defined terms was counted in the draft before any text was written, on a whitespace-flattened copy: Attestation Issuer 21, Relying Service 13, API Provider 13, Delegate 10, Delegator 6, Floor 5, Scope 3, Link 1. No term is unused, so no definition could be cut as dead weight. The capitalized forms Scope, Floor and Link are rare because the working prose uses the lowercase words, but each definition states what the term contains and is load-bearing.
2. The BCP 14 paragraph is unchanged, and the check script fails if it is altered.
3. Sizes: the section goes from 68 lines to 64, against a target of 45. The file goes from 1712 to 1708 lines.
4. Main-session checks of the splice (script `check-conv.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `ed07abd`; line count 1708; zero non-ASCII characters; `xmllint --noout` exit 0; the BCP 14 boilerplate present unaltered; all eight `<dt>` terms present; "Resource Owner" present exactly once and only on the Changes since -01 bullet that records the rename; every xref resolves; every reference is cited. The script exits 1 on six real mutants, each first confirmed by `cmp` to differ from the live file: a defined term renamed, the BCP 14 boilerplate altered, "Resource Owner" reintroduced into the body, a line deleted far outside the section, a broken XML tag inside the section, and an xref pointed at a missing anchor. It exits 0 on the unmutated file.
5. The check script's first version was wrong, not the file. It banned "Resource Owner" outright and so failed on line 1682, the Changes since -01 bullet that states the rename. That bullet is required. The rule now demands exactly one occurrence, on that bullet.

**DECISION**

1. All eight terms are kept and none is renamed. The cuts are wording only: "can produce" to "produces" and a shorter abstract-role sentence for Attestation Issuer; "to the next link in the chain" to "to the next link" for Delegator; "and must decide" to "and decides" for Relying Service; "A deployment commonly has the API Provider and the Relying Service be the same operator" to "It is commonly the same operator as the Relying Service"; and a shorter Floor definition that states the same rule of at most one constraint per axis. User: "approve" (2026-09-18).
2. The plan's line targets are a proxy for rendered text pages, and a line carrying only an XML tag renders nothing. The target of 45 was reachable by collapsing `<dd>` tags onto their text lines, which would have cut zero pages while making the number look right. That was rejected. Only prose was cut, and the row is recorded as missing its target by 19.
3. Three rows in a row have now missed their targets: Relationship to Existing Work by 7, Position Among Delegation Layers by 14, and this one by 19. The targets were set on 2026-09-13, before the agreements were mapped to sections and before term usage was counted. The remaining rows are not expected to close the gap to 25 text pages on their own. The instrument for that stays the one the user already chose: run author-tools once the last row lands, then cut the Introduction by what is still needed.

Source: user messages, 2026-09-18.

---

## 2026-09-18 — -02: Position Among Delegation Layers reduced; two stale claims fixed in one paragraph

**EVIDENCE**

1. All four agreements this row protects were read from their own source records before any text was written, not from the plan's summary of them. A1: `ietf/v3/docs/emilia-final-text-sent-2026-09-06.md` lines 12-17, confirmed by `ietf/v3/docs/emilia-layering-reply-received-2026-09-05.md` lines 21-24. A2: `ietf/v3/docs/emilia-layering-reply-sent-2026-09-04.md` lines 16 and 22, which carry both the receipts sentence and the corrected layer (c) label. A9: `ietf/v2/docs/oauth-wg-reply-2-sent-2026-09-02.md` line 33. A12: `ietf/v2/docs/emilia-preflight-reply-2-sent-2026-09-01.md` lines 54-59. Each agreed passage was present in the draft before the change and is present after it, unchanged.
2. Two stale claims sat in the same paragraph, lines 300-302 of the draft at `8595004`. First, line 302 named `writeBudget` as an axis; that axis no longer exists, because the draft now defines rBudget, wBudget and xBudget. This one was already recorded in the Layers plan row on 2026-09-17. Second, lines 300-301 described the floor axes as "including the extensible registry of" Floor Axes. The registry was dropped in this reduction and Floor Axes is now a closed set, so the phrase was false; it was also a second cross-reference to `floors` inside a sentence that had already cross-referenced it. This second defect was found while reading for the first, was outside the named row scope, and was raised rather than fixed silently.
3. "extensible registry" occurred exactly once in the file. After the change it occurs zero times.
4. `writeBudget` still occurs five times after the change, and each was checked individually. Line 1241 is the Implementation Status gap list, which describes the proof-of-concept code, not the draft. Lines 1660, 1668 and 1669 are the vector note, which describes the posted -01. Line 1685 is the Changes since -01 bullet, which states what -02 replaced. All five are correct as history or as descriptions of other artefacts.
5. Sizes: the section goes from 84 lines to 69, against a target of 55. The file goes from 1727 to 1712 lines.
6. Main-session checks of the splice (script `check-layers.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `8595004`; line count 1712; zero non-ASCII characters; `xmllint --noout` exit 0; each of the five agreed passages present, matched with `grep -F` on a whitespace-flattened copy of the file so a line break inside a sentence cannot hide it; "extensible registry" absent; every xref target resolves to an anchor; every reference is cited. The script exits 1 on six real mutants, each first confirmed by `cmp` to differ from the live file: the A1 sentence stripped of "exact-action matching", the A2 layer (c) label reverted to "What happened, once", the A9 phrase reworded, a line deleted far outside the section, the stale "extensible registry" phrase reinstated, and a broken XML tag inside the section. It exits 0 on the unmutated file.

**DECISION**

1. The section keeps the three-layer list, the layer (a) placement paragraph, the layering paragraph and the asor Section 9.1 paragraph. Cut: the "This section is informational" opener, and the closing pointer to Appendix A. From the layering paragraph, two phrases were cut: "at the moment a request is dispatched" from the das-agentic-tool-binding sentence, and the tail clause "with a receipt evidencing pre-execution approval rather than post-execution occurrence", which restates agreement A2's own sentence four lines above it. User: "approve" (2026-09-18).
2. The target of 55 is missed by 14, and the main session said so before the user approved rather than after. The section is 69 lines, of which the three-layer list is 18 and the asor paragraph is 15; both are protected by agreements. Reaching 55 would mean cutting agreed text. The difference is taken later, from the Introduction, in the page-count cut the user already chose.

Source: user messages, 2026-09-18.

---

## 2026-09-17 — -02: Relationship to Existing Work reduced; every cited Internet-Draft version re-verified live

**EVIDENCE**

1. Plan item F4 was executed against the Datatracker API on 2026-09-17, one query per draft, reading `rev` from `/api/v1/doc/document/`. Six of the eight cited drafts match the version in the draft: klrc-aiagent-auth -03, asor-wimse-agent-delegation-chain -01, reece-wimse-cross-org-delegation -02, sweeney-wimse-credential-delegation -00, schrock-action-evidence-boundary -05, google-cfrg-libzk -02. Two are stale: the draft cites das-agentic-tool-binding -02 while -03 is current, and schrock-ep-authorization-receipts -12 while -13 is current. These are the two idnits warnings recorded at `688f9a4`. Neither draft is cited in Relationship to Existing Work, so both stay with the References row.
2. Section sizes: Relationship to Existing Work goes from 86 lines to 37, against a target of 30. The file goes from 1776 to 1727 lines.
3. Three paragraphs were cut. The klrc Section 11 revocation-light paragraph: Security Considerations already states that this document specifies no revocation. The klrc Section 6 identifier paragraph: Agent Identifier already states the same tension in full, in its own second paragraph, so the new text cross-references `agent-identifier` instead of repeating it. The asor Section 10 registry paragraph, 15 lines: Floor Axes already carries the comparator bridge in the paragraph beginning "min, max, and rank are the comparisons defined in".
4. Agreements A10 and A11 were checked and are untouched. Both live in Floor Axes, not in this section: A10 in the duration-typed `tenureMin` axis, A11 in the comparator paragraph that names asor-01's Section 4.2 and 4.3.
5. Anchor state after the change: `related-work` is still the target of one xref, so the anchor stays; `I-D.klrc-aiagent-auth` is still cited twice, in this section and in Agent Identifier, so its reference stays cited. Both counts were taken from a whitespace-flattened copy of the file, not line by line.
6. Main-session checks of the splice (script `check.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `6af8395`; line count 1727; zero non-ASCII characters; `xmllint --noout` exit 0; every xref target resolves to an anchor; every reference is cited. The script exits 1 on five real mutants, each first confirmed by `cmp` to differ from the live file: a word changed inside the new section, a line deleted far outside it, a broken XML tag, a non-ASCII character, and an xref pointed at a missing anchor. It exits 0 on the unmutated file.
7. Two of the first mutants were void: the `sed` patterns matched no line, so the mutant file was identical to the original and "passed". The `cmp` guard caught both, and they were rebuilt against real line numbers. This is the third occurrence of lesson L1 in this reduction.
8. The first version of the check script produced two false failures, both from line-based matching. It reported nine unresolved xrefs because RFC references arrive by `xi:include`, not by a local `anchor=` attribute; and it reported RFC6234 as uncited because that xref is split across two lines. Flattening the file with `tr` before matching removed both.

**DECISION**

1. Relationship to Existing Work keeps three paragraphs: the charter work item, composition with klrc-aiagent-auth, and the three adjacent Internet-Drafts. The charter quotation is cut from the full work item to its operative clause. User: "approve option 1" (2026-09-17).
2. The asor Section 4.2 note that a verifier must deny an unknown constraint type is not restated anywhere. The rule itself survives in Floor Axes as the unknown-axis rejection, which is agreement A13; what is dropped is only the sentence saying asor takes the same position. The main session recommended adding one sentence to Floor Axes to keep that alignment visible. User chose not to: "approve option 1" (2026-09-17).
3. The two stale Internet-Draft versions are not bumped here. A bump is not a version-string swap: it requires re-reading both drafts and re-checking every claim -02 makes about them. That work belongs to the References row.

Source: user messages, 2026-09-17.

---

## 2026-09-17 — -02: Changes since -01 rewritten, Acknowledgments completed (agreement A8 closed)

**EVIDENCE**

1. The old Changes since -01 (139 lines at `81059fa`) predates this reduction. It listed only the -02 drafting round of early September: the Verifier Placement rewrite, the receipts/AEB layering correction, the asor version bump, two Implementation Status counts, and two Appendix A corrections. It named Appendix A's bareguard bullets, which the 2026-09-17 Appendix A rewrite removed.
2. Each claim in the new list was checked against the draft at `81059fa`: "Resource Owner" appears 0 times and "API Provider" 11 times; `ageMin` is present; `accountClass` and `partialPolicy` survive only in the Implementation Status gap list, which describes the PoC, not the draft; PATCH defaults to w (`classification`); the three budgets are in `write-budget`, and `writeBudget` survives only in the gap list, the vector note citing -01, and the old changes list itself.
3. Acknowledgments before this change named only Iman Schrock. Plan agreement A8 records that gap: naming was granted by Sangam Das and Jijie Wei (varwof), and the author proposed acknowledgment text on the OAuth and WIMSE lists on 2026-09-02, with no objection recorded.
4. The added paragraph is that proposed text, copied from `ietf/v2/docs/oauth-wg-reply-3-sent-2026-09-02.md` word for word. The Iman Schrock line is unchanged, as agreement A5 requires it verbatim.
5. Main-session checks of the splice (script `verify-changes-acks.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `81059fa` with `sed`/`cat`; each section is byte-identical to its approved text; everything before the two sections is identical to `81059fa`; the A5 line and both A8 names are present; xmllint exit 0; zero non-ASCII characters; every xref resolves; every local reference is cited. The script exits 1 on the base file and on three real mutants (one word changed inside the changes list, one inside the Acknowledgments paragraph, one on line 2 far outside both), each confirmed by `cmp` to differ, and 0 on the expected file.
6. Sizes: Changes since -01 goes from 139 to 18 lines, against a target of 20. Acknowledgments goes from 10 to 18 lines, against a target of 16. The file goes from 1889 to 1776 lines.
7. Found outside this row, not fixed: line 302 of the draft still calls `writeBudget` an axis, although the draft now defines three budgets. It is recorded in the Layers plan row.

**DECISION**

1. Changes since -01 now lists what -02 actually changes, in nine bullets: the reduction itself, the Verifier Placement rewrite with closure and the bypass test, the receipts/AEB layering correction, the registry and axis changes, r/w/x by effect with the three budgets, the API Provider rename, the Appendix A rewrite, the measured classifier figures, and the two new acknowledgments. User: "approve" (2026-09-17).
2. Agreement A4 is satisfied. It required the AEB substance that Iman Schrock approved to survive the shrink from 139 to about 20 lines. Bullets 2 and 3 carry it: the complete-mediation distinction, and the correction that the receipts draft does not itself establish that the action occurred.
3. The Acknowledgments section is rewritten in the same commit, because the new changes list states that both people are named. A list bullet that named them while the section did not would be false.
4. Agreement A8 is closed. Sangam Das gave no preferred name form when asked, so "Sangam Das" stands, as the proposed text used it.

Source: user messages, 2026-09-17.

---

## 2026-09-17 — -02 rewritten: the Agent-Delegation header field and the RFC 9421 profile

**EVIDENCE**

1. Both sections were read in full at `93df3e7` before any edit: `header` 352-387 (36 lines), `rfc9421-profile` 389-455 (67 lines).
2. Normative counts, before and after: `header` holds 2 MUST statements (the verifier MUST be able to parse each Byte Sequence; a link MUST NOT carry personal data). `rfc9421-profile` holds 6 MUST or SHOULD statements (MUST include five parameters; MUST cover the field; MUST set `tag`; MUST reject an expired signature; SHOULD use Accept-Signature; MUST NOT treat the two nonces as one). Both counts are the same after the rewrite.
3. The two items that A Worked Example alone carried, recorded when it was cut, are back: the one-line wire form is now an `<artwork>` element in `header`, and one sentence in `rfc9421-profile` separates the three expiry values.
4. Main-session checks of the splice (script `verify-header-rfc9421.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `93df3e7` with `sed`/`cat`; each section is byte-identical to its approved text; everything outside the two sections is identical to `93df3e7`; the MUST count in `header` is 2 and the MUST or SHOULD count in `rfc9421-profile` is 6; xmllint exit 0; zero non-ASCII characters; every xref resolves; every local reference is cited. The script exits 1 on the base file and on three real mutants (one word changed inside `header`, one inside `rfc9421-profile`, one at line 1129 far outside both), each confirmed by `cmp` to differ, and 0 on the expected file.
5. Sizes: `header` 36 to 30 lines, against a target of 25, of which 3 lines are the new wire-form example. `rfc9421-profile` 67 to 46 lines, against a target of 40. The file goes from 1916 to 1889 lines.

**DECISION**

1. Both sections are rewritten in plain wording, and the user approved the text ("approve", 2026-09-17). Every MUST and SHOULD is kept.
2. Cut from `rfc9421-profile`: the long quotations from RFC 9421 for `tag`, `expires` and `nonce`. The rules stay, and each keeps its RFC 9421 section reference. This follows the plan row, which asked for the Section 7.2.2 paraphrase to become one sentence plus a reference.
3. One wording change: "implementers MUST NOT conflate them" now reads "implementers MUST NOT treat them as one". The rule does not change.
4. `header` still cites RFC 8941, which RFC 9651 obsoletes and which idnits reports as an error. The change stays in the References row, because it also needs the new bibxml entry. The main session offered to do it now; the user left it in the References row.

Source: user messages, 2026-09-17.

---

## 2026-09-17 — -02 cuts: A Worked Example, Appendix B folded into Agent Identifier, Changes since -00

**EVIDENCE**

1. Section bounds confirmed on 2026-09-17 at `cfe0ff1` (clean tree, file 2200 lines): `example` 1172-1271, `appendix-b` 1819-1845, `changes-since-00` 2031-2187, each followed by one blank line.
2. No reference becomes uncited by the cuts. Every xref target inside the three ranges was counted against the rest of the file; only three section anchors (`introduction`, `conventions`, `iana`) were cited from inside them alone, and a section anchor needs no citation. RFC 8941 stays cited from `header`.
3. Xrefs pointing into the cut sections: `example` 0, `changes-since-00` 0, `appendix-b` 2 (Agent Identifier line 1133, Related Work line 1361). These match the counts in plan item F7.
4. Two statements exist only in A Worked Example: the one-line wire form of the header (`Agent-Delegation: :BASE64-ENCODED-L0:, :BASE64-ENCODED-L1:`; the file has no other `<artwork>` element), and the sentence separating a link's expiry, a floor attestation's expiry, and the RFC 9421 `expires` signature parameter. The RFC 9421 profile states the `expires` rule but not that distinction.
5. A Worked Example used the car-rental scenario. The Introduction now uses the flight example, so the cut also removes that mismatch.
6. -02's Changes since -00 is not identical to the same section in posted -01 (`ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`): `diff` reports 61 lines. Every difference is an -02 edit that kept the history consistent with the new body: anchor repoints (`axis-registry` to `floors`, `motivation` to plain text), Iman Schrock's AEB layering wording, the Direction 4 wording, and "verifier placement, then stated as sitting at the resource boundary or the credential boundary". No plan agreement is mapped to this section; agreement A4's substance stays in Changes since -01.
7. klrc, whose Section 6 claim moves into Agent Identifier: the Datatracker API on 2026-09-17 gives rev 03 and expiry 2027-01-07, the same as the draft text states.
8. Main-session checks of the cut (script `verify-cuts.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `cfe0ff1` with `sed`/`cat`; the anchors `example`, `appendix-b` and `changes-since-00` are gone and no xref points at them; xmllint exit 0; zero non-ASCII characters; every xref resolves; every local reference is cited. The script exits 1 on the pre-cut file and on two real mutants (one word changed inside the new Agent Identifier paragraph, one word changed at line 400, far from every edit), each confirmed by `cmp` to differ, and 0 on the expected file. A first mutant was void (line 1132 is `<t>`, so its `sed` pattern did not match) and was redone on the right line; the same void-mutant fault occurred in the Appendix A round.
9. Sizes: the file goes from 2200 to 1916 lines. A Worked Example 101 to 0, Appendix B 28 to 0, Changes since -00 158 to 0, all against a target of 0. Agent Identifier goes from 20 to 24 lines, against a target of 25.

**DECISION**

1. The three sections are cut, as the plan states. User: "option 1" (2026-09-15) and "approve" (2026-09-17).
2. Appendix B is folded into Agent Identifier as one paragraph: klrc Section 6 wants a stable identifier; an identifier stable enough for that audit at one Relying Service is also a strong link across Relying Services if reused there, or derivable in a reused form; this document does not resolve the tension and records it as an open item for the Working Group. The old second paragraph of Agent Identifier, which only pointed at Appendix B, is replaced by it.
3. Related Work loses the clause "; see <xref target="appendix-b"/>". The sentence now ends "does not resolve that tension." The rest of that paragraph waits for the Related Work rewrite.
4. Two follow-ups, recorded so the cut does not lose them: (a) the one-line wire form goes into the Header rewrite; (b) one sentence separating the three expiries goes into the RFC 9421 profile rewrite.
5. Cutting -02's own edits inside Changes since -00 is accepted. The posted -01 records that history in the wording that was true for -01, and the corrected substance is in the body and in Changes since -01.

Source: user messages, 2026-09-15 and 2026-09-17.

---

## 2026-09-15 — Appendix A rewritten: no direction meets the Attestation section today; "open, unreviewed" retracted

**EVIDENCE**

1. -02 `attestation` requires a conforming attestation to be signed by the Attestation Issuer over the exact bytes presented, to carry the verifier's nonce, to carry an expiry, and to carry only a yes/no result. -02 `verification` requires the root attestation key to be "obtained from a configured trust source" and never from the message itself.
2. CAMARA, checked live with `gh` on 2026-09-15: APIBacklog #330 OPEN, label "API Proposal", 1 comment, updated 2026-09-01. APIBacklog PR #331 OPEN, reviewDecision REVIEW_REQUIRED, 9 comments, last comment by hamr0 on 2026-09-03. Commonalities #705 OPEN, 0 comments, no labels, created 2026-09-01, title "[Enhancement] Attested responses for CAMARA APIs — signed, nonce-bound, expiring answers; floor menu; range on open responses". The reviewer comments on PR #331 (2026-08-31, 2026-09-01) and the TSC questions (2026-09-03) are recorded in the entries of those dates.
3. 8een, read in the local clone `/home/hamr/PycharmProjects/8een` at `8d00d09` (`package.json` version 0.5.0; tag `v0.5.0` dated 2026-07-20). README: the Holder "generates a fresh ZK proof" "bound to the site's fresh nonce"; the Verifier is "proof + issuer trust anchor + nonce in, one bit out"; "The bare `Verifier` does not stop replay"; milestone M4 "Owns freshness, both halves: per-session single-use nonce, and credential expiry"; "No proof from a real phone has ever reached this verifier." The README names no party that signs the one-bit result.
4. zkagent, read in the local clone `/home/hamr/PycharmProjects/zkagent` at `d7ad1c9` (peer repo, read only). `docs/product/customer-guide.md`: "What the phone sends" is "Bare answer, no signature, no key" for tier A and "Signed answer + zktag, from a device key" for tier B; the "Key binding" row reads "Trust-on-first-sight: the first presentation for a given (site, zktag) pair binds its key"; the trust list "needs a future attestation plug" (D78). `README.md`: 'v1 is never "zero-knowledge"'; "At most k tags per human, where k is the number of documents they hold"; "Clone replay is a real, disclosed gap where a document lacks chip authentication."
5. Before this change, -02 Appendix A said "All three directions satisfy the same abstract Attestation Issuer role" (line 1842), and both Appendix A (line 1783) and Related Work (line 1400) called CAMARA-PROPOSAL "open, unreviewed". Items 1 to 4 show that no direction meets item 1 today: CAMARA responses are not signed; 8een has no issuer-signed result; zkagent tier A is unsigned and its tier B key is bound on first sight, not taken from a configured trust source.
6. Main-session checks of the splice (script `verify-appendix-a.sh`, scratchpad): the whole file is byte-identical to an expected file built independently from `4a0aa57` with `sed`/`cat` (Related Work lines 1398-1410 deleted, CAMARA-SIGNING inserted after line 1694, ZK8EEN after line 1738, lines 1748-1901 replaced by the approved section); the section is byte-identical to the approved text; the retracted wording is absent; xmllint exit 0; zero non-ASCII characters; every xref resolves; every local reference is cited. The script exits 0 on the expected file and 1 on two real mutants (an xref renamed inside the section; one word changed at line 1315, outside it), each confirmed by `cmp` to differ. A first outside mutant was void (its `sed` pattern did not match line 1500) and was redone.
7. Appendix A is 69 lines, down from 154, against a target of 55. The file is 2200 lines, down from 2284.

**DECISION**

1. Appendix A keeps three directions that could fill the Attestation Issuer role (Direction 1 a mobile network operator, Direction 2 8een, Direction 3 zkagent) and states for each what it does today and what it lacks against `attestation`. The sentence "All three directions satisfy the same abstract Attestation Issuer role" is removed as false. User: "dec 1 option 1". Rejected option: keep only Direction 1 and reduce 8een and zkagent to one sentence each.
2. RETRACTED: "open, unreviewed" (and "nothing about it has been ... reviewed") for CAMARA-PROPOSAL. PR #331 was reviewed on 2026-08-31, and a TSC round followed on 2026-09-03. Direction 1 now says CAMARA reviewed the proposal and asked for changes, the author answered them, the signing part is a separate proposal (Commonalities #705), and on 2026-09-15 both are open and neither is accepted or adopted. The Related Work CAMARA paragraph is deleted in the same commit; its "meet only at the header" point moves to Direction 1. User: "dec 2 option 1".
3. Direction 1 gets no number-portability clause. User: "dec 3 no". -02 still does not state the number-portability tenure limit anywhere.
4. Direction 4 is one paragraph; its bullets are gone, and plan agreement A6 goes with them. The "Direction 4" label and its role-model conclusion stay, because Changes since -01 still names "Direction 4's closing sentence".
5. Two references added: CAMARA-SIGNING (Commonalities #705; the title's long dash is replaced by a colon and the "[Enhancement]" prefix is dropped, to keep the XML ASCII) and ZK8EEN (github.com/hamr0/8een, July 2026).
6. Recorded here, decided earlier on 2026-09-15 and not yet in this log: (a) the page gap follows option 1: finish the remaining sections at target, re-run author-tools, then cut approved sections only by what is still needed, starting with the Introduction (user: "option 1"); (b) the `ietf/02-reduction` branch ends with `/branch-review`, which does the docs sweep, and no `/release` (user: "then branch-review should do the docs-sweet and not release").
7. Not changed, left for later rows: the Introduction says "An identity-document check can attest that the holder is at least 18", which Appendix A no longer supports as a present fact; fix it when the Introduction is cut for pages.

Source: user messages, 2026-09-15.

---

## 2026-09-15 — First author-tools run on -02: 43 text pages, idnits 2 errors and 2 warnings

**EVIDENCE**

1. The user ran author-tools.ietf.org on `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` at `688f9a4` (clean tree) and reported: 43 pages in the text output, 34 pages in the PDF output. At 2284 lines (`wc -l`), that is about 53 lines per text page. The user first reported the result as "idnits pass clean"; the full output, pasted by the user, shows 2 errors and 2 warnings:

```
idnits 2.17.1

draft-hamr-oauth-agent-delegation-02.txt:

  Checking boilerplate required by RFC 5378 and the IETF Trust (see
  https://trustee.ietf.org/license-info):
  ----------------------------------------------------------------------------

     No issues found here.

  Checking nits according to https://www.ietf.org/id-info/1id-guidelines.txt:
  ----------------------------------------------------------------------------

     No issues found here.

  Checking nits according to https://www.ietf.org/id-info/checklist :
  ----------------------------------------------------------------------------

     No issues found here.

  Miscellaneous warnings:
  ----------------------------------------------------------------------------

     No issues found here.

  Checking references for intended status: Proposed Standard
  ----------------------------------------------------------------------------

     (See RFCs 3967 and 4897 for information about using normative references
     to lower-maturity documents in RFCs)

  ** Obsolete normative reference: RFC 8941 (Obsoleted by RFC 9651)

  ** Downref: Normative reference to an Informational RFC: RFC 6234

  == Outdated reference: A later version (-03) exists of
     draft-das-agentic-tool-binding-02

  == Outdated reference: A later version (-13) exists of
     draft-schrock-ep-authorization-receipts-12


     Summary: 2 errors (**), 0 flaws (~~), 2 warnings (==), 0 comments (--).

     Run idnits with the --verbose option for more detailed information about
     the items above.
```

2. The posted -01 is 48 text pages: Datatracker API `pages` 48, and the last footer of `https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-01.txt` is `[Page 48]` (both fetched 2026-09-15). At 2364 lines, about 49 lines per page. The -01 PDF could not be fetched (Datatracker returned HTTP 403), so no PDF-to-PDF comparison exists. xml2rfc is not installed locally.
3. RFC 8941: RFC 9651 (fetched from rfc-editor.org, 2026-09-15) obsoletes it; its Appendix D lists the changes: Date type, Display String type, ABNF moved to an informative appendix, refined parse failure handling, a "Structured Type" column in the HTTP Field Name Registry. -02 uses only a List of Byte Sequences; its IANA table already has a Structured Type column (List). -02 cites RFC 8941 by xref twice (lines 358 and 1233), names it in prose once (line 1232), and includes its bibxml at line 1608.
4. RFC 6234 is listed in the IETF downref registry (`https://datatracker.ietf.org/doc/downref/`, fetched 2026-09-15). idnits does not read that registry.
5. Datatracker API (2026-09-15): draft-das-agentic-tool-binding is at -03, posted 2026-09-05; draft-schrock-ep-authorization-receipts is at -13, posted 2026-09-12. -02 cites -02 and -12.
6. The posted -01 carried the same RFC 8941 and RFC 6234 normative references. The 2026-09-02 records call -01's idnits result clean from the user's words, not from pasted output; whether these two errors appeared then cannot be determined now.

**DECISION**

1. The 25-page ceiling is in text pages, the unit Datatracker records. At the measured ratio, 25 pages is about 1330 lines, not the plan's 1230-line proxy.
2. Finishing every remaining section at its plan target cuts about 710 lines, to about 1576 lines, about 30 pages: about 250 lines over the ceiling. The approved sections are over their targets by about 215 lines (Introduction 98, Implementation Status 32, Budgets 32, Attestation 28, Security 24, Test Vectors 3). How to close the gap is pending the user's choice.
3. RFC 8941 is to be replaced by RFC 9651 in the References rewrite. RFC 6234 stays: it is in the downref registry. The two I-D bumps wait until -03 and -13 are read against every claim -02 makes about them (F4); bumping without that read is not done.
4. From now on the full idnits output is recorded, not a summary of it.

Source: user messages, 2026-09-15: "idnits pass clean", the pasted idnits output, "34 pages pdf", "43 in txt".

---

## 2026-09-15 — Test Vectors cut to the four negative controls; full set cited in posted -01

**EVIDENCE**

1. Checked by the main session on 2026-09-14 in `ietf/v3/poc/m7-check.mjs`: case 24 is V9 as written (menu declares "POST /check" as r with a valid signature, iss https://attacker.example.com, target origin https://api.example.com, link actionClass r and classSource declared; refused). Case 22 is a two-request form of V11 with the -01 single writeBudget (writeBudget 1; the second request carries a caller-supplied chainId and is refused on the exhausted budget). Case 25 is V10 with writeBudget 2. Cases 31 and 32 test the V4 rule (link-to-link omission rejected) on classSource and writeBudget, not on credentialAgeMin. No PoC code checks scope containment or a chain of three links, so no code runs V6. The old appendix sentence "These vectors have not been executed against any implementation by anyone" was therefore no longer true for V9, V10, and V11 in their -01 form.
2. The frozen posted -01 (`ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`) has all of V1 to V11 in its Test Vectors appendix; its V10 and V11 use "writeBudget 2", and its preamble names accountClass and partialPolicy.
3. Main-session checks of the spliced section: the section is byte-identical to the approved text; everything outside it is identical to `8eeac40`; xmllint exit 0; zero non-ASCII characters; every xref resolves (local anchors plus xi:include references). The check script exits 1 on two real mutants (one word changed inside the section, one outside) and 0 on the real file. A first mutant test was void: the sed pattern did not match, so the "mutant" was identical to the real file; caught because diff printed nothing, and redone with a cmp check that the files differ.
4. The section is 43 lines, down from 232, against a target of 40.

**DECISION**

1. The Test Vectors section keeps only the four negative controls, V4, V6, V9, and V11, in one table with the columns Vector, Input, Expected outcome, and "A verifier that gets it wrong". Approved by the user ("approve").
2. V11 now uses xBudget 2 and states the whole sequence (admit, admit, refuse, refuse), so V10 is not needed as a separate vector. The accountClass and partialPolicy note is gone. The old "not executed by anyone" sentence is replaced by what the PoC runs: V9 as written, a two-request V11 with the -01 single writeBudget, the V4 rule on classSource and writeBudget; no code runs V6.
3. The full set, V1 to V11, is cited in the Test Vectors appendix of the posted draft-hamr-oauth-agent-delegation-01, by its datatracker URL, with one sentence that its V10 and V11 use writeBudget 2, which is xBudget 2 in -02. The user chose this (option 2) over a new repo file cited by commit SHA (option 1, the plan's wording): "option 2, why file, no need, unless you have a point". The main session had no point against it: the posted -01 already carries the full set. The citation sentence was approved ("approved").
4. Security still cites V11, which stays. The Changes since -00 appendix still names V7 to V11; it records -01's changes and is cut later per the plan, so it is left unchanged.

Source: user messages, 2026-09-14 and 2026-09-15.

---

## 2026-09-14 — Implementation Status rewritten: PoC suites, four gaps, rwxmap figures

**EVIDENCE**

1. PoC suites run by the main session on 2026-09-14 at `3c566e8`, all exit 0: `camara/v2/poc` m1 20/20 and m1-jws 94/94 (114 attestation cases); `ietf/v3/poc` m3-check 26/26 (floor comparison) and m7-check 43/43 (action classes). The old text said 40 action-class cases.
2. rwxmap at commit `56b3310` (2026-09-14), re-run from `git archive 56b3310` into a scratch copy: exit 0, all pins hold, `flow.csv` byte-identical, `flow.md` identical except the run date. Over 5465 calls from 332 vendors, each vendor left out in turn: right class 4282 (78.4%), tighter 955 (17.5%), looser 228 (4.2%). Of the 228 looser calls, 17 are GET calls kept at r by the method default, and 179 are among the 1998 calls rwxmap marks for a person to check (rwxmap `dc01be0`). rwx had predicted 2441 / 192 before commit.
3. rwxmap truth labels: hold-outs 1-5 read blind by five Sonnet agents; exams 1-3 by labelling agents; exam 4 by mid-tier model agents; the CAMARA set by agents' raw read plus orchestrator rulings. No truth label was written by a person. rwxmap's gate text says "hand-read"; flagged to the user, not fixed here (peer repo).
4. The PoC code still carries -01 rules: `ietf/v3/poc` m3 uses the -01 axis names, including partialPolicy (case 25); m7 case 16 "omitted writeBudget -> effective 0" and case 14 "r never spends"; `m7-actionclass.mjs` classes PATCH as x.
5. Main-session checks of the section before approval: all 17 elements match the approved text word for word (whitespace-normalised compare); xmllint exit 0; zero non-ASCII characters; every xref resolves (whitespace-tolerant parse); the file outside the section is identical to `3c566e8`; the section is 77 lines against a target of 45.

**DECISION**

1. Implementation Status is rewritten and approved by the user ("approve") and committed on "commit". Shape: RFC 7942 intro; the justabit PoC and the three areas its suites test; four ways the code has not caught up with -02 (-01 axis names, one shared writeBudget where no number means zero, PATCH at x, no end-to-end run of the Verification steps); what is not implemented (RFC 9421 and HTTP transport, the Agent-Delegation header, chains of more than two links, the agent identifier); rwxmap's three steps, that it signs nothing and emits no MCP tool annotations yet; the result table pinned to rwxmap `56b3310`; the limits.
2. The figures carry three limits in the text: the rules were tuned on the same calls and there is no clean-test figure; the truth labels were written by language-model agents, not people; the goal (about 80% / 20% / 1-2%) is stated apart from the measured figures, and the measured 4.2% is above it.
3. The section stays at 77 lines against a target of 45. The table and its limits take most of the extra lines. Length is left to the page-count check.
4. "5465 labelled calls" stays as written in the Introduction and Publication (option 1, the user's choice). Reason: the Introduction points to Implementation Status, which now states that the labels came from models. Not chosen: option 2, "5465 model-labelled calls" in both.
5. The plan row's earlier pin `7ee981c` and its "no pinned numbers" instruction are superseded: the user allowed the table, and the pin is now `56b3310`, where committed code produces the figures.
6. Open: the PoC catch-up (axis names, three budgets, no number means no limit, PATCH at w, end-to-end Verification) is a separate module that needs a user go and a user validation run. Test Vectors V10/V11 still say writeBudget.

Source: user message, 2026-09-14: "cont from here, approve, commit option 1".

---

## 2026-09-14 — Abstract and Introduction written from the user's notes; Motivation cut

**EVIDENCE**

1. The user wrote the Abstract and Introduction notes in their own voice (plan rule 1) and asked: "fix wrong claims, missing claims, reword to fit, reshape into paras or bullets as you see fit". The notes, verbatim:

> hamr abstract>
> this is a complementary to RFC9421 to give personhood to agents who need to take actions on the web on behalf of its humans, for digital accountability, and offering revokable paths and ways for API providers to trust agents.
>
> how: this comes with 2 layers, first personhood proof http header that carries a chain of links This can happen through telecom CAMARA emerging APIs assuming a voice+data line with tenue > 2 years and simswap false < 90 days is human or scan of nfc passport/national id that is ageMin > 18 or depending on the service. second is applying chmod to APIs by adding rwx layer to it through an external mechanical harness and a tool that detects APIs and assign a floor and detect what each rwx per API call with good accuracy towards most used APIs 78% and tighter assignment towards no evidence 16% and leaks of 4 percent that is already tighter and that is the long tail. tool is meant to accelerate API chmod adoption by giving a headstart of 78% to customers and API providers as explained in details
>
> each link can only narrow: scope, floors and expiry. there are two modes of rwx(open counts)/rw+2x+1(assigned w and x count) where in A2A the delegated agent can inherit tighter scope but not bigger i.e. original rwx > delegated rw+1x+1 as seen that delegated agent has been assigned w+1 and x+1
>
> floors about the personhood in either telecom/camara or id scan is PII protected by default that its boolean true/false and minAge can be sat by provider in case AV or age requirements are present and expiry to ensure that personhood isnt overused/misued
>
> hamr Introduction>
>
> problem we have now are two folds, accountability for dangerous operations by AI agents and personhood behind automation, what is happening most of the time now is complete anti-bot detection going against a torrent of the internet floor that is changing/moving under our feet and regulations/standards on how to fix it is not going fast enough or lagging behind, and what we have growing is agent does the 90% flow and humans bless the last 10% like captcha or js render that gets missed by automation web browsing, etc
>
> a person wants to SEARCH for a flight SFO > LAX red eye under $400 and it starts querying APIs it needs to use and assume it finds webmcp that it knows which apis are useable on this website and as llms are probalistic it may go and book the flight and come back with reasoning that it was proactive or read that it could be easily cancelled and was the only one at this pricepoint and can be cancelled within 24 hrs, and you call the airlines and then they say oh, we can't refund it was booked by you and you verified, even though you had a rubric judge as well but that didn't fire for some reason. goal is that a probalistic llm can't only be trusted to follow but should also be mechanically bound by rules hence the rwx that sits outside it based on bareloop experiment, llm can't author its own arbiter and it sits outside it. what we are solving is we are giving human personhood auth that is bound to expiry date and appling chmode to APIs so that there will be no more guesses and a tighter control over probalistic behavior of llms when given broader and growing body of autonomy online to govern and secure, and trace and audit its actions
>
> the rwxmap solves 78% of the problem right now and have 18% no evidence with 4% leaks that are tighter. a good promising shape replacing hand audit and choice paralaysis of how to assign rwx and how to decide each of average 220 APIs per API provider taking usual shape, safe at most used APIs 80% API usage comes from 20% of APIs and tight on traditional long tail problem no evidence+ leaks. that gives customers a mechanical checks and chmod that could be delegated to agents doing things on behalf of humans that they can sign/vouch for and for api providers a head start solving 78% of categorizing their apis until it becomes the norm to use which either way now or later could be used to feed mcphints 4 layers of control (destructive, readonly, complete the list)
>
> what is not
> - chmode full proof if signed by customers
> - not unique personhood but a definte proof of human behind, other controls limitations from camara/passport could further limit the probabiluty of over use or mandate expiry so both origin/destinatio can work to add more work to this to limit expontential N of using same id over many flows. no proof of one human per agent
> - no unique identity scheme is intentional for privacy but there was a proposal thrugh zkagent to have partial generated id per unique passport/national id to give api providers ability to control, combat fraud and malicious activity as needed

2. Checked live by the main session on 2026-09-14 before drafting: rwxmap corpus is 5465 calls from 332 vendors (`rwxmap/docs/product/prd.md`); "220" is the size of rwxmap's hold-out 2 test set (`rwxmap/docs/logs/gate-and-m0-results.md`), not an average per provider; rwxmap's learnings record (`docs/logs/learnings.md`, 2026-09-10) cites Treblle "Anatomy of an API 2023" (average 22 endpoints per API) and estimates the top 20% of endpoints at roughly 50-70% of calls, not 80%, from a borrowed web-traffic alpha; rwxmap figures 78.4 / 4.2 / 17.5 are now produced by committed code (rwxmap step 4 `4ace092`, `run-proof/flow.md`; head `c5b49f0`); rwxmap, zkagent and 8een repos are public (`gh api`); zkagent README: v1 is never zero-knowledge, Mode A anonymous, Mode B adds a per-site tag no other site can link; MCP latest specification is 2026-07-28 and its schema still defines readOnlyHint, destructiveHint, idempotentHint, openWorldHint, with annotations untrusted unless from trusted servers.

**DECISION**

1. The Abstract (20 lines) and the Introduction (148 lines) are the user's notes, reworded and reshaped by the main session, approved by the user ("approved") and committed on "commit". Introduction shape: problem, flight example, gap, "This document adds four things" (chain; floor on who is behind the agent; floor on what the agent may do; who says what class a call has), "This document does not" (five items).
2. The flight example (SFO to LAX red-eye search that ends in a booking) replaces the car-rental example the plan said to keep; the user's choice.
3. The Motivation section is cut (plan: merge into Introduction). Its two points, check every link and never return the raw value, are carried by the Introduction bullets. Its one xref, in the changes-since-00 appendix, became plain text "the Motivation section".
4. Claims corrected from the notes, with reasons: "personhood" / "definite proof of human" -> an accountable person or account; a SIM line is not a principal root and a document does not bind the presenter (Security, Appendix A). "revokable paths" -> the draft defines no revocation. "78% towards most used APIs" and "long tail" -> not measured (rwx H3). "16%" / "18% no evidence" -> 17.5% tighter than needed ("no evidence" is a different flag). "leaks ... that are already tighter" -> leaks are the looser class. "220 APIs per provider" and "80% usage from 20% of APIs" -> not supported, dropped. "ageMin > 18" -> at least 18. "two modes", "rw+1x+1" -> counts are optional per class, written "r+1w+1x" to match the draft's "rw+2x". "expiry to ensure personhood isnt overused" -> expiry limits how long a yes can be used. zkagent is not called zero-knowledge.
5. Dropped as unsourced or undefined in the draft: "trace and audit", "regulations lagging", "90% flow / 10%", "exponential N", "webmcp" (no reference). The bareloop point is kept as "the check has to sit outside the model" with a pointer to Verifier Placement; bareloop stays cited in Appendix A.
6. Added because the draft requires them: signed refusal, nonce and expiry binding, the issuer query log, per-verifier counts, widening as a separate operation, POST defaulting to x.
7. Three informative references added: RWXMAP (github.com/hamr0/rwxmap), ZKAGENT (github.com/hamr0/zkagent), MCP (specification 2026-07-28). 8een is not added here because this text does not cite it.
8. rwxmap's shape is fixed. The user, verbatim: "session rwx has the shape fixated so, we got the core covered and won't change from what we said". The figures the Introduction and Publication cite stand.
9. Open: Implementation Status is the Introduction's pointer for the rwxmap figures but does not carry them yet; it gets them, pinned to rwxmap's committed code, in its own rewrite. Two peer-repo metadata items were flagged to the user, not fixed here: rwxmap's GitHub description says "with a confidence" and "Emits MCP tool-annotation hints" (rwx: no confidence score, no hints emitted yet); zkagent's says "Pre-development" while its README describes v0.7.1.

Source: user messages, 2026-09-14.

---

## 2026-09-14 — Security Considerations rewritten: three budgets, two menu signers, GET limit

**DECISION**

1. Security Considerations (anchor `security`) is rewritten as ten short paragraphs, 99 -> 89 source lines (plan target 65, missed by 24; every limit kept and one added). Kept: lazy verification, nonce binding is not replay protection, cost-based floors do not create uniqueness, no revocation, trust source is a central point (still cites step 5 of Verification), uniform rejection (MUST NOT kept), Attestation Issuer query log.
2. The chain-identifier paragraph now names the three budgets (rBudget, wBudget, xBudget) instead of a single write budget; V11 is still cited because it tests that the verifier derives the chain identifier itself. Per-verifier counting stays a stated limit.
3. The menu paragraph no longer says "owner-signed": a menu can be signed by the API Provider or by the party that runs the agent; the latter is that party's responsibility, limits only the verifiers that party configures, and never makes an API Provider's verifier admit more.
4. New paragraph, the GET limit the plan asked for, with no number (the "17" was dropped on 2026-09-14): the method default classes every GET, HEAD and OPTIONS call as r; some GET calls change something, contrary to RFC 9110's safe-method rule; a link limited to r admits them unless a declared menu gives a higher class.
5. The main session wrote the paragraph text; a Sonnet agent only chose line breaks; the main session compared all ten paragraphs word for word (whitespace-normalised) against the brief: all match; xmllint exit 0; no non-ASCII; no line over 72 columns. The Test Vectors text still says "writeBudget" for V10/V11; that is fixed in its own section. The user approved: "go" and then "approved".

Source: user messages, 2026-09-14.

---

## 2026-09-14 — Verification Procedure: three steps aligned with the rewritten sections

**DECISION**

1. The Verification Procedure (anchor `verification`) now has 12 steps, up from 10. Steps 1-6, the nonce and expiry steps (now 8 and 9) and the final authorization-policy step (now 12) are unchanged. "step 5 of Verification" in Security Considerations still names the trust-source key step.
2. New step 7: verify L(0) against the root Attestation Issuer's published floor and the Delegator's own authority; reject any floor, published or in a link, that names an axis not in Floor Axes; where no link up to L(n) constrains an axis, apply the published floor. Reason: Attenuation Rules and Floor Axes already state these MUSTs, but no step carried them.
3. New step 10: every floor attestation must have a yes result; reject on a signed no or a signed refusal. Reason: Signed Refusal separates yes, no and refusal, but no step checked the result.
4. Step 9 became step 11 and no longer names the "writeBudget ledger": the request's class must not be higher than the actionClass that applies to L(n), and where a budget applies to that class the count must be at least one, decremented in the same admission decision. The Verifier Placement clause is kept word for word.
5. No new rule was added; each new or changed step restates a MUST from another section. The user approved: "approve".

Source: user message, 2026-09-14.

---

## 2026-09-14 — Publication sentence: measured rwxmap figures replace the accuracy claim

**DECISION**

1. The Publication paragraph (anchor `menu-publication`) no longer says the tool "is usually right for the most-used calls, picks the tighter class when unsure, and can still miss some calls in the long tail". This closes OPEN item 4 of the rwx reply entry below. The user chose option 1 (remove the accuracy claim) but asked for actual numbers, verbatim: "i would go for option 1 but rephrase about, it's mostly right on most used apis, unsure about tail end and some leaks 1%, some actual numbers help, option 1 proposed is too loose", then "78.4% exact, 4.2% leaks, 17.5% over-tight".
2. The new text states the measured figures (5465 labelled calls, tuning corpus, each vendor left out in turn: 78.4% right, 17.5% tighter than needed, 4.2% looser than needed), says the tool picks the tighter class when unsure except for GET, HEAD and OPTIONS, which stay at r without reading their names (rwx H8, D59), and keeps "the party that signs a menu is responsible for the menu it signs".
3. Not carried from the user's wording, with reasons: "most-used" and "tail end" (rwx H3: accuracy by call popularity was never measured, and where leaks fall was not measured); "1%" (the measured leak rate is 4.2%; 1-2% is the goal, never a result, per the 2026-09-14 entry recording the one-flow table). The user supplied the measured figures and approved the text: "approve, commit and go to verification".
4. The reduction plan said rwxmap numbers appear only in Implementation Status. Publication is non-normative, so the figures are allowed there; Implementation Status still carries the full table, pin and labels.

Source: user messages, 2026-09-14.

---

## 2026-09-14 — rwx reply: rwxmap validation of the -02 hypotheses H1-H8

**EVIDENCE**

1. Reply received 2026-09-14 from peer session rwx, answering the
   validation request recorded in the entry below. Recorded verbatim
   (the "->" and quote characters are as received; keep the file's own
   dash convention):

> rwxmap validation of the -02 draft hypotheses H1-H8: mostly agree; H5/H6 need a different pin, and one number in H6 is about to change.
>
> H1. Agree. D20 (docs/wiki/decisions-log.md): x = reaches beyond the caller OR not repeatable; either alone suffices. Irreversibility is explicitly not the test (129 DELETE rows are w and nearly all irreversible). The labelling brief is data/exam4-2026-09-12/LABELLING-BRIEF.md.
>
> H2. Agree, with one note. Floor: GET/HEAD/OPTIONS r, POST x, PUT/DELETE/PATCH w (docs/product/prd.md floor table, refreshed 2026-09-13 on 5465 rows). "Any other method: x" is the draft's own addition; rwxmap's code throws on an unknown method rather than assigning x. Consistent with the invariant (tighter when unsure), so no disagreement, but it is not something rwxmap measured. "Starting value, never an early return" is D42, and the floor is documented as wrong both ways (GET leaks 17, POST over-tight 127).
>
> H3. Agree. Method floor, then verbs and nouns from operationId/summary, mechanical only, no model tier. The flagging of no-evidence rows for a person to check is the current design (a flag on w rows that no rule vouched for). "Usually right for the most-used calls" is not something rwxmap has measured per call popularity; say "right on about 78% of labelled rows" instead if you need a claim.
>
> H4. Agree on the key shape. Every proof CSV row carries method and the OpenAPI path template exactly as in the spec (columns: set, vendor, method, operationId, path, ...), so "METHOD path-template" keys are producible with no extra data. Nothing in rwxmap signs anything; "signing is the Resource Owner's act, not this tool's" is doctrine. Unknown: whether the {param}-is-one-segment rule holds for every vendor's templates in the corpus; rwxmap never normalises paths, it copies them from the spec.
>
> H5. Disagree on the pin. The 78.4 / 4.2 / 17.5 table (variant 2 of the "One-flow ladder" learnings entry) was produced by scratch scripts, not committed code, and that is still true today. The same numbers are now the PRD's ledger pins at commit 7ee981c (prd.md "The build, step by step"). A rebuild into poc/flow/ is in progress (steps 1-2 of 5 done today, commit 17c3fc5 plus one pending); when step 4 lands, committed code will produce one CSV (run-proof/flow.csv) with that whole table and per-method split. Pin 7ee981c for the numbers now and expect a later commit for "produced by committed code". Per-method figures in your H5 match the learnings record.
>
> H6. Partly. Committed at 7ee981c (PRD) and 3283211 (step 2 code, 803/211): step 1 49/0, step 2 803/211. The 1972 pile with 175 of 211 is in the PRD at 7ee981c but it is the two-noun-reader number and it WILL change: the rebuild uses one noun reader and the user picked mining over all 5465 rows, giving a pile of 2441 with 192 of 211 leaks in it (class counts 803/211 unchanged). Not committed yet. The flag on that pile is being named "x-pile" (rows stay class w). The one-CSV output (5465 rows, step, class, flag, truth, verdict) is designed, not yet produced.
>
> H7. Agree, still true. prd.md "MCP hints (future feature, M3)": nothing emits hints; idempotentHint has two readings (class-based vs RFC 9110 method-based), not chosen; destructiveHint is a separate axis (D28), not built.
>
> H8. Two cautions. (1) All numbers are on the 5465-row tuning corpus, LOVO (leave-one-vendor-out); exams 1-4 are burned, so there is no clean-exam number today. Label them "tuning corpus, LOVO". (2) The GET 17 leaks are the floor's by design (D59, parked), not a rule failure; if the draft says the tool "picks the tighter class when unsure", note that GET is floored at r without reading text.
>
> No edits made here; reply only.

**DECISION**

1. Agreed as drafted: H1 (class definitions by effect), H2 (method
   default; "any other method: x" is the draft's own addition, rwxmap
   throws on an unknown method, consistent with tighter-when-unsure),
   H4 (menu key shape producible from rwxmap rows; rwxmap signs
   nothing), H7 (no code emits MCP hints; idempotentHint still open).
2. Implementation Status: pin rwxmap commit `7ee981c` (prd.md "The build,
   step by step") for 78.4% / 228 leaks (4.2%) / 955 over-tight (17.5%)
   and the per-method split; label every figure "tuning corpus, LOVO";
   say there is no clean-exam figure; say the figures come from scratch
   scripts until rwxmap's poc/flow rebuild step 4 lands (then re-pin).
3. Do not cite the 1972 pile or "175 of 211": rwx reports they will
   change to 2441 and 192 of 211 (one noun reader, mining over all 5465
   rows), not committed yet. Committed and citable: step 1 49/0, step 2
   803/211 (7ee981c; step 2 code 3283211). The flag is being named
   "x-pile".
4. OPEN, for the user: the committed Publication paragraph says the tool
   "is usually right for the most-used calls, picks the tighter class
   when unsure". rwx: per-call popularity was never measured, and GET is
   floored at r without reading text. The sentence must change; the
   user chooses between removing the accuracy claim (figures only in
   Implementation Status) and stating "about 78% of labelled rows".
5. Noted, no draft change: rwx is unsure whether every corpus path
   template follows the "{param} is one segment" rule, because rwxmap
   copies templates from the specs without normalising them; the
   draft's matching rule is normative and applies to menus as signed.

Source: cross-session message from rwx, 2026-09-14.

## 2026-09-14 — Attestation Properties approved; rwx asked to validate rwxmap's role

**DECISION**

1. The user agreed to the rewritten Attestation Properties section (the
   five MUSTs kept; two refusal rules added: an issuer that cannot answer
   an axis refuses and never skips it, and an issuer with incomplete data
   refuses and never rounds; a signed yes, a signed no and a signed
   refusal are three different results). The user: "agree in
   principle". The main session committed it, because the section does
   not depend on the rwx check below.
2. One wording fix at commit: "does not attest that a subject meets a
   floor" became "cannot or will not answer a floor". The rewrite had
   changed the posted -01 wording "declines to attest", which contradicted
   the section's own rule that a signed no is an attestation with a false
   result. The fix restores the -01 meaning. The main session checked the
   posted -01 text (`ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`,
   Signed Refusal and item 4) before deciding this needed no user choice.
3. The user asked the main session to "talk to session rwx that it has
   the same understanding of it's deliverables downstream". A validation
   request was sent to the peer session rwx on 2026-09-14 with eight
   hypotheses (H1 class definitions by effect; H2 method default equals
   rwxmap's floor, plus "any other method: x"; H3 the generic tool
   description; H4 the declared-menu format and who signs it, with the
   question whether rwxmap rows carry method and OpenAPI path template;
   H5 the one-flow table to cite and which commit to pin; H6 the
   user-supplied figures 1972 / 49-0 / 803-211 / 175 of 211; H7 MCP hint
   status; H8 any over-claim). Validation only, no edits requested.
   Awaiting the reply; record it as a dated entry when it arrives.

Source: user message, 2026-09-14.

## 2026-09-14 — Budgets and the API Provider round approved

**DECISION**

1. The user approved the Budgets section (rBudget, wBudget, xBudget; no
   number means no limit; rBudget counts calls; "rw+2x" shorthand) and
   the API Provider round (rename; a menu signed by the API Provider or
   by the party that runs the agent, provider first; the Publication
   story), as read in plain form on 2026-09-14. The user: "#2 approve".
2. Three leftover words fixed at commit, following from that decision:
   the API Provider definition no longer says only the provider's
   signing key is constrained; "no key for the claimed owner" became "no
   trusted key for the menu's signer"; "applies only to the resource
   that issued it" became "applies only to the API it describes".
3. Asked whether the verifier is the API harness, the main session
   answered from Verifier Placement: the verifier is a role, the first
   point on a path that refuses or allows the call; it can sit on the
   API Provider's side or in the customer's agent harness; a
   customer-signed menu applies only at the customer's own harness.

Source: user message, 2026-09-14.

## 2026-09-14 — API Provider rename; customer-signed menus now, provider-signed later

**DECISION**

1. "Resource Owner" is renamed "API Provider" throughout the draft
   (outside the two dated Changes appendices, which stay as posted
   history).
2. The party that runs the agent (for example a customer that deploys
   it) can sign its own menu now, without waiting for the API
   Provider. It is responsible for the menu it signs, for its own
   verifiers and for its own agent's tool hints.
3. Later, when API Providers publish their own signed menus, a
   verifier looks for the API Provider's menu first; the menu signed
   by the party that runs the agent is used only as a fallback, and
   only by the verifiers that party configures.
4. This replaces the main session's earlier proposal (that only a
   provider-signed menu could ever change a verifier's class). The
   safety point that proposal was protecting is kept in the text a
   different way: a menu signed by the party that runs the agent
   never makes an API Provider's verifier admit more.

The user, verbatim:

"you are overcomplicating this. rename to API provider yes, customer
is the one who runs it #2 the narrative simplified, rwxmap is a place
to start a conversation without having to wait on API provider to get
ready, they have their apis and never thought about rwx as the whole
thing is new. Proposal: a tool that analyzed leaning and roughly gives
you somehow safe defaults per methods, unknowns are clear, all done
mechanically and even programatically, you can as customer/runner of
the code to exclude leaks or get some grounding when you read json
map, this is how it works The build, step by step, in plain words: 1.
Step 1, r. GET is r. POST with a read verb is r. Unchanged. 2. Step 2,
w. PUT/DELETE/PATCH start at w. Then, in order: - a live verb (send,
cancel, pay) -> give up, x. - a 3p noun -> give up, x. - every noun
yours -> keep, w, marked "evidence". - none of the above -> keep, w,
marked "no evidence". This is the 1972. < leaks marker 3. Step 3, x.
Only what step 2 gave up. No rules. 4. Output: one CSV, all 5465 rows:
step that claimed it, class, flag, truth, verdict. 5. Ledger pins:
step 1 49 / 0. Step 2 803 false alarms / 211 leaks, with 175 of the
211 in the flagged pile. #3 customer doesn't need to wait for api
provider to sign their list, i have something i want to run now and i
have some crude way of determining apis agent is about to use and i
can sign it, can use it as mcphints for my agentic flow run, i am
responsible for it, it's usually safe for top 80% usage that comes
form 20% of apis, not perfect, but may have leaks, dangers at the long
tail, either marked or overtight with some 1% leaks, acceptable #4
when this becomes a known standard, easy to implement by api
provider, they can use the tool to assign rwx to all their apis and
they can review unknown list/leaks and can assign the correct rwx
without having to process their whole list of apis and can sign it
themselves, when that happens, customer change and ask for signed api
map list and if not found (smaller api providers) create your own and
sign it, that's the whole story"

**EVIDENCE**

- The figures in the user's message above (step 2 no-evidence pile
  1972 rows, the leak marker; step 1 ledger 49 over-tight / 0 leaks;
  step 2 803 false alarms / 211 leaks, 175 of the 211 in the flagged
  pile) are user-supplied 2026-09-14 and not yet independently
  verified against a rwxmap run.

---

## 2026-09-14 — Action Class approved; rwxmap's role and measured results

**DECISION**

1. The user approved the rewritten Action Class Floors section, with
   Verifier Placement unchanged. The user: "approve, x is fine as is".
   This confirms "POST, and any other method, default to x".
2. rwxmap's role, in the user's words: "on the menu owner signing or
   checking as optional, the goal is to use rwxmap to quickly classify
   certain apis with good confidence on most used 80% 20% overtight when
   it doesn't know and 1-2% leaks towards the long tail. rwxmap is a
   place to start the conversation with what's possible with adoption
   this could be a standard fetch operation for agentic automation where
   owners pubish their own list using rwxmap to get a headstart and
   manually correct wrong records and publish it either for mcp/mcphints
   production and use for agentic automation".
3. The "17 of 550" GET number is dropped from Security Considerations;
   the limit itself (the method default grades every GET as r, and some
   GET calls change something) stays. The user: "#2 GET number 17 are
   the leaks? drop it". The 17 are leaks: GET calls that the r starting
   class admits although they are really w or x (rwxmap learnings, by
   method: GET 17 leaks, 0 over-tight).
4. Implementation Status may use the one-flow table below, dated and
   labelled work in progress. The user: "you can use this B". This
   replaces the earlier "no pinned numbers" instruction for that
   section only. The measured figures and the user's goal (about 80%
   right, 20% over-tight, 1-2% leaks) must be stated separately; the
   goal is never presented as a result. Today the measured leak rate
   (4.2%) is above the goal (1-2%).

**OPEN**

- Owner signing. The draft's declared classSource requires a menu the
  Resource Owner signs; without a valid signature the verifier uses the
  method default. The user called owner signing or checking "optional".
  The main session's proposed reading, to confirm with the user: an
  unsigned list is fine as advice (for example MCP hints for an agent),
  but only a signed menu can change the class a verifier uses, because
  an unsigned list lets anyone lower a class. Until confirmed, the
  Publication paragraph stays as approved.

**EVIDENCE**

- The table the user supplied, verbatim:
  step 1 said r: claims 614, right 597, wrong 4 are w, 13 are x.
  step 2 said w: claims 3209, right 2973, wrong 25 are r, 211 are x (leaks).
  step 3 left as x: claims 1642, right 712, wrong 24 are r, 906 are w (false alarms).
  Final: exact 78.4%. Leaks 228 (4.2%). Over-tight 955 (17.5%).
- Source located by the main session: rwxmap `docs/logs/learnings.md`,
  "One-flow ladder and the \"POST that is w\" step measured (2026-09-13)",
  variant (2), at rwxmap commit `a298aa2` (file unchanged against that
  commit). Same figures; by method GET 17/0, POST 0/127, PUT 93/305,
  DELETE 76/424, PATCH 42/99 (leaks/over-tight). That record says the
  run used scratch scripts and "no code changed", so the figures are
  not yet produced by rwxmap's committed pipeline.
- Arithmetic checked by the main session: 614 + 3209 + 1642 = 5465 rows;
  597 + 2973 + 712 = 4282 right (78.4%); leaks 4 + 13 + 211 = 228 (4.2%);
  over-tight 25 + 24 + 906 = 955 (17.5%).

Source: user message, 2026-09-14.

## 2026-09-14 — Action Class rewrite: method default taken from rwxmap's floor

**DECISION**

1. Method default from rwxmap's floor: GET/HEAD/OPTIONS r, PUT/DELETE/PATCH
   w, POST x. PATCH was x in -01 and the -02 working text; it moves to w.
   The user, verbatim: "well, on methods they vary, but these are our
   assumptions for rwxmap and how we drew the floor so you can reword this
   and/or infer from it 1. **Step 1, r.** Start every GET / HEAD / OPTIONS
   row at r. Then look at POST: a POST whose lead verb is a read verb is r
   too. 2. **Step 2, w.** Start every PUT / DELETE / PATCH row at w. Then
   look at the POST rows step 1 left behind: a POST with a modify verb
   plus a yours noun is w. (Measured 2026-09-13: 10 right, 4 wrong on 14
   rows; the verb alone is a coin flip, 77 to 69. Not adopted today — POST
   leftover stays x. See learnings, "One-flow ladder".) 3. **Step 3, x.**
   Not a step of its own — x is the byproduct: every POST / PUT / DELETE /
   PATCH row that step 1 and step 2 did not claim. Step 2 gives a w row up
   (a live verb or a not-yours noun fires) and it lands here. #2 rBudget
   count calls"
2. The verb and noun steps read operation text, which a verifier does not
   have; so they stay outside the verifier. INFERRED by the main session
   from the message above, not stated by the user: a classifier's output
   helps an owner write a menu and is advice, not a class source (the
   draft already forbids a verifier from synthesizing a menu). To confirm
   when the user reads the section.
3. "Any other method: x" added as tighter-on-unknown; to confirm with the
   user.
4. rBudget counts calls, not data. The user: "#2 rBudget count calls".
5. The Implementation Status paragraph pointing at the catalogue survey
   behind the cut Limits subsection is removed. Not a user decision: it
   follows from F2 (the survey figure is removed), and the paragraph had
   no other purpose. The rewrite agent correctly stopped instead of
   rewording it, because its brief both said not to reword it and
   required zero references to the removed anchor.

**EVIDENCE**

- rwxmap `docs/product/prd.md` at commit `a298aa2` gives the floor table
  (PUT 85% w / 15% x, DELETE 87% w / 13% x, PATCH 85% w / 14% x, POST 62%
  x); numbers are not placed in the draft (user decision, rwxmap is work
  in progress).

## 2026-09-14 — Floor Axes and IANA text approved

**DECISION**

1. The user approved the rewritten Floor Axes section (with ageMin,
   rBudget/wBudget/xBudget, subjectClass interactive/machine, the
   registry cut) and the reduced IANA section, as read in plain form on
   2026-09-14. The user: "approv floor". This approves the text only; no
   PoC run is claimed, and the PoC catch-up (F10 in the reduction plan)
   is still open.

Source: user message, 2026-09-14.

## 2026-09-13 — Floor Axes section decisions

**DECISION**

1. accountClass and partialPolicy are removed from the Floor Axes table
   and from every sentence in that section. The user, on option 1 for
   this cut: "accountclass/partial policy option 1 remove, what matters
   is gsm+data markers cause you could be a prepaid as well". What
   matters is the voice-and-data marker, subjectClass, because a
   prepaid subscriber can also qualify under it. The partialPolicy rule
   itself is not dropped: an issuer with incomplete data refuses and
   never rounds; that rule moves to Attestation Properties, to be
   rewritten there. "gsm+data" is written in the draft as "voice and
   data", because GSM names one network generation.
2. subjectClass keeps two values, named plain and issuer-neutral:
   interactive and machine. The user: "#3 option 1, interactive+machine".
   A telecom line's voice-and-data service is kept only as a short
   example under interactive, and an M2M line only as a short example
   under machine; prepaid/postpaid is not mentioned.
3. The word "axis" is kept. The user: "#4 keep word axis". A single
   plain sentence defining what an axis is (one named condition a floor
   can constrain) is added at the start of the section.
4. The reviewer's three listed problems and proposals are agreed to in
   full. The user: "#5 problems list agreed to all your prop". (a) The
   table's Type column said "rank" for actionClass and classSource;
   changed to ordered lists (r < w < x; method < declared), with rank
   as the comparator, both pointing to `action-class` for semantics.
   (b) Sentences in other sections still mention the removed axis
   registry; these are removed when each of those sections is rewritten.
   (c) The rule that a child link can only be as strict as, or stricter
   than, its parent — previously stated only for the duration-typed
   axes — now covers every ordered axis; kept, it is the user's "subset
   of the parent, never more" rule.
5. Two sentences in the section are simplified into plainer language;
   the general plain-language instruction is to use words anyone can
   understand unless IETF practice needs the term. The user: "#6 fix two
   sentences, simplify use easier language that anyone can understand
   unless ietf directive highly recommends it". Applied narrowly: BCP 14
   keywords and the names min, max, and rank (tied to asor-01) are kept.
   The two sentences: the sentence naming `effective` is cut, while the
   inheritance rule itself (no link sets an axis -> the issuer's
   published value applies) is kept; and "one_of (singleton)" is
   replaced by "equals" throughout the section.
6. Budgets split three ways: rBudget, wBudget, and xBudget, not the
   previously planned two (w and x only). The user: "#8 xBudget/wBudget
   agreed and rBudget, assume you also want to control that agent don't
   over read what they don't". Semantics stay deferred to the Write
   Budget section; the Floor Axes table only names type (non-negative
   integer) and comparator (max) for all three. The reviewer noted that
   a read budget counts read calls made, not how much data any one read
   returns; whether to state that as the limit's shape in the Write
   Budget section is to confirm with the user when that section is
   rewritten.
7. Not a Floor Axes decision, carried here for continuity: the user
   separately flagged the Abstract and Introduction as still pending in
   the author's own voice: "#7 still waiting on intro/body you wanted me
   to write". No agent action is taken on those two sections; per the
   reduction plan's Rule for the Rewrite, the agent does only a wording
   pass on them once the user has drafted them.
8. Section order: Action Class Floors and Write Budget are rewritten
   next; Abstract and Introduction last. From the user's message
   quoted verbatim: "#1 suggest names #2 rwx is in making, take pocs
   shape results and the idea of how it works, its WIP can't
   freeze/commit to something still shaping up, but you get the idea,
   captures biggest portion, overtight, translates to mcphints, leaks
   on long tail, it's not perfect #3 option 1 #4 option 2." #3 in that
   message is this decision (option 1: Action Class and Write Budget
   next, Abstract/Intro last).
9. Submission of -02 is decided only after the whole-document read, not
   before this round. From the same message, #4: option 2 (decide on
   submission after the whole-document read).
10. Implementation Status describes rwxmap from its PoC: its approach
    and the shape of its results, with no pinned numbers, stating it is
    work in progress. From the same message, #2: "rwx is in making,
    take pocs shape results and the idea of how it works, its WIP can't
    freeze/commit to something still shaping up, but you get the idea,
    captures biggest portion, overtight, translates to mcphints, leaks
    on long tail, it's not perfect." #1 in that message, "suggest
    names", led to the rBudget/wBudget/xBudget names in item 6 above.
11. ageMin is added as a new axis. The user, verbatim: "ageMin option 1.
    age is usually boolean answer to a specific age > 18 so it depends
    if agent auth requires specific age bracket and the answer will be
    true/false so no need for P18Y as you wont get this answer". The
    reason found that day: zkagent (Mode A) and 8een each answer one
    bit, whether the holder is over an age threshold (zkagent README: a
    fixed, published threshold list; 8een README: thresholds 15/16/18/
    21); no -02 axis could express that, and Appendix A's
    identity-document directions mapped to no axis. Value is whole
    years, not the duration grammar, because the answer is a yes/no to
    a threshold, never a duration; (reviewer's note) P18Y would also
    count 18 x 365 days, a few days short of a real 18th birthday.
    zkagent Mode C (document validity) is not built, so no
    document-validity axis is added.
    An issuer that cannot answer an axis refuses, never skips; to be
    written in Attestation Properties.

**OPEN**

- Whether Security Considerations also drops the "17 of 550" GET number,
  now that rwxmap is described as work in progress rather than cited
  with fixed figures: to confirm with the user.

Source: user messages, 2026-09-13, quoted verbatim above. Implements
Part 1 of the same day's Floor Axes section rewrite in
`ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` and the matching
updates to `ietf/v3/docs/reduction-plan-02.md`.

## 2026-09-13 — IETF -02 reduction planned after the OAuth WG AI-contribution notice: registry cut to asor, 25-page ceiling, per-class budgets, x redefined by effect, CAMARA "unreviewed" claim retracted

**EVIDENCE**

1. The OAuth WG chairs' notice, dated 2026-09-06, is filed verbatim at
   `ietf/v3/docs/oauth-wg-ai-guidelines-received-2026-09-06.md`. It names
   spelling and grammar checks, wording, clarity, and using AI as a
   sounding board as legitimate uses. It draws the line at AI performing
   "substantive technical thinking on your behalf". It names restricting
   posting privileges as the action if the trend persists. It does not
   say drafts are rejected.
2. asor-01 Section 4.2 defines the comparators max, min, one_of,
   not_one_of, prefix, rank; Section 4.3 gives subsumption rules that the
   -02 "HAMR Floor Axis Registry" restates (child.max <= parent.max,
   child.min >= parent.min, one_of subset, rank <=, a parent constraint
   not droppable). As recorded in `docs/logs/findings.md`'s 2026-09-03
   "asor-01 posted" entry and in `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`'s
   `related-work` section (lines 1519-1541, confirmed today).
3. `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`, as posted, is
   2364 lines (`wc -l`, confirmed today). The posted -01 is 48 pages per
   its Datatracker record, as recorded in the 2026-09-02 "SUBMITTED and
   posted" entry below. `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`
   is 2592 lines (`wc -l`, confirmed today), about 53 pages at that
   ratio. xml2rfc is not installed locally; the page count of record
   comes only from author-tools.ietf.org, run by the user.
4. -02's `related-work` section calls the CAMARA proposal "open,
   unreviewed" at line 1544, and its `appendix-a` calls it "an open,
   unreviewed API proposal that proposes a horizontal profile" at lines
   1902-1903 (`grep -n`, confirmed today). Findings entries dated
   2026-08-31 ("CAMARA feedback on #330/#331") and 2026-09-03 ("CAMARA
   TSC relay answered") record that the proposal was reviewed and
   answered. The author answered the change requests and filed the
   signing layer as Commonalities issue #705; no response or feedback
   since (the user, 2026-09-13).
5. -02 defines w as "an idempotent write" (XML line 733) and x as "a
   consequential, non-idempotent action" (XML line 738), confirmed
   today by `grep -n`. rwxmap decision D16
   (`/home/hamr/PycharmProjects/rwxmap/docs/wiki/decisions-log.md` line
   30, decided 2026-09-06) reads x as consequence instead — reaching a
   third party, moving money, acting on a live session, network path or
   device, or being unable to be undone, even when repeating it is
   equivalent — and calls itself a proposed correction to the -02 text.
   rwxmap's labelled floor table (`rwxmap/docs/product/prd.md` lines
   15-21, confirmed today) shows DELETE at 19% truth-x and PUT at 15%
   truth-x, although RFC 9110 calls both idempotent methods.
6. -02's write-budget-axis section states that an omitted writeBudget
   inherits the issuer's published floor, "which is zero unless the
   issuer's published floor for the chain states otherwise" (XML line
   1042, confirmed today by `grep -n`).
7. rwxmap's row-level run-proof
   (`rwxmap/run-proof/rwxmap-runs.md`, run date 2026-09-12, corpus 5465
   rows, 332 vendors, leave-one-vendor-out, truth labelled by blind
   model readers) records wrong loosenings as 37 truth-x rows predicted
   w plus 13 truth-x rows predicted r, 50 total. Confirmed today: 50 of
   5465 rows is 0.9%; 50 of 936 truth-x rows is 5.3%. The same file
   records wrong tightenings as 2727 false alarms plus 49 over-tight,
   2776 total. rwxmap changed later the same day: D58 (commit `d4c9124`)
   moved goal 1 to 2703, and D60 (commit `9218104`, 14:46 +0200) moved it
   to 2650. Goal 2 (37) and goal 3 (49) are unchanged. The draft takes its
   numbers from a fresh run on the day the section is written.
8. `ietf/v3/docs/reduction-plan-02.md`'s agreements map (A1-A13) traces
   13 agreements to the sections that survive the reduction; none is
   dropped provided A4 (Iman Schrock's approval of the wording, change
   note, and acknowledgment) is kept in the shortened Changes since -01.
   -02's Acknowledgments section today names only Iman Schrock (XML
   lines 2581-2589, confirmed today); Sangam Das and Jijie Wei (varwof)
   were granted naming on 2026-09-02
   (`ietf/v2/docs/oauth-wg-round3-received-2026-09-02.md`) and are not
   yet named.
9. rwxmap D20 (`decisions-log.md` line 35, decided 2026-09-07) refines D16
   and states irreversibility is not the test. The labelling brief
   (`data/exam4-2026-09-12/LABELLING-BRIEF.md` lines 31-53) gives the
   current r, w, x definitions. D28 (line 43) keeps `destructive` as a
   separate boolean, not built or measured. The rwx session confirmed
   these against its own repo on 2026-09-13.

**DECISION**

1. Reduce -02 in place in `ietf/v3` to a 25-rendered-page ceiling per
   the plan at `ietf/v3/docs/reduction-plan-02.md`, approved by the
   user. The long version stays preserved at `52066e3` on `main`.
2. Option A: cut the HAMR Floor Axis Registry. State the comparators in
   one paragraph matching asor-01 Sections 4.2-4.3 as an informative
   reference. Keep the eight axis names and the `effective` inheritance
   case. IANA registers only the Agent-Delegation header field.
3. One budget per class, w and x, each attenuating like max. No number
   means no budget limit. A child dropping a budget its parent carried
   is still rejected. An issuer may still publish a cap. The user: "if
   we collapse them together then no point for rwxmap to split them at
   the first place"; "if users want to add no limitations to either
   they can simply add no numbers".
4. r, w, x are defined by effect per rwxmap D20 and its labelling brief:
   x reaches beyond the caller or is not repeatable; w changes only the
   caller's own things, even permanently; r changes nothing. Irreversibility
   and severity are not tests. The HTTP method stays only as a starting
   floor, not the definition. The user first answered "option 2" (D16's
   wording) from a summary that missed D20; corrected the same day; the
   user: "yes to both".
5. Keep the negative-control vectors V4, V6, V9, V11 in the draft. The
   full V1-V11 set moves to the repo, cited by commit SHA. The user:
   "keep vectors".
6. RETRACTION: the -02 claim that the CAMARA proposal is unreviewed and
   proposes a horizontal profile is false. New text states: reviewed,
   changes requested and answered, signing layer filed in Commonalities
   #705, awaiting response, not accepted or adopted.
7. Acknowledgments add Sangam Das and Jijie Wei (varwof), using the text
   the author proposed publicly in
   `ietf/v2/docs/oauth-wg-reply-3-sent-2026-09-02.md`.
8. No destructive axis in -02. The user: "yes to both".
9. A2A: the sub-agent gets no new grant; it narrows the parent itself and
   signs the narrower link with its own key. This is -02 today; the chain
   model does not change. The user: "option 1".
10. Scope and style: keep only what the author knows and uses — agent
   delegation and auth; the principal layer instantiated by CAMARA
   (telecom) and zkagent (passport/ID), with 8een as the ZK case; a
   harness reading APIs to grade r/w/x and feed MCP hints with safe
   defaults, accepting low leaks on the long tail; r/w/x with open limits
   or budgets such as "rw+2x"; on A2A, a child is a subset of its parent,
   never more. Plain IETF-style explanation, no ornate wording. The
   user's words, verbatim: "goal is to stick to what i know, agentic auth
   camara+zkagent (telecom, passport/id) harness to read apis feed
   mcphints with safe defaults and possible low leaks on longtail, rwx
   open limits or rw+2x and on A2A no reesigning but could be a subset of
   the parent never more. any other fluff tough lang to seem
   sophsiticated is prohibited, stick to ietf expetcations of flow and
   way of explanation no problem just don't over sophsiticate to appear
   smart and i look dumb".

**OPEN, NOT DONE**

- The XML rewrite has not started; it goes one section at a time, each
  read by the user.
- rwxmap numbers must be re-run on the day Implementation Status is
  written; every cited I-D version re-verified live.
- `docs/index.md` is generated and has no row for
  `ietf/v3/docs/reduction-plan-02.md`; regenerate with /docs-builder or
  /remember.

---

## 2026-09-06 — EMILIA comparison note: AEB understatement corrected in -02, verified against AEB -05 section 9

**EVIDENCE**

1. Iman Schrock replied by direct email on 2026-09-06, answering the
   final layering text sent the same day. Record:
   `ietf/v3/docs/emilia-comparison-note-received-2026-09-06.md`. He
   accepted the section 4 wording, the change note and the
   acknowledgment, and raised one correction: AEB section 9 also makes
   complete mediation conditional on rejecting all material alternate
   paths or bringing them under an equivalent boundary, so describing
   AEB as only "single-executor bypass enumeration" understates it.
2. The claim was verified against the source before any edit.
   `draft-schrock-action-evidence-boundary-05` was fetched as plain text
   from https://www.ietf.org/archive/id/draft-schrock-action-evidence-boundary-05.txt
   and section 9 read at lines 1098-1132. Verbatim: "An implementation
   placed beside a write path is not complete mediation. A deployment
   MUST NOT claim complete mediation unless the protected system
   rejects all material alternate paths or subjects them to an
   equivalent boundary." Section 9 also requires a deployment to
   document "all direct, break-glass, administrator, alternate-protocol,
   and system-of-record paths that bypass the AEB implementation." The
   correction is CONFIRMED; the -02 wording was an understatement.
3. A repo sweep for the understated wording found it in exactly two live
   places, both in
   `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`: the Verifier
   Placement closure text (XML lines 958-966) and the "Changes since
   -01" appendix (XML lines 2301-2307). Three other hits are in dated
   correspondence records (`emilia-final-text-sent-2026-09-06.md`,
   `emilia-layering-reply-received-2026-09-05.md`, and the new note) and
   are left unchanged as history. The section 4 layering sentence (XML
   line 258) was not affected and was not touched.
4. Both passages were replaced with user-approved text. The word
   "narrower" is gone from both. Both now state AEB's condition in full
   and draw the distinction as PLACEMENT, not scope: AEB conditions a
   conformance claim on closure; this document states closure as an
   admission invariant over every effect-capable path to a protected
   effect, checked by the bypass test, independent of any conformance
   claim.
5. Verification run by the main session after the edit: `xmllint
   --noout` on the XML exited 0; a `grep -P "[^\x00-\x7F]"` ASCII check
   returned no hits; a grep for "narrower", "single executor" and
   "bypass-enumeration" returned only two pre-existing, unrelated hits
   at XML lines 127 and 273, both describing delegation attenuation.
   The full diff was read by the main session.
6. `author-tools.ietf.org` was run by the user on the corrected bytes
   the same day and came back CLEAN — the user's words: "idnits ran
   clean". That single submission covers both halves: author-tools
   chains the conversion (id2xml, kramdown-rfc, mmark, rst2rfcxml,
   xml2rfc) and runs idnits on the converted output, so a structural
   RFCXML fault would have surfaced in the same run. This is the only
   check that proves RFCXML schema validity, and only the user can run
   it; the main session's `xmllint --noout` pass proves well-formedness
   and nothing more.
7. The reply was sent by the user the same day and recorded verbatim at
   `ietf/v3/docs/emilia-comparison-reply-sent-2026-09-06.md`.

**DECISION**

1. The difference between AEB and this document is PLACEMENT, not
   scope, and the text now says so. Calling another draft's requirement
   "narrower" was wrong on the facts and would have read as a claim of
   superiority; the corrected text states AEB's condition in full and
   locates the distinction where it actually is. -02 remains NOT
   submitted. The round with EMILIA is closed on this point; the
   layering passages needed no further change, by the counterparty's
   own words.

**LESSON**

A characterisation of someone else's draft is a claim about a source,
and it decays the same way a citation does: AEB -05 section 9 carried a
condition the summary in -02 dropped, and only reading the section
verbatim surfaced it. A counterparty's correction is a hypothesis until
it is checked against the live text -- this one checked out, and the
check is what makes the correction citable in the record rather than
merely accepted.

---

## 2026-09-06 — Final layering text sent to EMILIA; author-tools re-run clean on corrected bytes

**EVIDENCE**

1. The final layering text was sent to Iman Schrock on 2026-09-06 by
   direct email, confirmed by the user. The record is now
   `ietf/v3/docs/emilia-final-text-sent-2026-09-06.md`. This closes the
   commitment made in the 2026-09-04 reply
   (`ietf/v3/docs/emilia-layering-reply-sent-2026-09-04.md`) to send the
   final text before -02 is posted.
2. `author-tools.ietf.org` was run again on the corrected bytes and came
   back clean: no errors of any kind. idnits reported no errors either.
   The five ordering errors ("Did not expect a numbered section after
   an unnumbered section") are fixed; the Acknowledgments move recorded
   in the entry below worked.
3. `author-tools.ietf.org` is a format CONVERSION service, not a
   standalone validator: it converts an Internet-Draft between formats,
   chaining id2xml, kramdown-rfc, mmark, rst2rfcxml and xml2rfc as
   needed, and accepts `.xml` (RFC 7991 v3 / RFC 7749 v2), `.md`/`.mkd`,
   `.rst`, and `.txt`. There is no separate XML-validate control on that
   page — the user's exact words: "idnits ran clean", "i just pressed
   validate idnits", "idnits and xml i think run together under idnits
   as i don't see another xml validate, i don't see any other errors."
4. The five ordering errors were surfaced by the xml2rfc conversion
   step itself, not by a separate validator. idnits runs in the same
   submission, on the converted output — that is why one run produces
   both the error list and the idnits 2.17.1 banner together. A single
   clean submission covers both.

**DECISION**

1. On the earlier 2026-09-06 run (recorded in the entry below), the same
   single submission reported both the five ordering errors and an
   idnits 2.17.1 result. The project read that as two independent
   checks, one still outstanding — that was wrong about the tool's
   actual behaviour, not just about the outcome. author-tools converts
   the draft and runs idnits in one submission; xml2rfc, the conversion
   step, is where structural RFCXML errors such as section ordering
   surface. The tool behaved consistently on both runs; the project
   misread one run's two outputs as two separate checks. Record this as
   a durable fact about the tool so it is not re-derived.

---

## 2026-09-06 — author-tools run on -02: unnumbered-before-numbered ordering error found and fixed

**EVIDENCE**

1. The user ran `author-tools.ietf.org` on the -02 bytes
   (`ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`). idnits
   2.17.1 passed. The XML validator reported five errors, all the same
   message, all pointing at line 1861:
   ```
   (1872) Did not expect a numbered section after an unnumbered section (seen on line 1861)
   (2027) Did not expect a numbered section after an unnumbered section (seen on line 1861)
   (2055) Did not expect a numbered section after an unnumbered section (seen on line 1861)
   (2288) Did not expect a numbered section after an unnumbered section (seen on line 1861)
   (2425) Did not expect a numbered section after an unnumbered section (seen on line 1861)
   ```
2. Line 1861 was `<section anchor="acknowledgments" numbered="false"
   toc="default">`, placed immediately after the `</references>` block
   and before every numbered appendix. The five flagged lines (1872,
   2027, 2055, 2288, 2425) were exactly the five numbered sections that
   followed it: `appendix-a`, `appendix-b`, `vectors`,
   `changes-since-01`, `changes-since-00`. RFCXML requires unnumbered
   sections in `<back>` to come after the numbered ones.
3. Post-fix: `python3 -c "import xml.etree.ElementTree as ET;
   ET.parse(...)"` exit 0; `xmllint --noout` exit 0; `<b>`/`<i>`/
   `<code>`/`<pre>`/`<span>` count 0; non-ASCII byte count 0; BCP 14
   capitals after `<back>` count 0; `wc -l` unchanged at 2583 (a move,
   not an addition); a line-diff of the Acknowledgments section's text
   at its old and new location is empty — Iman Schrock's line is
   character-for-character identical.

**DECISION**

1. The `acknowledgments` section was moved to the end of `<back>`
   (after `changes-since-00`, immediately before `</back>`), rather
   than made numbered, because RFCXML requires unnumbered `<back>`
   sections to come last, and an Acknowledgments section is
   conventionally unnumbered in an Internet-Draft. No other section,
   anchor, or numbering attribute was touched.

**OPEN, NOT DONE — closed**

- The prior entry's open item ("`author-tools.ietf.org` has not been
  run on the -02 bytes") is now done, per the EVIDENCE above.

This is also concrete proof of the standing rule that a local
well-formedness parse cannot catch an RFCXML schema-validity defect:
both `python3 xml.etree.ElementTree` and `xmllint --noout` exited 0 on
the broken ordering, before and after — neither tool has any concept of
the "unnumbered sections must come last in `<back>`" rule. Only
`author-tools.ietf.org`'s XML validator found it, and only the user can
run that tool.

---

## 2026-09-06 — IETF -02 PoC catch-up: 40 to 43 cases, Verifier Placement mutation-proved, Implementation Status count corrected

**EVIDENCE**

1. `node ietf/v3/poc/m7-check.mjs` exit 0, `RESULT: 43/43`. `node
   ietf/v3/poc/m3-check.mjs` exit 0, `RESULT: 26/26`. The suite grew
   from 40 to 43 cases: three new cases (41-43) exercise -02's
   Verifier Placement rewrite (`ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml`,
   `action-class-verifier-placement`), not the actionClass/classSource
   classification rules the prior 40 cases cover. `m7-actionclass.mjs`
   is unchanged.
2. The orchestrator independently mutation-proved all three new cases,
   each in a copy of the tree outside this repository so the working
   tree was never dirtied: closing the bypass path turned only case 42
   red; removing `admit()` from path A turned only case 41 red; gating
   path C on `classify()` turned only case 43 red; restoring all three
   gave `43/43` at exit 0 again.
3. Every asor `-01` and `-00` section number cited in -02 was verified
   this session against the raw posted `.txt` from the IETF archive:
   the unknown-constraint-type fail-closed rule at Section 4.1 in -00
   and Section 4.2 in -01; the subsumption rules at Section 4.2 in -00
   and Section 4.3 in -01; Section 9.1's mitigations; Section 10's
   registry; and that -00 as posted had neither a `min` constraint
   type nor a floor comparator. Not re-fetched this round; recorded as
   already verified.

**DECISION**

1. The Implementation Status bullet at
   `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` (the
   actionClass/classSource classification bullet, anchor
   `implementation-status`) keeps its "40 automated cases" figure
   rather than being bumped to 43: that bullet's claim is specifically
   about the classification and admission rules of
   `action-class`, and cases 41-43 test the separate Verifier
   Placement rewrite, not that behavior. Widening the bullet's claim to
   cover tests that do not exercise it would misstate what those 40
   cases were shown to do. A new, separate bullet was added recording
   the 3 new cases against `action-class-verifier-placement` instead.
   The "Changes since -01" appendix already recorded a PoC case-count
   correction (27 to 40); a further entry was added there for the
   40-to-43 growth, for the same reason kept as its own entry rather
   than folded into the earlier one.
2. No generic, mechanically-decidable boundary-detector was built for
   the general enforcement-boundary role, and none is planned: the role
   is defined per effect-capable path and depends on which component
   in a given deployment actually admits or refuses versus merely
   observes or advises, a distinction this document deliberately leaves
   to deployment-specific judgment rather than an algorithm. A
   requirement that cannot be executed the same way twice is worse than
   one that is absent, so only the two properties that ARE mechanically
   testable were made testable in the proof-of-concept: the bypass test
   (case 42) and the observes-versus-admits distinction (case 43).

**OPEN, NOT DONE**

- `author-tools.ietf.org` has not been run on the -02 bytes; only the
  user can run it.
- The final text for Iman (EMILIA) has been drafted, at
  `ietf/v3/docs/emilia-final-text-to-send-2026-09-06.md`, but has NOT
  been sent.

---

## 2026-09-05 — EMILIA replied to the layering reply: AEB sentence corrected, acknowledgment granted

**EVIDENCE**

1. Iman Schrock (EMILIA, AEB author) replied 2026-09-05 to the
   2026-09-04 layering reply, verbatim in
   `ietf/v3/docs/emilia-layering-reply-received-2026-09-05.md`. He
   accepted the relabeled layer (c) ("what was approved and consumed,
   once") and the removal of the post-result detector from Appendix
   A's layer-(c) mapping.
2. Of the two clauses cut from his original wording, he ruled
   exact-action matching load-bearing ("[w]ithout it, the AEB sentence
   can read like a generic local authorization and atomicity model")
   and accepted omitting native verification for length, leaving it in
   the reference only.
3. He confirmed the local-versus-system-wide bypass distinction as
   stated in the 2026-09-04 reply: "No equivalence and no priority is
   the right posture."
4. He granted acknowledgment by name in this exact narrow form: "Iman
   Schrock for clarifying the receipts/AEB execution boundary and
   bypass relationship."

**DECISION**

1. The -02 AEB sentence in `draft-hamr-oauth-agent-delegation-02.xml`
   (§4, the layering paragraph) was changed to Iman's proposed wording
   verbatim, substituting the document's own `xref` for the literal
   "[AEB]": "... complements it with an executor-side model for
   exact-action matching, local authorization, atomic consumption, and
   outcome reconciliation at invocation, including a requirement to
   enumerate every path that bypasses it." Exact-action matching was
   added because its absence let the sentence read as a generic local
   authorization and atomicity model, which is exactly the misreading
   Iman flagged; native verification stays omitted, as he accepted.
2. The acknowledgment-by-name question left open by the 2026-09-04
   reply is now answered: Iman granted it, in the narrow form quoted
   above. An unnumbered Acknowledgments section (none existed in -02,
   nor in the posted -01) was added to `<back>`, before Appendix A,
   containing Iman's line and nothing else.

**OPEN, NOT DONE**

- The final layering text has still not been sent to Iman before -02
  is posted, despite the standing 2026-09-04 commitment to do so.
- Sangam Das's and Jijie Wei's attribution is not yet in the
  Acknowledgments section; their contribution is joint, so both are
  added together once Sangam gives his preferred name form.

---

## 2026-09-05 — IETF -02 drafted (Verifier Placement rewrite, layering correction, asor -01 bump), branch-reviewed ready, not yet submitted

**EVIDENCE**

1. `ietf/v3/docs/draft-hamr-oauth-agent-delegation-02.xml` (2552 lines)
   passes, run directly against this tree: `python3 -c
   "import xml.etree.ElementTree as ET; ET.parse(...)"` exit 0;
   `xmllint --noout` exit 0; a whole-file (newline-insensitive) scan for
   `</?[bi]>`, `</?code>`, `</?pre>`, `</?span>` returns 0 hits; a
   whole-file non-ASCII byte scan returns 0 hits; a scan for BCP 14
   capitals (`MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `SHALL`, `SHALL
   NOT`, `REQUIRED`, `RECOMMENDED`, `MAY`, `OPTIONAL`, `NOT RECOMMENDED`)
   restricted to everything from `<back>` onward returns 0 hits. This is
   well-formedness plus this repo's RFCXML v3 house constraints, NOT a
   schema validity check — only `https://author-tools.ietf.org/` proves
   that, and only the user can run it. It has not been run on the -02
   bytes.
2. `node ietf/v3/poc/m7-check.mjs` exit 0, `RESULT: 40/40`. `node
   ietf/v3/poc/m3-check.mjs` exit 0, `RESULT: 26/26`. `node
   ietf/v3/poc/check-harness.mjs` exit 0. `diff -r ietf/v2/poc
   ietf/v3/poc` reports 9 changed lines across 3 files, all
   self-locating (two `README.md` files' titles/provenance/run-paths,
   `m7-check.mjs`'s line-1 run-path comment, `spike-a/README.md`'s
   self-reference) — the test code and vectors themselves are
   byte-identical; `ietf/v3/poc/` still validates -01's rules, not -02's
   (the -02 content changes so far are prose only).
3. `git diff 6400324 -- ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`
   is empty: `ietf/v2/docs/`'s -01 file is byte-identical to the posted
   -01 commit, restored after five earlier commits had edited -02
   content into that path in place (net change to `ietf/v2/` across
   `main..HEAD` is zero).
4. `.claude/remember/last-review.md` records `/branch-review` at sha
   `a6daa0c` (this branch's current HEAD), target `main..HEAD`, level
   medium, verdict **ready**, coverage "stage1 ran, stage2 ran, stage3
   ran", blockers: none.
5. `git log main..HEAD` (14 commits) confirms the round's shape:
   `1e40e9a` (AEB/receipts layering correction, AEB reference added),
   `bd32aba` + `a58e215` (asor citation bumped -00 to -01, six stale
   claims corrected, then author fields restored after a bare-fullname
   copy from `bib.ietf.org` dropped them), `68163d0` (Verifier Placement
   rewritten as a role plus three audit-blocker fixes) + `3d74f22`
   (three placement sites a line-based grep had missed, found by a
   newline-insensitive re-check), `7b13bb5` + `a6327ea` (Changes-since
   -01 appendix added, then a local repo path stripped from it),
   `198d971` (v2 restored to frozen -01 bytes, v3 opened as the -02
   working copy), `52b435b` (ietf/v3/poc self-references corrected),
   `8168afa` (repo pointers swept for the v3 layout), `174a493` (CLAUDE.md
   stopped `@`-importing `AGENT_RULES.md` into every session), `5bcb633`
   (docs-builder reorg run, 0 files moved), `8de530a` (two EMILIA
   correspondence records added), `a6daa0c` (a false provenance line
   removed from both).
6. `git diff main..a6daa0c --stat` (the branch state before this
   entry's own commit): 32 files changed, 6917 insertions(+),
   17 deletions(-); the bulk is the new -02 XML (2552 lines) plus
   `ietf/v3/poc/` (a full copy of `ietf/v2/poc/`, including `spike-a/`).

**DECISION**

1. Verifier Placement in -02 replaces -01's "upstream of the resource or
   credential boundary" model with the enforcement boundary as a ROLE,
   identified PER effect-capable path, plus a SEPARATE, system-wide
   closure/anti-bypass invariant (can another path skip the boundary
   role entirely?). Reasoned from -01's own Appendix A evidence
   (bareguard/bareagent are harness-side components that actually
   refuse or permit, contradicting the old "never in the harness"
   claim) and from the 2026-09-02 OAuth WG thread with Sangam Das and
   Jijie Wei recorded in the two 2026-09-02 entries above.
2. The asor citation bump (-00 to -01) and the rewrite of the "min not
   yet present in asor" sentence were done as one paired commit, not
   two independent edits, per the DECISION already recorded in the
   2026-09-03 "hamr-02 reference-bump-and-rewrite pair identified" entry
   above — doing only one half would leave the document
   self-contradictory.
3. Freezing `ietf/v2/` back to the posted -01 bytes and opening
   `ietf/v3/` for -02 restores the one-directory-per-posted-revision
   pattern (`ietf/v1/` frozen -00, `ietf/v2/` now frozen -01) that five
   earlier commits had broken by editing -02 content into `ietf/v2/` in
   place. `ietf/v3/poc/` was opened as an unchanged copy of
   `ietf/v2/poc/` rather than updated for -02 content, matching the
   precedent set when v2 diverged from v1: the PoC catch-up is a
   separate, later step, not part of drafting.
4. `AGENT_RULES.md` was changed from an `@`-imported (always-loaded)
   file to a consult-on-demand document, matching what the file's own
   surrounding comment already said it was for.

**OPEN, NOT DONE**

- `author-tools.ietf.org` has not run on the -02 bytes; only the user
  can run it.
- The final layering text has not been sent to Iman (EMILIA), despite
  the sent reply (`ietf/v3/docs/emilia-layering-reply-sent-2026-09-04.md`)
  committing to do so.
- Iman has not answered on acknowledgment by name.
- Sangam Das gave no preferred name form yet for -02 attribution.
- The -02 PoC catch-up has not started; `ietf/v3/poc/` is an unchanged
  copy of `ietf/v2/poc/` and still validates -01's rules only.

---

## 2026-09-03 — asor-01 posted, acknowledgment confirmed live against the bytes, hamr-02 reference-bump-and-rewrite pair identified

**EVIDENCE**

1. Rafael Asor emailed the user (private) that
   `draft-asor-wimse-agent-delegation-chain-01` is posted at
   `https://datatracker.ietf.org/doc/draft-asor-wimse-agent-delegation-chain/01/`,
   and that the user's acknowledgment is in it. Recorded verbatim in
   `ietf/v2/docs/asor-01-posted-confirmed-2026-09-03.md`.
2. The claims were NOT taken from the email. The posted text was
   fetched from
   `https://www.ietf.org/archive/id/draft-asor-wimse-agent-delegation-chain-01.txt`
   and read directly. Confirmed: posted 3 September 2026, expires 7
   March 2027, 784 lines, title "Verifiable Attenuated Delegation for
   AI Agent Chains", author R. Asor (Attenu).
3. The `min` constraint type IS present, in Section 4.2 "Constraint
   Vocabulary", verbatim: `*  "min" : a number.  The value of the
   associated quantity MUST NOT be less than it (e.g. {"key":
   "tenure_years", "min": 2}).  Where "max" carries a ceiling
   tightened downward, "min" carries a floor tightened upward.`
4. The acknowledgment IS present, in Appendix A, verbatim: `The "min"
   constraint type was added after Amr Hassan, author of
   [I-D.hamr-oauth-agent-delegation], observed that -00 had no
   comparator for a floor tightened upward; the duration-typed
   "tenureMin" axis of that document is the motivating example.`
5. The `tenureMin` correction WAS taken: the acknowledgment reads
   "duration-typed \"tenureMin\" axis", not "tenure_years" — the
   wording the user corrected in the 2026-09-02 consent round.
   `tenure_years` remains the key in asor's OWN §4.2 example, which
   Rafael had already said would stay and which names nothing in the
   HAMR draft; this needs no action.
6. asor -01 cites the HAMR draft in its references:
   `[I-D.hamr-oauth-agent-delegation]  Hassan, A., "An Attenuated
   Delegation Profile for ...", draft-hamr-oauth-agent-delegation-01,
   2 September 2026.`

**DECISION**

`draft-hamr-oauth-agent-delegation-01.xml` lines 1484-1489 state that
a mirrored `min` comparator "is not present in
[asor-wimse-agent-delegation-chain] as posted, and this document does
not describe it as present." That sentence is NOT YET FALSE: the
reference block at lines 1739-1747 pins the citation (both `target`
URL and `seriesInfo value`) to `-00`, and read against `-00` the
sentence remains true. It becomes false the instant `-02` bumps that
reference to `-01`, which -02 must do per the standing rule to
re-verify every cited draft's version live before any submission or
revision. This makes the -02 work a PAIR, not two independent edits:
(1) bump the `I-D.asor-wimse-agent-delegation-chain` reference from
`-00` to `-01`, and (2) rewrite the "not present ... as posted"
sentence, because `min` IS now present in `-01`. Doing only one half
leaves the document self-contradictory. The posted `-01`
(`draft-hamr-oauth-agent-delegation-01.xml`) is NEVER edited to
reflect this — the correction belongs only in `-02`, not yet drafted.

---

## 2026-09-03 — CAMARA TSC relay answered: sign-then-encrypt order stated, aggregator claim corrected, Commonalities-vs-Security-Profile boundary condition named

**EVIDENCE**

1. camaraproject/APIBacklog PR #331 received a comment (id 5526707740,
   posted 2026-09-03T13:42:42Z) from @albertoramosmonagas relaying three
   points from the CAMARA Technical Steering Committee's 2026-09-03
   discussion: (1) coordination with parallel GSMA OPG discussion on
   response-layer end-to-end encryption; (2) whether the aggregator's
   new metering-without-reading role has been validated with aggregator
   operators, and whether it requires contract/capability changes; (3)
   whether the filing belongs in Commonalities or, eventually, CAMARA's
   Security and Interoperability Profile (potentially under ICM scope).
   Recorded verbatim in
   `camara/v2/docs/pr331-tsc-comment-received-2026-09-03.md`.
2. Verified live, 2026-09-03: Commonalities' stated scope is guidelines
   and artifacts common to all CAMARA APIs (common data types, error
   formats, headers, the CloudEvents envelope, design guidelines, test
   scenarios), mandatory for all sub-projects. The CAMARA Security and
   Interoperability Profile lives in
   camaraproject/IdentityAndConsentManagement at tag r4.2,
   `documentation/CAMARA-Security-Interoperability.md`; its introduction
   states it restricts options available in OIDC and CIBA without
   changing those standards, covering the OIDC authorization code flow,
   CIBA, client credentials, JWT bearer, the scope parameter, and client
   authentication. Its "Additional Recommendations for DPoP
   Implementations" section defines `camara:qh` (SHA-256 of the raw
   query string) and `camara:bh` (SHA-256 of the full request body byte
   stream), base64url per RFC 7515 §2, carried as claims inside the DPoP
   proof, which API providers SHOULD require.
3. A reply was posted (id 5528133063, 2026-09-03T15:35:34Z), recorded
   verbatim in `camara/v2/docs/pr331-tsc-reply-posted-2026-09-03.md`.
   Read-back verification: the posted body was fetched back from the
   GitHub API and diffed against the local draft. Result: content
   IDENTICAL — the only difference was that three bullet lines under
   point 2 lost their three-space indentation in the paste, and GitHub
   returned CRLF line endings. The rendered HTML was checked separately:
   the ordered list splits into `<ol>` (items 1-2), a `<ul>`, then
   `<ol start="3">`; GitHub set `start="3"` itself, so the comment
   renders correctly as 1, 2, 3 with no visible defect. Both local and
   posted bodies measured 3294 bytes.

**CORRECTION**

The TSC's point 2, as relayed, described the aggregator as metering and
billing "without reading the predicate or answer." That describes the
DEFERRED blind hub, not the filed scope. The filed scope signs the
response; it does not encrypt it, and an aggregator in the path can
still read the identifier and the answer.
`camara/v2/docs/camara-filing-template.md` already states this limit on
purpose. The posted reply corrects it explicitly. The user had
initially carried the same conflation in conversation and it was caught
before it reached GitHub.

**DECISION**

1. Commonalities is the home now, and the enhancement names ONE
   boundary condition rather than pre-committing a migration: if the
   attestation's algorithm set, JWKS discovery, or replay/expiry window
   ever need normative pinning across providers, that part is Security
   Profile work, where the request-side `camara:bh`/`camara:qh`
   counterpart already lives. The schema and pattern stay in
   Commonalities. Rationale: the attestation is a response body field,
   carried in neither a token nor a DPoP proof.
2. The companion blind-hub filing may be named explicitly in public
   replies. Encryption stays out of the current enhancement; the
   composition order is stated as normative — sign first, then encrypt
   to the requester, because signing over ciphertext would leave the
   requester verifying the encrypter rather than the operator.

Also stated in the reply, as an honest limit: no aggregator operator
has reviewed the design; and the author has no GSMA OPG seat and cannot
carry the encryption item into OPG himself.

---

## 2026-09-02 — Asor ack wording confirmed identical after transmission corruption; archive check inconclusive-then-resolved as false alarm

**EVIDENCE**

1. Rafael Asor reported that the user's private mail to him (the reply
   recorded in `ietf/v2/docs/asor-ack-reply-sent-2026-09-02.md`) arrived
   "with runs of characters missing inside several lines." He filled two
   gaps by hand: one taken from his own earlier sentence, and a final
   word cut at "e" which he completed as "example." He asked the user to
   confirm the wording before publishing it rather than assuming it was
   right. Both messages recorded verbatim in
   `ietf/v2/docs/asor-ack-confirmed-received-2026-09-02.md`, arriving
   together with an unrelated Iman-to-Morgan-and-Matthew message that
   required no reply from this side (a "new"-wording fix, a two-axis
   unknown-profile note, a 12/12-case/5/5-matrix-row suite, and a
   clarification that Matthew's permission covers only the AgentEnvelope
   row, not an endorsement).
2. The acknowledgment sentence was normalized from the sent file
   (`asor-ack-reply-sent-2026-09-02.md`, lines 37-40, joined onto one
   line) and diffed against Rafael's reconstructed sentence as pasted in
   `asor-ack-confirmed-received-2026-09-02.md`. `diff` reported no
   content differences (the only reported line was a trailing-newline
   artifact of the extraction, not a text difference). Rafael's two
   hand-filled gaps, including completing the truncated final word as
   "example," reproduce the sent text exactly.
3. Because the user had sent three messages to wimse@ietf.org and
   oauth@ietf.org over the prior two days, an archive check was run for
   the same corruption or a delivery failure. Observed:
   `https://mailarchive.ietf.org/arch/browse/oauth/` showed the thread
   live for Sept 1-2, listing Sangam Das, Jijie Wei, Yaron Zehavi, and
   Mohamad Khalil Yossif; `https://mailarchive.ietf.org/arch/browse/wimse/`
   showed the same thread listing Sangam Das, Yaron Zehavi, Ashay Raut,
   and Jijie Wei; neither listing named Amr Hassan. The archive search
   endpoint returned HTTP 403 and could not be queried directly. A
   domain-restricted web search confirmed the thread exists but surfaced
   no message from the user. This was reported as a GAP IN EVIDENCE with
   three ranked hypotheses (list moderation of a non-subscriber, a
   fetch/summariser limitation, or an actual delivery failure) and two
   checks named as answerable only by the user — per the standing rule
   that a single failed web read is not evidence of absence, this was
   not reported as a finding of non-delivery.
4. THE USER THEN CONFIRMED the three messages did reach both lists. The
   correct explanation was the fetch/summariser limitation, not
   moderation or delivery failure. This is recorded as a FALSE ALARM
   that was correctly reported as inconclusive rather than as a finding.

**DECISION**

The asor -01 acknowledgment wording is CONFIRMED and final from this
side, byte-identical to the sentence the user actually sent, despite the
transmission corruption on the wire between the user and Rafael. It is
not yet on the asor site; Rafael says it goes up with Thursday's
submission and he will report the same day if that slips.

The transmission corruption's ORIGIN IS UNKNOWN. No cause is asserted —
not the user's mail client, not a relay, not Rafael's receiving system.

The user's -02 citation "settled with both on the WIMSE and OAuth lists
in September 2026" (see the entry immediately below) STANDS UNCHANGED:
the archive check's apparent absence of the user's messages was a
fetch/summariser limitation confirmed by the user, not evidence the
messages failed to post. Nobody should re-run this same archive check
expecting a different automated read — the resolution is that the
messages are there; the tooling used to check could not see them.

Rafael additionally confirmed, unprompted: "tenure_years" stays as the
key in asor's OWN example and names nothing in the HAMR draft (matching
the correction already sent); and nothing is needed on the user's
alignment paragraph — it was true at submission, and -02 handles the
staleness once asor -01 posts.

No -02 item changed in this round. Still open and unchanged: asor -01
posts Thursday; Sangam Das's preferred name form; CAMARA Commonalities
issue #705 awaiting a maintainer label.

Standing lesson (first part): this is the SECOND silent-corruption
incident in this project. The first was two GitHub posts to APIBacklog
issue #330 that were silently truncated despite exit 0, caught only by
reading the body back. This one was caught only because the RECIPIENT
checked rather than guessing. The lesson generalises: a send reporting
success does not establish that the body arrived intact, and on a
channel with no read-back the only detector is a careful counterparty.
Rafael's practice — reconstruct, then show the reconstruction and ask
before publishing — is the behaviour worth naming and repeating.

Standing lesson (second part): the archive check produced a
plausible-looking negative from three separate reads (two live page
loads plus a failed search-endpoint query), and was still correctly
withheld as inconclusive rather than reported as a finding. Reporting
it as a finding would have been wrong — the user's own confirmation
shows the true cause was a limitation of the checking tool, not of
delivery.

---

## 2026-09-02 — OAuth WG thread closed: per-path identification and system-wide closure agreed, boundary reframed as a role not a component, naming permissions received, -02 Verifier Placement fully specified

**EVIDENCE**

1. Both correspondents replied to `oauth-wg-reply-2-sent-2026-09-02.md`,
   recorded verbatim as two messages in one file,
   `ietf/v2/docs/oauth-wg-round3-received-2026-09-02.md` (the file's own
   header notes the relative send order of the two is not established).
   The user sent a further reply, recorded verbatim in
   `ietf/v2/docs/oauth-wg-reply-3-sent-2026-09-02.md`, stating it is the
   last he will put on the lists about this. Both questions left open by
   the entry immediately below (per-system vs per-path, and permission
   to name both correspondents) are now answered.
2. Re-verified directly against the submitted XML
   `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`: the phrase
   quoted in the user's sent reply, "not by any harness or orchestration
   layer upstream of that boundary," is verbatim in the file, spanning
   lines 919-920 (wrapped inside the `<t>` element of the
   `action-class-verifier-placement` section), not line 917 as an
   earlier brief for this task stated — the text matches exactly, the
   line number cited to this agent did not.

**DECISION**

Both open questions are RESOLVED, with both correspondents agreeing
independently rather than one confirming the other's reading.

Jijie Wei and Sangam Das both answered the per-path/per-system question
the same way, converging on a two-part split:

- Boundary identification is PER EFFECT-CAPABLE PATH: the first
  admission point on that path whose successful admission is necessary
  for the protected effect to complete through that path.
- Closure (the anti-bypass invariant) is SYSTEM-WIDE: every path
  capable of producing the protected effect MUST cross a qualifying
  enforcement boundary before that effect can complete.

Sangam Das's notation: for disjoint paths P1 and P2, "P1 -> verifier V1
-> effect" and "P2 -> verifier V2 -> effect" — there does not need to
be one physical verifier common to both paths, only a qualifying
verifier per path, plus the system-wide requirement that no path
escapes uncrossed. This directly resolves the drafting problem raised
in the entry below: "first point whose admission is necessary," read
per path, is not vacuous for a two-path resource; it is the pairing of
a per-path identification test with a separate, system-wide closure
statement that makes the property total.

Both correspondents independently added a NEW point neither had stated
before: the boundary must not be defined by COMPONENT IDENTITY. It is a
ROLE in an effectuation path; different paths may realize that role at
different components or layers (Sangam Das's wording: "I would avoid
defining the boundary by component identity... different paths may
realize that role at different components or layers"; Jijie Wei's
wording: "define the boundary as a role in an effectuation path, then
state the closure invariant separately," illustrated with gateway-http
and an in-process host wrap as two enforcement points carrying the same
certificate and bounds, not one "AIC verifier" component). This is a
convergent, not a solicited, addition — neither the user's prior reply
nor the entry below asked for a role-vs-component distinction.

Naming: BOTH GRANTED. Sangam Das: "please feel free to name me for the
boundary definition and bypass formulation. I am comfortable with
attribution" — he stated no preferred form; the user's sent reply asks
him for one and none has been given yet. Jijie Wei: "please feel free
to name me as well. Preferred form: Jijie Wei (varwof)" — an exact
preferred form was given and the user's sent reply records it as such.

-02 consequences, superseding item 1 of the entry below (which treated
the addition as ADDITIVE to -01's existing wording):

1. Verifier Placement is now FULLY SPECIFIED, unblocked, and no longer
   an open item pending a WG answer. Its content: (a) boundary is a
   role in an effectuation path, not a component; (b) identification is
   per effect-capable path; (c) closure is a separate, system-wide
   invariant; (d) the bypass test is the check, now carrying a
   system-level meaning — if any alternate path can produce the
   protected effect without crossing a qualifying boundary, enforcement
   is not closed for that effect.
2. This REPLACES rather than extends -01's "upstream of that boundary"
   wording (verified verbatim above, lines 919-920), because under the
   role framing "upstream"/"downstream" is the wrong axis once the test
   is whether an admission is necessary for the effect on that
   particular path. The original failure the subsection was written to
   close still fails — a harness that merely knows about a floor, where
   the resource stays reachable another way, now fails the CLOSURE
   statement rather than the word "upstream" — so nothing is loosened
   by the replacement.
3. ONE DRAFTING QUESTION IS LEFT OPEN AND NOT DECIDED BY THIS ENTRY:
   where the closure invariant is placed in -02 text. It constrains a
   deployment property, not a token, so Security Considerations is an
   arguable home; the main session's recommendation is to keep both
   statements adjacent in Verifier Placement, and the sent reply commits
   to that placement and to that order ("I want them adjacent and in
   that order"). This is recorded here as a recommendation plus an
   already-made commitment, not as a settled -02 drafting decision.
4. Unchanged and still open: the min-pending paragraph goes stale once
   asor -01 posts (expected Thursday); CAMARA Commonalities issue #705
   still awaits a maintainer label.

Standing lesson: the user's own two-path objection, raised against a
rule he had already agreed to adopt, is what produced the sharper final
form. Sangam Das named it directly: "Your two-path example is useful
because it catches an ambiguity in the shorter formulation." Stating a
drafting problem with a rule being accepted, rather than accepting it
silently, improved the rule — the same shape as the entry below's own
lesson (the counterparty's correction, not this repo's own review,
caught the actionClass conflation), now recurring on the drafting side
rather than the review side.

---

## 2026-09-02 — OAuth WG boundary rule resolved (Sangam Das); actionClass predicate correction traced to the prior email, not the draft; per-path drafting problem raised, two questions still open

**EVIDENCE**

1. Sangam Das replied to `oauth-wg-reply-sent-2026-09-02.md` (recorded
   verbatim in `ietf/v2/docs/oauth-wg-sangam-reply-received-2026-09-02.md`).
   The user sent a further reply (recorded verbatim in
   `ietf/v2/docs/oauth-wg-reply-2-sent-2026-09-02.md`). Both open
   questions from the entry above are now resolved or advanced; two new
   questions raised in the user's reply have no answer yet, as noted in
   the DECISION below.
2. Verified directly against the submitted XML
   `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`: line 227
   places "a specific action, tool name, or argument set" at the
   per-invocation layer, layer (b); line 243 says a floor constrains a
   category of action across an entire chain, "not the arguments of any
   single call"; line 248 says the document performs no per-call
   argument binding. The tool-identity/actionClass conflation Sangam
   Das flagged therefore existed ONLY in the outbound email of the
   prior round (`oauth-wg-reply-sent-2026-09-02.md`), never in the
   draft text — confirmed against these three line numbers, not
   asserted from memory of having written the section.

**DECISION**

Placement is UNBLOCKED. Sangam Das confirmed reading (i) from the prior
reply, with a qualification, and supplied a general rule:

  The relevant boundary is the first point whose successful admission
  is necessary for the effect to occur.

plus a bypass test: "if another path can produce the same effect
without crossing the verifier, the claimed boundary is not yet
load-bearing." His framing: boundary is defined by effectuation
dependency, not by whether a socket exists — a host wrapper can be the
boundary if the protected function cannot be reached except through
it; if another local path bypasses it, the wrapper is only upstream
defence-in-depth. The user's reply adopts this rule for -02, with
attribution credited to both correspondents (Jijie Wei proposed the
host wrap; Sangam Das defined it), and confirms it is a tightening with
a definition attached, not a loosening: a harness that merely knows
about a floor, where the resource stays reachable by another path,
still fails the bypass test.

The actionClass wording is a CORRECTION TO THIS REPO'S OWN prior
outbound email, not to the draft. Sangam Das accepts r/w/x as the
action-class vocabulary but declined to make it synonymous with a
named-tool allowlist, separating four predicates: tool identity, action
class, argument subset where present, and enforcement placement /
necessary-effect boundary — asking that a denial name which predicate
failed rather than calling all four "policy denial". The user's reply
accepts the correction, states for the record that the draft does not
make that error (verified at the three cited line numbers above), and
supports the four-predicate list for the write-up.

A new -02 drafting problem, raised by the user and not yet answered:
"first point whose admission is necessary" is unambiguous along a
single path, but where a resource has two disjoint guarded paths no
single point is necessary, so read strictly there is no boundary at
all — while the bypass test implies each path needs its own verifier.
The property is therefore PER PATH, not per system, and -02 must say so
explicitly or the two halves of the rule read against each other.

Two questions have no answer yet as of this entry: whether Sangam Das
meant the rule per system or per path, and whether the user may name
both correspondents in -02.

-02 consequences:
1. Verifier Placement keeps the existing requirement and ADDS the
   effectuation-dependency definition of "boundary" plus the bypass
   test as its check. This is additive, not a retraction of the
   requirement recorded in the entry above: a harness that merely knows
   about a floor, where the resource stays reachable by another path,
   fails the bypass test.
2. A new -02 drafting requirement: the boundary property must be stated
   PER PATH, not per system. Pending Sangam Das's confirmation.
3. NOT a -02 item: the tool-identity/actionClass conflation needs no
   draft change, because the draft never made it (see EVIDENCE point 2
   above) — only the prior round's email did.
4. The min-pending paragraph item from the entry above is UNCHANGED and
   still open — asor -01 posts Thursday.

Standing lesson, distinct from the entry above's "a summary of a thread
is not the thread": an offer of shared vocabulary can overreach by
collapsing predicates that answer different questions, and the
correction came from the counterparty, not from this repo's own
review. The draft was clean; the email was not.

---

## 2026-09-02 — asor acknowledgment consent and OAuth WG thread reply sent; earlier "convergence" reading corrected to a stated tension

**EVIDENCE**

1. Two replies were sent by the user today, both recorded verbatim in
   `ietf/v2/docs/`: `asor-ack-reply-sent-2026-09-02.md` (private, to
   Rafael Asor, consenting to be named in the acknowledgments of
   draft-asor-wimse-agent-delegation-chain-01 and correcting his
   proposed sentence's axis name from `tenure_years` to the actual
   `tenureMin`, duration-typed under the closed `P<n>D`/`P<n>Y` grammar)
   and `oauth-wg-reply-sent-2026-09-02.md` (public, cross-posted to
   wimse@ietf.org and oauth@ietf.org, replying to Jijie Wei and Sangam
   Das). The inbound thread the second reply answers is recorded
   verbatim in `oauth-wg-thread-received-2026-09-02.md` (four messages:
   Jijie Wei's opening AIC description, Sangam Das's two replies, Jijie
   Wei's reply). Neither of today's two sent replies has a response yet.
2. Rafael's proposed acknowledgment sentence named `tenure_years` as
   "his" example. The axis in draft-hamr-oauth-agent-delegation-01 is
   `tenureMin`; `tenure_years` names nothing in that document. Two fixes
   were offered (use `tenureMin` and call it duration-typed, or keep
   `tenure_years` as Rafael's own naming and drop "the example is his");
   replacement wording was supplied.
3. Reading the actual OAuth WG thread messages (not a summary of them)
   shows the prior entry's characterization of Sangam Das and Jijie Wei
   as having "converged" with -01's Verifier Placement subsection was
   inaccurate. Sangam and Jijie hold that a host wrap invoking the
   bound-check before dispatch is a legitimate earlier enforcement point
   for local/in-process tools. -01's Verifier Placement text says
   classification and admission are performed by the verifier at the
   resource or credential boundary, never by a harness or orchestration
   layer upstream of it, and does not on its face distinguish two
   readings: (i) for an in-process tool with no gateway, the host's
   function table IS the resource boundary, so the host wrap is the
   verifier and there is no disagreement; (ii) the host wrap is upstream
   of the boundary, so it is defense in depth and not admission, which
   for a purely local tool means admission never happens. This is a
   correction of this repo's own prior reading, not new information from
   the thread — the thread messages existed before the "independent
   convergence" line was written in the 2026-09-02 -01-submission entry
   above.

**DECISION**

The sent reply states a lean toward reading (i) — the boundary is
defined by what refuses, not by whether a socket is involved — and asks
the thread to settle it rather than pre-deciding it in the draft. It also
offered `actionClass` (r<w<x, a ceiling on the whole link, evaluated once
at issue or verification) as shared vocabulary for Sangam's "class
grant", mapped Jijie's four-row matrix onto it (flagging `delete_file` as
`w` under -01's idempotence test versus the `x` most operators would
likely pick, motivating `classSource`), and noted that the current
std/mcp-v1 vectors structurally cannot produce an argument-subset denial
(a property of the vectors, stated rather than left to inference). It
made no claim about the AIC implementation; `scenario-demo.py` was not
run, and Jijie Wei's AIC work stays out of the draft (not an Internet-
Draft) per the standing decision — it is named in a list reply only.

Two -02 items are now open:
- The axis-registry alignment paragraph's min-pending wording (already
  flagged in the 2026-09-02 -01-submission entry above) goes stale the
  moment asor -01 posts (expected Thursday); Rafael was told this will
  be corrected in his -02, and this repo's own -01 text will need the
  same correction in HAMR -02.
- Verifier Placement needs a sentence deciding between reading (i) and
  (ii) for in-process dispatch. This is BLOCKED on the OAuth WG thread's
  answer; it is not to be pre-decided.

Standing lesson: a summary of a thread is not the thread. The
"independent convergence" reading recorded in the -01-submission entry
above did not survive contact with the actual messages, which show a
tension the draft's own text does not yet resolve. That prior entry is
left unedited, as a dated record of what was believed true at
submission time; this entry is the correction.

---

## 2026-09-02 — draft-hamr-oauth-agent-delegation-01 SUBMITTED and posted

**EVIDENCE**

1. Queried live from the IETF Datatracker API (not the web page), on
   2026-09-02: `name draft-hamr-oauth-agent-delegation`, `rev 01`, `state
   "posted"`, `submission_date 2026-09-02`, `expires 2027-03-06`, `pages
   48`, title "An Attenuated Delegation Profile for Automated Agents".
   The submission queue shows rev 00 posted 2026-08-31 and rev 01 posted
   2026-09-02.
2. The user ran `author-tools` and `idnits` on the uploaded XML before
   submission; both reported CLEAN. This is the first author-tools
   schema validation reported this cycle — every prior entry in this log
   correctly says author-tools was NOT reported; those entries are
   unchanged. The submitted XML: sha256 prefix `cc1f8435231db0fe`, 2364
   lines, byte-unchanged from commit `49e3fab` onward — every commit
   after `49e3fab` touched only the PoC and the docs, never the draft
   XML.
3. This closes the standing gap named in the prior entry: local xmllint
   well-formedness is not RFCXML schema validity, and author-tools had
   never been run at any tree this cycle. It has now run, on the exact
   submitted bytes, and passed.
4. All seven cited I-D references were re-verified live against
   canonical bibxml at `bib.ietf.org` on submission day, 2026-09-02; all
   seven matched on both revision and date. `asor-wimse-agent-delegation-
   chain` is still revision 00, so the axis-registry alignment
   paragraph's wording — that a mirrored `min` comparator is stated as
   intended for a future revision and is not present as posted — remains
   accurate as submitted.
5. Contents of -01 as posted: item 1 Floor Axis Registry; item 2
   Position Among Delegation Layers; item 3 Action Class Floors; item 4
   Write Budget; Appendix A direction 4; vectors V7 through V11; the
   two-case omitted-axis rule; Resource Owner as a defined term; a new
   step in the Verification Procedure. 48 pages.
6. The release: v0.12.0 cut as commit `851efb4`, PR #22 squash-merged to
   `main` as `6400324`, tag `v0.12.0` pushed. The cycle ran two
   `/branch-review` rounds; the second found a Critical the first
   round's own fix had left open (recorded in the prior entry above).
7. PoC state at submission: `ietf/v2/poc` `m7-check` 40/40 and `m3-check`
   26/26, both exit 0, user-validated at 40 cases. The code matches the
   -01 text on the chain identifier, path-template matching, origin
   binding, and the link-to-link omitted-axis rule.

**DECISION**

-01 is posted; submission is not adoption. Open next, in order: reply to
the live OAuth WG thread — Sangam Das (author of
`draft-das-agentic-tool-binding-02`) and Jijie Wei converged there on
enforcement placement (gateway versus in-process dispatch), which is the
same boundary -01's Verifier Placement subsection draws independently,
and which the layers section positions; watch for `asor` -01 to post,
and when it does revisit the min-pending wording in the axis-registry
alignment paragraph; the -01 expiry is 2027-03-06; and CAMARA's
Commonalities issue #705 is still open awaiting a maintainer label.

---

## 2026-09-02 — second /branch-review round on the -01 PoC: one Critical fixed, suite 34 -> 40 cases

**EVIDENCE**

1. A second `/branch-review` ran at HEAD `d5b7194`, target `7384e07..d5b7194`,
   stage 1 at level medium and stage 2 (security) full, tree clean at start
   and exit. Verdict: one Critical, two Warnings, one Suggestion. The
   first review's own fix commit (`e638d6a`) was the previously unreviewed
   code the round was aimed at. Every item below was reproduced
   independently by the orchestrator — none is attributed to the review
   agent alone.
2. CRITICAL, confirmed by the orchestrator against the then-current
   source: the FIRST collision fix was incomplete. The strict base64url
   alphabet check closed out-of-alphabet collisions only. It left the
   decoder's own truncation: where a string's length is 2 or 3 past a
   multiple of four, `Buffer.from` discards the low-order bits of the
   final group, so distinct in-alphabet strings decode to identical
   bytes. Observed: `deriveChainId('AA')`, `('AB')`, `('AC')` and `('AD')`
   all returned
   `6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d`, and
   `'AAA'`/`'AAB'`/`'AAC'`/`'AAD'` likewise collided. Cases 29 and 30
   structurally could not catch it because both used an out-of-alphabet
   character: the fix and its own tests were aimed at the same narrow
   class. `admit()` reads `request.rootSignature` off the caller-supplied
   object without verifying it, so two nominally different chains
   collapsed onto one `writeBudget` ledger key — one chain's exhaustion
   wrongly refusing another, or a chain riding another's remaining
   balance.
3. Fix: require the CANONICAL unpadded form. Decode, re-encode with
   `toString('base64url')`, reject unless identical to the input. The
   orchestrator verified the separation before briefing it: `'AA'`
   accepted, `'AB'`/`'AC'`/`'AD'` rejected, `'AAA'` accepted, `'AAB'`
   rejected, `'A'` rejected (length mod 4 equals 1 decodes to zero
   bytes), `'abcd'` and `'a-_Z'` accepted. Reject-never-throw preserved.
   Case 35 pins the same-length same-alphabet collider with a positive
   control; case 36 pins the mod-4 input; case 37 pins that a padded
   input is rejected.
4. WARNING 1, confirmed by the orchestrator's own mutations against the
   then-current source: the `hasOwnProperty` guard was correct but
   undefended. Replacing it with a truthiness test left the suite green
   at exit 0; replacing it with `in` also left it green at exit 0. Closed
   by case 38 (a parent `writeBudget` of 0 — a legitimate falsy
   constraint — with a child that omits it must still reject) and cases
   39 and 40 (`Object.prototype` polluted with the axis name, proving the
   lookup is own-property only, cleaned up in a `finally` with the
   prototype asserted clean afterwards). No `classSource` equivalent of
   case 38 exists because both its legal values are truthy; that was
   stated rather than covered by a case that cannot fail.
5. WARNING 2, confirmed: the module's unpadded contract was untested.
   Widening the alphabet regex to accept `'='` left the suite green at
   exit 0. Closed by case 37.
6. SUGGESTION, recorded not fixed: the link-to-link omission rule tests
   presence by `hasOwnProperty` while per-link default substitution tests
   `value === undefined`. A link with an own property explicitly set to
   `undefined` is therefore "present" to one rule and "omitted" to the
   other. Harmless today because every per-link default is the tightest
   value, so it can never loosen; it would matter only for a future axis
   whose default is not the tightest. Flagged for awareness, not
   blocking.
7. Six fixtures were non-canonical and had to change (c1sig, c2sig,
   c3sig, c5sig, c22root, c25root, all length mod 4 in {1,3}), replaced
   with canonical base64url. The orchestrator verified no case changed
   its expected result by reading every removed line of the check file:
   fixture literals and the case-count line only.
8. REPORTED, NOT HIDDEN: after the round-trip check exists, the charset
   guard is subsumed. Removing it, or widening it to accept `'='`, leaves
   the suite green — the orchestrator confirmed this with its own
   mutation. It is retained as defense in depth and both the commit
   message and `ietf/v2/poc/README.md` say so. Record this as a
   deliberately documented redundancy, not a defect and not a hidden
   tautology.
9. Orchestrator mutation proofs at the fixed tree, run independently of
   the fix agent's own: removing the round-trip check reds case 35 at
   exit 1; `hasOwn` to truthiness reds 38, 39 and 40 at exit 1; `hasOwn`
   to `in` reds 39 and 40 at exit 1; removing the charset guard reds
   nothing at exit 0. Every restore byte-identical. Verified by exit
   code, never by matching printed output.
10. Suite state: `m7-check` 40/40 exit 0, `m3-check` 26/26 exit 0. Commit
    `bb880ed`.
11. The draft XML is BYTE-IDENTICAL to the `49e3fab` tree the user ran
    idnits against (sha256 prefix `cc1f8435231db0fe` on both). No XML
    change has occurred since that idnits run. Record this precisely: it
    means the idnits result still describes these exact bytes, and it
    does NOT mean an author-tools schema validation has been run, which
    has still never been reported at any tree this cycle.
12. USER VALIDATION 2026-09-02, at the tree of `bb880ed`: the user ran
    both suites and reported exit 0, m7 40/40 and m3 26/26. This holds
    only at 40 cases; the 34-case record is void.

**DECISION**

The lesson this round earns is that a fix and its own tests aimed at one
narrow class leave the neighbouring class untouched and reading as
solved — the first collision fix passed its own two cases while three
further collision classes stayed open, and only an adversarial probe of
ACCEPTED inputs found them. Pair this with the existing lesson that a fix
round is the least-reviewed code in a session. Remaining before
submission: a THIRD `/branch-review` at `bb880ed`, because HEAD moved
past the reviewed SHA; then merge PR #22; re-verify every cited draft
revision live on submission day (asor -01 still unposted; when it posts,
revisit the min-pending wording in the axis-registry alignment
paragraph); the user's own author-tools run on the final XML; then the
user submits, before the -00 expiry of 2027-03-04. Then reply to the live
OAuth WG thread citing the layers section and Verifier Placement.

---

## 2026-09-02 — /branch-review round on the -01 PoC: three findings fixed, suite 27 -> 34 cases

**EVIDENCE**

1. A `/branch-review` ran at HEAD `6f40ffc` against target `7384e07..6f40ffc`,
   stage 1 at level medium and stage 2 (security) full, tree clean at start
   and exit. It found no Critical, two Warnings and one Suggestion. All
   three were independently reproduced by the orchestrator before any fix,
   and re-reproduced by the orchestrator after the fix — none of the three
   findings below are attributed to the review agent alone.
2. Finding 1, a real defect: `deriveChainId` collided on malformed input.
   `Buffer.from(s,'base64url')` does not reject characters outside the
   base64url alphabet; Node strips them and decodes the remainder.
   Observed: `deriveChainId('abcd')`, `deriveChainId('ab!!cd')` and
   `deriveChainId('ab cd')` all returned the same digest
   `a3647d10fb70630ab54eb54dd9d5dc7647353c60da9ff640873b43d14db8a937`. That
   defeats the single property the function exists to provide, an
   identifier a caller cannot steer. Fixed by matching the string against
   a strict UNPADDED base64url alphabet before decoding and returning
   `null` on any other character; reject-never-throw preserved; byte
   inputs unchanged. After the fix the three malformed inputs return
   `null` and the valid one is unchanged. Cases 29 and 30 pin
   non-collision.
3. Finding 2, a conformance gap CREATED BY THIS SESSION'S OWN EARLIER FIX:
   the two-case omitted-axis rule written into the -01 text at commit
   `49e3fab` was never implemented in the code. Observed before the fix:
   `checkActionFloor({actionClass:'x',classSource:'declared'},{actionClass:'x'})`
   returned `allowed:true` with `effective.classSource` `'method'`, and the
   `writeBudget` equivalent likewise, where the text requires rejection.
   Fixed in `checkActionFloor`, which now rejects when the parent link
   owns the axis and the child omits it, using
   `Object.prototype.hasOwnProperty.call` for every presence test because
   `writeBudget` `0` and `classSource` `'method'` are both legitimate and
   falsy-adjacent. Cases 31 and 32 pin the rejection; cases 33 and 34 pin
   that link-to-published-floor inheritance still admits, so the fix does
   not over-reject. USER DECISION: option 1 of two, implement in code
   rather than disclose the gap in Implementation Status. No existing case
   changed its expected result; the orchestrator verified this by reading
   every removed line of the check file (five lines: four of a narrowed
   comment, and the case-count line).
4. Finding 3, a test-quality gap: case 27's comment claimed it pinned the
   enumeration guard against a prototype-walking lookup. It did not.
   Swapping `Object.keys(menu)` for `for (const key in menu)` left the
   suite fully green, because `Object.prototype`'s own members are
   non-enumerable, so the two enumerate identically for a plain object.
   Fixed by adding case 28, which temporarily defines an enumerable
   property on `Object.prototype`, asserts `matchOperationKey` does not
   treat it as a menu entry, and removes it in a `finally`; case 27's
   comment narrowed to what it actually proves.
5. Orchestrator mutation proofs, run independently of the fix agent's own:
   dropping the base64url charset guard reds cases 29 and 30 at exit 1;
   replacing `Object.keys` with `for...in` reds case 28 and only case 28
   at exit 1; both restores return exit 0 and are byte-identical. Verified
   by exit code, never by matching printed output.
6. Suite state: `m7-check` 34/34 exit 0, `m3-check` 26/26 exit 0. Commit
   `e638d6a`.
7. The review agent could not verify the cited draft revisions because it
   had no network access. The orchestrator had already checked all seven
   I-D references against canonical bibxml at `bib.ietf.org` on both
   revision and date; all seven match. Record that the reviewer's stated
   gap was already closed, not outstanding.
8. USER VALIDATION 2026-09-02, at the tree of `e638d6a`: the user ran both
   suites and reported exit 0. This validation holds only at 34 cases; the
   earlier 27-case record is void. No author-tools run was reported at
   this tree.

**DECISION**

Two standing lessons earned this round. First, a fix round creates
orphans of its own — this session's text fix at `49e3fab` silently made
the code non-conformant, the second time in one session that a change
orphaned a claim (the first was the stale 24-case count). Second, a test
whose guard mutation leaves the suite green is not pinning what its
comment says; the enumeration guard needed an inherited enumerable
property to become falsifiable at all. Remaining before submission: merge
PR #22; re-verify every cited draft revision live on submission day (asor
-01 has not posted; when it does, revisit the min-pending wording in the
axis-registry alignment paragraph); the user's own author-tools run on
the final XML; then the user submits, before the -00 expiry of
2027-03-04. Then reply to the live OAuth WG thread citing the layers
section and Verifier Placement.

---

## 2026-09-01 — -01 review round: PoC catch-up (24 -> 27 cases), one blocker and five other review findings fixed, citation and stale-claim sweeps; NOT submitted

**EVIDENCE**

1. PoC catch-up committed as `47ebce6`: `ietf/v2/poc` cases 22-24 brought up
   to the -01 text; the suite grew 24 -> 27 cases. Case 22 now derives the
   chain identifier via `deriveChainId(rootSignature)`, the SHA-256 digest
   of L(0)'s wire signature bytes, and reads no caller-supplied `chainId`
   field. Case 23 does deterministic path-template matching. Case 24 binds
   the menu's `iss` to the request target origin. Case 25 is vector V10's
   step sequence. Case 26 pins the equal-literal fail-closed tie. Case 27
   pins a literal `__proto__` menu key built as a real own property. The
   agent ran five mutation proofs; the orchestrator independently ran a
   sixth on the derived chain identifier (mutant exit 1, restore exit 0,
   restore byte-identical via `cp` backup).
2. A read-through review of the whole -01 by a separate read-only agent
   found 1 blocker, 4 should-fix, 1 nit. The blocker was verified
   independently by the orchestrator before any fix: the omitted-axis rule
   was stated three incompatible ways — attenuation rule 2 and vector V4
   reject a child that omits an axis its parent constrained; the
   registry's Omitted-axis rule field said an absent axis inherits and
   falsely claimed to restate rule 2; the `classSource` and `writeBudget`
   passages said omission is only ever inheritance. Two conforming
   verifiers would have disagreed on the same wire input.
3. USER DECISION taken by the orchestrator under a "continue" instruction,
   stated as an assumption and flagged to the user as reversible: option 1
   of two — state the rule as two distinct cases (link-to-link omission of
   a parent-constrained axis is a rejection per rule 2, unchanged, which is
   what V4 tests; link-to-published-floor inheritance where no link in the
   chain constrains the axis, which is what the `classSource` method
   default and the `writeBudget` zero default are instances of) rather
   than option 2 (make omission always mean inheritance, which would have
   loosened posted -00 rule 2 and deleted V4). Attenuation rule 2, vector
   V4 and the vectors table were not changed.
4. The false "restates rule 2" claim and its dangling cross-reference to
   the monotone section were deleted; the monotone section covers only
   widening a value already present on an ordered axis and says nothing
   about omission.
5. Four other fixes: `effective` defined as the verifier's evaluated
   per-axis outcome with the response encoding explicitly out of scope
   (the document defines no response encoding); "Resource Owner" added as
   a defined term in Conventions and Terminology, distinct from the
   already-defined Relying Service, and capitalized at all eleven prose
   sites; a step added to the ordered Verification Procedure placing
   actionClass classification, declared-menu consultation and writeBudget
   admission after chain and attenuation validation and before the
   authorization-policy step; the Floor definition now states that a
   floor is the aggregate of its per-axis constraints, at most one per
   axis.
6. Live citation re-verification on the IETF Datatracker API found
   `draft-reece-wimse-cross-org-delegation` had moved to rev 02 while the
   draft cited -01. After the bump, the orchestrator found the
   reference's `<date>` still carried the -01 date (July 30 2026).
   Corrected to August 31 2026 from canonical bibxml. The orchestrator
   then re-checked ALL SEVEN I-D references against
   `https://bib.ietf.org` canonical bibxml on both revision and date; all
   seven now match. This is an instance of the standing lesson that a
   sweep bounded to the row you were told about is not a sweep.
7. A stale-claim sweep caused by the orchestrator's OWN PoC commit: after
   `47ebce6`, the draft still described the code as having 24 cases and
   falling short in three places, in three separate locations (the two
   Implementation Status bullets, the write-budget chain-identifier
   paragraph, and two Changes-since-00 bullets). All corrected. This is an
   instance of the standing no-orphaned-references rule; the orphan was
   created by this session's own change, not inherited.
8. Three -01 changes to sections that already existed in -00 were missing
   from "Changes since -00" entirely (the terminology additions, the new
   verification step, the two-case omitted-axis restatement). A bullet
   was added.
9. Checks by exit code at the final tree: non-ASCII 0, `xmllint` 0,
   forbidden RFCXML tags 0, BCP 14 capitals after `<back>` 0, `m7-check`
   27/27 exit 0, `m3-check` 26/26 exit 0. XML 2315 -> 2364 lines. Commits:
   `47ebce6` (PoC catch-up), `49e3fab` (review fixes and sweep).
10. USER VALIDATION 2026-09-01, at the tree of `49e3fab`: the user
    reported both PoC check suites exit 0 and `idnits` clean. The
    author-tools RFCXML schema validator run was NOT separately reported
    for this tree — do not claim one. Local `xmllint` well-formedness is
    not schema validity.

**DECISION**

-01 is text-complete for its four scope items plus Appendix A direction 4,
and the PoC now matches the text. It is NOT submitted. Remaining before
submission: push the branch and merge; re-verify every cited draft
revision live again on submission day (asor -01 has not posted; when it
does, the min-pending wording in the axis-registry alignment paragraph
must be revisited); an author-tools run on the final XML; then the user
submits. The -01 draft must be posted before the -00 expiry of
2027-03-04.

---

## 2026-09-01 — -01 item 4 drafted: Write Budget; all four -01 items and Appendix A direction 4 now in the text; user-validated at the uncommitted tree

**EVIDENCE**

1. New normative section after Action Class Floors, anchor `write-budget`,

   specifying the `writeBudget` axis: max, lower only, omitted inherits the
   published floor (zero by default).
2. Limit and Count: `r` never spends against the budget; `w`/`x` requests
   reserve-then-decrement as one admission outcome; exhaustion produces a
   uniform rejection per the verification section, with the remaining count
   never disclosed to the caller.
   - The orchestrator's original brief pointed this exhaustion refusal at
     the Attestation Issuer's signed-refusal section. The agent escalated
     rather than building against it; the orchestrator corrected the target
     to the verifier's uniform rejection outcome, which is where admission
     and refusal for this axis actually happen.
3. Chain Identifier: SHA-256 (RFC 6234, adopted here as this document's
   first use of any hash function, cited normatively via bibxml) over
   L(0)'s signature bytes, verifier-derived and never caller-supplied. The
   user chose this option (a digest of the root link's signature, shared by
   every hop) over the alternative of a whole-chain digest, because the
   budget is a property of the delegation as a whole, not of any one hop —
   a whole-chain digest changes at every re-delegation and would let a
   re-delegated chain mint a fresh budget against the same underlying
   grant.
4. Limits: per-verifier count (N verifiers imply N independent budgets),
   cumulative per chain rather than per individual action, and no
   writeBudget size is described as practically sufficient by this text.
5. Registry `writeBudget` row's deferred-semantics TODO cross-referenced to
   `write-budget`; the standalone `<!-- TODO -01 item 4 -->` marker comment
   removed — it was the last such marker in the document.
6. Vectors V10 (positive) and V11 (negative control) added to the appendix,
   using a step table rather than the V1-V9 chain-shape table because V10/
   V11 test sequential admission across one chain rather than one-shot
   chain validity: a single-link chain, `actionClass` x, `writeBudget` 2;
   step 1 (x-class request 1) admitted, remaining 1; step 2 (x-class
   request 2) admitted, remaining 0; step 3 (x-class request 3) refused,
   budget exhausted; step 4 (V11, x-class request 4, re-presented with a
   different caller-supplied chain identifier value against the same
   already-exhausted chain) refused, budget exhausted. V11 exists to catch
   a verifier that treats a fresh caller-supplied identifier as a fresh
   budget — the exact PoC case 22 gap.
7. Implementation Status bullet added: the writeBudget ledger (reserve-
   then-decrement admission against a stateful, per-chain count, `r` never
   spending) shares the same PoC as the actionClass/classSource work, with
   one named gap — the code takes the chain identifier from a caller-
   supplied request field rather than deriving it from L(0)'s signature per
   `write-budget-chain-identifier`, so a fresh identifier presented with
   the same chain refills the budget (its own case 22 pins this exact gap).
   Text is authoritative; the code has not been changed to close it.
8. Security Considerations paragraph added describing the exhaustion
   behaviour (uniform rejection, count undisclosed) and the chain-
   identifier derivation as closing the re-delegation budget-refill attack
   surface a caller-supplied identifier would otherwise open.
9. "Changes since -00" bullet appended naming the `write-budget` section,
   the registry row it resolves plus the marker comment it removes, the
   Security Considerations paragraph, and V10/V11 including which is the
   negative control.
10. Fix round ordered by the orchestrator: (a) the exhaustion refusal
    cross-reference corrected from the Attestation Issuer's signed-refusal
    section to the verifier's uniform rejection outcome, per item 2 above;
    (b) one redundant clause trimmed.
11. Checks run by exit code at this tree: non-ASCII scan 0, `xmllint`
    well-formedness 0, forbidden-RFCXML-tag scan 0, BCP14 capitalization-
    after-`<back>` scan 0, `m7-check.mjs` 24/24 exit 0, `m3-check.mjs`
    26/26 exit 0. The XML is now 2315 lines; `git diff --stat` for the one
    changed file: +262/-18.
12. USER VALIDATION 2026-09-01: the user reported both PoC check suites
    exit 0 and `idnits` clean. The author-tools RFCXML validator run was
    NOT separately reported for this tree — do not claim it. This
    validation holds only at this tree.

**DECISION**

-01 text is now complete for all four scope items (Floor Axis Registry,
Position Among Delegation Layers, Action Class Floors, Write Budget) plus
Appendix A direction 4 (harness-side experience). The draft is NOT
submitted. Remaining before submission, in order: (1) a full read-through
review of the whole -01 document (a review round, not a drafting round);
(2) code catch-up in `ietf/v2/poc` for cases 22-24 so the PoC matches the
text, with the user re-validating the suite at the new count; (3) re-verify
every cited draft revision live on submission day; (4) the user's own
author-tools and `idnits` run on the final XML; (5) the user submits. Open:
asor -01 has not yet posted; when it posts, the min-pending wording in the
axis-registry alignment paragraph must be revisited.

---

## 2026-09-01 — -01 item 3 drafted: Action Class Floors (actionClass, classSource, declared menu), user-validated at the uncommitted tree

**EVIDENCE**

1. A new normative section, anchor `action-class`, added after the Floor
   Axis Registry addition in
   `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`, with five
   subsections:
   - **actionClass values** (anchor `action-class-values`): an ordered
     enumeration r &lt; w &lt; x per the rank comparator; a child link's
     actionClass rank MUST be less than or equal to its parent's, so
     tightening means lowering the value (x to w, w to r, or x to r).
   - **classSource** (anchor `class-source`): an ordered enumeration
     ranked method &lt; declared; the default is method, which is also
     the tighter of the two, so default and tightest coincide; a child
     link's classSource rank MUST be less than or equal to its parent's,
     so the only permitted change is declared to method — the same
     lower-only direction as actionClass, stated explicitly as no
     per-axis exception. A note records that the proof-of-concept names
     the two values in the opposite written order internally (declared
     before method in a source table) with identical admission
     semantics, so the code's ordering is not a disagreement with this
     text.
   - **Classification** (anchor `classification`): where classSource is
     method, actionClass follows the RFC 9110 method default (GET/HEAD/
     OPTIONS -> r, PUT/DELETE -> w, POST/PATCH -> x); where classSource
     is declared, the resource owner's menu value governs only when the
     menu verifies and names the operation, replacing the method default
     rather than being combined with it (a verifier MUST NOT compute the
     greater of the two). Any menu failure — absent, unsigned, unknown
     key, mismatched issuer — falls back to the method default; the
     absence of any menu at all is a defined state, not a distinct fault
     condition; a verifier MUST NOT synthesize a menu on the owner's
     behalf.
   - **The Declared Menu** (anchor `declared-menu`): a JWS (RFC 7515)
     whose payload has `iss` (an RFC 6454 origin) and `menu` (a map from
     `"METHOD path-template"` to an actionClass value). Matching is
     deterministic: same method, same segment count, literal segments
     must match exactly, brace-delimited segments match any one
     non-empty segment; where more than one key matches, the one with
     more literal segments governs; an equal-literal tie is treated as a
     miss (fail closed), never resolved by JSON key order. `iss` MUST
     equal the request target's origin octet-for-octet or the menu fails
     exactly as an invalid signature would. The key comes from a
     configured trust source, never the menu itself, mirroring the root
     attestation's key rule. Algorithm is EdDSA/Ed25519 only, no
     negotiation.
   - **Publication** (anchor `menu-publication`, non-normative): an
     OpenAPI extension plus a detached JWS is named as one option; the
     publication format itself is out of scope.
   - **Verifier Placement** (anchor `action-class-verifier-placement`):
     classification and admission happen at the resource/credential
     boundary of `layers`, never in a harness or orchestration layer; an
     agent declining an action it expects to be refused does not satisfy
     this section.
   - **Limits** (anchor `action-class-limits`, honest-limits paragraph):
     the method default is a reliable floor in one direction only — a
     GET is never admitted as w/x, but a POST is not always x. The
     2026-09-01 survey (292 operations, 60 repositories, committed to
     this repo) found 57 of 138 POST operations named as reads (`retrieve-`
     /`check`/`verify`/`status`-prefixed) still classed x under method.
     The survey's GET judgement was templated, not read per-operation, so
     "no GET classed x" rests on CAMARA Design Guide convention, not an
     audited reading; the cost of the 57 read-named POSTs defaulting to x
     was never audited either. Both limitations are stated, not fixed, by
     this document.

2. Floor Axis Registry table: the `actionClass` and `classSource` rows'
   "semantics specified in ... TODO" cells now cross-reference
   `action-class`; a labelling slip in the `classSource` cell (it had
   read "item 4" rather than pointing at this item's own section) was
   corrected in the same pass. The `writeBudget` row's TODO ("item 4, not
   yet written") remains, unchanged, and its standalone marker comment
   (`<!-- TODO -01 item 4 -->`) stays for that item.

3. Vectors V7 through V9 added to the appendix's vector table: V7 (a
   two-link chain, actionClass x -> w, classSource method throughout;
   accept — the direction the rank comparator permits); V8 (a single
   link, actionClass r/classSource declared; request `POST /check`
   against a menu declaring it r, issuer matching the request's origin
   exactly; accept, declared value r governs); V9, the negative control
   (identical menu and declared entry to V8, but the menu's `iss` is
   `https://attacker.example.com` against a request target of
   `https://api.example.com` — mismatched issuer, so the menu fails and
   the method default for POST, x, applies; refused). The vector text
   states explicitly that a verifier which checks the menu's signature
   but skips the iss/origin comparison would wrongly reach V8's outcome
   on V9's input, and that V7-V9 together cover the actionClass
   tightening rule, the declared-value substitution rule, and the menu
   origin-binding rule — not signature verification, nonce binding,
   expiry, header encoding, or writeBudget, none of which this revision's
   vectors exercise. The vectors have not been executed against any
   implementation by anyone, including the author.

4. Implementation Status bullet added: the actionClass/classSource
   classification and admission rules are exercised by 24 automated
   proof-of-concept cases; the bullet names this text as authoritative
   where code and text differ, and names three specific gaps: the
   proof-of-concept takes a caller-supplied chain identifier instead of
   deriving one from the signed chain; it matches menu keys as exact
   strings rather than by the path-template rule; and it does not
   compare the menu's issuer against the request's target origin. A
   further sentence points to the committed catalogue survey behind the
   Limits paragraph.

5. A "Changes since -00" bullet was appended describing the
   `action-class` addition: the new section, the registry table cells it
   resolves plus the marker comment it replaces, the Security
   Considerations paragraph (menu as an owner-signed downgrade surface),
   and the three vectors including which is the negative control.

6. Two orchestrator-ordered fix rounds before this entry: (1) the rank
   direction for classSource was made uniform with actionClass — both
   lower-only, stated as "no per-axis exception" rather than left
   implicit; a fail-closed tie-break was added for the equal-literal-
   segment menu-matching case (the "executable one way" rule — two
   conforming verifiers must not be able to disagree). (2) two em dashes
   were found and removed after the agent's own non-ASCII scan was
   discovered to be structurally unable to fail (a `grep -x` line-anchor
   match paired with a zero-width lookahead, which cannot flag a
   mid-line character) — caught by the orchestrator's own independent
   character count, not by the scan itself.

7. Checks run by exit code at this tree: non-ASCII scan exit 0, `xmllint`
   well-formedness exit 0, forbidden-RFCXML-tag scan exit 0, BCP14
   capitalization-after-`<back>` scan exit 0, `m7-check.mjs` 24/24 exit 0,
   `m3-check.mjs` 26/26 exit 0. `git diff --stat` for the one changed
   file: +393/-19. The XML is now 2071 lines.

8. USER VALIDATION 2026-09-01: the user reported both PoC check suites
   exit 0, `idnits` clean, and read section 9 (`action-class`) and the
   V7-V9 vector rows. The author-tools RFCXML validator run was NOT
   separately reported for this tree — do not claim it. This validation
   holds only at this tree.

**DECISION**

Item 3 is done. The proof-of-concept's code is behind the text on the
three points named in the Implementation Status bullet (caller-supplied
chain identifier, exact-string menu keys, no origin check); bringing the
spike up to match the text is a separate, later step, not part of -01
drafting. Next is item 4 (`writeBudget`), option one under consideration:
a chain identifier defined as a digest of the root link's signature.

---

## 2026-09-01 — -01 Appendix A direction 4 (harness-side experience) drafted, user-validated at the uncommitted tree

**EVIDENCE**

1. A fourth non-normative direction added to Appendix A of
   `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`, placed after
   the summary paragraph closing directions 1-3 (placement chosen because
   directions 1-3 share a scarcity theme and direction 4 does not).

2. Names three single-author experiments at `github.com/hamr0/bareguard`,
   `github.com/hamr0/bareloop`, and `github.com/hamr0/bareagent`, one
   introductory line each plus exactly three bullets each, closing with
   the sentence: in each case the point of control sat at the credential
   boundary or the resource, never in the harness. States plainly that
   they are NOT implementations of this profile and are therefore not
   listed in Implementation Status (RFC 7942).

3. Every bullet traces to `.claude/research/harness-learnings-2026-09-01.md`
   (local, gitignored, not committed — user decision) and through it to a
   file:line in the three sibling repos.

4. The `<!-- TODO -01: Appendix A direction 4, harness-side experience -->`
   comment in the `layers` section was removed; a "Changes since -00" bullet
   describing the Direction 4 addition was appended. `git diff --stat` for
   the one changed file: +56/-1.

5. Checks run by exit code at the uncommitted tree: BCP14
   capitalization-after-`<back>` scan exit 0, non-ASCII scan exit 0,
   `xmllint` well-formedness exit 0, forbidden-RFCXML-tag (`b`/`i`/`code`/
   `pre`/`span`) scan exit 0, `m7-check.mjs` (`ietf/v2/poc/`) 24/24 exit 0,
   `m3-check.mjs` (`ietf/v2/poc/`) 26/26 exit 0.

6. USER VALIDATION 2026-09-01: the user reported both PoC check suites
   exit 0, `idnits` clean, and skimmed the rendered direction 4 text as
   clean. The author-tools RFCXML validator run was NOT reported for this
   tree — do not claim it. This validation holds only at this uncommitted
   tree.

7. Spike A's dataset (the actionClass method-default catalogue survey,
   run 2026-09-01 in a session scratchpad) was committed to the repo at
   `ietf/v2/poc/spike-a/` by user decision, `specs/` (65 fetched CAMARA
   YAML copies, ~4 MB) omitted — reproducible from the SHA column in
   `operations.csv`/`repos.json`. Its README carries the same caveat: the
   GET judgements behind readout R3 were templated (one boilerplate
   reason for every GET), so "no `x` behind GET" rests on CAMARA Design
   Guide §6.5 rather than a per-operation reading, and the cost side (57
   of 138 POSTs named `retrieve-*`/`check`/`verify`/`status`, all judged
   `x` by default) was never audited. Any number item 3 states now traces
   to this repo data, not a scratchpad no longer reachable.

**DECISION**

Appendix A direction 4 is done. Next is item 3 (`actionClass` and
`classSource` semantics, with the menu JWS shape defined in this document
itself — the user chose this over deferring the format to Commonalities),
then item 4 (`writeBudget`).

---

## 2026-09-01 — -01 item 2 drafted: "Position Among Delegation Layers" section, user-validated at the uncommitted tree

**EVIDENCE**

1. A new informational section, anchor `layers`, added after Motivation in
   `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`. It states three
   layers: (a) who may act on whose behalf, (b) what exactly may be done
   per invocation, (c) what happened, once. This document occupies (a)
   plus floors; floors (the chain model of `attenuation`, the axes of
   `floors`/`axis-registry`, naming `actionClass` and `writeBudget`) bound
   the space of what an agent could invoke coarsely, evaluated once per
   link, not per call.

2. States plainly that this document does no per-call argument binding
   and produces no receipt. Neighbouring work is placed: RFC 9396 (grant
   time), `draft-das-agentic-tool-binding-02` (per call, after the model
   has chosen), `draft-schrock-ep-authorization-receipts-12` (layer c).
   An ordering sentence runs grant-time -> floors -> per-call digest ->
   receipt.

3. Names a structural problem shared across the layering and unsolved by
   any one layer: a parent credential stays valid after attenuation into
   a narrower child, so the parent holder retains the broader authority
   the child only narrowed — sitting in the composition boundary, not in
   any single token profile. Cites asor -00 §9.1's listed mitigations
   (short lifetime, holder binding, status lists) and states this
   document offers no token-profile fix either.

4. A forward pointer to Appendix A carries a TODO comment for direction 4
   (harness-side implementation experience) — not written this round.

5. Citations verified live against the Datatracker API 2026-09-01: `das`
   agentic-tool-binding at rev 02, `schrock` ep-authorization-receipts at
   rev 12, `asor` wimse-agent-delegation-chain at rev 00; bibxml fetched
   canonically for all three (note: the `bib.ietf.org` path omits the
   "draft-" prefix — the prefixed form 404s). Abstracts were stripped
   from all three I-D references to match the -00 reference style, which
   also cleared one capitalized BCP-14 keyword (MAY) that had been
   sitting in back-matter reference text.

6. Checks run by exit code at the uncommitted tree: BCP14
   capitalization-after-`<back>` scan exit 0, non-ASCII scan exit 0,
   `xmllint` well-formedness exit 0, forbidden-RFCXML-tag scan exit 0,
   `m7-check.mjs` 24/24 exit 0, `m3-check.mjs` 26/26 exit 0. `git diff
   --stat` for the one changed file: +119/-3.

7. USER VALIDATION 2026-09-01: the user reported both PoC check suites
   exit 0 and `idnits` clean. The author-tools RFCXML validator run was
   NOT reported for this tree — do not claim it. This validation holds
   only at this uncommitted tree.

**DECISION**

Item 2 (Position Among Delegation Layers) is done. Next step is Appendix
A direction 4 (short, non-normative mentions of three harness repos with
bullet points), then items 3 and 4 — this order was chosen by the user on
2026-09-01. Implementation Status (RFC 7942) was rejected as a home for
the three harness repos because they are not implementations of this
profile.

---

## 2026-09-01 — IETF -01 round opened (ietf/v2); item 1 Floor Axis Registry drafted, user-validated at the uncommitted tree

**EVIDENCE**

1. `ietf/v1/poc/` copied to `ietf/v2/poc/` per the layout rule (v1 stays a
   frozen copy behind the -00 record and is never edited again). The -01
   XML itself lives at `ietf/v2/docs/draft-hamr-oauth-agent-delegation-01.xml`,
   1528 lines; `docName` bumped to `-01`; the `date` element left empty
   (filled at submission time); the author block is unchanged on purpose.

2. Item 1 content: a new `axis-registry` subsection (anchor
   `axis-registry`) defines four comparators — `min`, `max`, `rank`,
   `one_of` — and states subsumption lines for each in asor's shape (a
   child link's value for an axis must not loosen the parent's, per
   comparator semantics). Five registration fields are defined per entry.
   Eight initial entries are registered: the five -00 §8 axes
   (`subjectClass`, `accountClass`, `partialPolicy` registered as
   `one_of` over a singleton value domain; `tenureMin`, `credentialAgeMin`
   registered as `min`) plus three new axes for -01 items 3-4
   (`actionClass` = `rank`, `classSource` = `rank`, `writeBudget` = `max`),
   with their semantics deferred to items 3 and 4 respectively — only the
   registry entry and comparator assignment land in item 1. The -00 §8
   table's "comparison" column is mapped onto these comparator names. The
   IANA considerations request a new "HAMR Floor Axis Registry", policy
   Specification Required, per RFC 8126 cited via its canonical bibxml
   entry. A related-work alignment paragraph cites asor -00 §10 and
   describes `min` as "stated as intended for a future revision" of
   asor — never as present in a posted asor document. The asor citation
   was replaced with the canonical bibxml reference (no hand-typed
   bibliography entry). A "Changes since -00" section was added
   (anchor confirmed present, line ~1490).

3. Orchestrator error caught by the building agent: an early draft of the
   spec handed to the agent named the CAMARA PoC's own axis names
   (`tenure`, `swapAge`, `simType`) instead of the axis names actually
   posted in -00 §8. The agent did not rename §8 to match the wrong spec;
   it stopped and escalated the mismatch. The spec was corrected in a
   second round to use the posted -00 names, and a re-sweep of the -01
   XML found zero stray-name hits afterward.

4. User decision: for the three enum axes (`subjectClass`, `accountClass`,
   `partialPolicy`), registered as `one_of` over a singleton value domain
   with the bare-value wire encoding unchanged from -00 — option 1 — over
   adding a fifth `eq` comparator to the registry (option 2, rejected).

5. Checks run by exit code at the uncommitted tree: non-ASCII scan exit 0,
   `xmllint` well-formedness exit 0, forbidden-RFCXML-tag scan exit 0,
   BCP 14 capitalization-after-`<back>` scan exit 0, `m7-check.mjs`
   24/24 exit 0, `m3-check.mjs` 26/26 exit 0. Live Datatracker API check:
   `draft-klrc-aiagent-auth` (asor) is still at -00 (posted 2026-08-27,
   no -01 live); `draft-hamr-oauth-agent-delegation-00` expires
   2027-03-04.

6. USER VALIDATION 2026-09-01: the user ran both PoC check suites, the
   author-tools RFCXML validator (no error reported) against the -01 XML,
   and `idnits` (clean), and read §8 and the sections following it. This
   validation holds only at this uncommitted tree.

**DECISION**

Item 1 (Floor Axis Registry) is done. Items 2 (the three-layer boundary
statement), 3 (`actionClass` + `classSource` semantics), and 4
(`writeBudget` semantics) are next, in that order. Appendix A is held
until items 1-4 all exist — the user's own call, made so Appendix A is
written against a stable registry rather than revised piecemeal. The
harness research from the EMILIA/asor threads stays local, not committed,
per the standing no-go on shipping a conformance harness.

---

## 2026-09-01 — Rafael (asor) accepts the -00 §10 correction; asor -01 will register a mirrored `min` comparator; §9.1 parent-validity confirmed shared

**EVIDENCE**

1. Rafael Asor replied a third time on the private EMILIA pre-flight
   thread, received 2026-09-01, after the user's second reply SENT
   2026-09-01T20:11:29+02:00. Record (paraphrased, quoted third-party
   text stripped per this repo's convention) at
   `ietf/v1/docs/asor-reply-3-received-2026-09-01.md`.

2. Rafael accepts the correction: the "Agent Delegation Constraint Types"
   registry and the fail-closed unknown-type-denies rule are already in
   asor -00 Sections 4.1 and 10; nothing about that shape was waiting on
   -01. He attributes his own earlier "-01" citation to habit, not to a
   claim that the shape is unposted.

3. Rafael reframes `min`: it is a missing constraint TYPE, not a
   normalization achievable by negating `max`. Max over a negated
   quantity preserves order but loses value semantics a third party can
   read without a decoder ring (a tenure floor written as a negative
   number fails that readability test). asor -01 (still not submitted)
   will add `min` to the initial registry entries alongside `max`, with
   a mirrored subsumption line: a `min` present in the parent must be
   present in the child with `C.min >= P.min`, non-droppable, unknown
   types still deny. Against -00 as posted this is one Specification
   Required registration away — the same shape as the evidence field. He
   asks that the negation trick not be graded as equivalent, since the
   value semantics are exactly what it loses.

4. Rafael confirms the parent-stays-valid-after-attenuation problem
   (asor §9.1) is shared and structural, sitting in the composition
   boundary; none of §9.1's listed mitigations turn it into a
   token-profile fix. The EMILIA matrix's framing of this as shared
   between the two drafts is accurate.

5. What changes for HAMR -01 scope item 1 (axis names bound to
   comparator types): the alignment target now includes `min`, but only
   once asor -01 is actually posted. Until then, any -01 text must cite
   asor **-00 §10** for the registry and describe `min` as *pending in
   asor -01* — never as present in a posted asor document. No HAMR draft
   text has changed; this is a citation-accuracy constraint recorded
   ahead of writing.

**DECISION: none.** No reply has been sent by the user to this message;
nothing here is a course change, only a refinement of the item-1 mapping
already recorded in the entry below, gated on asor -01 actually posting.

---

## 2026-09-01 — Second reply sent on the EMILIA pre-flight thread after a full read of asor -00; Rafael (asor) and Iman (EMILIA) both aligned; the no-menu case and who-verifies settled in discussion; PR #19 merged

**EVIDENCE**

1. Spike-B round merged: PR #19 squashed to `1f3ee21` on `main`
   (2026-09-01T18:08:38Z), remote branch deleted, `m7-check` exit 0 re-run
   on merged main. Version unchanged at 0.11.0.

2. Rafael Asor replied on the private thread: asor's -01 "already has" an
   IANA constraint-type registry, Specification Required, unknown types
   denied at every verifier — the shape HAMR's point 3 described; and
   asor's -00/-01 is layer (a) with typed floors on (b) carried as
   constraints, (c) deliberately out; "composition with something that
   owns (c), not growth into it, is our answer too."

3. Iman Schrock replied: the matrix will keep the two NOT_SUPPORTED
   grades and "state plainly that HAMR -00 rejects an unknown floor by
   design"; the three layers stay separate; AEB described as one
   composition for admission and outcome state, "not a dependency or
   proposed expansion of either token profile"; the matrix stays pinned
   to published revisions — neither pending -01 will be folded into a
   public claim until posted.

4. Main session read asor -00 in full from the posted .txt (672 lines)
   before drafting the reply. Findings: the "Agent Delegation Constraint
   Types" registry is ALREADY in -00 §10 (Specification Required; unknown
   types fail closed per §4.1), so Rafael's "-01" attribution is early —
   asor -01 is NOT posted (datatracker latest -00; -01 .txt 404). asor
   registers comparator TYPES (`max`, `one_of`, `not_one_of`, `prefix`,
   `rank`) and leaves the constrained quantity as a profile naming
   agreement; HAMR -00 §8 does the reverse (fixed axis NAMES, built-in
   comparator each). asor's `rank` is the ordered-enum comparator; asor
   has `max` but no `min`, while every HAMR duration floor is a minimum
   tightened upward (§4.2 subsumption tightens ceilings downward). asor
   §9.1 states that a parent token remains valid after attenuation,
   mitigated by short TTL, holder binding, status lists — the same point
   the main session made to the user about self-attenuated links.

5. The user's second reply SENT 2026-09-01T20:11:29+02:00; record at
   `ietf/v1/docs/emilia-preflight-reply-2-sent-2026-09-01.md` (quoted
   originals omitted). It acknowledges Iman; corrects the registry
   citation to -00 §10; names the comparator vocabulary (not axis names)
   as the real bridge; notes `rank` and the missing `min`; names §9.1 as
   shared and as the layer (c) boundary; still says nothing about the
   spike. Every cited section verified against the posted bytes, including
   the two phrases that wrap across lines.

6. -01 scope item 1 REFINED by the asor read: HAMR registers axis names
   each bound to a comparator type; the comparator types align with
   asor's registry; asor needs `min` for the alignment to be complete.
   Mapping: `actionClass` = `rank`, `writeBudget` = `max`, duration floors
   = `min`. Not yet written anywhere but this log.

7. Design discussion settled (recorded so it is not re-argued). (a) The
   menu the agent holds is advisory and may be discarded; the verifier's
   copy is authoritative; the verifier's ledger is the mechanical
   counter. (b) Deciding classes is a human design-time act; signing is
   code at publish time; the delegation link is likewise key-signed,
   human- or policy-backed — HAMR sees a signature only. (c) NO MENU is a
   defined state: method default (GET r, POST x); nobody creates a menu
   on the fly, and a guess from appearance is judgement, never
   enforcement. (d) For a site that does not implement HAMR the verifier
   cannot be the resource; it must be the credential-owning gate on the
   agent side, which cannot use `classSource: declared` and for which
   complete mediation becomes load-bearing. (e) The honest cost on
   unvouched sites: a multi-POST checkout spends one budget unit per
   step; the human sets a larger budget or vouches. (f) A future third
   `classSource` value — the DELEGATOR vouching a menu for a site they
   know, signed by the delegator's key, never the agent's — is principled
   (it loosens nothing below the delegator's own authority) and is the
   registry's purpose; NOT for -01. (g) UNMEASURED: how many real
   e-commerce checkouts fit inside a small `x` budget — a spike on real
   sites before any text says "practical."

**DECISION: none** beyond the item-1 refinement in 6, which the user has
seen and not objected to; it is a refinement of an existing decision, not
a new one.

---

## 2026-09-01 — Spike B built at `ietf/v1/poc/` (actionClass / classSource / writeBudget gate), 24/24, USER-VALIDATED at the working tree on tip `ac18310`; three assumptions pinned as cases 22-24; Rafael (asor) reply aligns on registry shape and the three layers

**EVIDENCE** — all observed; do not soften:

1. Spike B built per the user-approved five-line spec: `ietf/v1/poc/` now
   holds byte-identical copies of
   `camara/v2/poc/{m3-floor,m3-check,check-harness,m1-jws,m1-attestation}.mjs`
   (the fifth, `m1-attestation.mjs`, was NOT in the spec's copy list; the
   build agent found it is a hard import of `m1-jws.mjs`, escalated, and
   copied it unchanged — the main session accepted that) plus the new
   `m7-actionclass.mjs` (~340 lines), `m7-check.mjs`, `README.md`. Zero
   dependencies beyond `node:crypto`. The build agent chose a clean parallel
   implementation rather than extending M3's `checkFloor`, because M3
   compares a published floor to a wire request while M7 compares parent
   link to child link, and M3's axis kinds are equality-enum and duration
   only; M7 needs two ORDERED enums (rank tables, never string comparison)
   and an integer.

2. Behaviour proven by the suite: actionClass/classSource/writeBudget each
   tighten monotonically down a chain (child may lower actionClass, may
   move classSource declared->method, may lower writeBudget; the reverse of
   each is refused); `classSource: method` ignores a valid menu (case 1); a
   forged menu signature falls back to the method default (case 2); a
   declared menu may tighten a GET to x (case 3); unknown enum values,
   negative and non-integer budgets are hard rejections (cases 4-7); `r`
   never spends the budget (case 14); the budget refuses at 0 (case 11);
   omitted writeBudget is effective 0 and omitted classSource is effective
   `method`, both VISIBLE in `effective` (cases 16-17); unknown HTTP method
   classifies as x (18); a menu lacking the key falls back to method (19); a
   Proxy request with a throwing getter yields a typed `MALFORMED_INPUT`,
   never a throw (12).

3. Mutation proofs. Build agent: five guards disabled one at a time — the
   `classSource === 'method'` short-circuit, the JWS verification of the
   menu, the budget decrement, the r-never-spends rule, the monotone
   writeBudget check — each gave exit 1 with named failing cases (1+17; 2;
   11; 13+14+17; 8). Main session independently re-ran one: removing the
   decrement gave exit 1, case 11 failed; restored, exit 0; copies
   re-verified byte-identical against HEAD.

4. Main-session review of the code found THREE ASSUMPTIONS the spike
   silently makes; each was PINNED as a case that passes on the current
   behaviour so a later fix flips it: case 22 — `chainId` is
   caller-supplied, so a fresh chainId refills the budget (the verifier
   MUST derive chainId from the signed chain, never take it from the
   request); case 23 — menu keys are exact strings, so
   `POST /calls/{callId}` never matches `/calls/123` and falls back to
   method (fails CLOSED; real menus need path-template matching); case 24 —
   the menu's `iss` is type-checked only, never bound to the target
   resource (a multi-API gate could accept the wrong owner's menu; -01 must
   bind menu to origin). All three are stated in `ietf/v1/poc/README.md` as
   -01 requirements.

5. **USER VALIDATION RUN**, 2026-09-01, on the user's own machine, at the
   UNCOMMITTED working tree on tip `ac18310`: `node ietf/v1/poc/m7-check.mjs`
   printed all 24 PASS lines and `RESULT: 24/24`, `m7 exit=0`;
   `node ietf/v1/poc/m3-check.mjs` (the copied M3) `exit=0`. The seven
   `camara/v2/poc` suites were NOT captured in the user's paste — their loop
   output did not print — so they are recorded as MAIN-SESSION runs only:
   all seven exit 0 (m1 20/20, m1-jws 94/94, m2 10/10, m3 26/26, m4 42/42,
   m5 67/67, m6 47/47), run twice by the main session during this round. No
   `camara/` file was changed by this work. This validates m7 at count 24
   and the working tree only; any later change to `ietf/v1/poc/` voids it.

6. Rafael Asor replied on the EMILIA pre-flight thread (2026-09-01): asor
   already carries floors via a constraint-type registry with
   must-understand semantics — the shape HAMR's point 3 described — and
   describes asor with the same three layers, (c) deliberately out. The
   main session verified live: asor **-01 is NOT posted** (datatracker
   latest is -00; the -01 .txt returns 404), but the registry is ALREADY in
   asor -00: §10 "IANA Considerations" defines a "Constraint Types"
   registry, Specification Required, and §4.1 "Constraint Vocabulary" says
   unknown types fail closed at every verifier. A reply was drafted
   (scratchpad `rafael-reply.md`, not yet sent) that corrects the citation
   to -00, names the carrier (token chain vs RFC 9421 message signature) as
   the only real difference, and proposes shared axis naming across the two
   registries. The draft deliberately does NOT mention
   actionClass/classSource/the spike — unvalidated at drafting time, and
   not a position of the draft.

7. Design clarifications the user asked for and that shaped this round,
   recorded so they are not re-argued: the menu the AGENT fetches is
   advisory and may be discarded; the copy the VERIFIER holds is
   authoritative; the agent's choices never reach enforcement — the
   verifier classifies, compares to the floor, and its ledger counts
   admitted w/x calls (the "mechanical counter"). Deciding classes is a
   human design-time act; signing the menu is code at publish time
   (deployment key, like a JWKS); the delegation link is likewise signed by
   a key, human-backed or policy-backed — HAMR sees a signature only, and
   whether a human was behind it is EMILIA's `required_evidence` layer.

**DECISION: none** — the spike is evidence for -01 drafting; the -01 scope
(four items) stands as recorded in the entry below.

---

## 2026-09-01 — IETF track resumed: EMILIA source-check reply sent; spike A on the actionClass method default run across the CAMARA catalogue (readout R2, cost side unaudited); classSource chosen for -01

**EVIDENCE**

1. EMILIA Protocol (Iman Schrock) sent a private pre-flight email to
   the authors of asor-00, reece-02, mcphillips-01 and hamr-00, asking
   each to source-check its reading of their draft in
   `conformance/composition/wimse-r10-aeb-v0.1/matrix.json` at commit
   `18fde1a` of github.com/emiliaprotocol/emilia-protocol. The user
   replied 2026-09-01T17:23+02:00; record at
   `ietf/v1/docs/emilia-preflight-reply-sent-2026-09-01.md` (quoted
   third-party original omitted on the user's decision). The reply
   confirmed the HAMR row as accurate; framed the two NOT_SUPPORTED
   grades as deliberate fail-closed behaviour (draft §8: unknown axis
   MUST be rejected, MUST NOT be dropped); noted §8 and §17 already
   name an axis registry as future work; observed that EMILIA's
   `required_evidence` carrier contract is §8.2 monotone tightening
   applied to one more axis; and set out a three-layer reading (who
   may act / what exactly / what happened once) with HAMR as layer
   (a)+floors. Every section number was verified against the live -00
   text at
   https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-00.txt
   (§6 Scope, §8 Floor Axes, §8.2, §9.2, §17). Also verified live:
   `draft-hassan-oauth-agent-delegation-00` is marked Replaced;
   EMILIA's cited revisions (reece-02, asor-00, mcphillips-01) match
   the datatracker; draft-das-agentic-tool-binding is at -02.

2. Spike A — "does the RFC 9110 method default for an `actionClass`
   axis hide consequential operations behind safe methods?" — run on
   real, uncrafted data: every `code/API_definitions/*.yaml` in the
   `camaraproject` org, default branch, SHA-pinned. Totals: 95 repos
   -> 60 with published YAML; 92 files; 292 operations (GET 96, PUT 8,
   DELETE 41, POST 138, PATCH 9); 0 parse errors, 0 fetch errors, 0
   rate-limit hits. Outputs in the session scratchpad
   (`spike-actionclass/operations.csv`, `disagreements.md`,
   `README.md`) — NOT in the repo. Pre-registered readouts R1/R2/R3
   were written before the run.

3. **Readout: R2.** Zero operations judged `x` behind GET/HEAD/OPTIONS
   (R3 did not fire). Exactly two judged stricter than default, both
   on the designed path: ClickToDial `DELETE /calls/{callId}` (w->x,
   terminates a live call) and WebRTC `PUT /sessions/{id}/status`
   (w->x, live call control).

4. **Two things the main session found on independent verification of
   the CSV that the agent's report understated.** (a) The GET
   judgements were templated — every sampled GET carries the same
   boilerplate reason — so "no GET is x" rests on CAMARA's design
   rule, not per-operation reading. That rule is real: Design Guide
   §6.5 moves sensitive reads to POST. (b) The cost side was never
   audited: 57 of 138 POSTs are named
   `retrieve-*`/`check`/`verify`/`status` and ALL 57 were judged `x`
   — i.e. defaulted, never judged downward. Under a method default
   those are `x`. That set is SimSwap `/check`, NumberVerification
   `/verify`, `retrieve-location`, KYC match — the predicate
   catalogue this project exists for.

5. CAMARA Design Guide §6.5 (fetched live from Commonalities `main`)
   RECOMMENDS POST instead of GET for sensitive data and REQUIRES the
   path to be a verb (`retrieve-location`, not `location`) "to
   differentiate from an actual resource creation"; §7 mandates
   `retrieve` as the one verb for POST-based reads. So POST-as-read is
   the norm in CAMARA by rule, not an accident. Separately: RFC 9110
   "safe" describes the CLIENT's intent, not the server's behaviour —
   the method is a reliable floor in one direction and a lossy signal
   in the other.

6. Two facts already in this log that bear directly: a 200 is not
   evidence of effect (Orange Playground Admin writes echoed 200
   while ignoring the write; read-after-write is mandatory) — so an
   operation's class cannot be discovered by probing; and §9.2 hands
   consumed state to the verifier — so any budget COUNT must live at
   the gate, while the budget LIMIT can live in the chain.

7. docs-builder off-by-one shipped upstream as liteagents 2.22.1; the
   installed copy verified byte-identical (md5 `86b36a96`) to the
   published tarball; regenerating `docs/index.md` with 2.22.1
   produced identical bytes, so no regeneration was needed;
   `docs/.docs-builder/outline.json` is stale but gitignored.

**DECISION** (the user's, 2026-09-01, after two rounds of
explanation):

- Option A (method default, declaration tightens only) was considered
  and REJECTED as too strict: it makes every CAMARA POST-read
  permanently `x`, and a POST-read would then spend an agent's write
  budget.
- Option B chosen for -01: a `classSource` floor axis, ordered
  `declared < method`, default `method`, monotone (child may tighten
  `declared -> method`, never the reverse). The resource OWNER
  publishes a signed class table ("menu"); the DELEGATOR decides in
  the signed link whether to trust it; the AGENT can only tighten and
  can never author the table. Unknown/invalid/missing menu signature
  falls back to `method`. The user's stated concern — that B "gives
  agents the ability to author their arbiter" — was answered: the
  trust knob is in the delegator's link, not the agent's; the honest
  cost of B is that a human can set the knob permissively, and a
  lying owner can misclassify its own operation for a trusting
  delegator.
- A `writeBudget` axis added to -01 scope: integer, monotone down,
  omitted = 0 (read-only by default). The LIMIT is a floor axis in
  the chain; the COUNT is the verifier's, per §9.2.
- -01 scope is now four items: (1) registered-axis mechanism with
  must-understand semantics; (2) three-layer boundary statement; (3)
  `actionClass` + `classSource`; (4) `writeBudget`. Bareloop/harness
  experience goes to Appendix A, non-normative only.
- The menu has no home in OpenAPI today (no r/w/x field; files
  unsigned). Candidate: an `x-` vendor extension per operation plus a
  detached JWS at a well-known URL — a Commonalities Design Guide ask
  on the same trajectory as #705. Recorded as an open item, not
  filed.
- Spike B (the gate, `ietf/v1/poc/`) approved on a five-line spec;
  build in progress at time of writing, NOT validated, NOT part of
  this entry's evidence.

---

## 2026-09-01 — CAMARA v2 filed: Commonalities#705 open (author `pull`-only, cannot label), PR #331 link-back posted; two of the main session's own earlier retractions were themselves wrong and are retracted

**EVIDENCE**

1. **Filed.** `camaraproject/Commonalities#705`
   (https://github.com/camaraproject/Commonalities/issues/705), OPEN,
   created 2026-09-01T11:15:19Z. Title: "[Enhancement] Attested
   responses for CAMARA APIs — signed, nonce-bound, expiring answers;
   floor menu; range on open responses." This is step 1 of the
   four-step sequence agreed on APIBacklog PR #331 (see the entry
   directly below).

2. **Body integrity verified.** 460 words posted vs 460 intended, zero
   word-level differences — only line rewrapping differs. Verified by
   diffing the live body (`gh api
   repos/camaraproject/Commonalities/issues/705 --jq '.body'`) against
   the source file. This check exists BECAUSE a heredoc paste silently
   corrupted an earlier post the same day (see the entry below).

3. **The `enhancement` label is NOT applied, and the author cannot apply
   it.** The user's permission on `camaraproject/Commonalities`, checked
   via `gh api repos/camaraproject/Commonalities --jq '.permissions'`,
   is `{"admin":false,"maintain":false,"pull":true,"push":false,
   "triage":false}` — `pull` only. Labeling at triage requires
   `triage`/`push`/`maintain`/`admin`, none of which the author holds.
   This is recorded as an observed permission fact, not a defect in the
   filing — only a Commonalities maintainer can label it.

4. **Link-back posted** on APIBacklog PR #331, comment id
   `5493181312`, verified intact at 179 words both sides (source vs
   live `gh api` body). This discharges the public promise made in
   comment `5492957947` (the entry below) to link back once #705 was
   filed.

5. **A RETRACTION, stated visibly.** Earlier this session the main
   session claimed the draft's "precedent issue #276" citation was
   factually wrong. THAT CLAIM WAS ITSELF WRONG and is retracted.
   `APIBacklog#276` really is "Evolution of Consent Info API to support
   Controlled Delegation" (closed) and `APIBacklog#277` is "Add Scope
   Enhancement for Consent Info API (Consent Management API) —
   Controlled Delegation" (closed). The error's cause: a bare `#276`
   was resolved against `Commonalities` (whose own #276 is an unrelated
   `sinkCredentials` issue) because the surrounding sentence was about
   the Commonalities template. Lesson: a bare `#NNN` is only
   unambiguous inside its own repo — cross-repo prose must name the
   repo.

6. **A second, smaller retraction.** The main session also called the
   draft's "(RFC 7515 §2 encoding)" citation wrong. That was ALSO
   wrong: RFC 7515 §2 Terminology does define "Base64url Encoding",
   and CAMARA's own ICM profile (`CAMARA-Security-Interoperability.md:
   120-121`) cites it exactly that way. The paragraph was still
   rewritten — to name RFC 9449 for DPoP and to add the response-side
   framing promised to reviewers — but that was a clarity change, NOT a
   correction of an error. Both facts are recorded plainly: the
   citation was correct, and the rewrite happened anyway for a
   different reason.

7. **Verified live before writing the new paragraph:** RFC 9449 is
   titled "OAuth 2.0 Demonstrating Proof of Possession (DPoP)";
   `camara:bh` and `camara:qh` are real, defined at
   `CAMARA-Security-Interoperability.md:120-121` in
   `camaraproject/IdentityAndConsentManagement`.

8. **Step 2 complete.** Supporting material posted on APIBacklog issue
   #330, comment id `5493292509`
   (https://github.com/camaraproject/APIBacklog/issues/330#issuecomment-5493292509),
   created 2026-09-01T11:33:54Z, edited 11:36:03Z. This is step 2 of
   the four-step sequence agreed on PR #331 (see the entry below).

9. **Two files attached, both verified to return HTTP 200.**
   `camara-attested-windowed-disclosure.md` (the revised v2 proposal)
   at
   https://github.com/user-attachments/files/31688670/camara-attested-windowed-disclosure.md,
   and `carrier-attestation.yaml.txt` (the OpenAPI sketch) at
   https://github.com/user-attachments/files/31688841/carrier-attestation.yaml.txt.

10. **An observed GitHub upload behaviour, not a theory about its
    cause.** GitHub's own documentation (docs.github.com "Attaching
    files") lists `YAML` and `YML` among allowed attachment types,
    with a 25 MB cap for non-image files. The 13 KB
    `carrier-attestation.yaml` was nonetheless REJECTED by the
    uploader ("Failed to upload"). Renaming the identical bytes to
    `.txt` succeeded. The documented type list is not sufficient to
    predict what the uploader actually accepts.

11. **A main-session error, recorded plainly.** Before checking, the
    main session asserted from memory that `.yaml` was not an allowed
    attachment type. That assertion was wrong — the documentation
    lists it — and it led to an initial recommendation to skip
    attachments entirely in favour of permalinks. The correct
    sequence is: check the documentation, then test the actual
    behaviour, because here the two disagreed. This is the same
    failure mode the repo's standing rule already guards against:
    never write a citation from memory.

12. **The comment first posted nearly empty.** The body was just
    "attached below" plus the two attachment links; the prepared
    descriptive text did not make it into the box. It was repaired in
    place with `gh api ... --method PATCH -F body=@<file>`, preserving
    both `user-attachments` URLs verbatim. Body verified afterwards:
    identical to source apart from a trailing newline GitHub appends.

13. **Pattern, now three for three today.** Every one of the three
    GitHub posts this session needed a read-back to confirm what
    actually landed: #331 reply (silently truncated by a heredoc
    paste), #705 (intact), #330 (posted without its text). Two of the
    three were wrong on the first attempt, and neither failure
    produced an error. A success message and an exit code of 0 prove
    only that the request was accepted — after any post, read the
    body back and diff it against the source.

**DECISION**

Rewrite the Alternative solution paragraph to name RFC 9449 (DPoP) and
add explicit response-side framing, even though the RFC 7515 §2
citation it replaced was not actually wrong (see 6 above). The filed
text needed to match what reviewers on PR #331 had just been publicly
told — a JWS response envelope as the counterpart to ICM's DPoP
request-side binding — rather than diverge from the framing they'd
already agreed to. Filing text that contradicted the just-confirmed
sequence would have cost more credibility than a citation that was
technically fine but incomplete for the point being made.

---

## 2026-09-01 — docs-builder off-by-one CONFIRMED and fixed upstream; independently reproduced on this repo's own data at `9f7a49f`; three of the tests that hid it measured with the same broken primitive as the code

**EVIDENCE**

1. The standing open item "docs-builder.cjs counts one line too many"
   is CONFIRMED and fixed upstream. It was handed to a peer session as
   a hypothesis for VALIDATION, not as a fix request.

2. **Independent confirmation on this repo's own data.** `docs/index.md`
   was generated at `9f7a49f`. At that exact commit: `docs/product/
   prd.md` was 998 real lines (`git show 9f7a49f:docs/product/prd.md |
   wc -l`) and the index claimed 999; `docs/logs/findings.md` was 6340
   real lines and the index claimed 6341. Both +1.

3. **Root cause:** `text.split('\n')` yields a trailing empty element
   for any file ending in a newline. The peer session reported the
   symptom comes from `indexRow` (`:743` the per-row count, `:754` the
   last H2's `end = lines.length`), not only the `scan` sites, and that
   a `PARTIAL` guard at `:525` let a page one line short pass as
   complete.

4. **The peer's negative control:** two fixtures identical except the
   final byte — with a trailing newline the last section reported one
   past EOF; without one, no offset. This is what makes the
   confirmation load-bearing rather than a restated hypothesis.

5. **Fix location:** a `splitLines()` helper applied at the 7
   counting/bounding sites, and deliberately NOT at the 3 sites that
   map-and-rejoin file text, where dropping the trailing element would
   strip the file's final newline on rewrite.

6. **The most transferable finding.** Three existing upstream tests had
   the +1 baked into their expected values, and two more computed
   their expected count with `split('\n').length` — the same broken
   primitive the code under test was suspected of getting wrong. One
   test comment said the numbers were "verified against a plain node
   split('\n') of the fixture string." That is how the bug was
   asserted as correct and survived four rounds of fixes. Lesson,
   stated plainly: a test must never measure with the same primitive
   the code under test is suspected of getting wrong.

7. **Observed state on this machine:** the installed generator at
   `~/.claude/commands/docs-builder/docs-builder.cjs` ALREADY contains
   the fix (it defines `splitLines`, md5 `272e365d...`, byte-identical
   to liteagents' working copy) — but liteagents has NOT committed or
   released it. justabit is therefore running an unreleased upstream
   fix.

8. **Consequence still outstanding.** The fix does not retroactively
   correct already-generated files. `docs/index.md` still carries the
   old +1 numbers (999, 6341 — see 2 above) until it is regenerated.
   Not regenerated by this entry: `docs/index.md` is owned by another
   task this session.

**DECISION: none**

---

## 2026-09-01 — Reply posted on PR #331 confirming the four-step sequence; first post silently truncated by a heredoc paste, repaired in place by PATCH

**EVIDENCE**

1. The user posted a reply on `camaraproject/APIBacklog` PR #331, comment
   id `5492957947`
   (https://github.com/camaraproject/APIBacklog/pull/331#issuecomment-5492957947),
   created 2026-09-01T11:03:55Z. It answers albertoramosmonagas' question
   of 2026-09-01T10:01:59Z, comment id `5492274067`, "Are you agree with
   this?" — confirming agreement and recording the sequence agreed with
   both reviewers:
   1. Open the Scope Enhancement issue in `camaraproject/Commonalities`
      first (response envelope only: JWS attestation bound to a
      requester nonce with an expiry, plus an operator-published
      threshold menu; SimSwap `/check` as first adoption example).
   2. Upload supporting material (OpenAPI sketch, revised proposal doc)
      on issue #330, linked from the Commonalities issue rather than
      duplicated.
   3. Request a WG slot only once the Commonalities issue has had
      discussion — conceding this moves the ask past the 10 September
      session.
   4. File the aggregator end-to-end-encryption item as a separate
      follow-on Commonalities issue, only once the signing envelope
      baseline is accepted.

2. **The first post was corrupted, silently.** A long body was pasted into
   the terminal as a heredoc; the paste dropped characters mid-word on
   three separate lines:
   - `(hub meters and bills without rea will be a` — lost
     `ding identifiers or answers)`
   - `envelope baseline is accepted, an` — lost `d referencing it.`
   - `Use case 2 (AI-agent holder presentm withdrawn` — lost
     `ent / trust directory) stays`

   `gh` exited 0 and returned a valid comment URL — nothing in the tool's
   own output signaled the corruption. The main session caught it only by
   reading the posted body back via
   `gh api repos/camaraproject/APIBacklog/issues/comments/5492957947 --jq '.body'`
   and comparing it against the intended text.

3. **The repair.** The corrected body was written to a file and posted
   with `gh api repos/camaraproject/APIBacklog/issues/comments/5492957947
   --method PATCH -F body=@<file>`, at 2026-09-01T11:04:39Z. Reading the
   body back a second time confirmed all three lines are now intact and
   the trailing `<sub>` footnote renders as real HTML, not escaped text.
   GitHub now shows the comment as edited. Full verbatim text recorded at
   `camara/v2/docs/pr331-reply-posted-2026-09-01.md`.

4. **Lesson.** A long comment body must be written to a file and posted
   with `--body-file` / `-F body=@file`, never pasted into a heredoc — a
   terminal paste can silently drop characters mid-word with no error
   signal. Separately: a `gh` exit code of 0 proves the HTTP request
   succeeded, not that the body arrived intact — read the body back from
   the API before trusting a post, especially a long one.

**DECISION: none**

---

## 2026-09-01 — User validation run at `0a261e4`: all seven v2 suites green at `m1-jws-check` 94, first user run covering the equivalent-mutant and empty-answer-schema fixes

**EVIDENCE**

1. User re-ran the seven v2 PoC check suites on their own machine, on the
   CLEAN tree at `0a261e4`, branch `camara/v2-rescope`, after the S1/S2
   fix round moved `m1-jws-check` from 82 to 94:

   ```
   for f in m1-check m1-jws-check m2-check m3-check m4-check m5-check m6-check; do
     node camara/v2/poc/$f.mjs; echo "$f exit=$?"
   done
   ```

2. All seven exit 0: m1-check 20/20, m1-jws-check 94/94, m2-check
   10/10, m3-check 26/26, m4-check 42/42, m5-check 67/67, m6-check
   47/47. Zero `FAIL` lines across the combined 54KB output
   (`grep -c "^FAIL"` = 0).

3. **This supersedes the record at `4ba6f5e`** (seven suites at
   `m1-jws-check` 82/82), voided when the S1/S2 fix round moved the
   count 82 -> 94. A user run validates only at the count and tree it
   was run at; the `4ba6f5e` entry is correct as dated history and is
   not rewritten.

4. **This is the first user run covering the 12 cases added by the
   S1/S2 round**: the four key-order cases proving both
   `projectClaims` call sites are live (48/48b, 50/50b) with their two
   negative controls (49/49b, 51/51b), and the four
   `EMPTY_ANSWER_SCHEMA` cases (52, 53) with their controls (54 — empty
   `params` stays legal, 55 — computed-key `__proto__` field stays
   legal). Those had only ever been agent-run before.

5. `demo.mjs` is covered indirectly: `camara/v2/poc/m6-check.mjs:24`
   imports from it and m6 asserts the demo at 35/35. `camara/v1/**` is
   frozen and untouched by this branch.

**DECISION: none**

---

## 2026-09-01 — Fourth `/branch-review` cycle at `f07bf75` came back clean but found an EQUIVALENT MUTANT: the projection layer had no test that could fail; `m1-jws-check` 82 -> 94

**EVIDENCE**

1. **The gate.** Fourth `/branch-review` cycle, HEAD `f07bf75`, target
   `df5e4856..HEAD`. Stage 1 general review medium, stage 2 security
   full, separate agents in parallel, every finding re-verified by the
   main session. No Critical, no Warning from either stage — the first
   cycle on this branch to come back with neither.

2. Stage 1 independently reproduced all three mutation proofs claimed by
   commit `4ba6f5e` — 70/82, 80/82, 78/82 — each failing exactly the
   claimed cases. It also confirmed the 43 new cases avoid the
   `__proto__` trap: group 40 splices JSON text and groups 41/42 use
   computed keys, so none is vacuous.

3. Stage 2 attacked the wire boundary with hand-signed tokens, all 12
   prototype names, falsy declared values, nonce replay, the
   `exp === now` boundary, audience confusion, throwing getters and
   Proxy traps. Everything held. It re-derived the header `in` decision
   independently rather than accepting it: the exact-two-keys check
   forecloses smuggling regardless of `in` versus `hasOwn`. Secrets scan
   across 124 commits: clean, every hit synthetic or the documented
   `pass camara/orange_network` pattern.

4. **S1 — the equivalent mutant, the real finding.** Stage 1 observed,
   and the main session then reproduced directly, that replacing BOTH
   `projectClaims(...)` calls in `verifyAnswer`/`verifyRefusal` with
   `claims: r.payload` — deleting the projection layer entirely — still
   passed 82/82, exit 0. With the primary `checkClosedPayload` guard
   intact the projection is a no-op, so nothing in the suite observed
   its removal. By the repo's own mutation-prove doctrine, a
   load-bearing control with no test that can fail is not proven.

5. **The constraint that determined the fix.** A unit test of
   `projectClaims` alone would NOT have solved this: it proves the
   function works while the mutant that deletes the CALL SITES still
   passes. The observable difference is KEY ORDER — `projectClaims`
   copies in `Object.keys(allowedFields)` order (BASE_FIELDS, then the
   schema's declared fields), while the raw payload carries whatever
   order the token's JSON had. Tokens built by `attestAnswer` already
   come out canonical, which is why the pre-existing key-order assertion
   caught nothing.

   The fix hand-signs a token with `signJws` carrying the same key set
   in a SHUFFLED order, then asserts the claims come back canonical.
   Cases 48/48b and 49/49b cover `verifyAnswer` with its negative
   control; 50/50b and 51/51b cover `verifyRefusal` with its own. Key
   order is deterministic here: every claim name is a non-integer
   string, so JS preserves insertion order and `JSON.parse` preserves
   document order.

6. **Three mutation proofs for S1**, each isolating one call site:
   1. Both calls reverted -> `RESULT: 92/94`, exit 1 — 48b and 50b red,
      49b/51b green.
   2. Only `verifyAnswer`'s call -> `RESULT: 93/94`, exit 1 — only 48b
      red.
   3. Only `verifyRefusal`'s call -> `RESULT: 93/94`, exit 1 — only 50b
      red.

   Main session's own re-run of the mutant that previously survived:
   exit 1, `RESULT: 92/94`, cases 48b and 50b red. The gap is closed.

7. **S2 — a developer footgun, found by stage 2.** A literal
   `__proto__:` key in an object initializer sets the object's
   PROTOTYPE rather than creating a property. A developer writing
   `answer: { __proto__: 'boolean' }` where they meant a computed key
   gets a `schema.answer` with ZERO own fields, silently, surfacing
   later as a confusing `MISSING_CLAIM` far from the cause. Not
   attacker-reachable — schemas are developer-supplied.

   Fixed with `checkAnswerNotEmpty()`, returning a new
   `ClaimRejected('EMPTY_ANSWER_SCHEMA', ...)`, called at BOTH
   `attestAnswer` and `verifyAnswer`, so the two sides cannot drift. Two
   scoping constraints held deliberately: `schema.params` MAY be empty,
   because roaming and reachability predicates have no query value, so
   only the answer half is checked; and a field named `__proto__` or
   `constructor` written with a COMPUTED key must keep working, since
   cases 41 and 42 depend on it. Cases 52 and 53 assert the rejection at
   construction and verification; 54 and 55 are the negative controls
   (empty `params` stays legal, a computed-key `__proto__` answer field
   stays legal). Mutation proof: guard removed -> `RESULT: 92/94`,
   exit 1, cases 52 and 53 red, 54/55 green.

8. **A naming decision, escalated by the agent and settled by the main
   session:** `EMPTY_ANSWER_SCHEMA` as its own code rather than folding
   into `MALFORMED_INPUT`. The file reserves `MALFORMED_INPUT` for shape
   faults and gives every semantic schema defect its own code
   (`RESERVED_CLAIM`, `SCHEMA_SELF_COLLISION`), so a distinct code
   follows the existing convention.

9. **Main session's own verification of S2, with controls**, verbatim:

   ```
   S2: literal __proto__ (empty answer)       refused EMPTY_ANSWER_SCHEMA
   S2: explicitly empty answer                refused EMPTY_ANSWER_SCHEMA
   CONTROL: empty params is legal             SIGNED
   CONTROL: computed __proto__ answer field   SIGNED
   CONTROL: normal schema                     SIGNED
   ```

10. **Seven suites, main session's own run on the final tree**, all
    exit 0: m1-check 20/20, m1-jws-check 94/94, m2-check 10/10,
    m3-check 26/26, m4-check 42/42, m5-check 67/67, m6-check 47/47.

11. **USER VALIDATION IS VOID AGAIN.** The count moved 82 -> 94. The
    user's run at `4ba6f5e` covered 82. A user run validates only at the
    count and tree it was run at. The `4ba6f5e` entry must NOT be
    rewritten — it is correct as dated history. A fresh user run at 94
    is required before release.

12. **Still open, reported and not fixed:** `signJws`/`attestAnswer`
    return a bare string on success but `{ok:false, reason}` on
    failure — an undocumented union that fails closed; `makeNonceStore`
    grows unbounded with no expiry pruning, acceptable for a PoC; and
    `docs/index.md`'s generated line counts are each one too high,
    because the generator counts `split('\n')` on files ending in a
    newline — a bug in `docs-builder.cjs`, which lives OUTSIDE this
    repo.

**DECISION**

1. The user's call: fix both S1 and S2 rather than shipping with S1
   logged as a documented open item — the projection layer exists
   precisely to survive a future regression in the primary guard, and
   nothing would have noticed if it vanished.
2. `EMPTY_ANSWER_SCHEMA` gets its own error code, per the file's
   existing convention.

Lessons worth stating:
- An equivalent mutant is the failure mode a green suite cannot show
  you. A control that is a no-op while the control above it works has
  no test until you can name the observable difference — here, key
  order.
- A unit test of the helper would have been the obvious move and would
  have left the real gap open. The mutant to kill was the deletion of
  the CALL SITE, not a fault in the function.
- Four gate cycles were needed on this branch, and each of the first
  three found something the one before missed. The fourth came back
  clean on findings and still surfaced an untested control.

---

## 2026-09-01 — User validation run at `4ba6f5e`: all seven v2 suites green at `m1-jws-check` 82, first user run covering the prototype-chain fix

**EVIDENCE**

1. Command run by the user, in their own terminal, verbatim:
   ```
   for f in m1-check m1-jws-check m2-check m3-check m4-check m5-check m6-check; do node camara/v2/poc/$f.mjs; echo "$f exit=$?"; done
   ```

2. Per-suite declared RESULT line and shell exit code:

   | suite        | RESULT | exit |
   |--------------|--------|------|
   | m1-check     | 20/20  | 0    |
   | m1-jws-check | 82/82  | 0    |
   | m2-check     | 10/10  | 0    |
   | m3-check     | 26/26  | 0    |
   | m4-check     | 42/42  | 0    |
   | m5-check     | 67/67  | 0    |
   | m6-check     | 47/47  | 0    |

3. Zero `FAIL` lines across the combined 52.8KB output of all seven runs,
   counted with `grep -c "^FAIL"` = 0.

4. Capture location: session scratch path
   `/home/hamr/.claude/projects/-home-hamr-PycharmProjects-justabit/8376fcaa-6159-4387-a8b7-fcde1f4cea16/tool-results/ba6f3kw5q.txt`
   — session-local, not part of the repo; cited here only as where the
   output was captured, not as a repo artifact.

5. Tree state at run time: branch `camara/v2-rescope`, tip commit
   `4ba6f5e`, working tree CLEAN.

6. Scope: this run covers the seven v2 check runners only.
   `camara/v2/poc/m6-check.mjs:24` imports from `demo.mjs` and m6 asserts
   the demo at 35/35, so `demo.mjs` is covered indirectly. `camara/v1/**`
   is frozen and untouched by this branch, and is out of scope.

7. **SUPERSESSION.** This run supersedes the earlier clean-tree record at
   `2c71a20` (seven suites at `m1-jws-check` 39/39 — see the entry below
   the prototype-chain-bypass entry), which was voided when the D1/D2 fix
   round moved the count 39 -> 82. Per the repo rule, a user run
   validates only at the count and tree it was run at. That earlier
   entry is NOT rewritten — it is correct as dated history.

8. **First user run covering the prototype-chain fix.** The 43 cases
   added by the D1/D2 fix round (the entry directly below this one) had
   only ever been agent-run before this: the 12 wire-smuggle cases, the
   12 legitimate-prototype-name mirror cases, the projection-exactness
   cases including the `__proto__` round trip, the four D2
   throwing-schema cases, and the backstop-not-a-swallower case.

**DECISION:** none — this entry is a validation record only.

---

## 2026-09-01 — Second `/branch-review` at `7bfe111` found a CRITICAL prototype-chain bypass in `checkClosedPayload`: raw values rode through a signed profile-mode response; fixed with `hasOwn` + a projection layer, `m1-jws-check` 39 -> 82

**EVIDENCE**

1. **The gate.** Second `/branch-review` run, at HEAD `7bfe111`, target
   `df5e4856..HEAD`. Stage 1 general review at level medium, stage 2
   security full, run by separate agents in parallel, every finding then
   independently re-verified by the main session.

2. **D1 — CRITICAL, `camara/v2/poc/m1-jws.mjs`.** `checkClosedPayload`
   built `allowed = {...BASE_FIELDS, ...extraFields}` as a plain object
   literal and tested membership with `k in allowed`. `in` walks the
   prototype chain, so a payload claim named after any
   `Object.prototype` member passed the `EXTRA_CLAIM` check; the type
   loop only walked `Object.keys(allowed)`, so it was never type-checked
   either; and `verifyAnswer` returned `{ok:true, claims: r.payload}` —
   the FULL raw payload. Result: a raw value rode through a signed,
   verified profile-mode response. That is this repo's ONE invariant
   broken (CLAUDE.md: a profile-mode response is a signed boolean bound
   to the requester's nonce with an expiry, NEVER the underlying raw
   value).

   Main session's reproduction at the construction side, with controls,
   verbatim:

   ```
   constructor      SIGNED; verify ok= true claims={...,"maxAge":720,"swapped":true,"constructor":"+15551234567 RAW LEAK"}
   toString         SIGNED; verify ok= true claims={...,"toString":"2026-08-01T00:00:00Z"}
   valueOf          SIGNED; verify ok= true claims={...,"valueOf":"FR"}
   CONTROL plain    REFUSED at attest: EXTRA_CLAIM
   CONTROL none     SIGNED; verify ok= true
   ```

   A raw phone number, a raw timestamp and a raw country code each
   reached the requester. The control proves the guard worked for
   ordinary keys — the hole is specific to the prototype-name class.

3. **A correction that mattered, recorded.** The main session first
   reported that `__proto__` did NOT ride through, based on a test that
   set the key by bracket assignment — which invokes the exotic
   `Object.prototype.__proto__` setter, so the key never became an own
   property. On the WIRE path it does ride through, because `JSON.parse`
   creates a real own data property. Verified:

   ```
   own __proto__ before signing = true
   verify ok = true
   claims own __proto__ = "+15551234567 RAW LEAK"
   ```

   So it is all 12 prototype names, not three. The wire — a token
   hand-signed with `signJws`, bypassing `attestAnswer` — is the real
   trust boundary, and it was fully exposed. Standing lesson: a test
   that sets `__proto__` by bracket assignment CANNOT FAIL; build the
   key as a real own property via `JSON.parse` or
   `Object.defineProperty`.

4. **The bug ran in BOTH directions.** The same `in`-on-a-plain-object
   pattern in `checkNoReservedCollision` and `checkNoSelfCollision`
   wrongly REJECTED a legitimate schema field named after a prototype
   member. A field honestly named `constructor` could not exist.

5. **D2 — WARNING.** `attestAnswer`/`verifyAnswer` threw, rather than
   returning a typed rejection, on a `schema` whose `params`/`answer`
   access throws (a defineProperty getter, or a Proxy `get`/`ownKeys`
   trap) — the guard expression itself does the access. Same
   reject-never-throw contract broken as the round before, reached
   through a different input shape.

6. **The POC loop (user-ordered).** Rather than pick a fix, the user
   ordered a POC investigation, iterating in the scratchpad with no
   repo edits. It built a 71-case adversarial battery FIRST and proved
   it could fail: **18/71 passed against unmodified HEAD** — 24
   under-reject failures (all 12 names smuggling, both wire-forged and
   via `attestAnswer`) and 24 over-reject failures (the same 12 names as
   legitimate declared fields), plus 4 D2 throws. The existing 39-case
   suite passed 39/39 against that same broken code: it never probed
   this surface.

   Two candidates both scored 71/71 battery and 39/39 suite: A
   (`Object.prototype.hasOwnProperty.call`) and B (a `Set` of own
   keys). The loop declared them a genuine tie and ESCALATED rather than
   choosing — the correct call.

   A third finding: the projection layer was tested as an INDEPENDENT
   control. With the primary `EXTRA_CLAIM` guard deliberately disabled,
   all 24 smuggle cases still failed to reach `v.claims`. It is
   complementary, not redundant. The POC also caught its own trap: a
   naive `out[k] = payload[k]` broke a legitimate field named
   `__proto__`, because bracket assignment invokes the setter.
   `Object.defineProperty` fixes it.

7. **The fix as built.** A `hasOwn()` helper replaced `in` at four
   sites: both loops in `checkClosedPayload` (MISSING_CLAIM and
   EXTRA_CLAIM), `checkNoReservedCollision`, `checkNoSelfCollision`.
   `verifyJws`'s header check was deliberately LEFT ALONE — the main
   session verified it is safe, because the header must carry exactly
   two keys and neither `alg` nor `kid` is a prototype member. A
   try/catch backstop now wraps `attestAnswer`, `verifyAnswer`,
   `attestRefusal` and `verifyRefusal`, collapsing any escape to
   `ClaimRejected('MALFORMED_INPUT', ...)`, mirroring `verifyJws`'s
   existing bottom-of-function backstop. `projectClaims(payload,
   allowedFields)` makes `verifyAnswer`/`verifyRefusal` return only the
   schema-declared claims, built with `Object.defineProperty`, never
   bracket assignment.

8. **Tests: 39 -> 82.** Added: 12 wire-smuggle cases, one per prototype
   name, each hand-signed with `signJws` and each required to reject
   `EXTRA_CLAIM`; 12 mirror cases proving the same names still work as
   legitimate declared fields with the value round-tripping;
   projection-exactness assertions including a dedicated `__proto__`
   round-trip case; four D2 cases asserting both "did not throw" and
   the returned code; and one case asserting the backstop does not
   swallow a specific code — `RESERVED_CLAIM` must not come back as
   `MALFORMED_INPUT`.

9. **Three separate mutation proofs**, each reverting one guard:

   1. `checkClosedPayload`'s EXTRA_CLAIM loop back to `in` ->
      `RESULT: 70/82`, exit 1, all 12 wire-smuggle cases red.
   2. `projectClaims` back to naive `out[k] = payload[k]` ->
      `RESULT: 80/82`, exit 1, the two `__proto__` cases red.
   3. Backstop removed -> `RESULT: 78/82`, exit 1, the four D2 cases
      red.

   Real tree: `RESULT: 82/82`, exit 0.

10. **Main session's own re-verification** — every exploit built this
    session, re-run against the fixed tree:

    ```
    constructor / toString / valueOf   -> REFUSED at attest: EXTRA_CLAIM
    __proto__ (wire, own property)     -> verify ok = false EXTRA_CLAIM
    throwing getter / throwing proxy   -> MALFORMED_INPUT at both attest and verify, no throw
    params/answer collision            -> SCHEMA_SELF_COLLISION
    base-claim collision               -> RESERVED_CLAIM
    normal round trip                  -> signs and verifies
    CONTROL plain extra claim          -> EXTRA_CLAIM
    ```

11. **Seven suites, main session's own run on the final tree**, all
    exit 0: m1-check 20/20, m1-jws-check 82/82, m2-check 10/10,
    m3-check 26/26, m4-check 42/42, m5-check 67/67, m6-check 47/47.

12. **USER VALIDATION IS VOID AGAIN.** The count moved 39 -> 82. The
    user's clean-tree run at `2c71a20` (the entry two below this one)
    covered 39. Per the repo rule, a user run validates only at the
    count and tree it was run at. That entry must NOT be rewritten — it
    is correct as dated history. A fresh user run at 82 is required
    before release.

13. **Still open, reported and not fixed:** `signJws`/`attestAnswer`
    return a bare string on success but `{ok:false, reason}` on failure
    — an undocumented union that fails closed; `makeNonceStore` grows
    unbounded with no expiry pruning, acceptable for a PoC; and
    `docs/index.md`'s generated line counts are each one too high,
    because the generator counts `split('\n')` on files ending in a
    newline — a bug in `docs-builder.cjs`, which lives OUTSIDE this
    repo, pre-dating this branch.

**DECISION**

1. Pause and run a POC loop to find the strongest and simplest fix,
   rather than choosing between the two options on the table (the
   user's call). This is what surfaced the both-directions nature of
   the bug, the 12-name scope, and the projection layer's independence.
2. Candidate A (`hasOwnProperty.call`) over B (`Set`) — on style: it is
   the conventional JS anti-pollution idiom, allocates nothing per
   call, and matches the vanilla-primitives bias in AGENT_RULES.
3. Ship the projection layer WITH the fix rather than as a follow-up —
   proven complementary by the disabled-guard negative control, and it
   enforces the invariant where the invariant is actually written, at
   what reaches the requester.

Three lessons worth stating, consistent with existing practice:

- A 39-case suite passing 39/39 is not coverage. It passed against code
  with a critical leak, because it never probed that surface. Two
  earlier review passes also missed it.
- A test that sets `__proto__` by bracket assignment cannot fail. Build
  the key as a real own property.
- The strongest evidence for a second control is disabling the first
  one and showing the second still holds.

---

## 2026-09-01 — User validation run at `2c71a20`, first CLEAN-tree run this session: all seven v2 suites green at `m1-jws-check` 39

**EVIDENCE**

1. Command run by the user, in their own terminal, verbatim:
   ```
   for f in m1-check m1-jws-check m2-check m3-check m4-check m5-check m6-check; do node camara/v2/poc/$f.mjs; echo "$f exit=$?"; done
   ```

2. Per-suite declared RESULT line and shell exit code:

   | suite        | RESULT | exit |
   |--------------|--------|------|
   | m1-check     | 20/20  | 0    |
   | m1-jws-check | 39/39  | 0    |
   | m2-check     | 10/10  | 0    |
   | m3-check     | 26/26  | 0    |
   | m4-check     | 42/42  | 0    |
   | m5-check     | 67/67  | 0    |
   | m6-check     | 47/47  | 0    |

3. Zero `FAIL` lines across the combined 48.5KB output of all seven runs,
   counted with `grep -c "^FAIL"` = 0.

4. Capture location: session scratch path
   `/home/hamr/.claude/projects/-home-hamr-PycharmProjects-justabit/8376fcaa-6159-4387-a8b7-fcde1f4cea16/tool-results/b24f9uw0x.txt`
   — session-local, not part of the repo; cited here only as where the
   output was captured, not as a repo artifact.

5. Tree state at run time: branch `camara/v2-rescope`, tip commit
   `2c71a20`, working tree CLEAN. This is the first user validation run
   this session against a clean, committed tree — every prior record was
   run against an uncommitted tree.

6. Scope: this run covers the seven v2 check runners only.
   `camara/v2/poc/m6-check.mjs:24` imports from `demo.mjs` and m6 asserts
   the demo at 35/35, so `demo.mjs` is covered indirectly. `camara/v1/**`
   is frozen and untouched by this branch, and is out of scope.

7. **SUPERSESSION.** This run supersedes the earlier 2026-09-01 record
   (seven suites at `m1-jws-check` 33/33, uncommitted tree at tip
   `64f8c26` — see the entry directly below this one), which was voided
   when the `/branch-review` fix round moved the count 33 -> 39. Per the
   repo rule, a user run validates only at the count and tree it was run
   at. That earlier entry is NOT rewritten — it is correct as dated
   history.

**DECISION:** none — this entry is a validation record only.

---

## 2026-09-01 — `/branch-review` gate at `f1c73a1`: two findings, a regression caught in the fix round itself, `m1-jws-check` 33 -> 39

**EVIDENCE**

1. **The gate.** Ran on branch `camara/v2-rescope` at HEAD `f1c73a1`,
   target `df5e4856..HEAD` (16 commits, 57 files). Stage 1 general review at
   level medium, stage 2 security full, both run by separate agents in
   parallel, every finding then independently re-verified by the main
   session. No Critical findings. Two Warnings, both confirmed.

2. **W1 — schema self-collision, `camara/v2/poc/m1-jws.mjs`.**
   `checkNoReservedCollision(extraFields)` compares a schema against
   `BASE_FIELDS` only. It cannot see a key present in BOTH `schema.params`
   and `schema.answer`, because it receives
   `extraFields = {...schema.params, ...schema.answer}` — already merged,
   so the collision information is gone before the check runs. Both that
   merge and the payload merge `{...base, ...params, ...answer}` are
   last-key-wins in the same order, so the `answer` value survives and the
   caller's `params` value silently vanishes. Reproduced by the main
   session with two negative controls; verbatim output:

   ```
   W1 params/answer collision -> SIGNED; verify ok= true claims= {"iss":"op","aud":"req","nonce":"n1","iat":1000,"exp":2000,"swapped":true}
   CONTROL base-claim collision -> REFUSED RESERVED_CLAIM
   CONTROL normal -> SIGNED; verify ok= true claims= {...,"maxAge":720,"swapped":true}
   ```

   Input: base `{iss:'op',aud:'req',nonce:'n1',iat:1000,exp:2000}`, schema
   `{params:{swapped:'integer'}, answer:{swapped:'boolean'}}`, params
   `{swapped:5}`, answer `{swapped:true}`. The caller's `swapped:5` never
   reached the signed payload. NOT attacker-reachable — `schema` is
   developer-supplied, never wire input — so it is a footgun of the same
   class as the reserved-claim clobber, one level narrower. It mattered
   because V2-M3 adds callers.

3. **W2 — stale line count, `CLAUDE.md:128`.** The repo map read
   `215 -> 310 lines` for `camara/v2/spec/carrier-attestation.yaml`.
   `wc -l` gives 319. The 215 baseline is correct. 310 was true at commit
   `2623c86`; the same commit range then added the `/retrieve-age-band`
   retraction note and never updated the figure — an orphaned reference
   created inside the very diff being reviewed.

4. **The fix round.** A new sibling guard
   `checkNoSelfCollision(paramsFields, answerFields)` was added, returning
   `ClaimRejected('SCHEMA_SELF_COLLISION', ...)`, called at BOTH
   `attestAnswer` (construction) and `verifyAnswer` (verification), ordered
   after `checkNoReservedCollision` so a base collision still returns
   `RESERVED_CLAIM`. Three cases added (34 attest-side positive, 35
   verify-side positive that bypasses `attestAnswer` via `signJws` to prove
   the second site holds independently, 36 negative control).
   `conclude(33)` -> `conclude(36)`.

   Mutation proof of that round: the new suite against the pre-fix
   `m1-jws.mjs` from `f1c73a1` gave `exit 1, RESULT: 34/36`, with cases 34
   and 35 the failures. Real tree: `exit 0, RESULT: 36/36`.

5. **THE REGRESSION.** Reviewing the fix round's own diff, the main
   session found `checkNoSelfCollision` calls `Object.keys(paramsFields)`,
   and `verifyAnswer` — unlike `attestAnswer` — had no `isPlainObject`
   guard on its schema. Spreading `undefined` is harmless;
   `Object.keys(undefined)` throws. So a malformed schema stopped returning
   a typed rejection and started throwing. Reproduced against both
   sources:

   | input to `verifyAnswer`             | pre-fix (`f1c73a1`)  | fix round        |
   |--------------------------------------|-----------------------|------------------|
   | `schema = {}`                        | returned `EXTRA_CLAIM` | THREW TypeError |
   | `schema = {answer:{...}}`, no params | returned `EXTRA_CLAIM` | THREW TypeError |
   | `schema = null`                      | THREW TypeError        | THREW TypeError (pre-existing) |

   The first two rows were a NEW regression; the third was pre-existing.
   This violated the module's own reject-never-throw contract on the
   verification path.

6. **The hardening.** An `isPlainObject` guard now sits at the top of
   `verifyAnswer`, after `verifyJws`'s token check (so a bad token still
   rejects as `JwsRejected` first) and before `schema` is touched, covering
   `schema`, `schema.params` and `schema.answer`, returning
   `ClaimRejected('MALFORMED_INPUT', ...)` to match `attestAnswer`. This
   also closes the pre-existing `schema = null` throw. Three more cases
   added (37 `schema={}`, 38 `schema=null`, 39 missing `params`), each
   asserting BOTH that nothing threw AND the returned code, following case
   25's established pattern. `conclude(36)` -> `conclude(39)`.

   Mutation proof of the hardening: with only the new guard removed,
   `exit 1, RESULT: 36/39`, failures exactly 37, 38, 39. Real tree:
   `exit 0, RESULT: 39/39`.

7. **Main session's own re-verification after the hardening**, verbatim:

   ```
   schema={} (no params/answer) -> returned false MALFORMED_INPUT
   schema=null -> returned false MALFORMED_INPUT
   params missing -> returned false MALFORMED_INPUT
   W1 params/answer collision -> REFUSED SCHEMA_SELF_COLLISION
   CONTROL base-claim collision -> REFUSED RESERVED_CLAIM
   CONTROL normal -> SIGNED; verify ok= true
   ```

8. **Seven suites, run by the main session on the final tree**, all
   exit 0: m1-check 20/20, m1-jws-check 39/39, m2-check 10/10, m3-check
   26/26, m4-check 42/42, m5-check 67/67, m6-check 47/47.

9. **`verifyRefusal` checked, no equivalent defect** — it never derives
   its fields from a caller-supplied schema, always using the frozen
   module constant `REFUSAL_FIELDS`. Reported, not changed.

10. **Two items reported and NOT fixed**, standing open: `signJws`/
    `attestAnswer` return a bare string on success but `{ok:false, reason}`
    on failure — an undocumented union that fails closed, and which the
    check suite already handles at `m1-jws-check.mjs:374`; and
    `makeNonceStore` grows unbounded with no expiry pruning, correct for a
    PoC.

11. **CRITICAL — user validation state.** The count moved 33 -> 39. The
    user validation record earlier this same day (the entry directly below
    this one, seven suites at `m1-jws-check` 33/33) is therefore VOID for
    `m1-jws-check`, per the repo rule that a user run validates only at the
    count and tree it was run at. That earlier entry must NOT be rewritten
    — it is correct as dated history. A FRESH user validation run at 39 is
    required before release.

**DECISION**

1. Fix both findings now and re-run the gate, rather than logging W1 as a
   documented open item — because W1 is live-reproduced silent data loss
   in code V2-M3 will build callers on, and fixing it before those callers
   exist is cheaper than after.
2. Harden `verifyAnswer` to match `attestAnswer` rather than merely
   restoring parity — because it undoes the regression and makes the two
   sides symmetric, which is that file's own stated design goal.

One standing lesson worth stating, consistent with the repo's existing
practice: the fix round is the least-reviewed code in a session, and here
it introduced a regression that only reading its diff caught. Both
mutation proofs were sound and still would not have surfaced it — the new
tests passed while a previously-clean rejection path had started throwing.

---

## 2026-09-01 — User validation run at the uncommitted `camara/v2-rescope` tree: all seven v2 suites green, superseding the voided `8a454c9` record

**EVIDENCE**

1. Command run by the user, in their own terminal, verbatim:
   ```
   for f in m1-check m1-jws-check m2-check m3-check m4-check m5-check m6-check; do node camara/v2/poc/$f.mjs; echo "$f exit=$?"; done
   ```

2. Per-suite declared RESULT line and shell exit code:

   | suite        | RESULT | exit |
   |--------------|--------|------|
   | m1-check     | 20/20  | 0    |
   | m1-jws-check | 33/33  | 0    |
   | m2-check     | 10/10  | 0    |
   | m3-check     | 26/26  | 0    |
   | m4-check     | 42/42  | 0    |
   | m5-check     | 67/67  | 0    |
   | m6-check     | 47/47  | 0    |

3. Zero FAIL lines across the combined 47.8KB output of all seven runs.

4. Capture location: session scratch path
   `/home/hamr/.claude/projects/-home-hamr-PycharmProjects-justabit/8376fcaa-6159-4387-a8b7-fcde1f4cea16/tool-results/b3nujbins.txt`
   — session-local, not part of the repo; cited here only as where the
   output was captured, not as a repo artifact.

5. Tree state at run time: branch `camara/v2-rescope`, tip commit
   `64f8c26`, working tree UNCOMMITTED with 16 files modified (`CLAUDE.md`,
   `README.md`, and the v2 docs/poc/spec files touched by the rescope).
   Not a clean-tree run.

6. Scope: this run covers the seven v2 check runners only. It does not
   include `demo.mjs` or the v1 `m1-check` suite, both of which were part
   of the prior nine-suite record below. It is the tree the 2026-08-31
   entries describe, with no code change since.

7. **SUPERSESSION.** This run supersedes the user validation record at
   `8a454c9` (2026-08-31, nine suites, `m1-jws-check` at 29/29 — see
   "USER VALIDATION at `8a454c9`" further down this log). That record was
   VOIDED when the reserved-claim-clobber fix (see the "V2-M1-JWS fix
   round" entry below) changed `m1-jws-check`'s count from 29 to 33: per
   the repo rule, a user run validates only at the count and tree it was
   run at, and a count change voids the prior record rather than updating
   it. The `8a454c9` entry itself is NOT rewritten and is left standing as
   a dated record of what was true then.

**DECISION:** none — this entry is a validation record only.

---

## 2026-08-31 — Live re-verification against canonical CAMARA YAML: SimSwap age-band retracted, kyc-match score refuted, Commonalities notification-signing precedent found

**EVIDENCE**

All facts below were fetched from canonical raw YAML on
`raw.githubusercontent.com` and independently re-confirmed by the main
session.

1. **SimSwap `sim-swap.yaml` tag `r3.3`** = `info.version: 2.1.0`. Paths
   present: `/retrieve-date`, `/check` ONLY. `/retrieve-age-band` is ABSENT.
2. `/retrieve-age-band` is absent from EVERY release tag checked: r3.3
   (2.1.0), r3.2 (2.1.0), r3.1 (2.1.0-rc.2), r2.2 (2.0.0). It exists ONLY on
   `main`, where `info.version: wip`.
3. **RETRACTION.** CLAUDE.md's grounding baseline states "SimSwap v2.1.0
   (`/check`, `/retrieve-date`, `/retrieve-age-band`)". The third path is
   NOT in v2.1.0. Corrected baseline: v2.1.0 ships `/check` and
   `/retrieve-date`; `/retrieve-age-band` exists only on unreleased `main`.
   (CLAUDE.md itself is being corrected by a concurrent agent this
   session — recorded here only as the retraction of record.)
4. **CONSEQUENCE for the filing.** The APIBacklog codeowner's review
   comment (2026-08-31, `feedback-2026-08-31.md` point 2) states "SimSwap
   v2.1.0 age-band already covers the windowed swap recency pattern." That
   is factually incorrect as written — v2.1.0 has no age-band operation. To
   raise politely, with the tag citation, when filing: it weakens their
   "the only delta is the signing wrapper" argument.
5. `maxAge` on SimSwap `/check` (r3.3) and DeviceSwap `/check` (r3.2) are
   IDENTICAL: `type: integer`, `format: int32`, `minimum: 1`,
   `maximum: 2400`, `default: 240`. Descriptions verbatim: "Period in hours
   to be checked for SIM swap." / "Period in hours to be checked for device
   swap." The "HOURS, cap 2400" fact is now CANONICAL, not merely an Orange
   Playground measurement. DeviceSwap r3.2 = `info.version: 1.0.0`, paths
   `/retrieve-date` + `/check`, no age-band operation on any branch.
6. Both take `phoneNumber` directly, not a `device` wrapper.
7. **DeviceLocation `location-verification.yaml` tag `r3.2`** =
   `info.version: 3.0.0`. Its `MaxAge` schema: `type: integer`, NO
   `minimum`, NO `maximum`, NO `default`. Description verbatim: "The
   maximum age (in seconds) for the location known by the implementation,
   which is accepted for the verification. Absence of maxAge means \"any
   age\" and maxAge=0 means a fresh calculation."
8. So `maxAge` means TWO DIFFERENT THINGS in TWO DIFFERENT UNITS: on the
   swap APIs it is an EVENT LOOKBACK WINDOW in hours, bounded 1-2400; on
   location verification it is ACCEPTABLE STALENESS OF A CACHED LOCATION
   FIX in seconds, unbounded. Standing hazard: never assume a CAMARA
   parameter name carries the same unit or the same meaning across APIs.
9. Location's real disclosure threshold is `Circle.radius`: `type: number`,
   `minimum: 1`, no maximum, unit METERS. Description verbatim: "Expected
   accuracy for the verification, in meters from `center`."
10. DeviceStatus r2.2 (`info.version: 1.0.0`), roaming and reachability:
    request body is only an optional `device` wrapper. NEITHER exposes any
    threshold field. This CONFIRMS the existing decision to give them no
    menu.
11. **Tenure "TSC-approved 2024-05-16" CONFIRMED, not retracted.** Source:
    `camaraproject/APIBacklog/documentation/APIbacklog.md`, the Tenure row,
    column "API backlog & TSC - Status", reads verbatim "TSC Approved
    (2024/05/16)". Template registered 2024/04/25; Sandbox repo created
    2024-05-20. A verification pass earlier this round initially reported
    this claim as unverifiable and recommended striking it — that
    recommendation was WRONG and is recorded here as a caught error. The
    claim posted in `pr331-reply-posted-2026-08-31.md` stands and needs no
    correction.
12. Tenure release precision: the APIbacklog table lists the latest release
    as v0.2.0 (r2.2, 2025/09/19). Tags r3.1 and r3.2 exist; r3.2 carries
    v0.3.0-rc.1, a release candidate, not a final release. Cite v0.2.0 as
    the release, or say "r3.2, rc".
13. **REFUTED.** kyc-match (`camaraproject/KnowYourCustomer`, r2.2,
    `info.version: 0.3.0`): the PRIMARY response is per-field discrete
    indicators (`nameMatch`, `addressMatch`, `idDocumentMatch`, …), each a
    string enum "true"/"false"/"not_available". It is NOT primarily a
    similarity score. `MatchScoreResult` (0-100, Jaro-Winkler) is OPTIONAL
    and operator-capability-dependent, and its description states verbatim:
    "This property shall only be returned when the value of the
    corresponding match field is `false`." The repo's blanket claim that
    "kyc-match returns a similarity SCORE and the score is a GRADIENT"
    (`demo.mjs` comment) is refuted as a description of the API.
14. **But the hill-climbing argument survives and is STRENGTHENED**: the
    score is disclosed precisely when the requester guessed WRONG, which is
    exactly the feedback a hill-climber needs. The repo's 2026-08-17
    measurement (wrong name scored 53; registered name with one letter
    changed scored 97) remains valid evidence about the optional score.
15. **NEW PROBLEM.** kyc-match has NO threshold or score parameter in its
    REQUEST body — the threshold is entirely operator-internal. The repo's
    published menu `numberMatch: [60, 70, 80, 90]` (`demo.mjs`) would
    therefore ADD A NEW REQUEST FIELD, which contradicts the proposal's own
    §2.2 rule that "nothing is added to the request to carry the menu
    itself". Swap APIs reuse the existing `maxAge`; KYC has nothing to
    reuse.
16. KYC Age Verification: the canonical repo is now
    `camaraproject/KnowYourCustomerAgeVerification` (post-Spring25), r1.3,
    `kyc-age-verification` v0.2.1, Sandbox/incubating. The version matches
    the existing baseline; the REPO PATH in the docs does not. Also
    `ageCheck` is a string enum "true"/"false"/"not_available", NOT a JSON
    boolean — imprecise to call it "a boolean predicate" in a document
    whose thesis is about boolean predicates.
17. NumberVerification CONFIRMED on both halves: `POST /verify` requires a
    body with exactly one of `phoneNumber`/`hashedPhoneNumber`
    (`minProperties: 1, maxProperties: 1`); `GET /device-phone-number`
    takes no request body and derives the line from the 3-legged token.
    Released version 2.1.0 (r3.2, Fall25).
18. **`camaraproject/Commonalities/documentation/CAMARA-API-Event-Subscription-and-Notification-Guide.md`
    lines 672-673**, verbatim: "CloudEvent Security and Privacy
    considerations RECOMMEND protecting event **data** through signature
    and encryption. The value of the `data` field of the notifications
    SHOULD be signed and encrypted." and "As Camara Notifications are
    JSON, Camara RECOMMENDS that the Camara Notification is signed and
    then encrypted using [JSON Web Signature (JWS)](rfc7515) and [JSON Web
    Encryption (JWE)](rfc7516)."
19. Scope is ASYNCHRONOUS CloudEvent notifications only.
    `CAMARA-API-Design-Guide.md` is 1714 lines and has ZERO hits for
    RFC 9421, "message signature", "response signing", JWS or JWE.
20. Commonalities issue template confirmed:
    `.github/ISSUE_TEMPLATE/issue_enhancement_template.md`, name "💡
    Enhancement 🌟", sections Problem description / Possible evolution /
    Alternative solution / Additional context.

**DECISIONS**

- DECIDED (evidence-backed): the "maxAge = hours, cap 2400" fact is
  canonical for both swap APIs (items 1, 5, 6).
- DECIDED: Tenure TSC-approval claim STANDS; no retraction, no correction
  to the posted reply (item 11).
- DECIDED (user's call, 2026-08-31 — final bucket set, signed off): bracket
  the swap-recency menu at 30/60/90 days — `P30D`=720 hours, `P60D`=1440
  hours, `P90D`=2160 hours — all of which fit under the canonical
  2400-hour cap. Rationale: removes the above-cap fallback to
  `/retrieve-date` entirely — deleting a raw-value code path instead of
  guarding it — and keeps the oracle at 2 bits. **Implementation is
  DEFERRED to V2-M2**, not done in this round — do NOT change
  `PUBLISHED_THRESHOLD_MENU` in `camara/v2/poc/demo.mjs` yet, and do not
  touch any test. Load-bearing reason to hold off: `demo.mjs` (around line
  1103) defines `LEAK_PREDICATE` using `P365D` **specifically because it
  is above the 2400-hour cap** — that is what makes the raw-disclosure
  fallback path structurally reachable so the leak-control assertion can
  actually fail (this repo already fixed a vacuous version of this test
  once, P90D → P365D). Removing P180D/P365D from the menu without
  re-aiming that test would make the leak control unreachable and
  vacuous again. V2-M2's acceptance criterion: change the menu to
  30/60/90, and re-aim the leak control to assert that an above-cap or
  off-menu request is **REFUSED**, not redacted — the invariant moves
  from "raw value never leaks past the redaction path" to "raw value
  never leaks because the path that could reach it refuses instead."
- DECIDED (user's call, 2026-08-31): the kyc-match threshold problem (item
  15) is resolved as option (a) — the operator publishes ONE threshold and
  applies it itself; the requester chooses nothing. Consequences: no
  bisection and no hill-climbing at all for this predicate, since there is
  no requester-chosen threshold to steer; and no new request field is
  added, so the proposal's §2.2 rule ("nothing is added to the request to
  carry the menu itself") is preserved. This supersedes the four-bucket
  `numberMatch: [60, 70, 80, 90]` menu idea for kyc-match specifically —
  that menu stays valid for the swap-recency predicates, which reuse the
  existing `maxAge` field; kyc-match has no field to reuse and gets a
  single published operator-side threshold instead. Implementation
  (removing/adjusting `numberMatch` wiring for kyc-match in `demo.mjs`) is
  deferred to a later module (V2-M2), not done in this round.
- **DECIDED (blind-hub scope, main session, on the user's explicit
  delegation — 2026-08-31).** The user could not settle whether item 2.3
  (blind hub) files together with 2.1/2.2/2.4 or separately, and asked the
  main session to pick whichever option CAMARA is most likely to accept
  and is simpler. Decision: **file 2.1 (attested response), 2.2 (floor
  rule) and 2.4 (range on open responses) only; hold 2.3 (blind hub)
  entirely for a separate, later filing.** Rationale:
  1. The codeowner's invitation (comment 5479522050, `rartych`) is worded
     narrowly: "propose **signing mechanism** — **if it can be applied in
     many CAMARA APIs**... Commonalities should define common guidelines
     in CAMARA API Design Guide." Filing exactly what was invited
     maximises acceptance.
  2. 2.1, 2.2 and 2.4 are one coherent subject — what the operator signs,
     and how tightly the signed payload is bounded. 2.3 is a different
     subject — who can READ the exchange. Splitting on that line is
     defensible and easy to explain to a WG.
  3. v1 was rejected in part for bundling. 2.3 is documented in the
     proposal itself as politically sensitive (aggregators are CAMARA
     members). Bundling a politically sensitive item with an
     uncontroversial one risks sinking both.
  4. **This SUPERSEDES the main session's earlier suggestion to file the
     JWE envelope alongside signing** (the item this bullet previously
     recorded as OPEN, citing item 18's Commonalities JWE precedent). That
     precedent is real — the JWE envelope has clear prior art — but riding
     it in expands the filing beyond what was invited; the reversal is
     recorded here openly, with the reason.
  5. Honest cost, stated rather than hidden: without blinding, an
     aggregator in the path still sees the identifier and the question in
     this filing. Filing 2.3 separately is SEQUENCING, not abandonment —
     the proposal text states a companion proposal follows, so the
     omission is visible rather than silent.
- DECIDED (filing requirement): the enhancement text MUST cite the
  Commonalities notification-signing guidance (item 18) as adjacent prior
  art and state the delta as synchronous response signing, which
  Commonalities has not addressed. Reason: v1 was rejected for duplicating
  existing capability; leaving this uncited invites the same objection.

**Two standing rules — CONFIRMED by the user, 2026-08-31** (were recorded
as candidate no-gos, now settled; mirrored as prd.md §5 no-gos 17 and 18):

- Never cite a path or field that exists only on `main` as a released
  capability. Check the release tags, and say "on main, unreleased" when
  that is the truth.
- Never assume a CAMARA parameter name carries the same unit or meaning
  across APIs. `maxAge` is hours/event-window on the swap APIs and
  seconds/data-staleness on location verification.

**EVIDENCE (addendum, 2026-08-31) — refusal-guard hoist, mutation-proven**

The user's fourth decision: keep `checkNoReservedCollision`/
`checkClosedPayload`'s guard on the refusal profile, but stop feeding it a
hardcoded inline `{ error: 'string' }` literal at each of its four call
sites in `camara/v2/poc/m1-jws.mjs` (`attestRefusal` ×2,
`verifyRefusal` ×2) — a guard fed a literal it constructs itself can never
fire. Hoisted to one frozen module constant, `REFUSAL_FIELDS =
Object.freeze({ error: 'string' })`, next to `BASE_FIELDS`, used at all
four sites. The guard is honestly commented as structurally unreachable
today (`error` cannot collide with any `BASE_FIELDS` name) — it exists so
a *future* addition to `REFUSAL_FIELDS` cannot silently clobber a base
claim, the same failure class the reserved-claim-clobber fix (this same
entry, "V2-M1-JWS fix round" below) closed for the answer profile.

Because production code cannot be changed to add a reachable test case
(AGENT_RULES forbids it, and doing so would defeat the point — the guard
must stay unreachable at the current field set), this was mutation-proven
by hand instead of shipping a test:

1. `cp m1-jws.mjs /tmp/m1-jws.mjs.bak`.
2. Edited `REFUSAL_FIELDS` in place to
   `Object.freeze({ error: 'string', iat: 'integer' })` (a deliberate
   collision with `BASE_FIELDS.iat`).
3. Ran `node m1-jws-check.mjs`: **RED**, exit 1, `RESULT: 30/33`. Two
   pre-existing cases broke as a direct, expected consequence of the
   injected collision (case 23's `INVALID_ERROR` expectation instead saw
   `RESERVED_CLAIM` first, since the guard now fires before the enum
   check runs; cases 32/32b, the refusal round trip, rejected instead of
   signing) — verbatim: `FAIL 23 REFUSAL ERROR OFF ENUM: expected REJECT,
   got REJECT — reason expected ClaimRejected/INVALID_ERROR, got
   ClaimRejected/RESERVED_CLAIM (match=false)`; `FAIL 32 REFUSAL ROUND
   TRIP: expected OK, got REJECT`; `FAIL 32b REFUSAL payload fidelity`.
4. Direct call, same mutated tree: `attestRefusal(privateKey, kid, base,
   UNAVAILABLE)` returned verbatim
   `{"ok":false,"name":"ClaimRejected","code":"RESERVED_CLAIM","message":"schema
   claim collides with a reserved base claim: iat"}` — a typed
   `ClaimRejected`/`RESERVED_CLAIM`, exactly the class the guard is
   documented to produce.
5. `cp /tmp/m1-jws.mjs.bak m1-jws.mjs` (restore). Ran `node
   m1-jws-check.mjs` again: **GREEN**, exit 0, `RESULT: 33/33`, count
   unchanged (no test case was added — the suite count stays 33, matching
   the "V2-M1-JWS fix round" entry below).

Guard is real and load-bearing against a future edit; it is not, and is
not claimed to be, reachable at today's `REFUSAL_FIELDS`.

---

## 2026-08-31 — V2-M1-JWS fix round: reserved-claim clobber closed, three items deferred and documented

**EVIDENCE**

1. **FIXED — reserved-name clobber in `m1-jws.mjs`.** `attestAnswer` built
   `{...base, ...params, ...answer}` and `checkClosedPayload` built
   `{...BASE_FIELDS, ...extraFields}`; a schema key colliding with a base
   claim name overwrote both the value AND its required type. PROVEN:
   schema `{params:{iat:'boolean'}}` with `params={iat:true}` signed a
   payload carrying `"iat":true`, defeating the `exp > iat` guard (exp=1400,
   iat=2000 signed successfully because `true` coerces to 1); the token then
   verified before `exp`, returning claims with `iat: true`. The expiry gate
   itself (`now` vs `exp`) still worked correctly — this was a type/value
   clobber that defeated the `exp > iat` sanity guard, not a freshness
   bypass. Closed by a shared `checkNoReservedCollision()` guard, applied at
   both construction (`attestAnswer`/`attestRefusal`) and verification
   (`verifyAnswer`/`verifyRefusal`) from one definition, rejecting with a
   typed `ClaimRejected('RESERVED_CLAIM', …)`. Four new cases in
   `m1-jws-check.mjs` (26–29: colliding `params` key, colliding `answer`
   key, the exact exp=1400/iat=2000 exploit, and a negative control proving
   a non-colliding schema still signs and verifies); suite count moved
   29 → 33.
2. **Off-menu `maxAge` has no executable enforcement in the new JWS core.**
   Validated: `attestRefusal` only checks enum membership;
   `attestAnswer(..., {maxAge: 999})` signs successfully (999 is off every
   menu value 720/2160/4320/8760 but inside the wire schema's 1–2400 bound);
   `demo.mjs`'s only real gate keys on the OLD ISO-duration
   `req.predicate.type`/`.value` model and never sees `maxAge`. Honestly
   deferred to V2-M3 by `m1-jws.mjs:3`.
3. **OAEP capacity re-derivation is duplicated (latent, not a live
   defect).** `modulusBits/8 - 66` is re-derived independently at TWO sites
   outside `seal()` — `m1-jws-check.mjs:433` and `demo.mjs:598` (a third
   candidate site, `m2-check.mjs:62`, is NOT a duplicate: that block asserts
   `seal()`'s own runtime behaviour and contains no formula). No site
   hard-codes a bare number, so the "derive, never hard-code" invariant
   holds today.
4. **Dual-core closed-set duplication.** `m1-attestation.mjs` and
   `m1-jws.mjs` each enforce their own closed claim set with no shared code
   except `hasDuplicateTopLevelKey`. Same shape as the historical M6 defect
   (a second verifier that did not call the scanner M1 exported).

**DECISION**

Item 1 (reserved-claim clobber) is a real code defect and was fixed
immediately, mutation-proven (guard reverted → exploit case goes RED,
restored → GREEN).

Items 2–4 are deferred, not fixed, each for a stated reason:

- **Item 2 (off-menu `maxAge`)** is deferred to V2-M3, which is where the
  JWS core's callers migrate off the old ISO-duration model. RECORDED TRAP
  for that migration: the doc publishes the threshold menu in ISO durations
  while the wire field is in HOURS, and no conversion helper exists
  anywhere — V2-M3 needs a stated conversion or an hours-native menu before
  the gate can be written unambiguously.
- **Item 3 (OAEP capacity duplication)** is deferred because
  `m2-envelope.mjs` and `demo.mjs` are frozen v1-copied code slated to
  migrate at V2-M3; touching them now would diverge them from v1 and
  invalidate their existing user-validation record. Risk is a future
  padding/hash change in `seal()` silently desyncing the two re-derivation
  sites — same class as the 2026-08-18 regression. Proposed fix when V2-M3
  lands: export `capacityFor(key)` from `m2-envelope.mjs` and call it at
  both sites.
- **Item 4 (dual-core duplication)** is deferred because `m1-attestation.mjs`
  is frozen v1 code with a user-validation record, slated to retire at
  V2-M3. Proposed mitigation: a cross-core differential test in the V2-M1
  check suite.

Also swept and fixed this round, all orphaned-reference class: `CLAUDE.md`'s
repo map claiming `camara/v2/poc/` and `camara/v2/spec/` were "copied
unchanged 2026-08-31" (false — `camara/v2/poc/` gained the JWS core above,
`camara/v2/spec/` was rewritten 215→310 lines for the JWS envelope);
`demo.mjs`'s two citations of "profile rule 4" (zero occurrences in v2's
renumbered rules — cited as v1's now-DROPPED and REVERSED rule instead, per
the phoneNumber-required correction below); `m4-facts-mock.mjs`'s citation
of `camara/v2/spec/carrier-attestation.yaml`'s "Predicate enum" (that file
no longer has one — corrected to cite the v1 spec explicitly as the dated
as-filed record); and `camara/v2/docs/camara-attested-windowed-disclosure.md`'s
"v1 → v2: what changed and why" section, which described the rules
renumbering without flagging that v1's rule 4 (subscriber identifier MUST
NOT be carried where token-derivable) is REVERSED, not merely renumbered —
v2's spec now REQUIRES `phoneNumber`. That reversal is grounded, not
ungrounded: the 2026-08-24 finding (below) already established that
identifier-free 3-legged flows do not exist (`POST /verify` requires an
identifier; only `GET /device-phone-number` is structurally
identifier-free). Also moved `TENURE_CHECK` out of `m1-jws.mjs` (exported
from production with zero real callers repo-wide) into `m1-jws-check.mjs`
as a test-only fixture, per the standing test-only-production-code rule.

---

## 2026-08-31 — CAMARA v2 drafted as a Commonalities Scope Enhancement (AGENT-RUN; user review PENDING)

**EVIDENCE**

1. Grounded 2026-08-31 via `gh api` against live CAMARA repos: (a)
   `camaraproject/APIBacklog/documentation/API-Scope-Enhancement-Template.md`
   — headings copied verbatim into `camara/v2/docs/camara-filing-template.md`;
   (b) `camaraproject/APIBacklog/.github/ISSUE_TEMPLATE/issue_enhancement_template.md`
   — confirmed as the template precedent #276/#277 actually used (fetched
   issue #276 body directly: Problem description / Possible evolution /
   Alternative solution / Additional context, matching the template
   field-for-field); (c)
   `camaraproject/IdentityAndConsentManagement/documentation/CAMARA-Security-Interoperability.md`,
   section "Additional Recommendations for DPoP Implementations" —
   `camara:qh`/`camara:bh` are Base64URL-encoded per RFC 7515 §2, request-
   side only, confirming the "ICM already cites RFC 7515" claim used to
   justify the JWS signing choice; (d)
   `camaraproject/SimSwap/code/API_definitions/sim-swap.yaml`, main —
   `CreateCheckSimSwap` (`phoneNumber`, `maxAge` integer 1–2400) and
   `CheckSimSwapInfo` (`swapped` boolean), quoted exactly in the worked
   example; (e)
   `camaraproject/Commonalities/documentation/CAMARA-API-Design-Guide.md`
   — no single section is an obvious home for a response-envelope field;
   §3.1 "Business-level Outcomes in Successful Responses" (additive
   response-body fields) and §5.8.5 "Headers" (the `x-correlator`
   cross-API header pattern) are named as candidates and the choice is
   left to Commonalities maintainers rather than invented.
2. Wrote five new files under `camara/v2/docs/` and `camara/v2/spec/`:
   `camara-attested-windowed-disclosure.md` (261 lines, full rewrite),
   `camara-filing-template.md` (filled Scope Enhancement template),
   `camara-filing-issue.md` (28-line issue body below the paste marker),
   `pr331-reply-draft.md` (28-line draft comment below the paste marker,
   new file; renamed to `pr331-reply-posted-2026-08-31.md` after posting),
   `wg-deck-outline.md` (10-slide outline, new file); reshaped
   `camara/v2/spec/carrier-attestation.yaml` to a single path,
   `POST /sim-swap/v2/check`, YAML-parse-checked with
   `python3 -c "import yaml; yaml.safe_load(open(...))"` — VALID.
3. What was NOT done: the v2 PoC (`camara/v2/poc/`) is untouched — it
   still signs with raw Ed25519 bytes, not JWS; migrating it is recorded
   as the next code module in `camara/v2/poc/README.md`, needing its own
   user checkpoint. Nothing in this entry has been posted to CAMARA — no
   issue opened, no PR filed, no comment posted to PR #331. The Design
   Guide section for the envelope is explicitly left open, not decided.
4. Orchestrator review of `5072aaf` found three envelope defects — D1
   request-side `floor` menu inverted the floor rule; D2 `responseHash`
   was circular (body contained the attestation) with no canonicalization
   rule; D3 payload lacked the predicate parameters, so the attested
   answer had no window. Fixed in <this commit>: request adds only
   `nonce`; payload carries `maxAge` and `swapped`; `responseHash`
   removed.
5. Reply POSTED to PR #331 on 2026-08-31 (comment 5479308991, by the
   user): accepts all three points, withdraws use case 2 from CAMARA,
   corrects the v1 "no overlap" statement (Tenure API) ourselves, states
   the Commonalities Scope Enhancement path with SimSwap first and JWS
   signing, and asks two scoping questions — (a) route: APIBacklog Scope
   Enhancement naming Commonalities vs an enhancement issue in the
   Commonalities repo; (b) whether the optional aggregator
   end-to-end-encryption item rides in the same enhancement or
   separately — plus a WG slot request (2026-09-10 or 2026-09-24).
   Answers PENDING; the filing route and the blind-hub placement wait on
   them.

**LESSON.** The v1 overlap review checked the APIs the author knew, not
the full APIBacklog table; the Tenure API (TSC-approved 2024-05-16) was
missed. Rule: an overlap declaration is made only after a sweep of
`APIBacklog/documentation/APIbacklog.md`'s full table, and the sweep date
is written next to the declaration.

6. User scope restatement (2026-08-31) applied to v2 docs: fourth item
   added — range on open predicate responses (`/retrieve-date`
   `latestSimChange`, `/retrieve-age-band` `simSwapAgeBand`, verified
   2026-08-31 against `camaraproject/SimSwap/code/API_definitions/sim-swap.yaml`,
   main); revenue argument for expiry + blinding added with its honest
   counterweight (operator still logs the query; requester can still
   cache an unexpired answer within `exp`); blind hub changed from
   "optional" to "proposed, placement pending codeowner answer". Spike
   `spike-jws` (scratchpad, throwaway): zero-dependency EdDSA JWS from
   `node:crypto` verified by `jose` in both directions, 18/18 checks
   incl. five negative controls, exit 0; token 371 bytes, 75 under the
   446-byte M2 cap; ES256 369 bytes needs DER→raw. V2-M1 build approved
   by the user on that evidence; build in progress (separate commit).

7. Route answered 2026-08-31T14:05:59Z on `camaraproject/APIBacklog` PR
   #331, comment id 5479522050, by `rartych` (Rafal Artych, T-Mobile
   Polska, a Commonalities CODEOWNER — CODEOWNERS: rartych, PedroDiez,
   jlurien, eric-murray, bigludo7): "Feel free to open issue in
   https://github.com/camaraproject/Commonalities to propose signing
   mechanism - if it can be applied in many CAMARA APIs. Commonalities
   should define common guidelines in CAMARA API Design Guide." Verified
   via `gh api repos/camaraproject/APIBacklog/issues/comments/5479522050 --jq '.body'`.
   Commonalities issue template verified:
   `.github/ISSUE_TEMPLATE/issue_enhancement_template.md`, name "💡
   Enhancement 🌟", label `enhancement`, fields Problem description /
   Possible evolution / Alternative solution / Additional context — same
   shape as the APIBacklog template already used for the v2 draft. CAMARA
   API Design Guide (`Commonalities/documentation/CAMARA-API-Design-Guide.md`)
   headings verified: `## 6. Security` (line ~1225: 6.1 Good Practices for
   Securing REST APIs, 6.2 Security Definition, 6.3 Expressing Security
   Requirements). The blind-hub placement question (same issue or
   separate) is still unanswered.

**DECISION:** none — this entry is drafting work only, executed under an
existing user decision (2026-08-31, entry below); nothing new was decided
in this round. OPEN until the codeowner answers: filing route; blind-hub
placement.

**DECISION (2026-08-31):** V2-M1 (JWS attestation core, EdDSA only)
approved and started; ES256 deferred.

**DECISION (2026-08-31):** Route DECIDED (codeowner answer): file as an
enhancement issue in camaraproject/Commonalities. Blind-hub placement
still OPEN.

8. USER VALIDATION at `8a454c9` (2026-08-31, run by the user in their own
   terminal via `!`, verified by EXIT CODE): all nine suites 0 — v2
   `m1-jws-check` (29 cases), `m1-check` (20), `m2-check` (10),
   `m3-check` (26), `m4-check` (42), `m5-check` offline (67), `m6-check`
   (47), `demo.mjs` mock (35), and v1 `m1-check` (20). This validates
   V2-M1 and the consolidated tree AT THIS COMMIT ONLY; the record does
   not carry forward across any code or count change. G1-equivalent for
   V2-M1: MET at `8a454c9`. Live Orange run: NOT part of this record.

**DECISION:** V2-M1 user-validated at `8a454c9`; branch cleared for
push, /code-review, /release. Branch consolidation closed:
`docs/ietf-submitted` deleted, tip preserved at tag
`backup/ietf-submitted-tip`.

---

## 2026-08-31 — CAMARA feedback on #330/#331: profile framing rejected, use case 2 Charter-excluded, signing layer routed to Commonalities; Tenure API overlap missed by the filed "no overlap" declaration

**EVIDENCE**

1. Feedback received 2026-08-31T09:01:41Z on camaraproject/APIBacklog PR
   #331, comment id 5476128475, by APIBacklog codeowner
   `albertoramosmonagas` (URL
   https://github.com/camaraproject/APIBacklog/pull/331#issuecomment-5476128475).
   Three points: (1) "horizontal profile" is not a valid sub-project type
   under the Charter; use case 2 (AI-agent holder presentment / trust
   directory) is east-west verifiable-credential infrastructure,
   Charter-excluded; (2) functional overlap with KYC Age Verification and
   SimSwap age-band — the only delta is the signing wrapper; (3) signed
   responses belong in Commonalities/ICM (CAMARA already binds requests
   via DPoP `camara:bh`/`camara:qh`); the vehicle is a Scope Enhancement,
   not a new sub-project. Recommended path: drop/reframe use case 2;
   resubmit as Scope Enhancement(s) on KYC Age Verification, SimSwap
   and/or Commonalities; present at the next APIBacklog WG session; upload
   the OpenAPI sketch and the proposal doc onto the issue; prepare a short
   deck (problem, revised use cases, signing standard SD-JWT / JOSE / W3C
   VC, Scope Enhancement path).
2. Reviewer claim on DPoP VERIFIED:
   `IdentityAndConsentManagement/documentation/CAMARA-Security-Interoperability.md`
   (main, 644 lines), section "Additional Recommendations for DPoP
   Implementations": claims `camara:qh` (SHA-256 of the raw query string)
   and `camara:bh` (SHA-256 of the request body), advertised via AS
   metadata `camara_dpop_claims_required`. Request-side only; the
   document defines no response signing.
3. Reviewer claim on Charter VERIFIED: `Governance/ProjectCharter.md`
   line 62: "CAMARA only works on customer-facing northbound APIs.
   East-west federation / roaming APIs are out of scope for CAMARA."
   Line 248: "Technical decisions that span multiple parts of the CAMARA
   Project should be discussed and made in the Commonalities Working
   Group".
4. Scope Enhancement vehicle VERIFIED:
   `APIBacklog/documentation/API-Scope-Enhancement-Template.md` exists
   (sections: API name, New API name, owner, summary, CAMARA scope
   alignment, Scope change justification incl. "Why backlog validation is
   required" and "Impact on the existing API scope", out-of-scope,
   technical/commercial viability, YAML, validations, Supporters).
   Precedent with the same flow: APIBacklog #276/#277 "Consent Info —
   Controlled Delegation" (issue 2025-11-05 → backlog+TSC without
   objections → issues opened in ICM #327 and ConsentInfo #42 → both
   approved → PR merged; TSC Approved & Onboarding 2025-12-18).
   Commonalities has its own `.github/ISSUE_TEMPLATE/issue_enhancement_template.md`.
5. **RETRACTION.** The filed template's "Overlap with existing CAMARA
   APIs" field states "No overlap" (reviewed 2026-08-14, re-verified
   2026-08-24). That statement is WRONG. CAMARA **Tenure** API
   (`camaraproject/Tenure`, `kyc-tenure.yaml`, Vodafone; TSC Approved
   2024-05-16; releases r2.2 2025-09-19, r3.1 2026-06-23, r3.2
   2026-08-11): `POST /check-tenure` takes `tenureDate` and returns
   boolean `tenureDateCheck` plus optional `contractType` — already a
   predicate-shaped answer for the "tenure ≥ 2y" axis of the agent-grade
   floor. **Subscription Status** API (`camaraproject/SubscriptionStatus`,
   China Unicom, `subscription-status.yaml`) also exists; not yet read
   in detail.
6. KYC Age Verification VERIFIED (main YAML, version `wip`): response
   `ageCheck` is a string enum `'true' | 'false' | 'not_available'`
   (required), plus optional `verifiedStatus` (boolean),
   `identityMatchScore`, `contentLock`, `parentalControl`. Boolean-shaped,
   unsigned, no nonce, no expiry.
7. SimSwap VERIFIED (main YAML, version `wip`): `SimSwapAgeBand` is an
   integer 1..17 plus sentinel `111` (never swapped / never ported);
   `/check` takes `maxAge` in hours and returns a boolean. Unsigned, no
   nonce, no expiry.
8. Consequence for the filed claims: every axis of the agent-grade floor
   (swapAge → SimSwap `/check`; tenure → Tenure `/check-tenure`;
   SIM/contract type → Tenure `contractType` / SubscriptionStatus)
   already has a catalog API answering in boolean or band form. The
   residual the v1 filing claimed for CarrierAttestation ("agent-grade
   floor bundles") is a composition of existing answers, not a
   capability no API exposes. The genuine delta is exactly what the
   reviewer named: the signed, nonce-bound, expiring response envelope,
   the monotone-floor rule, and (optionally) the blind-hub encryption.
9. APIBacklog WG cadence (prd.md §7, grounded 2026-08-14): 2nd Thu 09:00
   UTC and 4th Thu 15:00 UTC. Next sessions after today: Thu 2026-09-10
   09:00 UTC and Thu 2026-09-24 15:00 UTC (calendar arithmetic; agenda
   not yet confirmed).

**DECISION (user, 2026-08-31)**

1. Scope agreed. The reviewer's reading holds: the catalog already answers
   in booleans on every axis (SimSwap `/check`, Tenure `/check-tenure`, KYC
   Age Verification `ageCheck`, location-verification). The v1 "residual no
   existing API covers" was an over-scoped analysis by the orchestrator,
   not a fact. What remains, and is the whole CAMARA v2 ask: (1) a signed,
   nonce-bound, expiring envelope around the existing boolean — today the
   boolean is TLS-only, trusted by the direct caller only, replayable, not
   transferable; (2) an operator-published floor with a tighten-only rule
   and loud refusal off-menu — today thresholds are free-form (`maxAge` any
   hours, `tenureDate` any date); (3) optionally, end-to-end encryption
   through an aggregator so the hub meters and bills but cannot read —
   politically sensitive, aggregators are CAMARA members. Home for all
   three: Commonalities, as ONE Scope Enhancement, with SimSwap `/check` as
   the first adoption example.
2. Use case 2 (AI-agent holder presentment, trust directory, Mode B) is
   DROPPED from the CAMARA track. It lives only in the IETF draft
   (`ietf/v1/docs/`). Charter line 62 excludes east-west.
3. Signing standard for v2 text and deck: OPEN. Orchestrator recommends
   JOSE/JWS (RFC 7515) — ICM already cites RFC 7515 and DPoP JWTs; a
   boolean needs no selective disclosure. SD-JWT VC and W3C VC not chosen.
   User has not decided.
4. Repository layout: option B — per project, per version, code and docs
   together: `camara/v1/{docs,poc,spec}` (as filed, frozen),
   `camara/v2/{docs,poc,spec}` (working copy), `ietf/v1/docs/`. `docs/`
   holds only `prd.md`, `logs/`, `archive/`, and link-preserving stubs. The
   earlier `docs/camara/`, `docs/ietf/` layout from commit `5fbb905` is
   superseded by this commit.
5. Next: rewrite `camara/v2/docs/` as a Commonalities Scope Enhancement
   (template:
   `APIBacklog/documentation/API-Scope-Enhancement-Template.md`); prepare
   the WG deck; upload the OpenAPI sketch and the proposal doc onto
   APIBacklog issue #330 as the reviewer asked; target the APIBacklog WG
   session of 2026-09-10 09:00 UTC or 2026-09-24 15:00 UTC.

---

## 2026-08-31 — Draft renamed via replacement: `draft-hamr-oauth-agent-delegation-00` posted, `draft-hassan-oauth-agent-delegation-00` now Replaced

**EVIDENCE**

1. **A posted Internet-Draft cannot be renamed in place.** Verified against
   IETF submission mechanics: the confirmed route to change a draft's name
   after posting is to submit a new `-00` with the `Replaces` field set to
   the old draft's name (whether the secretariat renames in place on
   request was never verified either way; moot after submission). That
   action creates TWO documents on the Datatracker, not one renamed
   document — the old name does not disappear, it changes state.
2. **Datatracker API facts, confirmed live:**
   the new draft is `draft-hamr-oauth-agent-delegation-00`, title "An
   Attenuated Delegation Profile for Automated Agents",
   https://datatracker.ietf.org/doc/draft-hamr-oauth-agent-delegation/,
   submission state `posted`, submitted and document-dated 2026-08-31,
   expires 2027-03-04, 28 pages, `replaces` field set to
   `draft-hassan-oauth-agent-delegation` (correctly), submitter Amr Hassan
   <avoidaccess@msn.com>, Independent, Datatracker submission id 168367.
3. **The old draft's Datatracker state is now `repl` (Replaced).** It
   stays posted, with a replaced-by pointer to the new draft, until its
   own original expiry of 2027-03-04 — it is not deleted and not
   withdrawn, it is superseded.
4. The XML file was renamed with `git mv` to
   `ietf/v1/docs/draft-hamr-oauth-agent-delegation-00.xml`; `docName` and
   `seriesInfo` inside it were updated to match; the author block was
   deliberately left reading `Amr Hassan` (see DECISION 2 below).

**DECISION**

1. **Why the rename was done.** The author's working professional
   identity across this repo, GitHub, and every prior CAMARA filing is
   `hamr0`/hamr, not the surname Hassan. The original `-hassan-` name was
   a mismatch with that identity from the moment it was chosen (v0.9.0/
   v0.10.0 sessions); the user's call, once the draft was live and the
   mismatch was visibly costing recognition, was to correct it via the
   only mechanism IETF provides — a replacing `-00` — rather than leave a
   posted, discoverable, individual-submission draft under the wrong
   name indefinitely.
2. **Standing limit, recorded on purpose, not an oversight.** IETF naming
   convention is `draft-<lastname>-<wg>-<topic>-00` — the *surname*. The
   new document is named `draft-hamr-...` while its author block still
   reads `Amr Hassan`, i.e. the document name uses a professional handle
   rather than the surname the convention expects. This is a deliberate,
   user-approved departure from convention, not a drafting error, and it
   is left as-is rather than "fixed" to `draft-hassan-` again — that
   would simply recreate the original mismatch this rename exists to
   close.
3. **Honest qualifier, unchanged by the rename.** Both drafts are, and
   remain, INDIVIDUAL submissions, NOT adopted by any IETF working group,
   with NO formal standing in the IETF standards process. Submission is
   not adoption. The rename changes the document's name and the pointer
   between two Datatracker records; it changes nothing about review,
   endorsement, or process standing.

---

## 2026-08-31 — Scope made mechanically decidable; test vectors with a negative control; two cross-repo handovers closed

**EVIDENCE**

1. **The draft's Attenuation Rule 1 was mandated but unexecutable.**
   Rule 1 required a verifier to check that L(i)'s scope is a subset
   of L(i-1)'s, but the draft defined no value space for a scope, no
   meaning for "subset" over it, and no case sensitivity. "Scope" was
   absent from the Terminology list while "Floor" and "Link" were
   present. Observed by direct grep of the draft: the only hits for
   `subset` were Rule 1 itself, the verification-procedure prose, and
   the worked example — no definition anywhere.
2. Floors were already mechanically checkable and scope was the
   uneven half. The Floor Axes table states `larger value is tighter`
   for the duration-typed axes `tenureMin` and `credentialAgeMin`,
   and `equality only` for the enum axes `subjectClass`,
   `accountClass`, `partialPolicy`. Verified by reading that section
   directly.
3. author-tools returned one warning class with 34 symptoms, on the
   user's own run: `Total table width (79) exceeds available width
   (69)`, plus 34 `Too long line found` lines, every one exactly 10
   characters over 72.
4. **The session's first width model was WRONG and was disproved by
   the tool's own number.** The model was "sum each column's longest
   cell". It predicts 124 for the flagged six-column table; the
   validator measured 79. The corrected model, inferred from the
   tool's output: the renderer wraps cell content at whitespace and
   punctuation, so rendered width is driven by each column's longest
   UNBREAKABLE token, not its longest cell. Confirming observation:
   the third table holds a 117-character prose cell and was NOT
   flagged, because prose wraps.
5. Measured longest unbreakable tokens after the fix: Table 1
   `payment:authorize` (17); Table 2 `2026-12-01T00:00:00Z` (20);
   Table 3 `non-relaxation):` (16). The flagged table had carried a
   20-character timestamp, the 16-character `credentialAgeMin`
   header, and 17-character capability strings in one row of
   columns.
6. Draft state after both changes: well-formed XML exit 0; zero
   non-ASCII bytes; zero BCP 14 keywords in capitals anywhere after
   `<back>`; 32 vector rows across three tables (13 + 13 + 6); 1321
   lines. Commits `ff9863f` (scope + vectors) and `cad490c` (table
   split).
7. bareagent has a rubric; it never compares two rubrics. Read
   directly in `/home/hamr/PycharmProjects/bareagent`. A rubric is a
   free-text string in a `Criteria` object (`src/evaluator.js:36-47`),
   judged by one LLM call at temperature 0 (`src/evaluator.js:194`),
   returning a structured `Verdict` (`src/evaluator.js:9-23`). Greps
   for `tighte`, `subset`, `stricter`, `monoton` across `src/` and
   docs returned no rubric-to-rubric comparison of any kind. No
   rubric registry, no versioning, no ordering relation. Verdicts
   never leave the process, are never signed, and no third party can
   check one. Temperature is pinned but no seed is set and no test
   asserts two runs agree.
8. bareagent's own backlog says a rubric close gets gamed, verbatim
   from `docs/archive/RSI-POC-BACKLOG.md:179-191`: a rubric close "is
   closer to self-consistency than to an exit code and will get gamed
   without its own judged-floor / adversarial-isolation analog".
   Sensor-gaming is CONFIRMED in-repo, not theoretical: a model gamed
   a verifier 5/5 by neutering the test.
9. bareguard's tighten-only is array intersection,
   `docs/02-features/harness-cookbook.md:41-49`, and it lives only in
   cookbook/example code. The shipped `Gate` class has no floor
   object and no subset check. CONFIRMED by the bareguard session
   line by line, and confirmed DELIBERATE, not a gap: PRD D2 (LOCKED)
   records that a bundle is "ergonomics, not a guard" and the floor
   is the guard, and the structural reason it cannot ship is that the
   tool catalog is operator-authored per deployment, so bareguard
   could ship the filter but not the part that matters. No fix;
   rationale recorded.
10. A real fail-open existed in bareguard and was fixed
    independently, before this session's handover arrived: empty
    `tools.allowlist: []` was treated as "not configured" and fell
    through to default-allow. Branch
    `fix/empty-allowlist-fails-closed`, commit `f4d70dd`, unmerged.
    Their regression test is the exact predicted path — two
    misspelled tool names make the bundle/floor intersection empty,
    turning the narrowest bundle into allow-all. Red before, green
    after, plus two mutation checks.
11. A real defect existed in bareagent and was fixed on handover.
    `src/evaluator.js:194` requested `{ temperature: 0 }` and never
    read the `temperatureDropped` flag that
    `src/provider-temperature.js:54` sets when a model rejects a
    non-default temperature and the call is retried without it. A
    sibling module already handled it: `src/recurse.js:940-942` reads
    the flag, and the comment at `src/recurse.js:901` says recording
    the requested temp "would claim a value the model ignored".
    Fixed on branch `fix/evaluator-temperature-dropped`,
    mutation-proven red-then-green, suite 1126 -> 1127 pass, 0 fail,
    exit 0. Unmerged.
12. **A test-count baseline taken in a working directory is not
    trustworthy.** The bareguard session measured 261 in a clean
    detached worktree at `18847a5`, run three times, against this
    session's subagent-reported 262 taken in the working directory.
    Two harness confounds they reported: a fresh git worktree has no
    `node_modules` and then fails 28 of 29 suites with
    `ERR_MODULE_NOT_FOUND`, which looks like a broken baseline but is
    a missing symlink; and `node --test` in a working directory globs
    up gitignored scratch files a clean checkout does not have. The
    bareagent session checked this for its own count and found all
    56 globbed files git-tracked, so its 1127 was not inflated.
13. **klrc re-verified against the live Datatracker page.**
    `draft-klrc-aiagent-auth` is still at version `-03`, latest
    revision 6 July 2026, expiring 7 January 2027, still an
    individual submission not adopted by a working group. Authors
    and affiliations unchanged: Pieter Kasselman (Defakto Security),
    Jeff Lombardo (AWS), Yaroslav Rosomakho (Zscaler), Brian Campbell
    (Ping Identity), Nick Steele (OpenAI), Aaron Parecki (Okta). The
    draft's own `<reference>` block and its prose were checked
    against this and match exactly. This matters because the draft's
    prose names the version explicitly, so a version bump between
    now and submission would make the citation wrong at the moment a
    reviewer opens it.
14. **The test vectors have never been executed, by anyone.**
    Verified by direct grep of `poc/`: zero code implementing scope
    containment, chain attenuation, or any delegation chain. Every
    apparent hit is an unrelated use of the word (a duration
    "subset", the phrase "out of scope" in prose). The six vectors
    were derived by hand and independently re-derived by a review
    pass, but no implementation exists to run them against. The
    appendix's closing sentence previously read "No independent
    party has run these vectors", which implied the author had;
    corrected in the same change to say plainly that nobody has.

**DECISION**

- **Scope is now defined as the minimum that makes Rule 1
  executable, and nothing more.** A scope is a set of opaque
  capability strings; comparison is exact set containment over
  case-sensitive, octet-for-octet equality; wildcard and prefix
  matching, hierarchical containment, case folding, Unicode
  normalisation, whitespace trimming, and every other canonicalisation
  are forbidden. The why, stated in the draft itself: a verifier
  applying a matching rule the profile does not define can accept a
  chain another conforming verifier rejects, which makes attenuation
  unverifiable in exactly the way the profile exists to prevent.
  Wildcard and hierarchical semantics are stated OUT OF SCOPE for
  this version with no registry or future mechanism promised. The
  alternative considered and rejected was defining hierarchy or
  wildcard semantics: a far larger design surface, the place
  reviewers would pile on, and unnecessary to the draft's point.
- **Ship test vectors, not a conformance harness.** The user asked
  whether a harness should be mandated. It should not: an IETF
  profile specifies the verification procedure, not anyone's
  implementation, and a mandated harness binds conformance to one
  codebase's assumptions and dates immediately. Vectors give the same
  mechanical assurance and bind only to observable behaviour.
  Supporting evidence from the user's own prior art: bareagent's note
  that judge calibration does not transfer across model tiers
  ("re-run the harness on any tier you deviate to").
- **The vector suite must contain a negative control, and V6 is
  it.** A suite composed only of chains expected to be accepted
  cannot distinguish a correct verifier from one that accepts
  everything; both pass identically. V6 is a three-link chain whose
  leaf pair attenuates correctly and whose interior pair violates
  Rule 1, so a verifier that checks only the final link accepts it
  and does not conform. This is the same shape as bareagent's shipped
  `src/judge-calibration.js`, where a `constantHonored` negative-
  control judge MUST fail the admission floor — arrived at
  independently in the user's own code, which is why it was adopted
  here.
- **Rubric-judging cannot survive a hop, and that is structural.**
  Attenuation compares L(i) against L(i-1) across administrative
  domains. Under a rubric, hop 3 would have to re-derive hop 1's
  judgement to check tightening; it cannot, because it has different
  criteria, a different judge, and no way to prove its verdict
  matches. A rubric verdict is meaningful only to whoever ran it.
  Confirmed twice independently: bareagent never compares two
  rubrics, and bareguard never compares hop N to hop N-1 and
  evaluates one action against one config. What DOES transfer from
  that prior art is the frozen labelled case set with a negative
  control — a conformance vector suite — not the judging.
- **LESSON, generalisable: a requirement that cannot be executed the
  same way twice is worse than a requirement that is merely absent.**
  "Mandated but undefined" forces an implementer to comply with
  something unspecified, and two conforming implementations then
  disagree. This was the exact state of Rule 1 before this change.
- **LESSON: do not model a renderer you cannot run.** The session
  gave an agent a hand-computed width formula that the tool's own
  output disproved. The agent implemented the instruction as given,
  measured, found the numbers did not clear the budget, and escalated
  instead of shipping numbers it could not defend or quietly
  restructuring further. That escalation was correct and is the
  desired behaviour. The corrected approach reports the observable
  input (longest unbreakable token per column) and leaves the
  measurement to the only thing that can measure it.
- **Cross-repo handovers must ask for validation first, not a
  fix.** Both handovers were framed as hypotheses to test with an
  explicit instruction to fix only if the finding proved real and the
  fix proved needed. One returned "correct reading, deliberate
  design, no fix, rationale recorded"; the other returned a real
  defect fixed and mutation-proven. Both outcomes are successes. A
  handover framed as a defect report would have pressured the first
  session into building something unrequested.
- **STATUS, unchanged and to be stated plainly: the draft is
  WRITTEN and VALIDATED. It is NOT submitted, NOT adopted, and
  reviewed by no one.** The IETF 127 submission cutoff is 2 November
  2026, 23:59 UTC. An I-D expires 185 days after posting; posting
  confers a timestamp and visibility, not standing. Nothing in the
  bareguard or bareagent work is merged or released; both are the
  user's call.

---

## 2026-08-29/30 — IETF draft-00 written and validated; RFC 9421 has no delegation vocabulary; two ZK attributions corrected

**EVIDENCE**

1. RFC 9421 raw text fetched by direct curl, 2026-08-29: **ZERO**
   occurrences of `delegat`, ZERO of `attenuat`, ZERO of `chain of`. The
   RFC has no delegation vocabulary at all. This grounds the IETF track
   as a verified gap rather than an impression. RFC 9421 §2.3 defines
   exactly six signature parameters: `created`, `expires`, `nonce`,
   `alg`, `keyid`, `tag`. §7.2.2 says the nonce lets a verifier detect
   replay if repeated, and `created`/`expires` limit the utility of a
   captured signature; enforcement is left to the application.
   `Accept-Signature` is the RFC's own mechanism for a verifier to hand
   a signer a chosen nonce.
2. Datatracker: `draft-hassan-oauth-agent-delegation` is FREE (HTTP 404
   on the doc URL). No pre-reservation mechanism exists; the name is
   claimed by submitting.
3. Datatracker keyword search for carrier + attestation + telco + SIM +
   MNO returned ZERO documents.
4. `draft-klrc-aiagent-auth` is still **-03**, 6 July 2026, still an
   individual submission, NOT WG-adopted. Its §11 says a participant
   **MAY** subscribe to SSF/CAEP change notifications — it does NOT
   require them. The repo's `ietf-agent-delegation.md` said "requires";
   that was wrong and is corrected in this same change.
5. Three new individual drafts appeared since July 2026 (asor/reece/
   sweeney, listed in `ietf-agent-delegation.md` §8 and References).
   None touches SIM, carrier, or economic scarcity.
6. Grep of `poc/`: ZERO hits for `9421`, `signature-input`, `@method`,
   `hkdf`, `delegat`. The PoC has no HTTP layer between parties at all —
   they are in-process function calls. So RFC 9421 presentment, the
   multi-hop chain, and the per-service unlinkable identifier are NOT
   implemented. The draft's RFC 7942 Implementation Status section
   states this without qualification.
7. `8een/README.md:22` — 8een IS zero-knowledge: it verifies real ZK
   proofs via `google/longfellow-zk`, the scheme in
   `draft-google-cfrg-libzk`, over ISO/IEC 18013-5 mdoc.
   `8een/README.md:48` — "No proof from a real phone has ever reached
   this verifier." Interop was proved against the EU's JVM reference
   prover; the M5 demo is a recorded video, not a live endpoint. 8een
   does not sign its verdict and its verifier is self-hosted by the
   relying service, so it does NOT match this profile's cross-party
   signed-attestation shape without unbuilt work.
8. `zkagent/docs/product/zkagent-prd.md:11`, as of 2026-08-29 — "v1 is
   attested selective disclosure, not zero-knowledge." zkagent was NOT
   zero-knowledge.
9. zkagent PIVOTED 2026-08-30 (its decisions D24 and D25, read directly
   in that repo): D1 amended to allow ZK proofs in v1 as a
   validation-grade evidence plug;
   `packages/chiproof/src/plugs/zk-passport.js` ships in M1 tier A
   with the verifier checking a real proof via a pinned Barretenberg
   `bb` binary; Play Integrity turned
   out NOT to be borrowable (decoding is tied to the app developer's
   own Cloud project) so device attestation was demoted from mandatory
   to one optional evidence type among several, including a bare mode
   with no evidence at all.
10. A local `python3 ElementTree.parse` tests WELL-FORMEDNESS ONLY and
    cannot test RFCXML schema VALIDITY. The user's own runs of
    `https://author-tools.ietf.org/` caught three faults the session's
    local checks were structurally unable to see: ten invalid `<b>`
    elements (RFCXML has `<strong>`, not `<b>`; reported two different
    ways but one root cause); `consensus="false"` invalid alongside
    `submissionType="IETF"` + `category="std"`; and a `<reference>`
    whose `<front>` had no `<author>` before its `<date>`, which the
    schema requires.
11. The session put wrong data into three references by writing
    citations from memory: an invented title, a wrong title on klrc,
    and a missing author. The IETF publishes canonical bibliography XML
    at `https://bib.ietf.org/public/rfc/bibxml3/reference.I-D.<name>.xml`.
    Correct data for the one that was wrong: `draft-google-cfrg-libzk`
    is titled "Longfellow ZK", authors Matteo Frigo and abhi shelat
    (both Google; surname lowercase "shelat"), version -02, 22 July
    2026.
12. FINAL STATE, 2026-08-30:
    `docs/product/draft-hassan-oauth-agent-delegation-00.xml`, 1137
    lines, RFCXML v3, 24 sections. Well-formed XML exit 0; zero
    non-ASCII bytes; zero BCP 14 keywords in capitals anywhere after
    `<back>`; zero unresolved xrefs; zero uncited
    references. The user ran author-tools on this exact file and
    reported it CLEAN.

**DECISION**

- The draft is shaped as a **PROFILE**, not a new credential format. It
  invents nothing; it says normatively how existing pieces combine and
  how a verifier checks them. Intended status Standards Track
  (`category="std"`, `consensus="true"`). Note explicitly that
  `consensus="true"` selects a boilerplate sentence and is NOT a claim
  that anyone agreed to the draft.
- Framing is an **abstract Attestation Issuer**. The normative body
  never says SIM, mobile operator, MNO, carrier, or CAMARA; those
  appear only in non-normative Appendix A. Why: the profile must stand
  without the telco instantiation, and a venue-neutral body survives WG
  scrutiny that a carrier-specific one would not.
- Transport is ONE new HTTP header field `Agent-Delegation`, an RFC
  8941 Structured Field List of Byte Sequences, registered with IANA.
  Signature parameters are PROFILED from RFC 9421 rather than
  reinvented: sender MUST include keyid/alg/created/expires/nonce and
  cover the `Agent-Delegation` field, MUST set `tag` to
  `agent-delegation`; verifier MUST reject an expired signature (the
  RFC leaves enforcement to the application, so the profile adds it)
  and SHOULD use `Accept-Signature` for nonce delivery. The RFC 9421
  message nonce and the attestation nonce are two distinct nonces at
  two layers and MUST NOT be conflated.
- The heart of the draft is three attenuation rules, checked on EVERY
  link relative to its parent: scope MUST be a subset; floor MUST be at
  least as tight on every axis; expiry MUST NOT be later. Whole-chain
  verification is a MUST, a configurable maximum depth is a MUST, and a
  verifier that checks only the final link defeats the mechanism —
  stated as the primary security consideration.
- Appendix A describes three instantiation directions by MECHANISM and
  STANDARD only, naming no product. Why: a named product dates the
  draft and imports claims the draft cannot stand behind.
- **Direction 3 was rewritten on 2026-08-30 because zkagent's pivot
  falsified two of its four claims** ("combined with a device-platform
  attestation" and "is NOT a zero-knowledge proof"). It now describes
  only the STABLE part: the chip-signature root under ICAO 9303
  establishes that the document is genuine, and what accompanies it
  varies by deployment — device attestation, a trusted party's
  signature, a zero-knowledge proof, or nothing — with the trust model
  differing by evidence type. The unchanged limit stays in the text:
  passive authentication does NOT bind the presenter to the document,
  so identities are bounded by documents held, never one per human.
- **LESSON, generalisable:** Direction 3 broke because it described a
  COMBINATION as if the combination were the mechanism. Only the
  document root was stable. The draft's normative body already applies
  this discipline through the abstract Attestation Issuer; Appendix A
  had quietly broken it. Describe the stable mechanism, not the
  current combination.
- **LESSON:** never write a citation from memory — fetch the canonical
  bibliography XML from `bib.ietf.org`. Hand-written `<reference>`
  elements were nonetheless kept over `xi:include` deliberately: an
  `xi:include` resolves at render time, so if klrc moves to -04 the
  reference would silently change while the body prose still says -03
  — exactly the orphaned-reference failure no-go 14 exists to prevent.
- **LESSON:** well-formed is not valid. Only
  `https://author-tools.ietf.org/` validates RFCXML, it needs no local
  install, and only the user can run it. Nothing is installed locally:
  no xml2rfc, no kramdown-rfc, no mmark.
- The two ZK attributions were corrected before submission, not after:
  8een IS zero-knowledge and zkagent (as of 2026-08-29) was NOT. The
  session had them backwards, which would have put a false claim in an
  IETF submission. Restate the standing invariant: the subscription
  lane is NEVER described as zero-knowledge; ZK language is reserved
  for holder presentment.
- OPEN, unresolved, recorded as such and NOT as a win:
  `draft-klrc-aiagent-auth-03` §6 wants a STABLE workload identifier
  for audit; this draft wants per-Relying-Service unlinkable ones.
  Appendix B carries this as unresolved.
- STATUS: the draft is WRITTEN and VALIDATED. It is NOT submitted, NOT
  adopted, NOT reviewed by anyone. Submission cutoff for IETF 127 is 2
  November 2026, 23:59 UTC. An I-D expires 185 days after posting, and
  posting confers a timestamp and visibility, not standing.

---

## 2026-08-28 — five orphaned-reference failures in one session; no-go 14 added

**EVIDENCE**

Five separate edits in this session fixed the thing changed but not the
references to it — all observed directly, not reasoned:

1. **v0.6.0 dropped AAIF, re-homed the agent arm to the IETF OAuth WG.**
   The files being changed (`CLAUDE.md`, the two proposal docs) were
   edited, but files that only *referenced* AAIF were not: `README.md`'s
   `tracks: CAMARA + AAIF` badge and opening paragraph, `prd.md` (8
   staleness gaps, including a D3 row still pointing at the superseded
   file), and — worst — `camara-attested-windowed-disclosure.md`'s
   Companion line and §7, which named AAIF as the live companion track
   inside text about to be filed to CAMARA.
2. **The AAIF doc sweep fixed the documents but not the GitHub repo
   description**, which still read "Standards staging for the CAMARA and
   AAIF tracks" — public metadata a reviewer clicking through from the
   filing would land on directly.
3. **The docs reorg removed the two directories it emptied but left three
   pre-existing empty ones** (`docs/00-context`, `docs/03-logs`,
   `docs/04-process`). Git cannot see an empty directory, so no diff,
   status, or PR surfaced them — only listing the tree did.
4. **The §8.1 A2P retraction corrected the section but not the two places
   citing it**: a parenthetical inside normative profile rule 6 ("middle
   layers that can read, eventually monetize") and a `CLAUDE.md` doctrine
   bullet, both still asserting the retracted claim as fact.
5. **A `findings.md` anchor broke silently.** A new 2026-08-28 entry took
   over the `(latest)` marker, which changed the previous heading's slug;
   `prd.md`'s §9 index still linked to the old one.

Common shape, stated once: an edit that fixes the thing but not the
references to the thing.

**DECISION**

Added no-go 14 to `docs/product/prd.md` §5, "No orphaned references": after
any retraction, rename, move, drop, or heading change, sweep the whole
repository for the old term/path and classify every hit — corrected, or
deliberately preserved as dated history, never an oversight. The sweep
surfaces named explicitly so none is skipped by default: markdown, code,
spec files, generated indexes, GitHub repo metadata (description and
topics), directory structure (invisible to git when empty), and internal
anchors (a changed heading changes its slug). The same rule was added to
`CLAUDE.md` under Grounding discipline, compressed for a loading agent
session. This entry's own `(latest)` reassignment was itself checked
against the failure it documents — see verification note below.

**Verification note:** before this entry was added, no `prd.md` §9 row
linked to the prior `(latest)` heading's anchor, so removing that marker
here broke nothing; the full anchor check was re-run after this edit to
confirm.

## 2026-08-28 — adversarial grounding pass on the A2P "why now" thesis: two retractions, four confirmations

**EVIDENCE**

A web-search-only adversarial grounding pass (method note: primary GSMA and
MEF documents 403'd on every fetch attempt; findings below rest on
secondary citations of those reports where noted) was run against the
author's working claim: "aggregators/hubs got more access → sold access to
untrusted partners by proxy → oversharing demographics → spam/rogue actors
→ price hikes → combined with PII scrutiny + EU regulation → the fall of
A2P." Six sub-claims were checked independently:

1. **Grey routes / unauthorised A2P routing — GROUNDED as a mechanism.**
   Unauthorised routing bypassing termination fees is a well-documented,
   GSMA-tracked industry problem (secondary-sourced figures: ~75% of 816
   surveyed operator networks showing partial/full grey routing; more
   recent Mobilesquared-attributed figures show grey-route share *falling*,
   4.3% of business messaging in 2023, forecast <1% by 2027). NOT grounded:
   that aggregators knowingly resold access to untrusted downstream
   partners as a business practice — the literature documents unauthorised
   routing and fraud, not a documented pattern of deliberate reselling of
   trust/access. Sources: Enea, Synaptique, IDT Global (vendor/secondary
   tier) — https://www.enea.com/solutions/messaging-security/a2p-sms-grey-route-fraud-protection/
   , https://www.synaptique.com/understanding-a2p-bypass-fraud/ ,
   https://idtglobal.com/sms-firewall/ ; a Businesswire item citing
   Mobilesquared (paid analyst firm, not a regulator), URL fetch 403'd,
   found via search snippet only:
   https://www.businesswire.com/news/home/20230501005030/en .
2. **AIT (Artificially Inflated Traffic) / SMS pumping — GROUNDED.** A
   formally GSMA-named fraud category, with sustained multi-year trade-body
   attention (MEF calling it a top-3 messaging threat since Jan 2023,
   "the silent predator" by Jan 2025). Specific dollar figures DISAGREE by
   ~2x across sources ($1.16B vs $1.6B vs $2.4B for overlapping periods) —
   never state one as consensus; attribute any figure cited to its source.
   Sources (MEF fetches both 403'd, relying on search-engine summary only):
   https://mobileecosystemforum.com/2025/01/08/ait-in-a2p-messaging-the-silent-predator/
   , https://mobileecosystemforum.com/2023/01/12/artificially-inflated-traffic-the-latest-menace-in-sms/
   ; corroborating vendor tier: Ericsson white paper
   https://www.ericsson.com/en/reports-and-papers/white-papers/ait-the-root-cause-the-solution-and-the-implication-on-rcs-and-network-apis
   , plus Sinch/Infobip/Bandwidth/CybelAngel blogs (weak, directionally
   consistent).
3. **Price rises → migration toward app channels (WhatsApp Business, RCS)
   — GROUNDED.** Analysys Mason (named analyst firm, stronger tier than
   vendor blogs): third-party app A2P traffic share rising 36%→47%
   (2022→2027 forecast); SMS A2P volume still growing 2.6% CAGR vs 14% CAGR
   for app-based A2P over the same period; SMS business *spend* forecast to
   peak ~2026. Sources:
   https://www.analysysmason.com/research/content/regional-forecasts-/a2p-messaging-forecast-rdmv0/
   , https://www.analysysmason.com/research/content/articles/a2p-messaging-migration-rdvs0/
   , https://www.analysysmason.com/research/content/articles/a2p-market-growth-rdmv0/
   , https://www.telemediamagazine.com/world-telemedia-23-a2p-sms-set-to-peak-in-2026-with-whatsapp-ait-and-pricing-undermining-the-business-model/ .
4. **Aggregators oversharing/monetising subscriber PII or demographics —
   UNGROUNDED.** No regulator finding, enforcement action, or documented
   incident exists tying A2P SMS aggregators/messaging hubs to overselling
   or monetising subscriber demographic/PII data. The FTC's Dec 2024
   actions against Gravy Analytics/Venntel and Mobilewalla are real and
   well-documented but concern **location-data brokers in mobile ad-tech/
   RTB exchanges** — a different industry; citing them here would be a
   category error an operator audience would catch instantly. Sources:
   https://epic.org/ftc-takes-action-against-data-brokers-for-selling-sensitive-location-data/
   , https://cyberscoop.com/ftc-data-broker-action-gravy-analytics-venntel-mobilewalla/
   ; closest-adjacent but non-evidentiary (critique/structural writing, not
   an incident report):
   https://daidac.thecjid.org/who-gave-them-my-number-the-consent-gap-behind-africas-unsolicited-sms-pandemic/ .
5. **EU regulation — PARTLY GROUNDED.** GDPR + the ePrivacy Directive
   (2002/58/EC, in force) directly constrain what subscriber data an
   operator (as controller) may disclose without consent — real and
   relevant. NOT established: that eIDAS 2.0 (Regulation (EU) 2024/1183) or
   the EU Data Act (Regulation (EU) 2023/2854) constrain this specific use
   case — no source drew that direct line; treat as parallel context, not a
   constraint. The ePrivacy *Regulation* (as opposed to the in-force 2002/58
   Directive) remains proposed, not law — do not cite it as such.
6. **"The fall of A2P" / "A2P declined" — CONTRADICTED, the single most
   important finding of this pass.** Total A2P messaging spend is
   **growing** (~$75–90B, 4–7% forecast CAGR per Grand View Research and
   others); SMS A2P volume itself still grows ~2.6% CAGR. What is real is a
   **channel-mix shift**: SMS's *share* of business messaging erodes toward
   app channels, and SMS-specific business *spend* is forecast to peak
   around 2026 — never "A2P fell," "decayed," or "collapsed." Sources:
   https://www.grandviewresearch.com/industry-analysis/a2p-messaging-market-report
   , plus the Analysys Mason and Telemedia sources cited under #3.

**DECISION**

Two retractions follow directly from #4 and #6 above, both visible per this
repo's no-go 9 (retract, never silently correct):

- `docs/product/camara-attested-windowed-disclosure.md` §8.1 previously
  opened "A2P SMS decayed because the middle layer could see and arbitrage
  per-message value: grey routes, spam, fake DLRs, SIM farms" and closed
  "history (A2P) shows accumulated middle-layer value gets monetized
  against the ecosystem." Both fail re-verification (decline is
  contradicted by #6; the monetization claim has no incident/regulator
  finding per #4). A dated retraction note now opens §8.1, quoting both
  phrases, and the body is rewritten to the grounded version: A2P
  demonstrates a documented **mechanism** (grey routes + AIT depend on a
  hub that can see per-message value), and the PII-accumulation risk is
  reframed as **prospective/structural** ("carries the option to,"
  never "history shows it did"), not retrospective fact. The aggregator
  mechanics (blind hub, per-query billing, Mode A/Mode B behaviour,
  no-grey-route-surface, "keeps distribution/contracts/DX, loses the
  surveillance option") are design arguments, unaffected by the
  retraction, and were kept as originally written.
- A new §1.1 "Why now" was added to the same document (200–260-word target,
  landed at 266) carrying the grounded argument end to end: the project's
  stance that identity data should not become a tradeable asset; the A2P
  mechanism evidence (#1, #2); the channel-mix fact stated correctly (#3,
  #6); the prospective PII risk (#4, reframed forward-looking); the GDPR/
  ePrivacy legal floor (#5); the win-win-win argument; and the agent-driven
  "why now," over RFC 9421 with the exact floor
  `voice+data ∧ tenure ≥ 2y ∧ swapAge ≥ 90d` (postpaid optional).
- Downstream artifacts updated to carry the same grounded why without
  re-litigating it: the issue-body Description
  (`docs/product/camara-filing-issue.md`, kept under the 1800-char
  budget below the paste marker) and the long filing template's API summary
  and Scope-fit fields (`docs/product/camara-filing-template.md`) now open
  with the tradeable-asset stance and the blind-hub argument before the
  existing horizontal-profile ask and CAMARA precedents, which are
  unchanged.

**Methodological caveat, stated on purpose:** no primary GSMA or MEF
document could be fetched in this pass — every direct attempt returned 403.
The grey-route and AIT findings above therefore rest on secondary citations
(vendor blogs, one paid-analyst-attributed Businesswire item, and
search-engine summaries of MEF pages that could not be opened directly),
not on independently verified primary text. This is recorded as a known gap
in this evidence, not smoothed over.

## 2026-08-25 — OPEN DECISION from the entry below CLOSED: fold-in-versus-distinguish resolved as HYBRID, after a full read of `draft-klrc-aiagent-auth-03` raw text

**DECISION**

The prior entry (immediately
below) left this open pending that read; this entry is that read and
its verdict — see that entry for the AAIF-drop/re-home context, not
restated here.
**Method:** the draft was fetched as raw text
(https://www.ietf.org/archive/id/draft-klrc-aiagent-auth-03.txt, 1624
lines) and verified directly, not via summary.
**Verdict: HYBRID.** Write a short companion Internet-Draft that cites
`draft-klrc-aiagent-auth-03` as the WIMSE/OAuth baseline and defines
only three things: (1) an operator/carrier-attested posture-assessment
input for its §8 credential-provisioning stack — economic scarcity /
sybil resistance; (2) a document-rooted human-principal identity
assertion usable in its §10.6 Identity Assertion JWT Authorization
Grant chaining flow — cryptographic scarcity / one accountable human;
(3) the monotone floor-tightening invariant (tighten-only, closed axis
set, consent-visible widening as a distinct operation), layered onto
its existing Transaction Token mechanism rather than replacing it.
Explicitly out of scope: agent identity, credential formats, the RFC
9421 signing profile, and OAuth grant flows — already specified there;
duplicating them invites rejection.
**Two verified hooks the verdict rests on:**
1. §8 (Agent Credential Provisioning), line 478 of the raw text, names
   "operator assertions" as one of several posture-assessment signals
   and states plainly: "This document does not require any particular
   posture assessment mechanism, evidence format, or verifier
   architecture." That is a named, textually-explicit extension point
   the draft itself never populates — our single strongest piece of
   evidence, and it must be read as an open slot, not as the draft
   endorsing our approach.
2. §10.6 (Cross Domain Access / Identity Assertion JWT Authorization
   Grant) already accepts an external identity assertion (e.g. an
   OpenID Connect ID Token or SAML assertion) as the input exchanged
   for a JWT authorization grant — a second, independent slot for a
   document-rooted principal assertion to plug into.
**Verified absent** (raw-text keyword counts, case-insensitive): sybil
0, farm 0, "rate limit" 0, carrier 0, telco 0, MSISDN 0, eMRTD 0,
passport 0, KYC 0, CAMARA 0. Word-boundary "SIM" = 0 (the six
case-insensitive hits are all "similar"/"simplifies"). The single
"mobile" hit is "mobile device" in an authenticator context (line
947), not telco identity. Their security model is workload attestation
plus short-lived credentials; nothing anywhere asks what it costs to
mint another agent identity.
**Monotone floor — confirmed absent.** Their nearest analog, §10.5
Transaction Tokens, downscopes per-hop ("results in a downscoped token
... bound to a specific transaction and cannot be used ... within the
same transaction with modified transaction details") — anti-replay/
blast-radius hygiene, not a declared, closed-axis, numerically-compared,
consent-visible never-widen invariant. No "MUST NOT widen" text exists
anywhere in the draft.
**Two divergences to reconcile, recorded honestly rather than hidden:**
1. Revocation: they go FURTHER than us, not less — §11 requires
   SSF/CAEP revocation-signal infrastructure ("MUST ensure that
   revoked ... authorization is enforced without undue delay"), where
   our model relies on short expiry with no revocation infrastructure.
2. Identifier stability: their model wants an identifier that is
   stable "for the lifetime of the workload identity" for audit
   purposes; our per-service unlinkable tags want the opposite. Both
   are carried into §7 Honest limits of the IETF proposal doc, not
   silently smoothed over.
**Precision point, stated so it does not drift into a draft:** our
work is a companion to `draft-klrc-aiagent-auth-03`, NOT to RFC 9421.
RFC 9421 is a published, closed Proposed Standard (February 2024);
nothing in it is open. RFC 9421 is the mechanism both drafts use, not
the gap either fills.
**Two-slot structure (the spine of the argument):** the companion
draft defines slots, not implementations — two independent
instantiations of one abstract pattern (a scarcity-attested
principal): an operator-assertion slot (← CAMARA operator APIs,
economic scarcity) and a principal-assertion slot (← zkagent,
cryptographic scarcity). These are separate, non-competing trust
lanes per existing repo doctrine. Because the draft defines slots,
neither implementation needs to exist for the draft to stand — this is
what keeps zkagent a citation, never a dependency.
**Caveat, stated on purpose:** "operator assertions" may be
aspirational filler nobody wires up in practice; the hook is real text
in the draft, not proof anyone intends to use it that way.
Full record and section-by-section edits:
`docs/product/ietf-agent-delegation.md` §2 and new §4 (two-slot
structure), §7.

## 2026-08-25 — submission strategy shift: AAIF dropped, agent arm re-homed to IETF, no-go 12 retired, API family owner decided

**DECISION**

Four
findings, all fetched from live sources this session (§7 carries full
citations and mechanics):
1. **AAIF dropped as a submission target.** AAIF ("Agentic AI
   Foundation", Linux Foundation, since Dec 2025) runs a
   project-DONATION intake, not a standards-proposal track: it demands
   evidence of production deployment in ≥2 organizations, ≥2 core
   maintainers from different organizations plus ≥10 contributors, and a
   signed Contribution Agreement handing project trademarks/accounts to
   the Foundation. This author is a solo independent with a
   single-author PoC — roughly 8 of ~14 required fields cannot be filled
   honestly. The Identity & Trust WG's topic still fits; the door was
   wrong, not the idea. The prior "AAIF grounded 2026-08-15" note (§7)
   is corrected in place, not deleted — it named the right URLs and
   stage mechanics but the wrong kind of process.
2. **Agent/delegation arm re-homed to IETF.** An unaffiliated individual
   can submit an Internet-Draft with no membership, sponsor, or fee —
   exactly the gates that disqualified AAIF do not exist here. Target:
   the OAuth WG's automated-agent-authorization work item. RFC 9421 is
   already published (nothing to submit to; new work cites it).
   `draft-klrc-aiagent-auth-03` is close prior art (WIMSE/SPIFFE + RFC
   9421 + OAuth 2.0 delegation, six industry co-authors) but contains no
   SIM/carrier/telco/passport content — our two differentiators (SIM-
   anchored economic scarcity; document-rooted human principal) survive
   unclaimed. I-D cutoff for IETF 127: 2 Nov 2026 23:59 UTC; Hackathon
   14–15 Nov 2026 (free, non-members welcome); meeting 14–20 Nov 2026,
   San Francisco. Registration fee unverified — left unstated.
3. **No-go 12 retired.** "No APIBacklog PR before supporters" was
   verified FALSE as a CAMARA requirement — the template's own
   Supporters field is filled by the Working Group during evaluation,
   downstream of filing. It was the author's own risk-management
   judgement, not a process fact, and is retracted visibly per no-go 9's
   own rule (§5, item 12). **User decision: file first, network later.**
4. **API family owner = Cairenes Solutions (user decision).** The
   template's "API family owner" field requires "Company submitting the
   API proposal" and no precedent was found for a wholly unaffiliated
   submitter; the user's own company fills that field. Open practical
   item: no email address yet exists at that company's domain, and a
   contact email is required at submission — a personal address is
   workable but a domain address reads better on a first filing. D2 is
   already ~90% complete against the template; the outstanding gaps are
   the proposal-owner declaration confirmation and this now-resolved
   API-family-owner value.
**OPEN DECISION (not settled by this entry):** fold our agent/delegation
work in as an extension of `draft-klrc-aiagent-auth-03` versus write a
distinguishing draft — pending a full read of that draft. **OPEN
ACTION, scoped as a separate job:** `docs/archive/aaif-agent-auth.md`
still targets the AAIF Identity & Trust WG in its text and needs
re-homing onto the IETF track; not touched by this entry. Gate ladder
(§2), no-go list (§5), sequence (§6) and process facts (§7) updated to
match. Full record: this entry; sources cited in §7.

## 2026-08-18 — Full user validation run at `4446517`/`c921508`: BOTH gates MET, first time at the same commit

**EVIDENCE**
The user ran the full validation suite on their own machine at code commit
`4446517` (docs commit `c921508`), log timestamped 08:16. Every suite clean:
zero `FAIL` lines, zero `TypeError`, zero `Error:` lines in the entire log.
Verified by the main session by reading the log directly:

```
m1-check.mjs            RESULT: 20/20
m2-check.mjs            RESULT: 10/10
m3-check.mjs            RESULT: 26/26
m4-check.mjs            RESULT: 40/40
m5-check.mjs            RESULT: 60/60
m6-check.mjs            RESULT: 46/46
demo.mjs (mock)         RESULT: 33/33
demo.mjs --backend orange   RESULT: 33/33   (live, real Orange Playground)
m5-check-live.mjs           RESULT: 19/19   (live, real Orange Playground)
```

Every count above is user-run, not agent-run.

**Consequence: both gates are now MET at `4446517`.** G1 (M1–M4 + M6 all
user-validated) is MET at the current counts (20/10/26/40/46). G2 (M5
user-validated live) is MET on both legs — offline 60/60 and live 19/19.
This is the first time in this project both gates have been met at the same
commit, on a tree that had already been through two `/code-review` rounds
(recorded in the two entries directly below) with every fix
mutation-proven.

**Scope of this record, stated per this repo's own rule:** it covers
`4446517` (code) / `c921508` (docs) and nothing later. A future change to
any file either gate's validation depends on re-opens that gate, the same
way the two rounds below did to the `3276ed0` record.

## 2026-08-18 — Second `/code-review medium --fix` round: cross-requester sealing fixed, m6 45→46 — G1 AND G2 were PENDING, at `4446517`, until the full user run above

**EVIDENCE**
A second code-review round on the round-1 tree (`c15fcc0`) found the
operator sealing EVERY signed refusal AND every answer to a hardcoded
`keys.rpEnc.publicKey`, instead of the envelope key of the issuer that step
3/4 had just authenticated. The trust directory already carried `encPub`
for exactly this purpose and nothing in the repo read it (`grep encPub`
returned 2 hits before this fix, both writes).

**Concrete failure this closes:** with a second directory-listed requester
`rp:demo-agent-02`, B's query passes the operator's own signature check at
step 4, and the operator encrypts the answer under requester A's key
instead — A can decrypt an answer to a query it never made, and B cannot
read its own. Cross-requester disclosure between two fully authenticated
principals. This was invisible in every prior run of this demo purely
because it has only ever had one requester: the hardcoded key and the correct key
were byte-identical with one requester in the world.

**Fix (`poc/demo.mjs`, `createOperator`):** step 3 now resolves
`entry.encPub` off the directory entry for the authenticated issuer and
rejects an issuer with no `encPub` as `unknown issuer` (it cannot be sealed
to, so it is unusable as a correspondent the same way an unlisted issuer
is). The resolved `recipientEnc` is threaded as a new parameter through
`signedReject` and both `seal()` call sites (refusal path and answer path)
— every branch that used to reach `keys.rpEnc.publicKey` directly now reads
the authenticated issuer's own key instead.

**Also fixed (`spec/carrier-attestation.yaml`):** the `Predicate` schema
was the one shape in the sketch still missing `additionalProperties:
false`, while `AttestRequest`, `Floor` and the area object all already
have it, and `evaluatePredicate` genuinely enforces a closed predicate
field set in code (`poc/m4-facts-mock.mjs`, `unexpected predicate fields:
…`). The sketch left open the exact door the code closes.

**New case, mutation-proven: `m6-check.mjs` case 46 CROSS-REQUESTER
SEALING (m6 45 → 46).** `createWorld` only ever mints one requester, so no
existing case could see this defect. A new `twoRpWorld()` helper mints a
second requester B sharing A's operator key pair, with its own
`rpSig`/`rpEnc`/`rpIss`, both A and B listed in the same directory. The
case asserts BOTH directions and BOTH reply kinds, because asserting only
"B can read it" would still pass a fix that seals to a key both A and B
happen to hold: B asks a question that is answered, and opens that answer
with its own key; B asks a question that is refused (below the published
floor — the original defect covered `signedReject` too, not only
answers), and opens that signed refusal with its own key; A attempts to
open both replies with A's own key and gets `reason='undecryptable'` on
both.

Reverting the sealing fix alone, with the new case left in place, was run
and observed directly:

```
FAIL 46 CROSS-REQUESTER SEALING: … answer-for-A=opened, refusal-for-A=opened
RESULT: 45/46
EXIT:1
```

Cases 1–45 are unaffected by the revert, isolating case 46 to exactly this
defect. **The fix shipped with NO test able to catch it until this case
existed** — every one of the six existing suites (m1–m6, demo mock) scored
identically with the fix present or reverted, because a single-requester world
structurally cannot exercise cross-requester sealing. This is the THIRD fix
in this project's history to land with no net at the time it shipped
(after m3-floor's hostile-key bound, closed by m3 case 26, and m5's
`getFacts` re-validation, closed by m5 case 60) — recorded here as a
finding about the suite's own blind spots, not only about the code.

**Skipped, recorded rather than dropped:**

1. `poc/m5-facts-orange.mjs` — `roaming` and `reachability` are STILL read
   unconditionally on every `getFacts` call, so a `numberMatch` or
   `presentIn` query still makes two extra billed live calls about the
   subscriber nobody asked about. Not a regression (both were always
   unconditional), but the same class the SIM/device swap axes were just
   fixed for in round 1, and it works against the proposal's own argument
   that an operator should not hold facts nobody asked for. Conditioning
   them needs a new `factQuery` signal for predicates carrying no query
   value — a design change, recorded as an OPEN item in `prd.md` §9 for
   the user to decide, not as a defect.
2. `poc/demo.mjs`'s `setFrames` array includes `r6b`, produced after the
   story is re-scripted to `DEVICE_FLIPPED_DAYS_AGO = 4`, but scanned
   against `NEEDLES`, which spells the 211-day instant — so that frame's
   device-axis scan structurally cannot red. Not fixable the obvious way:
   single-digit spellings would collide with `exp` on every clean run,
   which is the measured reason 3-digit counts were chosen in the first
   place. Recorded as an honest stated limit.
3. `poc/demo.mjs`'s pre-seal answer-size guard (~line 573) compares
   against the module constant `OAEP_CAPACITY` (446, the RSA-4096 value)
   while `seal()` itself derives capacity from the actual recipient key.
   Correct today because `generateEnvelopeKeys()` is fixed at 4096, but
   more reachable now that the recipient key comes from the directory
   rather than a single fixed pair. Fixing it properly needs a capacity
   helper exported from M2 — M2's call, not this round's. Recorded as a
   stated limit.

Also worth recording honestly: `/security` ran on this exact code earlier
in the session and returned clean — it did NOT catch the cross-requester
sealing defect. A clean security pass is not proof.

**Verified green independently by exit code** on the fixed tree: m1
20/20, m2 10/10, m3 26/26, m4 40/40, m5 60/60, **m6 46/46**, demo(mock)
33/33.

**Consequence for both gates — do not round this up.** This round changed
`poc/demo.mjs` again — one of the exact two files the last user
validation (tip `3276ed0`) was run against. Per this repo's own rule, a
user record covers only the tree it was run on, and the tree has now
moved THREE times since (`9b04854`, `c15fcc0`, and now `4446517`):

- **G1 (M1–M4 + M6 all user-validated) remains PENDING.** It was already
  PENDING before this round.
- **G2 (M5 user-validated live) remains PENDING.** `poc/m5-facts-orange.mjs`
  was not touched this round, but `poc/demo.mjs` was, and G2's own
  definition includes `node poc/demo.mjs --backend orange`.
- m6's count moved again this round (45 → 46, on top of round 1's m3/m5
  moves) — no maintainer record exists for 46 at any tip.

See `CHANGELOG.md` (Unreleased) for the same round in changelog form, and
commit `4446517` for the full diff-level record.

## 2026-08-18 — `/code-review medium --fix` round + `/security`: 6 fixes, 1 user-approved behaviour change, m3 25→26, m5 58→60 — G1 AND G2 BOTH RE-OPENED (PENDING) at `9b04854`

**EVIDENCE**
A code-review round on the six live-touching files (`poc/demo.mjs`,
`poc/m3-check.mjs`, `poc/m3-floor.mjs`, `poc/m5-check.mjs`,
`poc/m5-facts-orange.mjs`, `spec/carrier-attestation.yaml`) found 7 issues
and fixed 6:

1. `m3-floor.mjs` — an unknown floor field name reached the refusal reason
   RAW; a key containing a newline/NUL forged a fake log line. Bounded to 40
   chars printable ASCII (`fieldName()`), same rule as M6's request-field
   check and M4's `describeKey`.
2. `demo.mjs` — the "effective floor is the tightened one" assertion
   recomputed `checkFloor` locally beside the round trip instead of reading
   the operator's own return, so it passed identically for an operator that
   computed the effective floor and discarded it. `handle()` now returns
   `effectiveFloor` (operator-side only, never onto the wire) and the
   assertion reads it off that return.
3. `m5-facts-orange.mjs` — `getFacts` re-validated `thresholdMs` but trusted
   `q.area`/`q.claimedName` verbatim; a caller bypassing `factQuery` could
   push a malformed area or a 50,041-char name straight to a live metered
   operator call. Both are now re-validated on the read path.
4. `demo.mjs` — the requester registered a pending nonce BEFORE `seal()`, leaking
   one permanently-unconsumable store entry per oversize-retry. Seal first,
   register after.
5. `demo.mjs` — `verifyResponse` with `skipNonceStore` and no
   `fallbackPredicate` threw a bare `TypeError` out of a function contracted
   to "untrusted input gets a verdict, never a throw". Now returns the
   verdict.
6. `spec/carrier-attestation.yaml` — documentation only: stated the
   deliberate divergence where `additionalProperties:false` omits `number`
   (the sketch models the 3-legged shape; the PoC's `number` stands in for
   token-derived identity) instead of leaving it as an unstated trap.

**Finding 7, escalated and USER-APPROVED as a behaviour change:**
`m5-facts-orange.mjs` read the SIM-swap axis unconditionally, so a
`reachable`/`roamingIn`/`presentIn`/`numberMatch` question — none of which
carry a SIM threshold — still made a metered `/retrieve-date` call and
pulled a raw SIM-swap date into the operator's fact set for a question
nobody asked. Now conditional, matching the existing device-axis pattern.
Reasoning (the user's stated basis): a reference operator holding a raw
date it was never asked for undercuts the CAMARA proposal's own argument
that `/check` leaves no raw value operator-side to leak in the first place.

That change broke 7 pre-existing pinned cases (m5 10, 11, 12, 14, 15, 27,
49), which had relied on the unconditional SIM read for their setup. They
were REPAIRED, not weakened: an explicit SIM-question fixture (`SIM_Q`)
threads a real SIM question through each so every assertion still exercises
what it did before; case 49's control now asserts zero sim-swap calls when
no threshold is named.

Three new cases, each mutation-proven RED when its fix is reverted:
`m3-check` case 26 (hostile floor key `"a\nFAKE LOG LINE b"`; reverted
renders the raw control char, 25/26), `m5-check` case 59 (non-SIM question
→ 0 sim-swap calls, SIM question → exactly 1; reverted, 57/59), and
`m5-check` case 60 (malformed area + 50,041-char name never reach the wire;
reverted, the suite crashes on an attempted outbound call). Two coverage
gaps this surfaced and closed: before cases 26/60, `m3-check` scored 25/25
and `m5-check` scored 58/58 whether fixes 1 and 3 were present OR
reverted — real fixes with no net under them.

**Counts moved: m3 25 → 26, m5 58 → 60.** Independently re-verified by exit
code, agent-run: m1 20/20, m2 10/10, m3 26/26, m4 40/40, m5 60/60, m6 45/45,
demo(mock) 33/33.

`/security` was re-run across the round for the first time (it had not run
before this): clean. No new findings; fixes 1/3/4/5 above each close a real
class (log-line forging, unbounded outbound request, unbounded store
growth, uncontracted throw). Nothing Critical/High.

**Consequence for both gates — do not round this up.** This round changed
`poc/demo.mjs` and `poc/m5-facts-orange.mjs`, which are exactly the files
the two prior user-run gates (G1, G2) were validated against at tip
`3276ed0`. Per this repo's own rule, a user record covers only the tree it
was run on. This tree is a different tree (`9b04854`), with different code
on the live paths and different counts on m3/m5. So:

- **G1 (M1–M4 + M6 all user-validated) is PENDING again.** It was already
  PENDING at `3276ed0` (M1/M3/M4 offline counts were agent-run there too).
- **G2 (M5 user-validated live) is PENDING again**, even though it was MET
  at `3276ed0` — the tree that met it no longer matches HEAD, because
  `m5-facts-orange.mjs` (the file the live check exercises) changed under
  it.
- The user's `3276ed0` records for M1 (20/20), M2 (10/10), M4 (40/40), M6
  (45/45) — and the demo mock 33/33 — do NOT transfer forward either, even
  where their counts are unchanged, because the tree changed under all of
  them (`poc/demo.mjs` moved; a shared module change can affect a suite that
  imports it even when that suite's own file didn't move). All six modules
  plus the demo need a fresh user run at `9b04854` (or later) to close G1
  and G2.

See `CHANGELOG.md` (Unreleased) for the same round in changelog form, and
the commit `9b04854` for the full diff-level record.

## 2026-08-18 — LIVE-CONFIRMED at `3276ed0`: `demo.mjs --backend orange` 33/33 AND `m5-check-live.mjs` 19/19 — gate G2's M5 leg is USER-VALIDATED again

**EVIDENCE**
The user ran, on their own machine, live against the Orange Playground, at
tip `3276ed0`:

```
node poc/demo.mjs --backend orange
RESULT: 33/33
```

This confirms the fix in the entry directly below: the vacuous leaky-operator
control now reds the leak for real on the live backend, not just in the
offline mutation-proof.

A second live run, timestamped `2026-08-18T00:00:56.098Z` (POSTDATES
`19b2644`, which last touched `poc/m5-check-live.mjs` and
`poc/m5-facts-orange.mjs`):

```
ORANGE_BASIC_AUTH=... node poc/m5-check-live.mjs
RESULT: 19/19
```

All 19 passed, including the quota check (start=1, end=1 of 10, cleanup
DELETE status=204). Because this run postdates `19b2644`, it settles the
question the entry below left open: **gate G2's M5 leg is USER-VALIDATED at
`3276ed0`**, not merely at some earlier, possibly-stale tree. Both counts
above are USER-RUN, not agent-run.

Worth noting on its own — live corroboration, not a new finding — is case 6
of that run, verbatim:

```
PASS 6 LIVE SURFACE CHOICE: /check under the cap, /retrieve-date above it: expected OK, got OK — reason expected 'ok', got 'ok' (match=true); P90D → check maxAge=2160h → true; P365D → retrieve-date maxAge=null → false=true
```

This is exactly the cap boundary the `LEAK_PREDICATE` fix below depends on
(P90D routes to `/check`, which holds no raw date to leak; P365D routes to
`/retrieve-date`, which does), now measured live on the wire rather than
inferred from `m5-facts-orange.mjs`'s recorded cap.

Also this session, the offline suites were re-run at the same tip by exit
code (AGENT-RUN, not user-run, unchanged counts): `m1` 20/20, `m2` 10/10,
`m3` 25/25, `m4` 40/40, `m5` 58/58, `m6` 45/45, `demo --backend mock` 33/33 —
all exit 0.

---

## 2026-08-18 — user ran the FULL validation suite on their own machine against the CURRENT uncommitted tree (the tree the entries below describe): every suite clean, zero `FAIL`, zero `TypeError`, zero `Error:` lines in either log. BOTH GATES MET on this tree

**DECISION**

The main
session verified with `find poc -newer` that no `.mjs` file changed
after the run, so this record covers exactly this tree and nothing
later. Offline (user-run, by exit code, all exit 0): `m1-check.mjs`
20/20, `m2-check.mjs` 10/10, `m3-check.mjs` 26/26, `m4-check.mjs` 42/42,
`m5-check.mjs` 67/67, `m6-check.mjs` 47/47, `demo.mjs` (mock) 35/35.
Live (user-run, real Orange Network APIs Playground, injected clock
`2026-08-18T19:24:42.422Z`, quota 1 of 10 custom slots in use at start
AND at end — no slot leaked, all exit 0): `m5-check-live.mjs` 20/20,
`demo.mjs --backend orange` 35/35 — every count user-run, none
agent-run. G1 (M1–M4 + M6 user-validated) is MET at
20/10/26/42/47 plus `demo.mjs` (mock) 35/35. G2 (M5 user-validated live)
is MET on both legs (offline 67/67, live 20/20). **The headline:**
`m5-check-live.mjs` case 20 — written blind in this session and never
executed until this run — PASSED live with `sim-swap calls=1,
device-roaming-status calls=0, device-reachability-status calls=0`. That
is the FIRST live evidence for the call-count saving that motivated this
whole round; until now the saving was proven only OFFLINE against an
injected transport, recorded at `bb0b52f` as a known open item. **That
open item is now CLOSED by measurement, not by argument.** Of the five
open items recorded at `bb0b52f`: **CLOSED** — the saving proven live
(above); case 42's source-text search replaced by a shape-based regex;
`m6-check.mjs` case 47 pinning conditional reads through the full
composed path; `m5-check.mjs` catching a wrong axes mapping (`ROAM_Q`/
`REACH_Q` built via `factQuery`); the `demo.mjs` pre-seal guard deriving
capacity from the recipient key with its own persisted case; the `r6b`
scan frame now able to genuinely red. **NEW STATED LIMIT, kept visible
on purpose, not softened:** the raw-value leak scan now drops needles
shorter than `PLAIN_MIN_NEEDLE = 2`, so a value whose every spelling is
under 2 characters cannot be leak-tested by this scan at all. **STILL
OPEN:** `poc/m5-check.mjs` case 67 reddens under mutation via an
uncaught 404 escaping to the wire rather than by its own assertion
firing — a genuine red, but a scruffier proof than the others; recorded
as a known weakness, not overstated as clean. Per this repo's own rule,
this record covers this tree ONLY — any later change to a file either
gate covers re-opens the relevant gate, commit or no commit. Full
record: `CHANGELOG.md`, Unreleased (now `0.5.0`).

**Provenance note (2026-08-24 re-verification round):** `poc/demo.mjs`
was edited after this record was made — a retracted-claim wording fix
to one code comment (~line 634) and one printed-output block (~line
1495), no logic change. It re-runs green at 35/35, exit 0, but that
re-run is AGENT-RUN, at this later tree. The user-validated 35/35
record above stands exactly as written, for the tree it was run
against (`d85d3cf` / v0.5.0), and does NOT transfer forward to the
post-2026-08-24 tree. Every other `35/35` figure in this document
(below and at line ~771) describes its own dated tree the same way and
is unaffected by this note.

## 2026-08-18 — `/code-review medium --fix` round on the fix round below (agent-run, NOT user-validated — G1 and G2 stay RE-OPENED/PENDING at the new counts)

**DECISION**

Two DRY consolidations, both
mutation-proved: (1) `poc/m5-facts-orange.mjs`'s six hand-copied axis
re-checks consolidated into one `asked(key)` helper — mutation-proved
(forcing it to always return `true` reds both `m5-check.mjs` and
`m6-check.mjs`; restored → both green); (2) `poc/demo.mjs`'s
byte-identical `plainNeedles`/`opaqueNeedles` filters consolidated into
one `atLeast(min)` factory. Consolidation (2) was NOT independently
pinned by any existing case at review time — nothing reds if `atLeast`'s
comparison flips — so per the coordinator's rule ("if it cannot be broken
into a red, it needs a case too") two coverage gaps were closed with new
cases rather than left unpinned:
**`m5-check.mjs` case 67** — the axis-signal gate must require the
signal to be EXACTLY `true`, not merely truthy. Found missing by
mutation: relaxing `asked` to `hasOwn(q,key)` alone left the whole suite
green (66/66). Case 67 sends `needSim:1`, `needDevice:'yes'`,
`needRoaming:{}`, `needReachability:1`, `needLocation:'yes'`,
`needKyc:{}` against otherwise well-formed values and asserts zero live
calls and an absent axis on all six. **`m5-check.mjs` moves 66 → 67.**
Mutation-proved: reverting `asked` to `hasOwn(q,key)` alone reds it
(exit 1, an uncaught `location-verification` 404 surfaces because the
gate let a non-`true` signal through); restored → 67/67, exit 0,
`m5-facts-orange.mjs` byte-identical (md5) to pre-mutation.
**`demo.mjs` new case** — pins the EXACT set `PLAIN_MIN_NEEDLE` drops
(`droppedPlain = RAW_NEEDLES.filter(n => n.length < PLAIN_MIN_NEEDLE)`
asserted `=== ['4']`, the single documented drop), not merely a count —
a count-only check would pass identically if a different needle had
dropped. **`demo.mjs` moves 34 → 35.** Mutation-proved twice: raising
`PLAIN_MIN_NEEDLE` to 3 reds it (34/35, exit 1; dropped set becomes
`["4","FR","97"]` — the country code and a score needle silently
falling out); restored → green. Separately, this same new case also
proved consolidation (2) load-bearing: flipping `atLeast`'s `>=` to `>`
reds `demo.mjs` (34/35, exit 1) via the same assertion; restored →
green, md5-identical to pre-mutation.
Full offline suite by exit code, before and after this round: m1 20/20,
m2 10/10, m3 26/26, m4 42/42, **m5 66/66 → 67/67**, m6 47/47,
**demo(mock) 34/34 → 35/35** — all exit 0. `m5-check-live.mjs` case 20
stays UNRUN this round too — no credentials, no live Orange legs. No
existing assertion was weakened or deleted; `m6-check.mjs` case 40's
`plain()` guard untouched. Full record: `CHANGELOG.md`, Unreleased.
(SUPERSEDED — see the top entry above: the user's full run on this exact
tree subsequently MET both gates at these counts, including case 20
live.)

## 2026-08-18 — fix round on the five open items recorded at `bb0b52f`, now COMPLETE (agent-run, NOT yet user-validated — G1 and G2 stay RE-OPENED/PENDING)

**DECISION**

All six agreed fixes, in two passes (the
second after a coordinator decision on items 5 and 6):
(1) live call-count proof for the axis-signal reduction — `m5-check-
live.mjs` case 20 added, asserting a `simSwapAge` question calls
`sim-swap` and never roaming/reachability; WRITTEN, NOT RUN (no live
credential this session — stays unrun, per instruction, no live Orange
legs this round);
(2) `m4-check.mjs` case 42's fixture now locates the `reachable` entry and
its `axes` sub-field by SHAPE (regex) instead of the verbatim literal —
proved both ways: reverting the real guard to bare `spec.axes` still reds
(41/42); the behaviourally-identical `Array.isArray` rewrite still stays
green (42/42);
(3) `m6-check.mjs` case 47 added — a `simSwapAge` question through the
FULL composed path (same injected-Orange-transport rig as case 22) never
calls roaming/reachability; proved by forcing the `needRoaming` gate open
(46/47 red, restore → 47/47 green);
(4) `m5-check.mjs`'s `ROAM_Q`/`REACH_Q` now built via `factQuery` on the
real predicates instead of hand-written literals — proved: flipping
`roamingIn`'s `axes` mapping now reds BOTH `m4-check.mjs` (41/42) and
`m5-check.mjs` (61/66), closing the gap where only `m4-check.mjs` caught
it;
(5) `poc/demo.mjs`'s pre-seal capacity guard now derives capacity from the
actual recipient key (`recipientEnc.asymmetricKeyDetails.modulusLength`),
matching what `seal()` in `m2-envelope.mjs` already derives, instead of
comparing against the `OAEP_CAPACITY` demo constant — `m2-envelope.mjs`'s
own crypto needed no change. A PERSISTED regression case was added to
`runDemo()` (RSA-3072 recipient, real cap 318 B, gets a graceful signed
refusal instead of an uncaught throw) — **`demo.mjs` moves 33 → 34 cases:
agent-run only, NOT user-validated at this new count.** Mutation-proved on
the persisted case: guard reverted to the constant → the same scenario
throws uncaught and ABORTS THE RUN (exit 1); restored → 34/34, exit 0. The
throwaway `/tmp` repro script used before the persisted case existed has
been deleted — it did not count as coverage.
(6) `rawNeedles()` gained a `deviceFlippedDaysAgo` parameter so the `r6b`
frame's own re-scripted value has spellings in the scan inventory. Adding
them first reds the suite (`demo.mjs` 29/33, `m6-check.mjs` 45/47) and was
escalated rather than fixed by trimming the needle set. Audited before
being believed a leak: every failing hit was exactly the single character
`"4"` — including the FIRST assertion in `runDemo()`, whose frame is
scanned BEFORE the device-flip scenario runs, making it structurally
impossible to carry that value. Confirmed independently (by the
coordinating session too) as a harness confound, not a leak. **Resolved:
a `PLAIN_MIN_NEEDLE = 2` cutoff (new `plainNeedles()` helper beside the
existing `opaqueNeedles()`/`OPAQUE_MIN_NEEDLE = 8`) drops bare
single-character needles from the plaintext scan while keeping every
2+-character needle already proven safe across this suite's run history
(`FR`, kept deliberately per this file's own comment; `137`/`211`).**
Justified separately from `OPAQUE_MIN_NEEDLE`: 8 is measured against
RANDOM bytes/base64 where even a short needle is rare; this scan runs
against STRUCTURED JSON text where a bare digit is common (an `exp`
timestamp alone makes a 1-character digit needle near-certain to
collide) but a 2+-character token is not. **Honest limit, stated
plainly: a value whose EVERY spelling is shorter than 2 characters
cannot be leak-tested by this scan.** `DEVICE_FLIPPED_DAYS_AGO`'s longer
spellings (`345600000`, its ISO instant, its date) were already in the
inventory and remain fully leak-testable — only its bare `"4"` spelling
is dropped. PROVED the frame can still genuinely fail: temporarily made
`r6b`'s answer carry `facts.deviceSwapAgeMs` (reusing the existing
`leakRaw` control) — scan reds (exit 1, hits include `"345600000"`);
reverted — green again (exit 0). Full offline suite by exit code: BEFORE
this whole round — m1 20/20, m2 10/10, m3 26/26, m4 42/42, m5 66/66,
m6 46/46, demo(mock) 33/33 (all green). AFTER both passes — m1 20/20,
m2 10/10, m3 26/26, m4 42/42, m5 66/66, m6 47/47, demo(mock) 34/34 —
**all exit 0.** No case outside what each fix names was touched; no
existing assertion was weakened or deleted. Full record: `CHANGELOG.md`,
Unreleased.
(SUPERSEDED — see the top entry above: the user's full run on the
current uncommitted tree subsequently MET both gates.)

## 2026-08-18 — user ran the FULL validation suite on their own machine against the CURRENT uncommitted working tree (this record applies to that PRIOR tree at `bb0b52f` only — it does NOT carry forward to the fix round in the entry above, which changed executable code both gates cover): every suite clean, zero `FAIL`, zero `TypeError`, zero `Error:` lines in either log. BOTH gates MET on this tree

**DECISION**

Offline (user-run, by exit code, all exit 0):
`m1-check.mjs` 20/20, `m2-check.mjs` 10/10, `m3-check.mjs` 26/26,
`m4-check.mjs` 42/42, `m5-check.mjs` 66/66, `m6-check.mjs` 46/46,
`demo.mjs` (mock backend) 33/33. Live (user-run, real Orange Network APIs
Playground, injected clock `2026-08-18T16:25:49.263Z`, quota 1 of 10
custom slots in use at start, all exit 0): `m5-check-live.mjs` 19/19,
`demo.mjs --backend orange` 33/33 — every count user-run, none agent-run.
G1 (M1–M4 + M6 user-validated) is MET at 20/10/26/42/46 plus `demo.mjs`
(mock) 33/33. G2 (M5 user-validated live) is MET on both legs (offline
66/66, live 19/19). Notably, `m5-check-live.mjs` had two cases edited
this session and had never been executed until this run — it passed
19/19 on its first ever execution against the real Playground. The first
attempt at the live legs exited 2 (missing `ORANGE_BASIC_AUTH`) and was
correctly NOT a pass — the successful re-run above is the one that
counts. **This record covers the uncommitted working tree it was run
against ONLY**: per this repo's own rule, a user validation covers only
the exact tree it ran at (commit or no commit), and any later change to
a file either gate covers re-opens that gate. Two known open items
surfaced by this round, not yet fixed, recorded not dropped: (1) the
call-count saving that motivated the axis-signal unification (the two
entries below) is proven only OFFLINE (injected transport) — no live
case asserts it; (2) `m6-check.mjs` gives no signal on the
roaming/reachability-gating change — it stayed 46/46 before and after;
only `m4-check.mjs` catches a wrong `axes` mapping (flipping `roamingIn`
to `['reachability']` left `m5-check.mjs` fully green at 63/63, measured
before this round's 66/66 count). Also still open, pre-existing and
unaffected by this round: `poc/m4-check.mjs` case 42 searches the source
for the literal `", axes: ['reachability']"` to build its fixture — same
brittleness class as the guard-text search already removed elsewhere
(see the entry directly below), now aimed at the predicate table
instead; `poc/m2-envelope.mjs:26` hardcodes `OAEP_CAPACITY = 446` rather
than deriving it from the recipient key; and the `r6b` scan frame in
`poc/demo.mjs` structurally cannot red because `rawNeedles` is built
from `DEVICE_SWAPPED_DAYS_AGO` while `r6b` answers about
`DEVICE_FLIPPED_DAYS_AGO`, so the value it could leak is not in the
needle inventory. Full record: `CHANGELOG.md`, Unreleased.

## 2026-08-18 — fixes `m4-check.mjs` case 42 itself: it pinned the guard's SPELLING, not its behaviour (agent-run, not yet user-validated)

**DECISION**


Case 42 (added by the entry directly below) originally searched the real
`m4-facts-mock.mjs` source for the exact literal `'spec.axes ?? []'` and
threw a "fixture assumption broken" error if that string was absent —
which meant the case could only pass under one specific spelling of the
guard. Proven wrong by direct measurement: replacing the guard with the
behaviourally identical `Array.isArray(spec.axes) ? spec.axes : []` (same
fail-closed outcome, same "no axes field never throws" contract) made
`m4-check.mjs` go RED (41/42, exit 1) on a refactor that broke nothing —
the textbook "tests mirror implementation, fails for the wrong reason"
anti-pattern (`.claude/remember/AGENT_RULES.md`). Fixed by keeping the
behavioural half of the case (build a source variant of the real file with
one predicate's `axes` field stripped; assert `factQuery` on that predicate
returns `{}` without throwing) and replacing the verbatim guard-text search
with a shape-based one: the negative-control variant now locates the
`for (const axis of ...) {` loop header by its syntactic shape and replaces
it with the bare, unguarded `spec.axes`, independent of how the guard is
currently spelled. Re-proven, all by exit code: revert the real guard to
bare `spec.axes` → `m4-check.mjs` RED (41/42, exit 1); restore → GREEN
(42/42, exit 0); swap the real guard to the `Array.isArray` spelling →
STAYS GREEN (42/42, exit 0 — the fix's whole point, where the unfixed case
went red); restore the original spelling → GREEN again (42/42, exit 0).
Full offline suite re-verified green by exit code after restoring the
original file: m1 20/20, m2 10/10, m3 26/26, m4 42/42, m5 66/66, m6 46/46,
demo(mock) 33/33. No case other than 42 was touched. **G1 and G2 stay
PENDING** — this changes executable test code covered by both gates and
has not been run by the user at this commit. (SUPERSEDED — see the top
entry above: the user's full run on the uncommitted tree subsequently
MET both gates.)

## 2026-08-18 — FINISHES the axis-signal unification the prior entry started (agent-run, not yet user-validated): all SIX operator axes now gate on `PREDICATES.axes`/`needXxx`, closing the two the prior round left on the old per-axis pattern

**DECISION**

The prior entry moved `roaming`/`reachability` onto
the `needRoaming`/`needReachability` signal but left SIM/device gated on
`hasOwn(q, thresholdKey)` and location/KYC gated on value-presence
(`q.area`/`q.claimedName`) — two live sources of truth for the same
question, which is exactly what `axes` was supposed to remove. Now
`poc/m5-facts-orange.mjs` gates all four on `needSim`/`needDevice`/
`needLocation`/`needKyc === true`, re-checked the same way the other two
already were. `readSwapAxis` gained an explicit fail-closed guard —
`!Number.isSafeInteger(thresholdMs) || thresholdMs <= 0` → no read on
either surface — needed because moving the gate off the threshold key
means the function is now reachable with `needSim: true` and no valid
threshold at all; before this guard a present-but-invalid threshold fell
into the `/retrieve-date` branch (a raw-date read for an unvalidated
window) instead of being refused. Location/KYC keep their existing value
validation ALONGSIDE the new signal check — the signal decides whether to
read, the value still decides what to send. `m5-check.mjs` grew from
63 → 66: every hand-built query literal that exercises SIM/device/
location/KYC now carries the matching `needXxx: true`; new case 64 pins
the threshold fail-closed guard, new case 65 pins the location/KYC
fail-closed outcome on an absent value (case 60 itself updated to carry
the signal so it keeps testing value re-validation rather than going
vacuous under the new gate), and new case 66 is the direct negative for
the unification — a well-formed value with the `needXxx` flag omitted now
makes zero calls on all four axes. Also closes a separate, pre-existing
gap: the earlier round's `spec.axes ?? []` guard had no test able to
detect its own absence (reverting it left every offline suite green,
since no current `PREDICATES` entry lacks `axes`) — new `m4-check.mjs`
case 42 dynamically imports a variant of the real source with one entry's
`axes` field stripped, proving `factQuery` tolerates it, and a second
variant with the guard also stripped, proving that one throws
(`m4-check.mjs` 41 → 42). Every changed/added case mutation-proven
(revert → red, exit 1 → restore → green) against the real files. Verified
green by exit code: m1 20/20, m2 10/10, m3 26/26, **m4 42/42**,
**m5 66/66**, m6 46/46, demo(mock) 33/33 — all agent-run offline;
`m5-check-live.mjs` was NOT run this round (no live credentials in this
session) — it needed no code change, since every query it builds already
goes through `factQuery`, the real seam, rather than a hand-built literal.
**G1 and G2 stay PENDING**: this changes executable code covered by both
gates and has not been run by the user at this commit. Full record:
`CHANGELOG.md`, Unreleased. (SUPERSEDED — see the top entry above: the
user's full run on the uncommitted tree subsequently MET both gates.)

## 2026-08-18 — CLOSES the `roaming`/`reachability` unconditional-read open design item (agent-run, not yet user-validated): both axes are now conditional on `getFacts`, gated on a `factQuery`-carried `needRoaming`/ `needReachability` signal — the same pattern the SIM/device axes already used

**DECISION**

`poc/m4-facts-mock.mjs`'s `PREDICATES` table gains a single `axes`
field per predicate (the one place the predicate → operator-axis mapping
lives); `factQuery` emits the axis as a flat top-level boolean ONLY when the
predicate's own value validated (a malformed/unknown predicate still yields
`{}`, unchanged — case 40's `plain()` guard in `m6-check.mjs` is untouched).
`poc/m5-facts-orange.mjs` gates the two live reads on the signal, re-checked
`=== true` (this file re-validates every query field rather than trusting
the caller). 15 existing `m5-check.mjs` cases were rewired — not weakened —
to declare the axis they exercise, plus 3 new cases (61/62: read-only-when-
asked with a negative control for each axis; 63: the fail-closed chain, no
query → zero live calls → refusal, never a guessed bit) and a new
`m4-check.mjs` case 41 for the "axis signal only when the predicate's own
value validated" guard. Six mutation proofs (revert → red → restore →
green) covered both clusters (the generic auth/redaction cases and the
roaming/reachability behaviour cases) plus the core `factQuery` gating
logic. Verified green by exit code: m1 20/20, m2 10/10, m3 26/26,
**m4 41/41**, **m5 63/63**, m6 46/46, demo(mock) 33/33 — all agent-run
offline; `m5-check-live.mjs` (updated for the new contract, cases 17/18)
and `demo.mjs --backend orange` were NOT run this round (no live
credentials in this session). **G1 and G2 are RE-OPENED (PENDING)**:
executable code covered by both gates changed since the full user run at
`4446517` recorded directly below, and per this repo's own rule that
record covers only its own commit — the user has not run this change.
Full record: `CHANGELOG.md`, Unreleased.

## 2026-08-18 — user ran the FULL validation suite on their own machine at `4446517`/`c921508`, log timestamped 08:16: every suite clean, zero `FAIL`, zero `TypeError`, zero `Error:` lines in the entire log. BOTH gates MET at `4446517`, for the first time at the same commit

**DECISION**


`m1-check.mjs` 20/20, `m2-check.mjs` 10/10, `m3-check.mjs` 26/26,
`m4-check.mjs` 40/40, `m5-check.mjs` 60/60, `m6-check.mjs` 46/46,
`demo.mjs` (mock) 33/33, `demo.mjs --backend orange` (live, real Orange
Playground) 33/33, `m5-check-live.mjs` (live, real Orange Playground)
19/19 — verified directly against the user's log by the main session.
Every count is user-run; none is agent-run. G1 (M1–M4 + M6 all
user-validated) is MET at the current counts (20/10/26/40/46). G2 (M5
user-validated live) is MET on both legs (offline 60/60, live 19/19).
This is the first time both gates have been met at the same commit on a
tree that had already been through two `/code-review` rounds with every
fix mutation-proven — see the two entries directly below for what those
rounds changed. Per this repo's own rule, this record covers `4446517`
(code) / `c921508` (docs) and nothing later; a future change to any
covered file re-opens the relevant gate the same way the two rounds
below did. Full record: `findings.md`, 2026-08-18 (latest).

## 2026-08-18 — second `/code-review medium --fix` round: cross-requester sealing fixed (m6 45 → 46), spec closure — G1 and G2 were PENDING at `4446517` until the full user run above

**DECISION**

The round-1 tree (`c15fcc0`) had the
operator sealing every signed refusal AND every answer to a hardcoded
`keys.rpEnc.publicKey` instead of the envelope key of the issuer step 3/4
had just authenticated — the directory already carried `encPub` for
exactly this and nothing read it. With a second directory-listed
requester, that requester's query passes signature verification and the
operator encrypts the answer under the FIRST requester's key: cross-requester
disclosure between two authenticated principals, invisible with one requester in
the world. Fixed by resolving `entry.encPub` at step 3 and threading it as
`recipientEnc` through every seal call site; an issuer with no `encPub`
now reports `unknown issuer`. Also closed `spec/carrier-attestation.yaml`'s
`Predicate` schema to `additionalProperties: false`, matching what
`evaluatePredicate` already enforces in code. New case m6 46 CROSS-REQUESTER
SEALING (`twoRpWorld()`, both directions/both reply kinds) is
mutation-proven — reverting the fix alone gives 45/46, exit 1 — and is the
THIRD fix in this project's history to ship with no net until its own
case existed. **One item surfaced and deliberately NOT built this round:**
`m5-facts-orange.mjs`'s `roaming`/`reachability` reads are still
unconditional on every `getFacts` call (same class as the SIM/device axes
round 1 already conditioned), which needs a `factQuery`-carrying signal
for predicates with no query value — **OPEN DESIGN ITEM, awaiting the
user's decision**, not a defect. Two further items recorded as stated
limits (the `r6b` scan frame structurally cannot red against `NEEDLES`;
the pre-seal size guard uses the module `OAEP_CAPACITY` constant rather
than a key-derived capacity, an M2-owned fix). `/security` re-run: clean,
did NOT catch the sealing defect — not proof. Verified green by exit
code: m1 20/20, m2 10/10, m3 26/26, m4 40/40, m5 60/60, **m6 46/46**,
demo(mock) 33/33. **Consequence: this round changed `poc/demo.mjs` again
— one of the two files the last user validation (`3276ed0`) covered — so
G1 and G2 remained PENDING at this commit** (SUPERSEDED — see the
2026-08-18 (latest) entry above: the user's full run at `4446517`
subsequently MET both gates), and the tree had moved three times since
that validation (`9b04854`, `c15fcc0`, `4446517`). Full record:
`findings.md`, 2026-08-18 (latest); commit `4446517`.

## 2026-08-18 — `/code-review medium --fix` round + `/security` (6 fixes, 1 user-approved behaviour change): m3 25 → 26, m5 58 → 60; G1 AND G2 BOTH RE-OPENED (PENDING) at `9b04854`

**DECISION**

(SUPERSEDED — see the
2026-08-18 (latest) entry above: the user's full run at `4446517`
subsequently MET both gates.) Reviewed the six live-touching
files (`poc/demo.mjs`, `poc/m3-check.mjs`, `poc/m3-floor.mjs`,
`poc/m5-check.mjs`, `poc/m5-facts-orange.mjs`,
`spec/carrier-attestation.yaml`). Six fixes: an unknown floor field name
reaching a refusal reason RAW (log-line-forging via newline/NUL, bounded
to 40 chars printable ASCII); the "effective floor" assertion recomputing
`checkFloor` locally instead of reading the operator's own return (passed
identically for an operator that discarded the effective floor);
`getFacts` trusting `q.area`/`q.claimedName` verbatim on a path a caller
could reach without going through `factQuery` (now re-validated); the requester
registering a pending nonce BEFORE `seal()` (leaked one unconsumable entry
per oversize retry); `verifyResponse` throwing a bare `TypeError` instead
of returning a verdict under `skipNonceStore`+no-fallback; and a spec-doc
divergence (`additionalProperties:false` omitting `number`) now stated
instead of left as a trap. **Finding 7, escalated and USER-APPROVED as a
behaviour change:** the SIM-swap axis was read UNCONDITIONALLY in
`m5-facts-orange.mjs`, so a `reachable`/`roamingIn`/`presentIn`/
`numberMatch` question — none of which carry a SIM threshold — still made
a metered `/retrieve-date` call and pulled a raw SIM-swap date
operator-side for a question nobody asked; now conditional, matching the
device-axis pattern, on the user's stated reasoning that a reference
operator holding an unrequested raw value undercuts the CAMARA proposal's
own no-raw-value-to-leak argument for `/check`. That change REPAIRED (not
weakened) 7 pinned m5 cases (10, 11, 12, 14, 15, 27, 49) via an explicit
SIM-question fixture threaded through each. Three new mutation-proven
cases (m3 26, m5 59, m5 60) closed two real coverage gaps (m3/m5 scored
25/25 and 58/58 whether fixes 1 and 3 were present or reverted, before
these cases existed). `/security` re-run for the first time across this
round: clean, no new findings. **Consequence: this round changed exactly
the two files (`poc/demo.mjs`, `poc/m5-facts-orange.mjs`) that gates G1
and G2 were user-validated against at tip `3276ed0` — by this repo's own
rule a user record covers only the tree it was run on, so BOTH gates are
PENDING again at `9b04854`, and the `3276ed0` records for M1/M2/M4/M6/demo
do not transfer forward either, even where their counts (20/10/40/45/33)
are unchanged — the tree changed under them.** Full record:
`findings.md`, 2026-08-18 (latest); commit `9b04854`.

## 2026-08-18 — a LIVE Orange run at 32/33 caught a vacuous negative control; fixed, and then RE-RUN LIVE at 33/33 (USER-RUN, tip `3276ed0`)

**DECISION**

Assertion 1's leaky-operator control reused the section's
shared `simSwapAge ≥ P90D` predicate. P90D is 2160 hours, under M5's
measured 2400-hour `/check` cap, so on the orange backend that question
answers via `/check` — a surface that never reads or holds a raw date at
all. `facts.swapAgeMs` was `undefined` on that path, so the control's
asserted condition ("a leaky operator reds the scanner") was structurally
false, not merely unmet: there was no raw age operator-side to leak. The
harness did the right thing — it failed loudly (`hits=[]`, `verdict='ok'`)
instead of passing vacuously. **Fix:** the leaky-operator control now asks
a dedicated `LEAK_PREDICATE` at `P365D` (8760h, above the cap), which
forces `/retrieve-date` on both backends, where a real raw date genuinely
exists to leak. Mutation-proven offline first (an injected-transport
replay reproduced the exact vacuous pass under the old P90D shape and
reds cleanly under the new one), no case count moved (still 33 — this
fixes an existing assertion, not a new one). **Then the user re-ran `node
poc/demo.mjs --backend orange` live and reported 33/33** — the SECOND user
run of `poc/demo.mjs` (M6) against the real Playground and the first CLEAN
one (the first, on 2026-08-17, is the 32/33 run above that surfaced the
vacuous control being fixed here), meeting G2's literal definition ("same
demo, `--backend orange`, against Orange Playground") for the composition.
**The user then also re-ran
`ORANGE_BASIC_AUTH=… node poc/m5-check-live.mjs` live at the same tip and
reported 19/19** — the current 6-predicate count, closing the "G2 stays
PENDING" mark the 3 → 6 round's `m5-check-live` grounding-failure entry
(below) had left open. **G2 is therefore MET at `3276ed0`, on both its M5
and its M6 legs; nothing pending.** `m6-check.mjs`'s and the other
modules' own offline counts stay agent-run (m1 20, m2 10, m3 25, m4 40, m5
58, m6 45, demo-mock 33) — these two live runs validate the demo and the
M5 live gate, not the offline module checks. Full mechanism, the accidental
`/check`-narrows-operator-attack-surface finding this bug surfaced, and the
live `/check`-vs-`/retrieve-date` cap-boundary measurement (`P90D` →
`check maxAge=2160h` → `true`; `P365D` → `retrieve-date` → `false`):
`findings.md`, 2026-08-17/18, and the addendum in the CAMARA proposal §3.5.

## 2026-08-17 — a LIVE Orange run at 32/33 caught a vacuous negative control, fixed, and an accidental argument FOR `/check`

**EVIDENCE**
The user ran `node poc/demo.mjs --backend orange` live against the Orange
Playground: 32/33. Everything held except one negative control:

```
negative flip → FAIL: a leaky operator reds the SAME scanner, and M1 rejects the response anyway
  — hits=[]; requester verdict='ok' (closed claim set)
```

`m5-check-live.mjs` passed 19/19 live in the same session, and every offline
suite was green (m1 20, m2 10, m3 25, m4 40, m5 58, m6 45, demo 33/33 on mock)
— so this was not a regression in the profile core, it was the control itself.
(The question of whether this particular 19/19 run carried forward to the
current tip was open as of this entry; it is settled by the entry above.)

### The mechanism

Assertion 1's leaky-operator negative used the section's shared predicate,
`{type:'simSwapAge', operator:'gte', value:'P90D'}`. P90D is 2160 hours, under
M5's measured 2400-hour `/check` cap (see `m5-facts-orange.mjs`,
`m6-check.mjs` case 22) — so on the orange backend this question runs through
`/check`, which answers a bit about the ASKED WINDOW and never reads or holds
a raw date at all. `facts.swapAgeMs` is `undefined` on that path; the
`if (controls.leakRaw) claims.swapAgeMs = facts.swapAgeMs;` line assigns
`undefined`, `JSON.stringify` drops the key, the wire scanner has nothing to
find, and M1 sees a claim set with no extra field to reject. The control's
asserted condition (`leakHits.length > 0 && ... rejected`) was FALSE — not
because the profile leaked, but because a raw age operator-side to leak is
STRUCTURALLY ABSENT on `/check`. The same control passes on mock only because
the mock backend always materializes `swapAgeMs` regardless of what was
asked.

The harness did the right thing: it failed loudly instead of passing
vacuously. A control that cannot fail must never be asserted as though it
did — the bug was in the assertion, not in M1/M2/M3.

### The fix

`poc/demo.mjs`'s leaky-operator control (`q1c`/`r1c`, assertion 1) now asks a
dedicated `LEAK_PREDICATE` at `P365D` instead of reusing the shared P90D
predicate. P365D (8760h) is above the `/check` cap, so it forces
`/retrieve-date` on the orange backend, where a real raw date genuinely
exists in `facts.swapAgeMs` for `leakRaw` to leak. Verified offline (zero
network) with an injected-transport replay mirroring `m6-check.mjs` case 22's
shape: the fixed control REDS the leak (scanner hits, M1 rejects) on BOTH the
mock and the replayed-orange path; replaying the OLD P90D shape against the
same orange transport reproduces the exact live-observed vacuous pass
(`hits=[]`, `verdict='ok'`) offline. `swapAgeAtLeastMs` (the `/check` bit's
own accompanying window value) is the REQUESTER'S OWN THRESHOLD, not a
subscriber value — leaking it would not be a raw-value leak, so it was never
a candidate replacement.

### The accidental finding, worth stating on its own

This is a genuine argument FOR the `/check` surface, discovered by accident
rather than by design: on the profile-conforming `/check` path, there is no
raw age held operator-side to leak in the first place, so a whole CLASS of
operator mistake (accidentally or maliciously attaching the raw date to an
otherwise-correct answer) is structurally unavailable rather than merely
prevented by a downstream check. `/retrieve-date` still needs the M1 closed
claim set as its only defence for that class of mistake; `/check` gets it for
free from the shape of the data it holds. This strengthens (rather than
introduces) `m5-facts-orange.mjs`'s existing "why `/check`, when the proposal
itself lists it as non-conforming" argument — the cap-boundary and
menu-quantisation ordering the module already documents, plus this: `/check`
narrows the operator's own attack surface, not only the requester's exposure.

---

## 2026-08-17 — a LIVE convergence probe settled the Admin `location` write shape (three rounds, three 400s to two) and closed the `kyc`/`deviceSwap` "still untested" labels

**EVIDENCE**
A second live measurement, again the user's — no credentials, no network on the
agent side. Rather than script one field, run live, read the next 400, and
repeat (the pattern the prior entry below left the reader with, one live run
per missing field), a throwaway probe was written to keep RE-SUBMITTING the
same Admin UPDATE against the SAME slot (`+990100000099`) until it converged in
one sitting.

### The measurement — verbatim

The Admin READ of `+990100000099` (before the converging writes) returned:

```
{"data":{
  "location":{"lastLocationTime":"2026-08-11T04:00:16.503Z","available":true,"latitude":48.8566,"longitude":2.3522,"radius":500},
  "reachability":{"reachabilityStatus":"CONNECTED_DATA"},
  "roaming":{"roaming":false},
  "simSwap":{"latestSimChange":"2026-04-19T01:47:40.334Z"},
  "deviceSwap":{"latestDeviceChange":"2026-08-11T04:00:16.516Z"},
  "tenure":{"latestTenureChange":"2026-08-11T04:00:16.516Z","contractType":"PAYM"},
  "kyc":{"name":"Alice Arnaud"}}}
```

The write convergence, verbatim:

```
round 1 → 400 "data.location.available" is required
round 2 → 400 "data.location.radius" is required
round 3 → 200 OK
```

A READ-back after the round-3 write returned the payload intact.

### What this settles

1. **The `location` Admin write shape is `{latitude, longitude,
   lastLocationTime, available, radius}`.** The prior entry (below) had already
   corrected the missing `lastLocationTime`; this run found the store also
   demands `available` and then `radius` before it will accept a position at
   all. The adapter and its fixtures now write and verify all five fields.
2. **`kyc:{name}` moves from ASSUMED to MEASURED-GOOD.** It was in the
   converged 200 payload above and read back verbatim — the same axis this log
   ranked "best-supported of the three" purely on an observed READ shape, and
   then correctly downgraded once the location run showed a READ shape does not
   guarantee a WRITE field set. That downgrade is not reversed by this
   measurement; it is SUPERSEDED by a direct write measurement, which is
   stronger evidence than either prior reading of it.
3. **`deviceSwap:{latestDeviceChange}` likewise moves from ASSUMED to
   MEASURED-GOOD** — same converged write, same verbatim read-back.
4. **`tenure:{latestTenureChange, contractType}` exists operator-side, exactly
   as the 2026-08-17 endpoint sweep (below) already found.** This is a direct
   observation supporting that decision, not a reopening of it: still no CAMARA
   read endpoint for tenure, still out of the wired predicate set.

### The reusable lesson

The prior entry's generalisable lesson stands and gets a corollary: an OBSERVED
READ shape does not tell you the REQUIRED WRITE field set — but a CONVERGING
PROBE (submit, read the ONE field the 400 names, add it, resubmit, repeat)
turns "one missing field per live gate run" into "one missing field per round
of the same run." Three rounds against one slot settled a shape that would
otherwise have taken three separate live-gate cycles to discover one field at a
time — each with its own round-trip back to this log.

### The one design decision made outright: `radius`

`radius` is written `500`, not the probe's own placeholder `0`. Reasoning:
radius is the position's ACCURACY, and the READ above shows `500` already
resident in the slot — writing `0` would claim an infinite-precision fix the
operator never asserted. If a future measurement shows `radius` interacting
with `presentIn`/PARTIAL semantics (the location-verification verdict
depending on the value written here), that is a new open question, not one
this entry closes.

(AGENT-RUN implementation off this finding; the measurement itself is the
user's, as above.)

---

## 2026-08-17 — the USER's LIVE Playground run of the 3 → 6 round: the assumed `location` write shape FAILED LOUD, and it was supposed to

**EVIDENCE**
The first live run of the tree at `81f8da4`. It is the only measurement in this
log that the agent did not and could not make — no credentials, no network — so
everything in this section is the user's observation, quoted.

### The measurement

`admin UPDATE` was refused, verbatim:

```
admin UPDATE failed (status 400): {"code":"BAD_REQUEST","status":400,
"message":"\"data.location.lastLocationTime\" is required"}
```

The adapter wrote `location: {latitude, longitude}` — CAMARA's own spelling for a
point, and the whole justification the code gave for the guess. The Orange Admin
store will not hold a position without an OBSERVATION INSTANT beside it.

### Why this is the design working rather than the design failing

This axis was labelled, in the code and in `poc/README.md`, as the WEAKEST of
three ASSUMED Admin write shapes — the only one whose stored shape had never been
read at all. The stated argument for shipping a guess was that a wrong one would
fail LOUD naming the axis instead of silently scripting a backstory that never
took effect. That is exactly what happened, on the first contact with the real
API, with the missing field named. Nothing was signed against a position that was
never stored.

**The generalisable lesson, which is bigger than this field:** an OBSERVED READ
shape does not tell you the REQUIRED WRITE field set. The `kyc` axis was ranked
"best-supported of the three" precisely because its sub-object and field name had
been observed in a READ body — and that ranking is now known to be weaker
evidence than it read as. Recorded against `kyc` in the code.

### The fix, and its three constraints

`lastLocationTime` is written as `new Date(nowMs).toISOString()`:

1. **Off the INJECTED clock, never `Date.now()`.** Every scripted instant in this
   module is `nowMs` minus an offset; this one is `nowMs` itself. A wall clock
   would make the same demo write different bytes on two runs, which is the one
   property the injected-clock design buys. Mutation-proven: swapping it for
   `Date.now()` reds `m5-check` (exit 1).
2. **It is SCRIPTING, not disclosure.** `getFacts` still never reads a
   `lastLocationTime` — not the one the operator wrote, and not the one
   `location-verification/v1/verify` ships on every response. It is now in the
   demo's wire-byte needle inventory in all three spellings (epoch ms, ISO, ISO
   date) alongside the two swap instants, so a future line that let it out reds.
3. **It rides the same read-after-write loop as every other axis**, as its OWN
   axis `geoAt` rather than a third component of `geo` — a slot that stores the
   position and rewrites the instant must fail naming the instant, because "the
   position did not store" is a different bug with a different fix.

### What this run did NOT settle — the `kyc` write shape

The run **aborted at the location axis**, which sits immediately ahead of `kyc`
in the same Admin payload. So `kyc: {name}` has **never reached the Admin API**
and remains ASSUMED — labelled as such in the code, in `poc/README.md` and here.
It is the next thing the live run will settle, in either direction.

Also still unsettled by this run, for the same reason: `deviceSwap:
{latestDeviceChange}`, and the three assumed REQUEST bodies
(`{phoneNumber, maxAge}` for the two `/check` routes, `{device, area}` for
location-verification, `{phoneNumber, name}` for kyc-match).

---

## 2026-08-17 — the same live run found a GROUNDING failure: `m5-check-live.mjs` was never updated by the 3 → 6 round

**EVIDENCE**
The second defect the user's run surfaced, and the less flattering one. It is
recorded because the mechanism that let it happen is general.

### What was observed

The live gate died before it proved anything:

* **case 1 (the write trap) FAILED.** It asserts a throw NAMING the built-in
  shadowing. It got a throw — `invalid backstory: deviceSwappedDaysAgo must be
  whole non-negative days` — and its `names the shadowing` extra was `false`.
* **case 2 (the negative control) FAILED** for the same reason.
* the script then **CRASHED uncaught at line 190**, so nothing after it ran.

### The mechanism

`git log 8238d02..81f8da4 -- poc/m5-check-live.mjs` is **EMPTY**. The 3 → 6
predicate round widened M5's backstory from three fields to six and updated
`m5-check.mjs`, `m4-check.mjs`, `m6-check.mjs` and `demo.mjs` — every sibling.
All eight `setBackstory` calls in the live check still passed the old
`{swappedDaysAgo, roamingCountry, reachable}`, which M5's closed-field validation
now refuses.

**Why this one file and not the others:** it is the only check in the tree that
cannot be run offline. Every sibling reds on a clean clone the moment a contract
moves; this one can only red at the gate, and the gate needs credentials the
agent does not have. A file that nobody can run drifts silently.

**And the second-order finding, which is the more useful one:** case 1 could
report a throw as evidence a guard fired. `"it threw"` and `"the guard fired"`
are different claims, and only the extra label distinguished them — so the case
went red truthfully, but its own stated reason was never what failed it.

### The fix, and what it costs to keep

1. **A new case 1 pins the story against the adapter's closed field set,
   OFFLINE, before any network call.** The full story must reach a throwing
   transport sentinel (proving it PASSES validation — the leg that would have
   caught this drift), each of the six fields must be REQUIRED, and an unknown
   field must be refused by name. It reds on a clean clone with zero credentials.
2. **The trap case now asserts it failed for its own reason** — the message must
   name the shadowing AND must not be a validation refusal.
3. **The suite went 11 → 19 cases**, covering the three predicates the round
   added on the LIVE path the way `m5-check.mjs` covers them offline:
   `deviceSwapAge` with its negative and axis-independence, `presentIn` both ways
   plus the third-state handling, `numberMatch` both ways plus the gradient
   staying operator-side, and the `/check`-vs-`/retrieve-date` surface choice
   read off the wire through a recording pass-through transport.

### What this section is NOT

Every count above is **AGENT-RUN through an injected-transport REPLAY of the
Playground**, not against Orange. The replay proves control flow, story shape and
the 19-case tally (19/19, exit 0) and reproduces the user's failure exactly when
the old file is put back (exit 1, the trap red for the wrong reason). **It proves
nothing about what the Playground answers today.** Five mutations were killed
through it: the story drifting; the adapter dropping a required field; the
surface preference removed; the device axis reading the SIM field; `PARTIAL`
rounded instead of refused.

---

## 2026-08-17 — the 3 → 6 predicate round, BUILT: `deviceSwapAge`, `presentIn`, `numberMatch` wired; 38 mutations, 2 survivors both real, 1 flake (AGENT-RUN; user validation PENDING)

**EVIDENCE**
Everything below is **AGENT-RUN by exit code on this machine**, offline, no
network in either backend mode. G1 stays **NOT met**. Base commit `fe271df`.

### The scan went red on its first run, and it was right to

The six-predicate wire scan failed immediately with `hits=["FR","FR"]`. Not a
leak: `roamingIn ["FR","BE"]` puts `FR` in the SIGNED CLAIMS by design, because
profile rule 2 requires the answer to name the predicate it answers. A value the
requester put INTO the question is not a disclosure when it comes back out — the
same argument already recorded for the subscriber number.

So each frame is now scanned against the inventory MINUS whatever the question it
answers already carried, and **the size of that exclusion is asserted** (at most
one needle per frame): an exclusion that quietly swallowed the inventory would be
a scanner that cannot red, which is exactly the defect the previous round found.
Mutating the exclusion to drop every needle reds `node poc/demo.mjs`.

**Honest limit, and a real one:** this makes the scan blind to a leak of the SAME
value on the AXIS BEING ASKED ABOUT. If the operator echoed its stored country
into a `roamingIn [FR]` answer, that is byte-identical to the echoed question and
no scanner can separate the two. M1's closed claim set is what actually prevents
it (the leaky-operator control shows that firing); the scan covers every OTHER
value the operator holds. Stated rather than glossed, because the alternative —
dropping `FR` from the inventory — is how the scanner ended up checking one value
five ways last time.

### `/check` is the profile-conforming surface, and it is now the one that runs

`/check` answers `{"swapped":bool}` for a `maxAge` window in HOURS, capped at
2400 (measured, boundary-tested 2400 → 200 / 2401 → 400). That cap is
arithmetic, so the split is not a preference:

```
P30D  =  720h  ->  /check          (operator never reads a date)
P90D  = 2160h  ->  /check
P180D = 4320h  ->  /retrieve-date  (the cap cannot express it)
P365D = 8760h  ->  /retrieve-date
```

There is deliberately no rounding DOWN to a window `/check` can express: that
answers a question nobody asked, signed. `m5-check` case 49 reads which URL went
on the wire per bucket and what `maxAge` rode with it; `m6-check` case 22 pins
that the orange leg of the byte-identity claim really did ask `/check` with
`maxAge=2160` and never touched `/retrieve-date`.

Consequence worth stating: on the `/check` path the operator's own raw fact is a
BOOLEAN, not a timestamp. The profile's argument that windowing is something the
operator does TO a value it holds does not even need to be made there — it never
holds the value.

### A coarse answer is a bit about ONE window, and has to say which

`/check` cannot be compared against an arbitrary threshold, so the fact carries
the window it was computed for (`swapAgeAtLeastMs`) and the compare refuses
unless it EQUALS the threshold asked. Mutating that equality away leaves a module
that can answer "not swapped in 30 days" to a "90 days?" question with a bit that
is signed, verifiable and wrong — killed by m4 case 35.

### `factQuery`, and what it measured

Three of the six predicates need part of the question at the adapter. Handing
`req.predicate` down would put unvalidated wire input into the one module that
builds outbound HTTP — a hostile getter or a revoked Proxy delivered to a network
client instead of being refused. `factQuery` is the chokepoint: never throws,
invokes nothing caller-supplied, returns frozen primitives or `{}`.

Measured while pinning it (m6 case 40): a hostile value on a **menu'd** type never
reaches the adapter at all — the published menu refuses it before any fact is
read. So the shapes that DO reach the seam are the ones on unmenu'd types and the
ones that are not predicates at all; all six arrive as `{}`.

### The Admin write shape for `deviceSwap` is ASSUMED, not measured

What is measured: the Admin READ axis list includes `deviceSwap`, and
`device-swap/v1/retrieve-date` answers `{"latestDeviceChange":…}`. What is NOT:
that an Admin `UPDATE` accepts `deviceSwap:{latestDeviceChange}`. The write
mirrors the one shape that IS verified (`simSwap:{latestSimChange}`), and the
module's read-after-write verification is what makes guessing survivable — a
wrong guess fails LOUD naming the axis rather than scripting a device history
that never took effect. **The live run is what settles it, and nothing here
claims it is settled.** Same for the `{phoneNumber, maxAge}` body shape of the
two `/check` routes, mirrored from sim-swap's measured bare form.

### Mutation table — twelve mutations, twelve killed

| # | Mutation | Red |
|---|---|---|
| 1 | m4: the `/check` window need not equal the threshold | m4 exit 1 |
| 2 | m4: the coarse bit need not be a boolean | m4 exit 1 |
| 3 | m4: `deviceSwapAge` reads the SIM fact | m4, m6, demo all exit 1 |
| 4 | m5: `/check` polarity flipped (`swapped` read as "old enough") | m5, m6 exit 1 |
| 5 | m5: the 2400-hour cap ignored | m5 exit 1 |
| 6 | m5: `swapped` read by truthiness, not as a boolean | m5 exit 1 |
| 7 | m5: the device axis read whether asked or not | m5 exit 1 |
| 8 | m5: the device write not read back | m5 exit 1 |
| 9 | demo: the raw predicate handed to the facts backend | m6 exit 1 |
| 10 | demo: `deviceSwapAge` has no published menu | m6 exit 1 |
| 11 | demo: the wire scan excludes every needle | demo exit 1 |
| 12 | m6-check: the two story day counts made equal | m6 exit 1 |

Every one restored byte-identical afterwards and re-run green.

### A defect in the mutation HARNESS, recorded because it cost a real scare

The harness backs up with `cp` and restores after each mutation — but it had no
restore on INTERRUPT, and a 2-minute command timeout killed it mid-mutation,
leaving mutation 10 applied in the working copy. The next run then reported
`applied=false` (the code was already mutated) with suites red, which reads like
a surviving mutant and is actually a dirty tree. Caught only because the harness
reports whether the mutation applied — the same instrumentation the 2026-08-17
entry below added for the opposite reason. Restored by hand and re-verified.

A separate one-off: immediately after a harness run, `node poc/demo.mjs` and
`node poc/m6-check.mjs` each exited 1 once, then both were green on every
subsequent run. **40 consecutive demo runs and 12 consecutive m6-check runs are
clean**, so it is recorded as unreproduced rather than explained — measured
rather than argued away.

### Part 2 — `presentIn`, and the state that is not an answer

`location-verification/v1/verify` has three measured states, and the third is the
reason this predicate is interesting: `PARTIAL` is the operator saying *I cannot
answer at the resolution you asked for*. Rounding it to `true` or `false` produces
a SIGNED answer that is byte-indistinguishable on the wire from a real one, which
is the missing-fact-as-confident-negative failure with a signature over it.

Four things this half measured rather than assumed:

**The published policy is a FLOOR AXIS, so "tighten-only" is literal.**
`partialPolicy` has exactly one legal value (`refuse`), so a request asking to
have PARTIAL rounded for it is a LOOSENING and is refused by the same M3 gate
that refuses a below-floor window — before any fact is read. No new mechanism, and
no parameter anywhere that turns the rounding on. This moved a user-validated
module: **m3 24 → 25**, AGENT-RUN.

**Canonicalisation by key order was a real bug, found by writing the case.**
`JSON.stringify` serialises an object in INSERTION order, and a parsed request's
insertion order is whatever the requester typed. `{lat,long,radiusM}` and
`{radiusM,long,lat}` are the same circle and produced two different signed
predicate strings — so a requester who spelled it the second way would receive its
own correct answer back and reject it as `predicate mismatch`. A self-inflicted
denial of service that only appears once someone types the keys in another order.
Fixed by rendering object values with SORTED keys; m6 case 43 pins order-freedom
AND injectivity together, since the cheap fix (render nothing but the values)
would re-open the collision M6 exists to close.

**`lastLocationTime` is not filtered — it is never read.** The raw timestamp rides
on every response including the boolean-looking ones, and the adapter has no line
that reads it, so there is nothing to filter and nothing to forget to filter. m5
case 53 scans the whole returned facts object for it. Same shape one layer down:
the mock computes a real great-circle verdict and returns the VERDICT, never the
position — m4 case 37 scans the facts for the subscriber's coordinates.

**A residual this axis ADDS, recorded rather than glossed.** An area is a dial —
centre plus radius — and a requester willing to pay can walk it toward a position
exactly as a duration threshold can be bisected. `presentIn` gets no bucket menu
(the signed decision does not give it one, and there is no natural coarse set of
circles the way there is of durations), so the cap here is the operator's own
resolution — below which the answer is a refusal rather than a finer bit — plus
the rate-limit and per-query-billing backstop. That is WEAKER than the duration
menu and is written down as weaker.

### The second mutation table — 14 mutations, 1 survivor, and the survivor was right

| # | Mutation | Red |
|---|---|---|
| 13 | m4: PARTIAL rounded to `true` instead of refused | m4, m6, demo exit 1 |
| 14 | m4: the lat/long bounds dropped | m4 exit 1 |
| 15 | m4: the radius bound dropped | m4 exit 1 |
| 16 | m4: the mock never produces PARTIAL (resolution ignored) | m4, demo exit 1 |
| 17 | m4: the subscriber position leaked into the facts | m4 exit 1 |
| 18 | m5: an unrecognised verdict guessed instead of left absent | m5 exit 1 |
| 19 | m5: the location endpoint called with no question | m5 exit 1 |
| 20 | m5: `lastLocationTime` read into the facts | m5 exit 1 |
| 21 | m5: the LOCATION write not read back | **SURVIVED — see below** |
| 22 | m3: `partialPolicy` not a closed enum | m3, m6 exit 1 |
| 23 | demo: the area canonicalised in typing order | m6 exit 1 |
| 24 | demo: the published PARTIAL policy dropped from the floor | m6, demo exit 1 |
| 25 | m5: the assumed-shape note dropped from the failure message | m5 exit 1 |
| 26 | m5: a null location verified anyway | m5 exit 1 |

**Survivor 21 was a real gap, not a redundant guard.** Deleting the location axis
from the write-verification loop left `m5-check` green — so the read-after-write
comparison that makes this round's ASSUMED Admin write shapes survivable was
pinned for the device axis and not for the location one, which is the weaker
assumption of the two. Closed by extending case 52 with a shadowed-position leg
and a null-location leg; 21 is red after the fix, and 25/26 were minted against
the fix itself.

Fixing 26 also removed a real piece of dead logic: `got.geo` carried its own
`location === null ? undefined` guard, which made the loop's skip redundant and
therefore unkillable. The `got` side now always reads the stored value, exactly as
the country axis does, and the skip is load-bearing.

### Part 3 — `numberMatch`, where the raw value IS the response

`kyc-match` does not answer a match bit. It answers a similarity SCORE, and the
score moves with how close the guess got — measured 2026-08-17:

```
"Alice Arnaud"  (correct)     -> {"nameMatch":"true"}                       no score
"Bob Wrong"                   -> {"nameMatch":"false","nameMatchScore":53}
"Alice Arnaut"  (ONE letter)  -> {"nameMatch":"false","nameMatchScore":97}
```

Two measured response shapes that a naive implementation gets WRONG, and both are
now guarded and pinned:

- **`nameMatch` is a STRING**, not a boolean — and `"false"` is truthy, so
  `if (body.nameMatch)` reports a NON-match as a match. This is the single most
  consequential coercion in the adapter.
- **An exact match carries NO score at all.** So "compare the score against the
  threshold" alone answers `false` to the strongest possible match; the exact
  branch has to satisfy every threshold without a score.

**The mock's score source reproduces both measured values exactly.** The mock
needed a gradient of its own (a scripted 97 would demonstrate the plumbing while
assuming the phenomenon), so it computes Jaro-Winkler — chosen independently as a
plausible standard string metric. It returns **97** for `Alice Arnaut` and **53**
for `Bob Wrong`: both measured Playground values, exactly. Two agreeing points is
EVIDENCE, not proof, and nothing in the profile depends on which metric an
operator uses. Recorded because a reader reproducing the PoC will see the same
numbers and should know why they match.

```
"Alice Arnaud"       -> nameMatch true, no score
"Alice Arnaut"       -> false, 97      <- matches the measured value
"Bob Wrong"          -> false, 53      <- matches the measured value
"alice arnaud"       -> false, 84
"Alice Marie Arnaud" -> false, 91
```

**A disclosure in the OTHER direction, stated rather than glossed:** the operator
learns what the requester claims. That is inherent to a comparison — both sides
are needed — and it is the one row of the table where profile mode does not narrow
anything for the requester. Mode A retains the query log either way (§3.5).

### The third mutation table — 12 mutations, 1 survivor, same shape as part 2's

| # | Mutation | Red |
|---|---|---|
| 27 | m4: a missing score read as zero instead of unanswerable | m4 exit 1 |
| 28 | m4: an exact match requires a score (perfect match reads false) | m4 exit 1 |
| 29 | m4: the match threshold shape unchecked | m4 exit 1 |
| 30 | m4: `claimed` allowed on every predicate type | m4 exit 1 |
| 31 | m4: the claimed name unbounded/unchecked | m4 exit 1 |
| 32 | m5: `nameMatch` read by truthiness (`"false"` becomes a match) | m5 exit 1 |
| 33 | m5: an out-of-range or non-integer score carried anyway | m5 exit 1 |
| 34 | m5: `kyc-match` called whether a name was claimed or not | m5 exit 1 |
| 35 | m5: the kyc-name write not read back | **SURVIVED — see below** |
| 36 | demo: the claimed name left out of the canonical predicate | m6 exit 1 |
| 37 | demo: `numberMatch` has no published menu | m6, demo exit 1 |
| 38 | m5: a null `registeredName` verified anyway | m5 exit 1 |

**Survivor 35 is the identical gap survivor 21 was, in the identical place** — the
read-after-write comparison for an assumed write shape, pinned for two axes and
not the third. That is the argument for pinning EVERY assumed shape rather than
one representative of them, and it is why the fix added a shadowed-name leg beside
the shadowed-position one rather than a general assertion.

### A real flake, caught by a re-run and fixed rather than retried

Case 44 went red once and green twice. The cause was mine and it is one this log
already records: it scanned the two-character needle `97` against **RSA
ciphertext** (a 2-char string lands in 512 random bytes about one run in eight)
and against an **unblanked random hex nonce** (about one run in sixty). A needle
that reds a clean run asserts nothing. Fixed the way the wire scanner already
handles it — long forms against opaque artifacts, the full set against plaintext
with the nonce blanked — rather than by re-running until it passed.

### Suite state after part 3 — ALL AGENT-RUN, user run PENDING

```
m1 20/20 · m2 10/10 · m3 25/25 · m4 40/40 · m5 56/56 · m6 45/45 · demo 33/33
```

Every one verified by exit code. `spec/carrier-attestation.yaml` re-parsed after
each enum edit (**six** wired types; `Predicate` carries `claimed`, `Floor`
carries `partialPolicy`).

---

## 2026-08-17 — M6 adversarial review: five ways to crash or DoS the operator, a 29%-survival mutation sweep, and four labels that claimed more than they checked (AGENT-RUN; user validation PENDING)

**EVIDENCE**
Everything below is **AGENT-RUN by exit code on this machine**, offline, no
network in either backend mode. G1 (PRD §4.4) stays **NOT met**: no user has run
M6, and this round also moved M1 to 20 and M3 to 24, so those two lose their
user-validated status until re-run. Base commit `8238d02`.

An independent adversarial review of the M6 round filed six defects with a
consolidated repro script. All six reproduced on the first run. Four were real
code defects; one was the wire-scanner's LABEL overstating what it scanned; one
was a narration line. Fixing the first two surfaced a fifth crash the review had
not found.

### The four real defects, and the fifth found while fixing them

**1. The operator could be crashed remotely, two ways.** `handle()`'s contract is
that untrusted wire input produces a verdict and never a throw. Two inputs broke
it, both on a request that fits one envelope, both reachable by anyone holding
the operator's public envelope key:

- an **unbounded echoed NONCE**. `req.nonce` was type-checked and never
  length-checked; `signedReject` puts it in the claims and `seal()`s them. 200
  characters → `seal: payload is 500 bytes, over the 446-byte OAEP capacity`,
  thrown straight out of `handle` and up through `roundTrip` → `runDemo` →
  `main`.
- a **clamp counting UTF-16 code units where `seal` counts BYTES**. A floor value
  of 40 astral characters produced a "clamped" 121-unit reason that was 363
  bytes → the same throw, through the ordinary M3 floor-reason path.

The comment above the clamp claimed the worst wire-reachable reason had been
*measured* to fit. It had not. The bound is now computed and the arithmetic is
written down rather than asserted: frame fixed overhead 136 B (32 + 16 `iss` +
88 base64 signature) → base64 payload budget 310 → 308 usable (multiple of 4) →
claims ≤ 231 B → 39 B fixed → **E + N ≤ 192 B**, split 122 / 70 as the
JSON-ENCODED sizes. Measured, not derived on paper: the empty refusal frame is
196 B with 43 B of claims, which pins the 136 exactly. `clampReason` now bounds
the ENCODED byte length (one control character costs six bytes as `\u00XX`, so a
raw-byte bound would still be wrong) and cuts on a CODE POINT boundary, so no
character is split and no lone surrogate is emitted. 122 keeps every previously
pinned reason byte-identical — a quote-free ASCII reason encodes to length + 2,
so the old 120-character cut point does not move. An over-long nonce is a
TRANSPORT reject, in the clear: a nonce the operator cannot echo is one it
cannot sign a refusal against.

**Case 29 seals the worst refusal the two bounds admit — 68-byte nonce beside a
maximal multibyte reason — and measures it at 444/446 B.** Two bytes of
headroom, which is the point of pinning it: that line reds if `iss` ever grows,
which is the one input the stated arithmetic assumes.

**1c. THE FIFTH, found while fixing the first two and not on the review's list:
a request that fits one envelope does not imply an answer that does.**
`roamingIn` takes a SET, and the canonical predicate string re-escapes every
quote in it, so the answer frame grows faster than the request did. Measured: 18
two-letter country codes fit a 446-byte request and produce a **448-byte answer
frame** — `seal()` threw out of `handle` again, on a perfectly legal question.
The answer frame is now measured before it is sealed and an overflow becomes a
signed refusal (a refusal carries no predicate, so it always fits). Case 30 pins
the boundary with a 14-code control that still answers.

**2. A forged response permanently burned the pending nonce.**
`pending.delete(nonce)` ran BEFORE the verdict was examined, so the untrusted hub
— the party the whole design assumes is hostile — could inject **one** garbage
sealed response and the operator's genuine answer then arrived to `unknown or
already-used nonce`. A one-message denial of service. The in-code comment already
said "CONSUMED on any VERIFIED exchange"; the code consumed on any PRESENTED one.
The contract was right and the code was not. Consumption now happens only on an
accepted answer or a verified signed refusal; case 31 also pins the other
direction, that the genuine answer is still single-use afterwards.

**3. `verifyRefusal` never ran the duplicate-key scan.** Profile rule 2 requires
verifiers to reject duplicate claim keys. `verifyAttestation` does it. M6
exported M1's scanner **this very round** precisely so the request path would not
carry a second copy — and then wrote a second verifier that did not call it. One
signature over `{"error":"below floor","error":"off menu",…}` read as one refusal
to a last-wins parser and another to a first-wins one. Fixed in M1's own order
(signature → parse → scan).

**4. Operator-internal diagnostics were signed and delivered to the untrusted
requester.** The backend's exception message was forwarded verbatim into the
signed refusal. On the Orange path an upstream 500 ships a core-network hostname
or pool name to whoever asked — AGENT_RULES invariant 4, broken in the one place
the operator is most likely to be having a bad day. Now one stable reason
(`no facts available for this subject`), with the full message kept on
`operatorDetail`, which never enters the claims and is never sealed. Case 33
throws a message shaped like a real upstream failure
(`sim-swap-pool-07.core.example.net`, tenant, trace id) and scans the ciphertext,
the claims and the requester's verdict for every fragment.

Two decisions recorded rather than assumed:

- **"Unknown subject" and "temporarily unavailable" are deliberately NOT told
  apart.** Distinguishing them is a subject-existence oracle built out of
  refusals — free enumeration of which numbers the operator serves, without ever
  getting an answer. Same reasoning that makes M2 collapse every decryption
  failure into one `undecryptable`.
- **The requester's own submitted number is not echoed back.** The review asked
  whether naming it is disclosure. It is not — it is data they sent. It is
  dropped because it is not NEEDED (the nonce already binds the refusal to that
  exact request) and because putting unbounded wire text into a sealed reason is
  the class of move that produced the nonce crash above. **Case 12 asserted the
  OPPOSITE** ("names the number") — it was pinning the defect, and now pins the
  fix.

### The mutation sweep: 34 meaningful mutations, 10 survivors, 29% survival

Against a shipped claim of "18 mutations against M6's own guards, all killed".
Both numbers are true and the second is the useful one: the original 18 were
self-selected and happened to hit what the suite already pinned. **The claim has
been corrected in `prd.md` and `CHANGELOG.md` rather than left standing.**

The ten survivors, each now pinned:

| # | Survivor | Pinned by |
|---|---|---|
| 1 | `unpackSigned` → `null` → `transportReject('malformed request')` never reached | m6 case 34 |
| 2 | `typeof req.nonce !== 'string'` → `'missing nonce'` never reached | m6 case 35 |
| 3 | **the floor gate moved AFTER `getFacts` left the suite green** | m6 case 36 |
| 4 | `verifyRefusal`'s closed key set (`error,exp,nonce`) | m6 case 37 |
| 5 | `verifyRefusal`'s nonce binding | m6 case 37 |
| 6 | `verifyRefusal`'s expiry check | m6 case 37 |
| 7 | `unpackSigned`'s `typeof … !== 'string'` guards | m6 case 34 |
| 8 | `unpackSigned`'s `Array.isArray(o)` guard | **not pinned — proved REDUNDANT** |
| 9 | the hub log had no closed field set | m6 case 38 |
| 10 | M3 `render`'s `symbol` / `function` branches | m3 case 24 |

Survivor 3 is the one that mattered. "Refused BEFORE any fact is read" is the
justification for the entire pipeline ORDER — *a computed-then-discarded answer
is still an oracle query* — it was claimed in two case comments and asserted
nowhere. Case 36 now **instruments the backend**: a spying `getFacts` counts
calls, and the below-floor and off-menu paths must both read **0** while the
accepted path reads **1**. Counted, not described.

**Survivor 8 is the one that could not be killed, and the honest reading is that
it is redundant, not that the suite is weak.** `unpackSigned`'s `Array.isArray`
was mutated away and `m6-check` stayed green (exit **0**) even with case 34
sending `[1,2,3]`. Proved rather than argued: only `JSON.parse` output reaches
that line, a parsed array's own keys are always its numeric indices, so an array
can never carry own string-valued `iss`/`payload`/`sig` and always dies on the
`typeof` line below instead — guarded and unguarded agreed on **9 array shapes,
0 divergent**. The guard stays as documented defence in depth ("a list is not a
record", said out loud) and is recorded as a **deliberately-unpinned redundant
guard**, not counted as a kill. Exactly the finding and the resolution M4
already reached for the same call in `plainSnapshot`. **So the sweep closes at 9
of 10 survivors pinned and 1 proved unpinnable** — writing a case to "cover" an
unreachable branch would have been a case that cannot fail.

Survivor 10 is pinned in `m3-check.mjs` and not in `m6-check.mjs` on purpose:
**reverting M3's whole `render` fix leaves `m6-check` green**, because the
composition's envelope is what keeps a symbol or a function off the wire. That
is consistent with the fix belonging to M3 — so its pin belongs there too. Saying
so explicitly rather than leaving it implicit, because "the transport happens to
filter it" is exactly the structural accident M3's own case 23 refuses to treat
as a contract.

### Four labels that claimed more than the code checked

No false PASS in any of them — the assertions were true, they just were not
asserting the headline.

- **case 23's `extra` was the literal `ok: true`.** Now asserts M5's export
  surface is exactly one function and carries no `evaluatePredicate` of its own.
- **"the hub opening a message it just carried gets nothing"** opened RSA
  ciphertext with an unrelated fresh key. That asserts RSA-OAEP works; the hub's
  blindness is STRUCTURAL (it is never handed a key) and has no failing case to
  write. Kept as narration, relabelled to what it exercises, in both `demo.mjs`
  and `m6-check.mjs` (case renamed `14 NON-RECIPIENT KEY OPENS NOTHING`). The
  evidence that CAN fail is the log scan and its chatty control.
- **"the effective floor is visible"** asserted only `accepted === true` — a gate
  returning the operator's own floor verbatim would have passed. The effective
  floor is now read: both tightened axes must be the REQUESTER's values and the
  untouched axis the operator's. Mutating M3's `effective[axis] = r === p ? pub :
  req` to `= pub` reds `node poc/demo.mjs`.
- **case 22's byte-identity headline** ("the strongest form the FR5 claim can
  take") was near-vacuous: the signed claims are backend-independent except for
  the boolean, so the frame stays identical even when the orange replay reports a
  swap age nowhere near the mock's. The MECHANISM is sound — the review confirmed
  the orange leg drives M5's real write-verification — so the claim was rewritten
  to what it proves, and a second leg was added that CAN fail: replay a 5-day-old
  swap through the same injected transport and the same question comes back
  `false` while the mock still says `true`. Without it, an adapter that ignored
  its own responses would pass the identity check perfectly.

### The wire-byte scanner was scanning one value five ways

`rawNeedles` was five long-form spellings of the swap timestamp. Four plausible
leaks scored **ZERO** hits while the printed line read "no raw value in ANY wire
artifact": `{"swapDays":137}`, `{"c":"FR"}` (the roaming COUNTRY VALUE — a raw
value under profile rule 1 as much as the date is), `{"m":"+990100000099"}` and
`{"d":"2026-04-02"}`. M1's closed claim set is the real defence and it works, so
this was an honesty defect, not an open leak.

The inventory is now complete at **nine** needles, and the split that was hidden
inside it is explicit: OPAQUE artifacts (RSA ciphertext, base64-bearing frames)
take the seven long forms; PLAINTEXT artifacts take all nine with the random hex
nonce blanked first. Both halves are measured, not assumed — a 2-character
country code lands inside 512 random bytes about one run in 8 and inside a
308-character base64 payload about one in 13; a 3-digit day count lands inside a
32-character hex nonce about one in 140. That is why those two are scanned only
where a hit is real, and why blanking the nonce is what turns the day count from
a flaky needle into an asserting one. Case 18's control plants all five leaks.

### Red → green evidence

Every fix was mutation-proven by reverting it in the working copy (`cp` from a
scratchpad snapshot — never `git checkout`, which would have wiped the
uncommitted fix under test), confirming the target suite exits **1**, then
restoring and confirming **0**. The reviewer's own `repro.mjs` was used as the
red/green oracle alongside `m6-check`, and goes from **6 defects reproduced** to
**0**.

One honest note on that script: its F5 line is written `R('F5', true, …)` — the
verdict is hardcoded, so it reports a defect regardless of the code. It cannot
reach zero by construction. It reaches **0 defect(s) reproduced** with that one
line corrected to test what its own message describes (does the requester's
reason carry the backend's internal detail?), and the correction is a one-line
diff kept beside the run. Reported rather than worked around.

### Suite state after the round

`m1 20/20 · m2 10/10 · m3 24/24 · m4 33/33 · m5 48/48 · m6 38/38 · demo 22/22`,
every one exit 0. Exit-code contract re-verified: clean mock **0**, mock mid-run
crash **1**, orange-without-credential **2**, bad argument **2**.
`spec/carrier-attestation.yaml` parses.

Docs corrected in the same round: the PRD's "every count above is from a run on
the user's own machine" (false the moment M6/M1/M3 landed above it, and the only
place in the repo claiming user validation for M6), the root README's
count/carve-out, `poc/README.md`'s `conclude()` list, the re-measured
`demo.mjs` line composition (1093 / 452 comment / 90 blank / 551 code — the old
873/282/509 no longer summed), the spec's still-open `AttestRequest` top-level
field set, and the spec's `value` example still showing `"voice+data"` after
`simType` left the enum.

---

## 2026-08-17 — Playground endpoint sweep: the band endpoint does not exist, `kyc-match` leaks a similarity GRADIENT, location has three states (AGENT-RUN; user validation PENDING)

**EVIDENCE**
Two standalone probes against the Orange Network APIs Playground, number
`+990100000099`, importing nothing from this repo (so nothing here is an
artefact of the adapter's own parsing). Every line below is a response that was
received, pasted verbatim. **Nothing in this entry is built yet** — it is the
evidence a build round starts from.

### Which endpoints actually answer

```
sim-swap/v1/retrieve-date        200  {"latestSimChange":"2026-04-19T01:47:40.334Z"}
sim-swap/v1/check                200  {"swapped":false}
sim-swap/v1/retrieve-age-band    400  {"code":"BAD_REQUEST","message":"unhandled path"}
device-swap/v1/retrieve-date     200  {"latestDeviceChange":"2026-08-11T04:00:16.516Z"}
device-swap/v1/check             200  {"swapped":true}
kyc-match/v1/match               200  (see the gradient below)
location-verification/v1/verify  200  (see the three states below)
number-verification/v1/verify    403  "Request must define a phoneNumber"
tenure/v1/retrieve               400  "unhandled path"
sim-tenure/v1/retrieve           400  "unhandled path"
kyc-age-verification/v1/verify   400  "unhandled path"
device-location/v1/retrieve      400  "unhandled path"
```

**`/retrieve-age-band` DOES NOT EXIST on the Playground.** That closes an item
this log recorded one entry down as UNVERIFIED — "never probed, recorded as
untested rather than assumed in either direction." It has now been probed, and
the honest answer is the unflattering one: the surface that *would* fit the
profile is absent, so band → bucket mapping cannot be demonstrated live at all.
It stays mock-only or documented; it does not get claimed. `400 "unhandled
path"` is the Playground's own signal for a route that isn't wired (the same
signal the 2026-08-16 spike used to tell a missing endpoint from a real one
rejecting a bad shape), so this is an absence, not a permissions problem.

**The `/check` boolean surface EXISTS and works** on both sim-swap and
device-swap — which matters, because it is the shape the profile actually
wants, and up to now the PoC only had `/retrieve-date` measured.

**`number-verification/v1/verify` exists** and 403s with *"Request must define a
phoneNumber"* — the 3-legged shape, where the subject comes from the token. Not
a missing endpoint.

**No CAMARA read endpoint was found for tenure**, at either `tenure/v1/retrieve`
or `sim-tenure/v1/retrieve`, even though the operator-side data is there (below).

### `/check` maxAge is in HOURS, capped at 2400 — boundary-tested on both surfaces

```
maxAge=2400  → 200
maxAge=2401  → 400  "maxAge" must be less than or equal to 2400
```

2400 hours ≈ 100 days. Consequence, stated as arithmetic rather than opinion:
`/check` can serve the `P30D` and `P90D` buckets of the published menu and
**cannot express `P180D` or `P365D` at all.** This is the same cap measured
2026-08-14, now boundary-tested (the 2400/2401 pair) and confirmed identical on
device-swap.

### The `kyc-match` score gradient — the most important measurement of the round

`kyc-match` does not return a match bit. It returns a *similarity score*, and
the score moves with how close you got:

```
name = "Alice Arnaud"   (correct)      → {"nameMatch":"true"}                        no score
name = "Bob Wrong"                     → {"nameMatch":"false","nameMatchScore":53}
name = "Alice Arnaut"   (ONE letter)   → {"nameMatch":"false","nameMatchScore":97}
```

That is a **warmer/colder oracle**. A requester that may guess repeatedly can
hill-climb the score to the subscriber's real registered name — which is
strictly worse than binary guessing, because binary guessing has no gradient to
follow. It is the repeated-query oracle again, but arriving through a single
response field instead of a sequence of thresholds.

**This forces a visible retraction.** The CAMARA proposal claims, in two places
(the §3.3 adoption checklist and the §3.3.1 illustrative table), that
`kyc-match` *"conforms as-is — scores are already bands (rule 7)."* That is
measurably wrong. A band is a coarsening: it destroys resolution inside the
bucket. A similarity score is the opposite — it *preserves* the distance to the
answer and hands it to the requester. The retraction is in the proposal, left
visible, with this measurement next to it. The profile's answer: return the
boolean only, never the score, with the threshold declared in the question off a
published coarse menu.

Also measured on this sandbox: `givenName`, `familyName`, `birthdate` and
`address` all answer `not_available` (only `name` is stored); `email` → 400
validation error; an empty request → 400
`KNOW_YOUR_CUSTOMER.INVALID_PARAM_COMBINATION`.

### `location-verification` has THREE states, not two

```
Paris, radius 10km   → {"verificationResult":"TRUE","lastLocationTime":"2026-08-11T04:00:16.503Z"}
Tokyo, radius 10km   → {"verificationResult":"FALSE", …}
Paris, radius 1km    → {"verificationResult":"TRUE",  …}
Paris, radius 100m   → {"verificationResult":"PARTIAL","matchRate":100, …}
```

`PARTIAL` is the endpoint saying *I cannot answer this at the resolution you
asked for.* Rounding it to `TRUE` or `FALSE` is the missing-fact-as-confident-
negative failure the proposal's §3.3.1 row 3 already has teeth about — signed,
and indistinguishable on the wire from a real answer.

And note what rides along on **every** response, including the ones that look
purely boolean: `lastLocationTime`, a raw timestamp. Even a catalog endpoint
whose headline field is a verdict hands back a raw value beside it. That value
is legitimately the operator's; it must never cross the wire to a requester.

### Operator-side data (Admin API), for completeness

READ axes confirmed: `location, reachability, roaming, simSwap, deviceSwap,
tenure, kyc`. `tenure` holds `latestTenureChange` + `contractType:"PAYM"`;
`kyc` holds `name:"Alice Arnaud"`.

So the tenure data **exists operator-side and has no CAMARA read endpoint**.
That is precisely why `tenure` and `simType` stay OUT of the wired predicate set
(PRD §9, dated today): a predicate whose only source is an operator-internal
admin surface is not catalog-backed, and wiring it would prove something about
this sandbox rather than about CAMARA.

### A grounding failure, recorded plainly

Earlier in this session the orchestrator stated there was **"no fact source
known"** for `tenure` / `simType`. That was wrong, and *this file already said
so*: the 2026-08-16 spike entry records the Admin data model carrying seven axes
including `tenure` and `kyc`, with the note "M5 touches three of the seven; the
rest are untouched, not unnoticed." The claim was made without re-reading the
evidence log it was written into. The conclusion happens to survive — tenure
still stays out, but for the *measured* reason above (no CAMARA endpoint), not
the asserted one (no data). Recorded because a right answer reached by not
checking is not evidence, and this log exists so nothing gets re-argued from
memory.

### Suite state at `e28bc0b` — ALL AGENT-RUN, user re-run PENDING

```
m1 20/20 · m2 10/10 · m3 23/23 · m4 33/33 · m5 48/48 · m6 28/28
poc/demo.mjs 22/22
```

Every one verified by exit code by the orchestrator. **No user has run this
tree.** An adversarial review round of M6 (blind fit-to-pass probe, independent
mutation sweep, can-fail audit, leak/honesty audit) was IN FLIGHT while this
entry was written; its findings are not yet known and will be recorded when they
land, not anticipated here.

### The M6 exit-code defect, independently mutation-proved — and one harness confound caught first

The exit-code fix recorded in the entry below was re-proved by the orchestrator
rather than taken from the author agent's report:

```
fix reverted   node poc/m6-check.mjs   FAIL 28 CRASHED MOCK RUN IS 1, NOT 2 …
                                       mock mid-run throw=2 (regression, must be 1)
                                       RESULT: 27/28    exit 1
fix restored   git diff --quiet        clean (byte-identical restore)
```

Worth recording for its own sake: **the orchestrator's FIRST mutation attempt
did not apply.** Its regex anchor did not match the shipped code; the script
printed `mutation applied: False`, and the "green" run that followed proved
exactly nothing — a passing suite against unmutated code. It was caught because
the script reported whether the mutation landed. Standing lesson, the same one
this log has hit before: **debug the degenerate — or the too-convenient —
result before believing it.** A mutation harness must state whether it mutated
anything, or a green run is indistinguishable from a no-op.

---

## 2026-08-17 (later) — Exit 2 was hiding a real regression; six spec deviations recorded (AGENT-RUN; user validation PENDING)

**EVIDENCE**
Every number here is **AGENT-RUN by exit code on this machine.** The earlier
2026-08-17 entry below is left exactly as it was recorded — its `27/27` was true
of the tree it was run on, and this round moved the count to 28.

**The defect, reproduced before it was fixed.** `main()` mapped ANY mid-run
throw to exit 2. Exit 2 is the signed contract for *the chosen backend could not
run* — but `--backend mock` has no prerequisites at all: no credential, no
network, nothing that can be unavailable. So a mock run that STARTED and then
threw could only be a code regression, and it reported itself as a skip.

```
# a genuine regression, injected as a throwing mock setBackstory:
node poc/demo.mjs      exit 2      <- BEFORE (reads as "prerequisite missing")
node poc/demo.mjs      exit 1      <- AFTER  (reads as "a run that failed")
```

A CI gate that treats 2 as skip-on-prerequisite — which is the correct reading
of the contract — would have swallowed that regression in silence. Same family
as the closed-field-set defect below: **the composition owns a boundary no
module owns, and an under-modelled boundary rounds optimistically toward
"fine".** Under `--backend orange` a mid-run throw stays 2, because there an
unreachable live operator genuinely IS a prerequisite failure.

Pinned by new case 28, which drives the REAL `main()` with a backend that starts
clean and throws on first use (the shape a regression has, and not the shape
case 24's could-not-start leg covers), and asserts the clean mock run alongside
so the case cannot pass by making every mock run exit 1.

**Mutation-proved** (revert → red → restore → green), not merely re-run:

```
fix reverted   node poc/m6-check.mjs   FAIL 28 … mock mid-run throw=2   RESULT: 27/28   exit 1
fix restored   node poc/m6-check.mjs   PASS 28 … mock mid-run throw=1   RESULT: 28/28   exit 0
```

**The exit-code contract, observed end to end, not asserted:**

```
clean mock run                                exit 0
--backend orange, credential deleted          exit 2   (+ printed prerequisites)
--oops                                        exit 2   (+ usage)
mock, backend starts then throws mid-run      exit 1   (orange, same throw: 2)
```

### Runs (all AGENT-RUN, exit code checked, never string-matched)

```
node poc/demo.mjs        RESULT: 22/22   exit 0
node poc/m6-check.mjs    RESULT: 28/28   exit 0
node poc/m1-check.mjs 20/20 · m2 10/10 · m3 23/23 · m4 33/33 · m5 48/48   all exit 0
spec/carrier-attestation.yaml parses; Predicate enum still the 3 wired types
```

**Two smaller items closed.** The closed-field-set control passed
`{ operator: {}, skipRequestFields: true }` to `operator.handle`, which reads
FLAT controls — `operator: {}` was dead copy-paste residue from `roundTrip`'s
nested shape, in the one file readers study line by line. And the requester nonce store
only ever GROWS (a request that never receives a response leaves its entry
resident forever); recorded as an honest limit at the store, in the demo's own
notes, and in `poc/README.md`. **Not built** — exercising a TTL would mean faking
elapsed time, and a stated limit beats an untested one.

**Six deviations from the frozen M6 spec, all now recorded, none left silent.**
Four were ALREADY in the decisions log and were not duplicated: the
parse-then-scan ordering of the duplicate-key scan, `findings.md`'s own
creation, the menu covering only ordered thresholds, and M3's reason length
staying unclamped. The 20 → 22 assertion delta was recorded outside §9 and its
entry now carries the count its siblings all carry. The dependency-injection
seams were **unrecorded anywhere** and got a new entry — with the honest note
that guard-disabling is a SEPARATE, deliberately published `controls` seam
(those really are `if` branches in production functions, and that is the point:
a guard never shown disabled has not been proven load-bearing).

**Why the PoC reads a precise SIM-swap date** is now stated where a reader hits
it (M5 source, CAMARA proposal §2.1, PRD §9) rather than left to be noticed as a
contradiction. The invariant governs the WIRE — the operator legitimately holds
the raw value, and the wire-byte scan is what proves only the bit crosses.
`/check` is unusable here for a MEASURED reason, not a preference: its `maxAge`
is in hours capped at 2400 (≈100 days, measured 2026-08-14), which cannot
express the published menu's `P180D` or `P365D` buckets at all. And
`/retrieve-age-band` — the surface that WOULD fit — is provider-optional and
**was never probed on the Playground: recorded as UNTESTED, not assumed
available and not assumed missing.** Probing it is the obvious next spike.
Documentation only this round: which endpoint M5 calls is unchanged.

---

## 2026-08-17 — M6 built: one-command demo + 27-case check, 18/18 mutants killed, and one defect found by probing the finished file (AGENT-RUN; user validation PENDING)

**EVIDENCE**
Every number in this entry is **AGENT-RUN by exit code on this machine**. No
user has run M6, and no network call was made in either backend mode. G1 (PRD
§4.4: `G1 = M1–M4 + M6 all user-validated`) is therefore **NOT met**.

### The spike came first, and it found five things — before a line was written

A throwaway composition spike outside the tree (mock only, zero credentials,
zero network) attacked the ladder's stated toughest assumption for M6: *the
modules compose without weakening any single module's guarantee*. It ran every
negative as a PAIR — guard ON must reject, and the same scenario with that guard
OFF must ACCEPT — so a control that could not accept failed the spike too.
41 cases, exit 0, 13 of its own mutations killed. Five findings shaped the
build:

1. **The repeated-query oracle (the headline, and the only one no module could
   have caught).** Each response is a clean windowed bit; the SEQUENCE is not.
   With a free-choice threshold, **9** signed, nonce-bound, expiring,
   end-to-end-encrypted, fully metered queries binary-searched the subscriber's
   exact swap age — **137 days, recovered exactly**, implied swap date
   `2026-04-02T00:00:00.000Z`. All 9 responses passed the same raw-value scan
   that assertion 1 uses, and all 9 verified. No module is wrong: M3 gates the
   *profile floor*, not the predicate threshold, and profile rule 1 hands the
   threshold to the requester on purpose. → decision #1 (quantised menu) and the
   honest-limit paragraph in CAMARA proposal §3.5.
2. **The hand-rolled request verifier had no duplicate-key defence.** M1's
   scanner was module-private and `verifyAttestation` cannot be reused on a
   request (it demands the closed ANSWER set). The spike signed request bytes
   carrying `floor` TWICE and the operator answered: V8 read `P90D`, a first-wins
   parser reads `P365D` — one signature, two agreements. → decision #2.
3. **`checkFloor` throws on a non-JSON value.** `JSON.stringify` in the
   rejection-message builder throws on a BigInt and runs a caller-supplied
   `toJSON`, so a bare `TypeError` escaped in the rejection path. Recorded by the
   spike as OBSERVED-not-fixed; fixed at the module (M3 22 → 23).
4. **The obvious canonical-predicate mapping is NOT injective.** A mutation
   dropping the threshold from the string left the whole spike GREEN while the
   operator answered `gte P1D` to a `gte P90D` question — both sides derived the
   same lossy string, so M1's "an answer can never answer a different question"
   quietly stopped holding. Separately, `roamingIn in [FR,BE]` rendered
   identically for `['FR','BE']` and the single-element set `['FR,BE']`; M4
   happened to reject the second, which is luck, not a defence.
5. **M3's unclamped, wire-derived reasons can exceed M2's envelope capacity,
   where `seal()` THROWS** — an unclamped refusal crashes the operator instead of
   refusing. Measured honestly at the spike: the worst reason a single 446-byte
   request envelope can actually provoke still FITS, so the clamp is insurance
   rather than a live bug — but that margin is a coincidence of two
   independently chosen constants (M2's cap and M3's reason prefix), not a
   property either module guarantees.

### And then a sixth finding, from probing the finished file

The build was written, green at 20/20 and 25/25, and mutation-clean at 16/16
before this was found — which is the point of recording it. An adversarial probe
sent hostile shapes at the operator's wire path directly (rather than through the
requester, which an attacker would not use) and turned up a **silent widening at the one
layer nobody had closed.**

Every layer underneath was already a closed set, each for the same stated reason:
M1's claims, M3's floor axes, M4's predicate fields. The outermost envelope — the
request object itself — was not, because no module owns it. Reproduced:

```
request : {"number":"+990100000099","predicate":{…},"floors":{"swapAgeMin":"P365D"},"nonce":"typo-1"}
verdict : answer
claims  : {"predicate":"simSwapAge gte \"P90D\"","result":true,…}
enforced: {"simType":"voice+data","tenureMin":"P2Y","swapAgeMin":"P90D"}   <- the OPERATOR floor
demanded: {"swapAgeMin":"P365D"}                                          <- what the requester believed
```

One letter (`floors`), the demanded floor silently dropped, `checkFloor` handed
`undefined`, the operator's own `P90D` applied, and a **signed** answer returned
with no error anywhere — the exact silent-widening-through-a-typo path M3's
closed axis set exists to kill, arriving one level further out where M3 cannot
see it. Fixed by closing the top-level request field set and refusing unknown
fields BY NAME (naming the misspelling is the actionable half; the name is
rendered only while short and printable, so an embedded newline cannot forge a
line in whatever log the reason reaches). Demo 20 → 22 assertions, check 25 → 27
cases, mutants 16 → 18.

Also probed and CLEAN in the same pass, recorded so they are not re-tried: ten
hostile predicate shapes off the wire (`null`, missing, array, string, number,
object `type`, object `value`, `['FR',null]`, `[]`, boolean) — none threw, none
was answered, every reason inside the clamp; a JSON-parsed `__proto__` key does
not pollute `Object.prototype`; a `floor` that is an array is `malformed floor`;
a numeric `nonce` is `missing nonce`. The requester's `buildRequest` DOES throw on a
malformed predicate — that is its own caller's input, so throwing is the M2/M3
rule working as written, and it means a requester's malformed question fails at
its own desk instead of burning a metered query.

**The general lesson, which is why this is in the log rather than only in the
diff: a closed-set discipline is only as good as its outermost layer, and the
composition owns a layer none of the modules do.** M6's POC gate was aimed at
exactly this failure class and the spike still looked one level too low.

### The build

`poc/demo.mjs` (873 lines, 282 comment / 509 code) and `poc/m6-check.mjs`
(27 cases). The spike was read as the composition reference and **rewritten, not
shipped** (AGENT_RULES: never ship the POC). M6 owns exactly four things no
module owns — the transport frame `{iss, payload, sig}`, the injective canonical
predicate string, the single-use nonce store, and the reason clamp — and each is
pinned by a case and killed by a mutation.

Two properties the spike did not have, added during the build:

- **Refusals past authentication are SIGNED and nonce-bound**, so the blind hub
  cannot forge a denial-of-service by inventing rejections. Before
  authentication they are deliberately UNSIGNED and the requester must treat
  them as hearsay: an operator cannot sign a refusal to a party it cannot name.
- **The off-menu refusal and the floor rejection both run BEFORE any fact is
  read.** A computed-then-discarded answer is still an oracle query.

### Runs (all AGENT-RUN, exit code checked, never string-matched)

```
node poc/demo.mjs        RESULT: 22/22   exit 0   (~5.4s; RSA-4096 keygen dominates)
node poc/m6-check.mjs    RESULT: 27/27   exit 0   (~15s)
node poc/demo.mjs --backend orange   (no credential)   exit 2 + prerequisites
node poc/demo.mjs --oops / --backend sqlite            exit 2 + usage
node poc/m1-check.mjs 20/20 · m2 10/10 · m3 23/23 · m4 33/33 · m5 48/48   all exit 0
```

`m5-check-live.mjs` was NOT run — it needs a credential and the network, and
this round made no live calls at all.

### Mutation sweep — 23 mutants, 23 killed, 0 survivors

Working-copy `cp` backups, never `git checkout` (which would have reverted
tracked files to HEAD and silently wiped the uncommitted fix under test).

M6 (18/18, each red on `m6-check.mjs`): dup-key scan off · menu check off ·
floor gate off · request auth off · directory accepts any `iss` · nonce store
off · nonce never consumed · `iss` hint picks the key · canonical string drops
the threshold · canonical string joins arrays with `,` · reason clamp off ·
`getFacts` throw uncaught · unanswerable predicate not refused · refusal
signature unchecked · needles lose `swapAgeMs` · refusals sent unsigned ·
closed request field set off · field name echoed raw.

M1/M3 (5/5): M3 renders with `JSON.stringify` again · M3 `[unrenderable]` guard
removed · M1 scanner blind · M1 compares raw instead of decoded keys · M1
`export` removed (a loud `SyntaxError`, no green tally — which is the correct
failure for a missing export).

### The check is offline in BOTH backend modes, and the seam claim is byte-exact

`--backend orange` runs M5 through an INJECTED transport replaying captured
Playground shapes, the same technique `m5-check.mjs` uses. With the key set and
the nonce held fixed, the two backends produce a **byte-identical signed frame**
— signature included, since Ed25519 is deterministic:

```
{"predicate":"simSwapAge gte \"P90D\"","result":true,"nonce":"a1b2c3…","exp":1786924860000}
```

That is the strongest form FR5's "only the facts source swaps" claim can take
offline. It does not and cannot prove the Playground still answers today — that
is the live `--backend orange` run, and it is the user's.

### One deliberate deviation from the frozen build order

The specified operator pipeline put the duplicate-key scan inside the
signature-verification step, before the parse. It runs **after** the parse
instead, because M1's exported scanner carries a stated precondition — the text
must already have parsed as JSON, or the key slice it takes can itself throw on
malformed bytes. That is M1's own internal order (signature → parse → scan) and
matching it was preferred to hardening a user-validated module further. The
guarantee is unchanged: nothing from the request is acted on until both the
signature and the scan have passed.

### What is NOT claimed

- No user run. No live Orange call. G1 not met.
- Quantisation CAPS the oracle at ≈2 bits; it does not close it, and the
  proposal says so in those words.
- `poc/demo.mjs` is over §4.3's "a few hundred lines" bound if the whole file is
  counted (873 total, 509 code, roughly half of that the reader-facing
  narrative). Recorded rather than trimmed.

---

## 2026-08-17 — G2 RE-CLOSED at the final v0.3.0 state: user re-ran M5 clean at `8e842c3` (48/48 offline + 11/11 live)

**EVIDENCE**
**This closes the post-gate review round's "user re-run pending"** — the last
pending marker the tree was carrying, and the entry immediately below is the
round that opened it. That round's fixes touched all three M5 files, so the
`4ac60e9` run recorded further down no longer covered the code. The gap is
closed by a run, not by assuming it carried over.

The user personally ran M5 on their own machine on the working tree that
became commit `8e842c3` — the v0.3.0 release state, every review-round fix in,
the code shipping unchanged from there — and reported both suites clean:
`node poc/m5-check.mjs` **48/48** and the live
`ORANGE_BASIC_AUTH=… node poc/m5-check-live.mjs` **11/11**.

**M5 is therefore user-validated LIVE at the shipped state, and G2 (PRD §4.4:
`G2 = M5 user-validated live`) is MET with no asterisk and nothing pending.**

### The full user-run record for M5, in order

Four user runs exist for this module. They are listed separately rather than
collapsed, because each covers a different tree state and only the last one
covers what ships:

| # | Commit | Offline | Live | What it covers |
|---|---|---|---|---|
| 1 | `2fd62ba` | 44/44 | 10/10 | pre-review state; **undated at the time** — recorded later for completeness |
| 2 | `69b6f2e` | 47/47 | 11/11 | post-adversarial-review; **the first G2 in the project** |
| 3 | `4ac60e9` | 48/48 | 11/11 | post-release-gate; G2 re-established there |
| 4 | `8e842c3` | **48/48** | **11/11** | post-review-round — **the shipped v0.3.0 state** |

Runs 1–3 are history: the same module at earlier tree states, each superseded
by a round of fixes that changed code they had already covered. Run 4 is the
one the release rests on. Nothing about M5 is pending.

### Release-gate corroboration at `8e842c3`

The v0.3.0 release gate re-ran the offline ladder independently at the
committed state. This corroborates the user's run; it does not substitute for
it — the G2 record is run 4 above. The live suite was NOT re-run by the agent
(it costs Playground quota and the user's run was clean).

| Check | Exit | Result |
|---|---|---|
| `node poc/m1-check.mjs` | **0** | 19/19 |
| `node poc/m2-check.mjs` | **0** | 10/10 |
| `node poc/m3-check.mjs` | **0** | 22/22 |
| `node poc/m4-check.mjs` | **0** | 33/33 |
| `node poc/m5-check.mjs` | **0** | 48/48 |
| secret scan of the review-round diff | — | clean; the only matches are the offline suite's declared SYNTHETIC fixture credential and `ORANGE_BASIC_AUTH` env references |

Every count above is by **exit code**, not by reading a printed tally.

### Open items carried into M6 (unchanged by this run)

Nothing about M5 is pending. Two items remain open and are carried honestly
rather than closed by this release: the M3 `describe()`-throw class, and the
spec-sketch predicate types that are not wired to the PoC (M6 wires or trims
them).

## 2026-08-17 — Post-gate code review round: two adapter redaction-order defects reproduced red and fixed green; G2 re-opened, then re-closed by the user run above

**EVIDENCE**
An 8-angle review of the M5 branch diff found and fixed five code defects.
The two adapter defects were **reproduced against the unfixed tree first**
(a scripted repro with an injected transport, exit 1 pre-fix / exit 0
post-fix; the offline suite stayed 48/48 exit 0 throughout):

1. **`joinStored()` clamped before redacting.** A 78-char known secret planted
   in a stored `countryName` echo produced a `write verification FAILED`
   message carrying the secret's first 48 chars verbatim and no `[REDACTED]`
   (observed: `fragment leaked=true, [REDACTED] present=false`). The exact
   clamp-before-redact fragment leak the `show()` comment documents, one step
   upstream of it — structurally invisible to the suite because the fixture
   secret is 44 chars (< BRIEF_MAX 48) and planted in the sim axis, which
   never passes through `joinStored`. Fixed by redacting each string element
   before the clamp; post-fix the same repro prints `[REDACTED]`, no fragment.
2. **`tokenFor()`'s `await res.text()` sat outside the try that redacts.** A
   token stream dying mid-body rejected there and the planted secret printed
   raw (observed: `secret leaked=true`); the identical /security Low was fixed
   in `post()`'s send only. Post-fix: `token response read failed (camara):
   … [REDACTED]`.

Three live-check faults were fixed by inspection (verified by verifier agents
against the code paths, not run live): the raw admin token bootstrap cached
`access_token: undefined` off a 401 JSON body and `undefined === null` never
refetches — every later call sent `Bearer undefined` and case 11 blamed QUOTA
for an AUTH fault (a non-JSON body additionally threw a raw SyntaxError
quoting the wire body); the courtesy re-script between case 11 and
`conclude(11)` was unguarded, so a transient failure there killed an all-green
run before the tally printed; and case 11's `endSlots < QUOTA_CAP` conjunct
made an at-cap account red under a name blaming a cleanup that succeeded
(now a separate warning).

One further adapter defect, from a review candidate adjudicated AFTER the round
above rather than during it, was fixed the same way:

- **`assertNow()` admitted a safe integer past `Date`'s range.** `9e15` cleared
  the safe-integer and `swappedAtMs < 0` checks, then
  `new Date(swappedAtMs).toISOString()` threw a bare `RangeError: Invalid time
  value` at the caller — the same "opaque error replaces the loud one" class as
  the `joinStored`/`show` fixes above. Bounded at `MAX_EPOCH_MS`
  (8640000000000000), which covers both `setBackstory` and `getFacts` from the
  one check. Mutation-proven: repro exit 1 with the bound reverted (bare
  `RangeError`), exit 0 with it restored (`invalid now: 9000000000000000
  (beyond Date's representable range …)`); no suite case added, 48/48 exit 0
  unchanged.

**Consequence: all three M5 files changed, so the `4ac60e9` user run no longer
covered the tree — G2 was re-opened, counts unchanged (48/48 + 11/11
expected), user re-run of the two-line runbook pending. The user re-ran it the
same day and reported both clean, which re-closed G2 at `8e842c3` — see the
entry above.** Docs-honesty fixes in the same
round: the CHANGELOG headline attributed "the first G2" to the `4ac60e9` run
(the run table below says `69b6f2e`); the root README still said "four modules"
with M5 absent at v0.3.0; case 48's comment said "three legs" while the case
asserts four.

## 2026-08-17 — a throwaway LIVE convergence probe (user-run, `+990100000099`) settled the Admin `location` write shape and moved two other axes from ASSUMED to MEASURED-GOOD

**DECISION**

After the location 400 above named
`lastLocationTime`, the user ran a probe that kept re-submitting the Admin
UPDATE, one 400 at a time, until it converged: round 1 → `400
"data.location.available" is required`; round 2 → `400 "data.location.radius"
is required`; round 3 → `200 OK`, read back intact. Recorded:
(1) **The settled field set is `{latitude, longitude, lastLocationTime,
available, radius}`.** The adapter now writes all five; `available: true`
(every scripted position is one the operator can currently place) and
`radius: 500` (the ONE decision made outright rather than copying the probe's
own placeholder `0` — 500 is the value the same READ showed already resident
in that slot, and a zero-radius write would claim a precision the operator
never asserted). Both join the read-after-write loop as their own axes
(`geoAvailable`, `geoRadius`), the same `geoAt` precedent applies for the same
reason: a mismatch folded into `geo` reads as the wrong bug.
(2) **`kyc:{name}` and `deviceSwap:{latestDeviceChange}` are corrected from
ASSUMED to MEASURED-GOOD**, not reopened: the same converged READ returned both
sub-objects verbatim, closing the "still untested" label this log carried for
`kyc` below. The read-after-write guard on both stays wired regardless —
measured once is not guaranteed forever.
(3) **`tenure:{latestTenureChange, contractType}` exists operator-side, with
no CAMARA read endpoint** (both `tenure/v1/retrieve` and
`sim-tenure/v1/retrieve` answer `400 "unhandled path"`) — this CONFIRMS the
existing decision below (2026-08-16 line, M4 spec) that `tenure` stays out of
the wired predicate set; it is not reopened and no predicate is wired from it.
(4) **The generalisable lesson from the prior entry stands, refined rather than
reversed**: an observed READ shape did not tell the write field set for
`location`, but a CONVERGING PROBE — one field named per round rather than one
live run per field — closed the gap in three rounds instead of three separate
live gates. Counts moved: m5 offline 57 → 58. Agent-run; user re-run of the
live gate stays PENDING.

## 2026-08-17 — the same live run exposed a GROUNDING failure: `m5-check-live.mjs` was the one file the 3 → 6 round never touched (11 → 19 cases)

**DECISION**

Recorded:
(1) **The mechanism is general, not a slip.** It is the only check in the tree
that cannot be run offline, so it is the only one whose drift from a moved
contract nobody could observe until the gate. Every sibling reds on a clean
clone; this one needed credentials to red at all.
(2) **"It threw" is not evidence a guard fired.** The write-trap case caught a
backstory-validation throw while asserting it had caught the built-in
shadowing. It now asserts it failed for its OWN reason.
(3) **The fix is a new offline case 1**: the file's single story definition is
pinned against the adapter's closed field set — the full story must PASS
validation (proven by reaching a throwing transport sentinel), every field must
be required, and an unknown field refused by name. Zero credentials, so a
future field addition reds on a clean clone.
(4) **The live path now covers all six predicates**, each with its negative,
including the `/check`-vs-`/retrieve-date` surface choice read off the wire.
Evidence is an injected-transport REPLAY (19/19 exit 0) plus five killed
mutations, and it is labelled as proving control flow only. **G2 stood
PENDING at this round** — nothing here was a live measurement. **Superseded
2026-08-18: the user ran `node poc/m5-check-live.mjs` live at tip `3276ed0`
and reported 19/19, re-meeting G2 at the current 6-predicate count — see the
latest entry above.**

## 2026-08-17 — the FIRST LIVE run of the 3 → 6 tree corrected the Admin `location` write shape (measured by the USER; agent has no credentials)

**DECISION**


`admin UPDATE` answered `400 BAD_REQUEST "\"data.location.lastLocationTime\" is
required"`. The adapter wrote the bare `{latitude, longitude}` pair. Recorded:
(1) **This is the assumed-shape design working, not failing.** The axis was
shipped as an explicit guess on the argument that a wrong one fails LOUD naming
the axis rather than scripting a position that never took effect — and it did,
on first contact, with the missing field named.
(2) **An OBSERVED READ shape does not tell you the REQUIRED WRITE field set.**
This downgrades the reasoning that ranked `kyc` "best-supported of the three"
because its field name had been seen in a READ body. Written into the code
against that axis.
(3) **The instant is derived from the INJECTED clock**, never `Date.now()` —
the same rule every other scripted instant in M5 follows, and the property that
makes the write payload reproducible.
(4) **It never becomes a readable fact.** `getFacts` reads no
`lastLocationTime` from either direction, and the value now sits in the
wire-byte needle inventory in all three spellings so a future leak reds.
(5) **The run ABORTED at location, so the `kyc: {name}` write shape is STILL
UNTESTED** and stays labelled ASSUMED everywhere it appears. Nothing is claimed
about it in either direction.
Counts moved: m5 offline 56 → 57. m6 (45) and demo (33) are unchanged in count
but changed in content — all three are AGENT-RUN with a user re-run PENDING.
Six mutations, six killed.

## 2026-08-17 — `numberMatch` BUILT; the wired predicate set is now the signed SIX (AGENT-RUN, user validation PENDING)

**DECISION**

`simSwapAge`,
`deviceSwapAge`, `roamingIn`, `presentIn`, `numberMatch`, `reachable`. The
threshold rides off the published menu `60 | 70 | 80 | 90`, the operator
compares internally, and the score never crosses the wire in any spelling.
Recorded:
(1) **`claimed` is the only predicate field that is neither a type nor a
window** — the attribute value the REQUESTER wants compared. It is legal only
for the types that declare it (refused by name elsewhere, like any unknown
field) and it is part of the SIGNED predicate string, or an answer about "does
Bob match?" would verify as an answer about "does Alice match?".
(2) **Two measured response shapes that a naive implementation gets wrong.**
`nameMatch` is the STRING `"true"`/`"false"` — and `"false"` is truthy, so an
unguarded read reports a NON-match as a match. And an EXACT match carries no
score at all, so "compare score against threshold" alone answers `false` to the
strongest possible match.
(3) **The operator learns what the requester claims.** Inherent to a comparison
and disclosure in the OTHER direction; recorded rather than glossed. Profile
mode narrows what the OPERATOR discloses and does not make the requester's query
private — Mode A retains the query log either way.
(4) **An incidental measurement:** the mock needed a score source, and
Jaro-Winkler — chosen independently as a plausible standard metric — reproduces
BOTH measured Playground values exactly (97 for the one-letter near miss, 53 for
the unrelated name). Evidence, not proof, and nothing depends on it.
Counts moved: m4 38 → 40, m5 54 → 56, m6 43 → 45, demo 30 → 33. Twelve more
mutations; **one SURVIVED — the kyc-name write-back, the identical gap the
location axis had, in the identical place**, which is the argument for pinning
every assumed write shape rather than one representative of them.
**One real FLAKE was caught and fixed:** a new case scanned the two-character
needle `97` against RSA ciphertext and against an unblanked random hex nonce,
which is a ~1-in-8 and ~1-in-60 false red — the exact trap this repo already
documented for short needles. Split by artifact class, as the wire scanner
already was.

## 2026-08-17 — `presentIn` BUILT; the predicate set is 3 → 5 so far this round (AGENT-RUN, user validation PENDING)

**DECISION**

The third state is the whole
of it: `location-verification/v1/verify` answers `TRUE`, `FALSE` and `PARTIAL`,
and `PARTIAL` produces a signed REFUSAL carrying no bit. Four things recorded:
(1) **The published PARTIAL policy is a FLOOR AXIS**, `partialPolicy`, with one
legal value (`refuse`) — so "the requester may only tighten it, using the
existing rule-5 machinery" is literally what the code does, and a request asking
to have PARTIAL rounded for it dies at the floor gate before any fact is read.
This moved a user-validated module: **M3 24 → 25 cases**, and that count is
AGENT-RUN.
(2) **The AREA is canonicalised by KEY, not by typing order.** `JSON.stringify`
serialises an object in insertion order, which for a parsed request is whatever
the requester typed; two spellings of the same circle would otherwise produce
two signed predicate strings and one requester would get its own correct answer
back as a `predicate mismatch`.
(3) **`lastLocationTime` is not filtered out — it is never read.** There is no
line that reads it, so there is nothing to filter.
(4) **An honest residual, added not removed:** an area is a dial (centre plus
radius) and is walkable toward a position the way a duration threshold is
bisectable. `presentIn` gets no bucket menu — the signed decision does not give
it one, and there is no natural coarse set of circles the way there is of
durations — so the cap here is the operator's own resolution plus the
rate-limit/billing backstop. Weaker than the duration menu, and written down as
weaker.
Counts moved: m3 24 → 25, m4 36 → 38, m5 52 → 54, m6 40 → 43, demo 27 → 30.
Fourteen more mutations, fourteen killed — **one of which (the location
write-back) SURVIVED on the first pass** and exposed a genuinely unpinned guard:
the read-after-write comparison that makes this round's assumed Admin write
shapes survivable was itself covered for the device axis and not for the
location one. Pinned, plus two more mutations against the fix.

## 2026-08-17 — `deviceSwapAge` BUILT; the predicate set is 3 → 4 so far this round (AGENT-RUN, user validation PENDING)

**DECISION**

The signed design above
is now code: same bucket menu as `simSwapAge`, same `gte` compare, its own
fact. Three things the build settled that the design had only asserted, each
recorded because they are the kind of detail a design round cannot reach.
(1) **The reference adapter now prefers the profile-conforming SURFACE.**
`/check` answers a bit about a `maxAge` window in HOURS capped at 2400
(boundary-tested), so `P30D`/`P90D` questions are answered by `/check` — the
operator never reads a date — and only `P180D`/`P365D` fall back to
`/retrieve-date`. There is deliberately NO rounding down to a window `/check`
can express: that would answer a question nobody asked, signed.
(2) **A coarse `/check` answer is a bit about ONE window, so it carries that
window and the compare refuses unless it EQUALS the threshold asked.** Without
the equality an adapter could answer "not swapped in 30 days" to a "90 days?"
question and the bit would look perfect on the wire.
(3) **A new seam, `factQuery`.** Three of the six predicates make the operator
ask its own upstream a question-shaped question, so part of the predicate has
to reach the adapter. It reaches it through one validating chokepoint that
never throws, invokes nothing caller-supplied and returns frozen primitives or
`{}` — never `req.predicate` itself, which would put unvalidated wire objects
into the one module that builds outbound HTTP. Measured while pinning it: a
hostile value on a MENU'D type never reaches the adapter at all, because the
published menu refuses it before any fact is read.
Counts moved: m4 33 → 36, m5 48 → 52, m6 38 → 40, demo 22 → 27. Twelve
mutations against the round's new guards, twelve killed.

## 2026-08-17 (latest) — The wired predicate set goes 3 → 6 (user-signed; DESIGN, not yet built)

**DECISION**

`simSwapAge`, `deviceSwapAge` (NEW — not one of the
original seven), `roamingIn`, `presentIn`, `numberMatch`, `reachable`. Every
one is backed by an endpoint **observed answering live** on the Playground
today (findings, dated entry: sim-swap `/check` + `/retrieve-date`,
device-swap `/check` + `/retrieve-date`, device-roaming-status,
location-verification `/verify`, kyc-match `/match`,
number-verification `/verify`). This is **not a reversal** of the same-day
trim to 3 — it is that decision's PRINCIPLE applied to new evidence: *wire
only what a real fact source answers.* The trim removed four types nothing
could compute; the sweep then found live sources for four of them, and one
more (`deviceSwapAge`) that was never on the list. `tenure` and `simType` stay
OUT: the data genuinely exists operator-side (the Admin dataset carries a
`tenure` axis with `latestTenureChange` + `contractType`), but **no CAMARA
read endpoint was found** at either `tenure/v1/retrieve` or
`sim-tenure/v1/retrieve` — both `400 "unhandled path"`. A predicate whose only
source is an operator-internal admin surface proves something about this
sandbox, not about the catalog.

## 2026-08-17 (latest) — `deviceSwapAge` takes the IDENTICAL shape to `simSwapAge` (user-signed; DESIGN)

**DECISION**

Same coarse bucket menu
`P30D | P90D | P180D | P365D`, `/check` where the bucket fits inside the
measured 2400-hour (≈100-day) cap, the date path above it. Deliberately not a
new shape: two facts that answer the same question about different hardware
should not teach a reader two grammars, and a second shape is a second place
for the window to widen quietly.

## 2026-08-17 (latest) — `numberMatch`: the requester declares its THRESHOLD in the question, off a published menu of 60 / 70 / 80 / 90 and nothing else; the operator compares internally and answers a BOOLEAN; the score never crosses the wire (user-signed; DESIGN)

**DECISION**

Two halves, both load-bearing. *Why a
threshold at all:* requesters genuinely need their own tolerance — real
names vary by accent, middle name, transliteration and typo, and that is
exactly why CAMARA returns a score in the first place. Forcing one operator
threshold on everybody would either reject legitimate matches or accept sloppy
ones. Profile rule 1 already says the window belongs in the question. *Why a
menu and not free choice:* a free-choice threshold is binary-searchable in
precisely the way the M6 spike binary-searched the swap date — same oracle,
same nine queries, same quantisation answer. And the measured `kyc-match`
behaviour is worse than a threshold walk: it returns a similarity **gradient**
(`"Bob Wrong"` → 53, `"Alice Arnaut"` — one letter off — → 97), which lets a
requester hill-climb to the subscriber's real registered name. Boolean out,
score never on the wire, off-menu refused.

## 2026-08-17 (latest) — `presentIn`: boolean out, and `PARTIAL` REFUSES (user-signed; DESIGN)

**DECISION**

`location-verification/v1/verify` has three states,
measured: `TRUE`, `FALSE`, and `PARTIAL` (Paris at a 100 m radius). `PARTIAL`
is the operator saying *I cannot answer at the resolution you asked for*, and
it is **not rounded** to yes or no — it produces a refusal, the same honest
outcome as a straddling band or a missing fact. Rounding it would sign a
confident answer indistinguishable on the wire from a real one. The operator
PUBLISHES its PARTIAL policy (default: refuse) and the requester may only
TIGHTEN it, never loosen — the existing rule-5 floor machinery, no new
mechanism. `lastLocationTime` (a raw timestamp that rides on *every*
location-verification response, including the boolean-looking ones) never
crosses the wire.

## 2026-08-17 (latest) — Five rules apply to all six predicates, no exceptions (user-signed; DESIGN)

**DECISION**

(1) A signed boolean or a refusal — never a value, a
score or a date. (2) An off-menu threshold is refused **loudly** and never
rounded to the nearest bucket. (3) Anything the operator cannot answer
honestly is a refusal. (4) The operator publishes the floor; the requester may
tighten only. (5) Raw values the operator legitimately holds stay
operator-side. Written as one list rather than per-predicate because a rule
that holds for five of six is not a rule.

## 2026-08-17 (latest) — On the probing oracle generally: the residual walk is priced and bounded at the layer ABOVE this profile (user's position, recorded as the project's stance)

**DECISION**

Per-subject rate limits, per-query billing and the
operator's own query log are where a walk is made expensive, throttleable and
auditable. THIS profile's duty is narrower and absolute: **the raw value never
crosses the wire.** Quantisation caps resolution; it is not claimed to close
the oracle, and the claim is not upgraded now that the predicate set is wider.

## 2026-08-17 (latest) — `/retrieve-age-band` DOES NOT EXIST on the Orange Playground; the previous entry's "UNVERIFIED" is now CLOSED, unfavourably

**DECISION**


`400 {"code":"BAD_REQUEST","message":"unhandled path"}` — the Playground's own
signal for an unwired route. The entry below recorded its availability as
untested rather than assumed in either direction; it has now been probed and
the answer is the unflattering one. Consequence: band → bucket mapping
**cannot be demonstrated live** — it stays mock-only or documented, never
claimed. The `/check` boolean surface, by contrast, does exist and answers
(`{"swapped":false}`), and its `maxAge` cap was boundary-tested at 2400 hours
(2400 → 200, 2401 → 400) on both sim-swap and device-swap.

## 2026-08-17 — Exit 2 is reserved for a backend that COULD NOT RUN; a crashed mock run is a FAILURE (M6)

**DECISION**

Not a planned decision — a defect found
by asking what a genuine regression looks like to a CI gate. `main()` mapped
any mid-run throw to 2, but `--backend mock` has no prerequisites at all (no
credential, no network, nothing that can be unavailable), so a backend that
STARTED and then threw can only be a code regression. A gate that correctly
treats 2 as skip-on-prerequisite would therefore have swallowed a real
regression in silence. Reproduced with a throwing `setBackstory`: 2 before, 1
after. Under `--backend orange` a mid-run throw stays 2 — there an unreachable
live operator genuinely IS a prerequisite failure. The in-code comment had the
direction backwards ("reporting it as a failed assertion would be the more
flattering lie"); the flattering lie is the other one. Same family as the
closed-field-set defect below: **the composition owns a boundary no module
owns, and an under-modelled boundary rounds optimistically toward "fine".**
M6: 27 → 28 cases.

## 2026-08-17 — The requester nonce store's unbounded growth is DOCUMENTED, not built (M6)

**DECISION**

The single-use store deletes a nonce when its response is
verified, so a request that never receives one — rejected by the hub, dropped
in transit, answered after the requester gave up — leaves its entry resident
forever. Harmless in a demo issuing a handful of requests against an injected
clock; unbounded memory in anything real. A deployment evicts on EXPIRY (the
answer's validity window is already the natural TTL). NOT built here: the demo
would have to fake elapsed time to exercise it, and **a stated limit beats an
untested one** — the same rule the rest of this repo's honest limits follow.

## 2026-08-17 — Four DEPENDENCY-INJECTION seams, one code path each (M6)

**DECISION**


Recorded because they are a deviation from the frozen shape and would
otherwise read as test scaffolding in production code. `createWorld({keys})`
(RSA-4096 keygen is ~2.7s/key and the check builds a world per case),
`buildRequest({number, nonce})` (a byte-reproducible transcript is how the two
backends are proved to emit IDENTICAL signed claim bytes),
`createBackend(mode, {basicAuth, fetchImpl})` (replays captured Playground
bytes offline; the `mode` branch is FR5, the user-facing `--backend`, not a
test flag), and `main(argv, {createBackendImpl})` (added 2026-08-17 to drive a
started-then-crashing backend through the real entry point). Each is a default
parameter: no `if (test)`, no `NODE_ENV`, no branch that exists only for a
suite. **Stated honestly:** guard-disabling is a SEPARATE seam — the `controls`
flags on `hub.route` / `operator.handle` / `rp.verifyResponse` ARE `if` branches
in production functions, and that is deliberate and published, because a guard
never shown disabled has not been proven load-bearing. A reader running the
demo passes none of them.

## 2026-08-17 — Why the PoC reads a PRECISE SIM-swap date, and what that does and does not say (M5/M6, documentation only)

**DECISION**

The question is fair: the
profile's own argument favours coarse surfaces, and `/retrieve-date` is the
surface the proposal itself lists as NON-conforming. Three things, none of them
a walk-back. (1) The invariant governs the WIRE. The operator legitimately
holds the raw value — it is the operator's own subscriber data, and windowing
is something it does TO that value; what must never happen is the value
reaching the requester, which the wire-byte scan proves by looking for the raw
needles in the sealed payload and finding only the bit. (2) `/check` is not
used for a MEASURED reason, not a preference: its `maxAge` is expressed in
HOURS with a cap of 2400 (≈100 days, measured 2026-08-14), so it cannot
express the published menu's `P180D` or `P365D` buckets at all — it cannot
serve the profile as specified. (3) `/retrieve-age-band` is the surface that
WOULD fit, and it is provider-optional; **its availability on the Orange
Playground is UNVERIFIED — never probed, recorded as untested rather than
assumed either way.** Which endpoint M5 calls is unchanged this round.

## 2026-08-17 — Predicate thresholds are QUANTISED to a published menu (M6 decision #1, user-signed), and the repeated-query oracle is recorded as an honest limit

**DECISION**

The M6 composition spike found the one hole no single module
can see: every individual response is a clean windowed bit, but the SEQUENCE
is not. Because profile rule 1 puts the window in the QUESTION and hands the
threshold to the requester, **nine** legal, signed, sealed, metered queries
binary-searched the subscriber's exact swap age (137 days, recovered exactly)
— with every response passing every check and the raw value nowhere on the
wire. Floors do not reach it: M3 gates the *profile* demanded, not the
threshold asked. The demo operator therefore publishes a coarse menu next to
its floor (`P30D | P90D | P180D | P365D`) and **refuses** anything off it —
refuses, never rounds, because rounding answers a question nobody asked. This
CAPS resolution at the bucket (≈2 bits/year); it does not close the oracle,
and it is written down as a cap. Only ORDERED thresholds get a menu, which
after the enum trim means exactly one type — `simSwapAge`; `roamingIn` takes a
set, which has no ordering to bisect, and `reachable` is already a single bit
at full resolution, so the menu's scope is a statement, not an oversight.
Two further
mitigations: per-subject rate limits + per-query billing are the economic
backstop (ADOPTED — Mode A's commercial rail is also its defence); a monotone
tighten-only repeat rule was CONSIDERED and NOT adopted (it defeats bisection
but leaves a one-directional walk — 137 queries instead of 9, ~15× cost and
still a complete recovery: a constant factor, not a property; and it makes a
second legitimate question depend on the first with no way to scope or expire
that state). Written up in the CAMARA proposal §3.5.

## 2026-08-17 — The top-level REQUEST field set is CLOSED (M6)

**DECISION**

Not a
planned decision — a defect found by an adversarial probe of `poc/demo.mjs`
*after* it was written and green. Every layer under it was already closed (M1's
claims, M3's axes, M4's predicate fields) and the outermost envelope, which no
module owns, was not: a request carrying `floors` — one letter off — had its
floor silently DROPPED, so `checkFloor` saw no requested floor, applied the
operator's own `P90D`, and signed an answer while the requester believed it
had demanded `P365D`. Silent widening arriving through a spelling mistake,
which is M3's closed-axis argument one level further out. Unknown fields are
now refused by name (the misspelling is the actionable half), with the name
rendered only while short and printable so an embedded newline cannot forge a
log line. The lesson generalises: **a closed-set discipline is only as good as
its outermost layer, and the composition owns a layer none of the modules do.**
Demo: 20 → 22 assertions (the guard and its control); check: 25 → 27 cases.

## 2026-08-17 — The subscriber number rides INSIDE the sealed, signed request (M6, user-signed)

**DECISION**

The hub therefore never sees it, which is what FR3
requires. But it IS in the request, and that is a demo stand-in for
token-derived identity, stated in the demo output and here rather than
glossed: a real 3-legged deployment derives the subject from the access token
instead of asking for an identifier — the shape CAMARA's own
`GET /device-phone-number` already takes (no request body at all),
generalised catalog-wide by profile rule 4.
**Correction (2026-08-24 re-verification):** the original wording here —
"NumberVerification already makes that omission normative" — did not
survive. `POST /verify` is 3-legged and REQUIRES an identifier
(`phoneNumber`/`hashedPhoneNumber`; the repo's own live measurement got
`403 "Request must define a phoneNumber"`); there is no CAMARA rule making
identifier omission normative across 3-legged flows generally. Only
`GET /device-phone-number` is structurally identifier-free.

## 2026-08-17 — Spec sketch `Predicate` enum trimmed 7 → 3 (M6, user-signed)

**DECISION**

`spec/carrier-attestation.yaml` now lists only the types the
PoC wires end to end — `simSwapAge`, `roamingIn`, `reachable` (the boolean
`value` branch stays, because `reachable` needs it and the reference module
rejects the string spelling). `tenure`, `simType`, `presentIn` and
`numberMatch` were aspirational: nothing computes them, so a reader could send
a schema-valid request the reference operator refuses — an enum answering for
facts that do not exist, the fabricated-fact class M4 closed, one layer up.
They move to a **future-work note** in the CAMARA proposal §3.3.1 rather than
being deleted; `tenure` and `simType` remain FLOOR axes and are unaffected,
and `tenure` additionally carries the open MNP question (§9.8 of the
proposal), which minting it as a predicate would have shipped as settled. The
normative profile enumerates no predicate types (proposal §3.2), so nothing
normative moved. YAML re-parsed after the edit.

## 2026-08-17 — M1 exports its duplicate-key scanner; duplicate-key REQUESTS are rejected outright (M6 decision #2, user-signed)

**DECISION**

A signed request is
signed bytes too and the equivocation is symmetric — one signature over bytes
carrying `floor` twice lets the operator enforce `P90D` while the requester
believes it demanded `P365D`. `verifyAttestation` cannot be reused for a
request (it demands the closed ANSWER set), so M1 exports
`hasDuplicateTopLevelKey` and M6 borrows it rather than keeping a second,
divergent copy — the copy that would face the wire first. The export states
its precondition (the text must already have parsed as JSON) and M6 calls it
in M1's own order: signature → parse → scan. The requester's remedy is a clean
re-request: **no partial acceptance, and never a pick between the two
values.** M1: 19 → 20 cases.

## 2026-08-17 — M3 fix point closed: `checkFloor` never throws on wire input

**DECISION**

The rejection-message builder used `JSON.stringify` on the offending
value, which throws on a BigInt and runs a caller-supplied `toJSON`; either
way a bare `TypeError` escaped and replaced the module's loud named-input
rejection — in the rejection path itself. The renderer now invokes nothing
caller-supplied (M4's post-release-gate `describe()` shape), with an
`[unrenderable]` floor because `Array.isArray` throws on a revoked Proxy.
Neither shape survives a JSON round trip, so the envelope's transit was what
kept it unreachable — a transport accident, not a contract, which is why it
is fixed at the module rather than documented at the composition. Reason
length stays unclamped here on purpose: the clamp belongs on the side that
knows the envelope capacity, i.e. M6. M3: 22 → 23 cases.

## 2026-08-16 — G2 RE-ESTABLISHED: user re-ran M5 clean at `4ac60e9` (48/48 + 11/11 live)

**EVIDENCE**
> **SUPERSEDED as a statement about what ships, 2026-08-17.** The run below is
> confirmed and stands as the record of that tree state. What it no longer is,
> is the *final* state: the 2026-08-17 post-gate review round changed all three
> M5 files after it, so `4ac60e9` became run 3 of 4 and G2 was re-opened and
> then re-closed by the user's run at `8e842c3`. Read "final release state" in
> this entry as "final state as of 2026-08-16". Nothing else here changed.

**This closed the release-gate round's "M5 user re-run pending"** — the last
pending marker the tree was carrying that day. The entry below records G2 being met at
`69b6f2e` and then deliberately re-opened, because the gate's fixes landed
after that run and touched all three M5 files. That gap is now closed by a
run, not by assuming it carried over.

The user personally ran M5 on their own machine at commit `4ac60e9` — the
final release state, with every gate fix in — and reported both suites clean:
`node poc/m5-check.mjs` **48/48** and the live
`ORANGE_BASIC_AUTH=… node poc/m5-check-live.mjs` **11/11**.

**M5 is therefore user-validated LIVE at the final state, and G2 (PRD §4.4:
`G2 = M5 user-validated live`) is MET with no asterisk and nothing pending.**

### The full user-run record for M5, in order

Three user runs existed for this module as of this entry. They are listed
separately rather than collapsed, because each covers a different tree state:

| # | Commit | Offline | Live | What it covers |
|---|---|---|---|---|
| 1 | `2fd62ba` | 44/44 | 10/10 | pre-review state; **undated at the time** — noted here rather than left as an undated memory |
| 2 | `69b6f2e` | 47/47 | 11/11 | post-adversarial-review; **the first G2 in the project** |
| 3 | `4ac60e9` | **48/48** | **11/11** | post-release-gate — the final state *as of 2026-08-16* |

Run 1 was never given a dated record when it happened; it is recorded now for
completeness. It is the same module two review rounds earlier, so it is
history, not a second validation of the current tree. Run 3 was the one the
release rested on when this was written; a fourth run at `8e842c3` supersedes
it (2026-08-17 entry above).

### Release-gate corroboration at `4ac60e9`

The v0.3.0 release gate re-verified the same commit independently. This
corroborates the user's run; it does not substitute for it — the G2 record is
run 3 above.

| Check | Exit | Result |
|---|---|---|
| `node poc/m1-check.mjs` | **0** | 19/19 |
| `node poc/m2-check.mjs` | **0** | 10/10 |
| `node poc/m3-check.mjs` | **0** | 22/22 |
| `node poc/m4-check.mjs` | **0** | 33/33 |
| `node poc/m5-check.mjs` | **0** | 48/48 |
| `node poc/m5-check-live.mjs` (LIVE) | **0** | 11/11, quota restored 1 → 1 of 10 |
| `spec/carrier-attestation.yaml` parses | **0** | OpenAPI 3.0.3, 1 path |
| secret scan of `origin/main...HEAD` | — | clean; the one match is the suite's declared SYNTHETIC fixture credential, commented as such |

Every count above is by **exit code**, not by reading a printed tally. The
first live invocation lost its exit code to a shell mistake (`PIPESTATUS` read
in a later command), so it was re-run capturing the status directly rather
than trusting the `RESULT: 11/11` line — a printed tally is not a pass.

### Open items carried into M6 (unchanged by this run)

Nothing about M5 is pending. Two items remain open and are carried honestly
rather than closed by this release: the M3 `describe()`-throw class, and the
spec-sketch predicate types that are not wired to the PoC (M6 wires or trims
them).

## 2026-08-16 — G2 MET (user ran M5 live), then the v0.3.0 release gate found five more (47 → 48 offline)

**EVIDENCE**
Two things happened in this order, and the order is the point: **the user
validated M5 live and closed gate G2**, and then the release gate for v0.3.0
found five issues in the tree that had just been validated. Both are recorded,
because collapsing them would let the G2 record appear to cover code it never
saw.

### 1. G2 is met — the first G2 validation in the project

The user personally ran M5 on their own machine at commit `69b6f2e` and
reported both suites clean: `node poc/m5-check.mjs` **47/47** and the live
`ORANGE_BASIC_AUTH=… node poc/m5-check-live.mjs` **11/11**.

Gate mapping (PRD §4.4) is `G2 = M5 user-validated live`, so **G2 is MET**.
This is the first time a live-operator module in this repo has been validated
by anyone other than an agent.

For completeness, the user had ALSO run the pre-review state clean at `2fd62ba`
— **44/44 offline and 10/10 live** — a run that never got a dated record at the
time. It is noted here rather than left as an undated memory; it is the same
module one review round earlier, not a second validation of the current tree.

The release gate re-ran the live check twice more at `69b6f2e` and got **11/11,
exit 0** both times, with a leak self-check confirming the credential appeared
in no output line. That corroborates the user's run; it does not substitute for
it.

### 2. The gate then found five issues — two of them real code defects

`/security` returned **0 Critical, 0 High, 0 Medium** (three Lows, below).
`/diff-review` returned no Critical but did NOT return clean: verdict "with
fixes". Every finding below was reproduced against the unfixed tree before
anything was touched.

**(1) The stored country list was COERCED while being joined — the module's
loudest guard replaced by an opaque error.** `Array.prototype.join` calls
`String()` on every element, so a JSON-parsed `{"toString":"x"}` inside the
Admin READ's `countryName` threw a bare `TypeError: Cannot convert object to
primitive value` — and it threw from the line that BUILDS the write-verify
comparison, i.e. before the loud message could run at all. Measured on the
unfixed module:

| Stored `countryName` | Result |
|---|---|
| `[{"toString":"x"}]` | `TypeError`, **40 chars**, no "write verification FAILED" |
| `["Spain"]` (benign control) | correct loud message, **418 chars** |

This is a direct sibling of the defect the previous review round closed 30 lines
below, in the RENDER of the same diagnostic — the render was guarded, the line
feeding it was not. Fixed with `joinStored()`: strings are taken verbatim and
clamped (never `brief()`-rendered, because `brief()` adds JSON quotes and
`"FR"` must still compare equal to `FR`), anything else renders as its KIND and
can therefore never equal a canonical country, and `length` is read ONCE into a
bound of 16 — the time-of-check/time-of-use lesson M4 paid for at v0.2.0.
Pinned by new **case 48**, whose four legs are deliberately joint: hostile
element still fails LOUD and renders `[object]`, benign element still names
`Spain`, a legitimate `["FR"]` still MATCHES (a guard that broke this would be
worse than the bug), and 5000 elements stay bounded.

**(2) The live quota assertion went RED on a clean account, and blamed the wrong
case.** Case 11 asserts `endSlots === startSlots`, but the baseline was taken
before the CUSTOM demo slot existed. On a FRESH account the adapter's
CREATE-if-missing path creates it during case 2 — a legitimate, deliberate,
permanent consumption (the run leaves it scripted on purpose) — so the run ended
one slot up and reported that the trap case had failed to give its slot back.
**Reproduced live**, not argued: the custom slot was deleted to create the
fresh-account condition, and the unfixed check ran `start=0 end=1`, **exit 1,
10/11**, with `cleanup DELETE status=204` printed alongside — the cleanup had in
fact succeeded. Fixed by making the baseline deterministic rather than loosening
the assertion: the CUSTOM slot is brought into existence BEFORE the baseline is
taken, so `===` still holds on a fresh account and a re-run alike, and a genuine
built-in leak still fails. Re-run on the identical freshly-emptied account:
**11/11, exit 0**, printing `(CREATED +990100000099: first run on this app)`.

**(3) The CAMARA proposal's catalog table showed a shape M1 REJECTS, under a
sentence claiming the PoC produced it.** §3.3.1 rendered profile-mode responses
as a flat `{"predicate":…,"result":true,"nonce":"…","exp":"…","sig":"…"}` and
then asserted "the shapes in it are the ones the PoC actually produces, not
sketches". Both halves fail against this repo: M1's claim set is CLOSED to
`{predicate, result, nonce, exp}`, so a `sig` inside `claims` returns
`unexpected fields: sig`, and `spec/carrier-attestation.yaml` requires
`[claims, sig]` as siblings with `exp` an **integer** (Unix ms), not a quoted
string. This is the most consequential finding of the round despite being
docs-only: it is the submission document, and a working-group reviewer
falsifies it with one grep. Rows corrected to the real envelope; the overclaim
replaced with what is actually true (the PoC produces the ENVELOPE; the
predicate spellings are illustrative and the PoC answers three axes, not nine),
with the retraction left visible.

**(4) Two table rows were outside the verified baseline.** The §11 baseline
covers SimSwap v2.1.0, NumberVerification v2.1.0 and KYC r2.2 — not
`device-roaming-status` or `device-reachability-status`, whose shapes came from
the Orange Playground sandbox, not a CAMARA spec surface. Marked `†` with the
provenance stated, since grounding discipline requires the source, not just the
shape.

**(5) The mutant count contradicted itself.** The previous entry's intro called
the sweep "18-mutant" while its own table row 2 recorded **15/16 killed, 1
survived**. The 18 is the POST-fix total (16 plus 2 minted against the new
guards); applying it to the pre-fix sweep made the entry disagree with itself.
Corrected in both this log and PRD §4.4.

**The three `/security` Lows** were all confirmed and all fixed, since each was
trivial and local: `await res.text()` sat OUTSIDE the try that redacts (a stream
dying mid-response rejects there, so its message escaped unredacted); the
client-id pattern's bound of `\S{0,80}` was tighter than the thing it masks, so
an over-long identifier would have had its first 80 characters redacted and the
REMAINDER printed — worse than not matching — now 256, re-checked at 1ms on a
200k-char pathological input to keep the ReDoS property; and operator-side
timestamps in diagnostics were judged NOT a breach and deliberately left (they
are operator-side by construction, never wire-reachable).

### Proofs

Both code fixes are mutation-proven, restores byte-identical by sha256, using
working-copy `cp` backups rather than `git checkout` — the fixes were
uncommitted, and a checkout would have wiped the thing under test.

| Mutation | Suite | Exit | Verdict |
|---|---|---|---|
| revert `joinStored` → raw `.join(',')` | offline | **1** (47/48, case 48 only) | killed |
| restore | offline | **0** (48/48) | green |
| revert quota baseline, fresh account | **live** | **1** (10/11, `start=0 end=1`) | killed |
| restore, same fresh account | **live** | **0** (11/11) | green |

Three guards from the PREVIOUS round were also independently re-proven at this
gate, in an isolated copy so the repo tree was never touched: stripping
`redact()` from the write-verify diagnostic, sharing one token across surfaces,
and clamp-after-serialize each turned the suite red (exit 1) and each restore
went green. Separately, a 110-run flake sweep across all five offline suites
returned **0 non-zero exits**, and the credential was confirmed absent from the
working tree and from all 35 commits of history by literal-value match.

**Honesty marker: the CURRENT counts (48 offline, 11 live) are AGENT-RUN.** G2
was met at `69b6f2e`; these fixes landed after that run and touched
`m5-facts-orange.mjs`, `m5-check.mjs` and `m5-check-live.mjs`. A user re-run is
pending and re-establishes G2 at the final state — the same pattern M4 followed
at v0.2.0, where the release gate's fixes landed after the user's run and the
gap was closed by a re-run rather than by assuming it carried over.

## 2026-08-16 — M5 adversarial review round: 3 confirmed issues (44 → 47 offline, 10 → 11 live)

**EVIDENCE**
A second agent re-attacked M5 against the challenge "what did you gloss over?
what did you not validate but asserted or fit to pass?". Method, in this order:
an INDEPENDENT 30-case check written from the PRD, M4's interface contract and
the module source alone **before either shipped suite was opened**; then an
independent **16**-mutant sweep; then a leak fuzz; then the live legs. Every
verdict below is from something that RAN.

| # | Audit item | Verdict |
|---|---|---|
| 1 | Fit-to-pass probe (independent check, written blind) | **CONFIRMED ISSUE** — 27/30, three failures, all on ONE line |
| 2 | Independent mutation sweep (≥12, incl. 8 named) | **CONFIRMED ISSUE** — 15/16 killed, 1 required mutant SURVIVED |
| 3 | Redaction / leak audit | **CONFIRMED ISSUE** (same line as 1); otherwise clean — 315 combinations, 0 leaks |
| 4 | Live-case can-fail audit | **CLEAN** — all 10 can genuinely fail; no sibling of the build round's vacuous case |
| 5 | Quota / crash hygiene | **CONFIRMED ISSUE** — cleanup unobserved; fixed + new case 11 |
| 6 | Cross-module regression + fixture honesty | **CLEAN** — M1–M4 unchanged by exit code; every fixture traces to a capture |
| 7 | Live confirmation | **DONE** — 11/11, exit 0, quota restored 1 → 1 of 10 |

**Issue 1 — the write-verification diagnostic was the one throw path that
skipped `redact()`, and it clamped AFTER serializing.** Three distinct defects
on one line (`write verification FAILED … stored ${axis} is
${JSON.stringify(String(got[axis])).slice(0, 60)}`), and it is not an obscure
line: it is the message the module's most load-bearing guard produces, the one a
demo run is most likely to print.

- **It bypassed `redact()`.** `got[axis]` comes off the WIRE. Measured: a
  credential half, and an issued bearer token, each planted in an Admin `READ`
  body, rode verbatim into the thrown message. Every other throw in the file
  redacts; this one did not — so module rule 3 ("the credential, every token and
  the client id never reach a string this module can print or throw") was false
  on exactly one path. The offline suite's cases 5–8 all probe `getFacts` error
  paths and none covered this one.
- **It clamped after serializing.** `JSON.stringify(String(v)).slice(0, 60)`
  builds the whole serialization and only then bounds it: measured **2354ms on a
  2e8-char stored value vs 0ms** for the `brief()` ordering, and at V8's max
  string length (536870888) `JSON.stringify` throws `RangeError: Invalid string
  length` — which **destroys the loud, actionable trap message** at exactly the
  moment it is needed. This is the same lesson the offline suite's own case 43
  already states ("clamped BEFORE it is rendered, not after — bounding the OUTPUT
  still serializes the whole input first"); the suite stated the principle and
  never applied it to the one line that broke it.
- **Fixed** by composing the two helpers the file already had, in an order that
  matters: `const show = (v) => (typeof v === 'string' ? brief(redact(v)) :
  brief(v))`. A STRING is redacted FIRST because the known-secret layer is an
  EXACT match — clamping first would leave a 48-char FRAGMENT of a 110-char
  credential unmatched and printed — and `redact()` returns ≤200 chars, which
  `brief()` can then serialize safely. A NON-string goes to `brief()` directly:
  no secret can hide in one, and `redact()`'s `String(v)` coercion would run a
  wire-supplied `toString` (`JSON.parse('{"toString":"x"}')` makes `String(v)`
  throw a bare TypeError — the same "opaque error replaces the loud one" failure
  by another route). Pinned by new cases **45** and **46**.
- **The residual, measured rather than waved away.** `redact()` still makes its
  exact-match passes over the full string before clamping, which cannot be
  reordered without reintroducing the fragment leak above. On a 5e7-char stored
  value that is **318ms for five passes, against 1611ms** for the `JSON.parse`
  of the same body that the module has ALREADY paid before this line is reached
  — 0.20× work already done, not a new unbounded surface, and identical to the
  exposure every other error path in the file already carries. Recorded as a
  known residual rather than traded for a fragment leak.
- **Case 46 asserts the rendered SHAPE, not elapsed time**, and that choice was
  vindicated during the round: the independent probe's own 1000ms timing bound
  flaked at 1176ms under concurrent load while the message stayed correctly
  bounded at 443 chars. A clamp-BEFORE render always emits a closed,
  ellipsis-terminated string (`…"`); a clamp-AFTER regression emits one sliced
  off mid-value with no closing quote. Deterministic, and it kills the mutant
  without racing the CPU.

**Issue 2 — "one token per surface" was unpinned; the mutant survived.** The
module is correct, but a mutant caching one token ACROSS both surfaces left the
44-case suite fully green. The cause was in the CHECK: its replay transport
answered BOTH token endpoints with the same fixture, so a shared cache and a
per-surface cache were indistinguishable. This is a load-bearing invariant — the
two endpoints are measured NOT interchangeable (CAMARA token on Admin → `401
UNAUTHENTICATED`; Admin token on sim-swap → `403 "Request must be authorized"`)
— so a regression would surface as an auth fault far from its cause. Fixed by
giving the Admin endpoint its own fixture token and adding case **47**, which
drives both surfaces from ONE adapter instance and asserts each call carried its
own surface's bearer.

**Issue 5 — the live check's cleanup was unobserved, so quota leaked silently.**
Case 1 CONSUMES one of the app's 10 custom slots (the adapter CREATEs the
built-in before it can discover the write is shadowed) and gave it back with a
DELETE whose **result was discarded**. A run interrupted between those two
points left the slot consumed with nothing on screen saying so; repeated
interrupted runs would walk the quota to its cap and the eventual failure would
name a phone number, not a quota. Fixed three cheap ways, all observable in the
output: the slot is **reclaimed BEFORE it is consumed** (measured: `DELETE` of a
slot not held answers `400 "PhoneNumber Not Found"` = nothing to reclaim, while
`204` means an earlier run really did leak), the count is **printed at both
ends** against the cap, and new case **11** asserts it came back. The count is
the assertion because it is the authoritative observable; the DELETE status is
reported alongside and required only to be a success, not to be exactly `204`.

**What the review round could NOT fault:**

- **The 10 live cases can all genuinely fail.** Each was traced to the
  observable that would flip it. The build round's own catch (a case that
  coerced an `undefined` token to the string `'undefined'`) has no surviving
  sibling. Case 11 was held to the same bar and PROVED able to produce the
  negative rather than assumed: a live probe confirmed the `LIST` count actually
  MOVES (1 → 2 → 1 across a CREATE/DELETE pair, net-zero quota) — without that,
  `endSlots === startSlots` would have been a tautology.
- **Redaction is otherwise airtight.** A fuzz across every throw path × every
  known secret (supplied credential, normalized, decoded pair, each half, each
  issued token) × five embeddings (raw, JSON, URL-encoded, quoted, header-ish)
  ran **315 throwing combinations with 0 leaks**. Its first run reported 62
  leaks — every one a HARNESS artifact: it demanded redaction of a token the
  adapter had never been issued, which is impossible by construction (a token
  enters the known set at mint time). Debugged rather than believed, per the
  standing rule about degenerate numbers. The probe carries a PLANTED-LEAK
  control (47 hits) so a clean result cannot mean a blind probe, and re-run
  against the PRE-fix line it goes red with exactly 10 leaks, all on
  `write-verify mismatch`.
- **Fixture honesty holds.** Every offline fixture traces to a shape recorded in
  the spike entry above — including `countryCode:34`/`["Spain"]` on the built-in
  and `208`/`["FR"]` on a scripted record, which the findings record in prose
  rather than raw JSON. Nothing was edited to fit the code. One over-readable
  claim was tightened rather than left: the `stored()` helper is CONSTRUCTED,
  not captured (its seven-key shape is measured and the three axes M5 reads
  carry captured values, but the filler in the four axes M5 never touches is
  arbitrary), and now says so, so the file header's "captured verbatim" is not
  over-read to cover it.
- **M1–M4 are untouched**, verified by exit code: 19/19, 10/10, 22/22, 33/33.

**Counts after the round: offline 47/47, live 11/11, 18/18 mutants killed, 0
survivors** — 16 in the sweep above plus 2 minted against the guards this round
introduced. (The intro to this entry originally called the sweep itself
"18-mutant", applying the post-fix total to the pre-fix sweep and contradicting
the 15/16 in row 2 of the table. Corrected at the v0.3.0 release gate, which is
where a reader spotted the two numbers disagreeing — recorded rather than
quietly overwritten.) The sweep's own harness gained a per-run timeout after the
unbounded-401 mutant SPUN and wedged the first attempt — a hang must be scored
as a kill, not left pegging a core. Restores were working-copy `cp` with a
sha256 byte-identity assertion, never `git checkout`; one mid-sweep interruption
did leave the module mutated and was caught and restored by that check.

**Honesty marker, unchanged by this round: every M5 count is AGENT-RUN.** That
was true of 44/10 before the review and is true of 47/11 after it. M5 has never
been run by the user, so **G2 is still not met** — the round hardened the module
and grew its evidence, it did not close the gate.

## 2026-08-16 — M5 live spike: the recorded Playground findings re-verified, three CHANGED

**EVIDENCE**
A throwaway spike (6 rounds, scratchpad only) re-ran every recorded Playground
finding against the live API before any M5 code was written, because the
findings were measured on **2026-08-14/15** and a sandbox can move. Raw
responses were captured (secrets redacted at capture time) and are the fixtures
`poc/m5-check.mjs` replays. Verdict per finding:

| Recorded finding (2026-08-14/15) | 2026-08-16 verdict |
|---|---|
| CAMARA token endpoint → `{access_token, expires_in:3600}` | **HOLDS** |
| Two NON-interchangeable token endpoints | **HOLDS** — CAMARA token on Admin = `401 UNAUTHENTICATED` |
| sim-swap `/retrieve-date` → `{latestSimChange}` | **HOLDS** |
| Admin actions `LIST/CREATE/READ/UPDATE/DELETE` | **HOLDS** |
| `DELETE` → `204`, empty `text/html` body | **HOLDS** |
| Custom slot `+990100000099` honours writes | **HOLDS** |
| Quota: 10 custom numbers | **HOLDS** |
| **THE TRAP: built-ins `200/201`-echo writes while ignoring them** | **HOLDS — mechanism refined** (below) |
| **`403 FORBIDDEN` on sim-swap means UNKNOWN NUMBER** | **CHANGED — narrowed** (below) |
| **"That single [sim-swap] call satisfies the whole facts interface"** | **CHANGED — obsolete** (below) |
| `/check` `maxAge` in HOURS, cap 2400 | **NOT RE-TESTED** — the adapter does not use `/check`; recorded as untested rather than assumed |

**1. THE TRAP HOLDS, and the mechanism is sharper than recorded.** The original
finding said a built-in answers `CREATE`/`UPDATE` with `200`/`201` echoing your
payload. Measured today, it splits in two:

- a bare `UPDATE` on a built-in the app has never claimed answers **`400
  BAD_REQUEST "PhoneNumber Not Found"`** — i.e. it now fails LOUD, which the
  recorded finding did not describe; but
- the adapter's own path is CREATE-then-UPDATE, and *that* reproduces the trap
  exactly. Replayed on `+990100000002`: `CREATE` → `201` echoing a **fabricated
  default template**; `UPDATE {"simSwap":{"latestSimChange":"2001-02-03…"}}` →
  **`200` echoing that very date back**; the next `READ` → the built-in's own
  dataset (`2020-03-15T10:00:00.000Z`, `kyc.name "Bernard Blanc"`,
  `countryName:["Spain"]`); sim-swap → `2020-03-15T10:00:00.000Z`, unchanged.
  **Echo carried the write: true. READ carried it: false.** The negative
  control — the identical sequence on the custom slot — had echo, READ and
  sim-swap all agree. So READ-after-write is load-bearing, and the test that
  says so can fail.

**2. `403 FORBIDDEN` no longer means unknown number on its own.** It is the
MESSAGE that discriminates, and two different faults share the status:
`{"code":"FORBIDDEN","message":"+990100000077 does not exist for <client_id>"}`
is an unknown number, while a request carrying the **wrong surface's token**
answers `{"code":"FORBIDDEN","message":"Request must be authorized"}`.
Collapsing the two puts you back in the failure the original finding exists to
prevent — debugging a backstory when the fault is the token — one layer in.
M5 therefore classifies on the message, and the offline suite pins both
directions (a mutation making *every* 403 an unknown number, and one making
*no* 403 an unknown number, are each killed by their own case).

**3. Sim-swap is no longer the whole interface — all three axes are WIRED.**
The recorded claim that one sim-swap call satisfies the facts interface is
obsolete: the app's own token scopes include `device-roaming-status:read` and
`device-reachability-status:read`, and both endpoints answer live at
`.../api/device-roaming-status/v1/retrieve` and
`.../api/device-reachability-status/v1/retrieve`. **Nothing in M5 is faked or
stubbed and no axis is unavailable on this app.** Note the two request shapes:
sim-swap takes a bare `phoneNumber`, the two device-status APIs take a `device`
wrapper — sending the bare form answers `400 INVALID_ARGUMENT "phoneNumber is
not allowed"`, which is how a real-but-differently-shaped endpoint was told
apart from a non-existent one (`400 BAD_REQUEST "unhandled path"`).

**NEW findings the spike produced:**

- **The credential is already scheme-prefixed.** Line 1 of the stored entry —
  the exact value `poc/README.md`'s runbook line yields — is `Basic <base64>`.
  Sending `Basic ${that}` double-prefixes and BOTH token endpoints reject it
  (`400 invalid_request` / `401 "Basic authentication is malformed"`). This
  cost the spike's first round and is now normalized in the adapter and pinned
  by a case that reads the header actually sent.
- **The Admin data model is much wider than "swap date, roaming, reachability"**
  — `location`, `reachability`, `roaming`, `simSwap`, `deviceSwap`, `tenure`,
  `kyc`. M5 touches three of the seven; the rest are untouched, not unnoticed.
- **The `roaming` axis has THREE distinct states, and they are the reason the
  null-vs-absent distinction is not academic.** Measured: `roaming:false` →
  `{"roaming":false}`; `roaming:true` + a country → `{"roaming":true,
  "countryCode":208,"countryName":["FR"]}`; **`roaming:true` with NO country →
  `{"roaming":true}`.** The third is the fail-open: the subscriber IS roaming
  and the country is UNKNOWN, and folding it into "not roaming" answers "not in
  FR" about someone who may be in France.
- **`countryName` is a NAME list, not a code list.** The Playground's own
  built-in records carry `["Spain"]`; an admin-scripted record accepts `["FR"]`
  because that is what was written. So a country is accepted only when it is a
  single canonical ISO-3166-1 alpha-2 code; `["Spain"]` and multi-country
  `["FR","MC"]` (both producible) leave the axis unavailable.
- **`countryCode` is internally inconsistent and therefore unusable.** The
  built-in Spain record carries `34` (the DIALLING code); an admin-scripted
  French record takes `208` (the MCC). M5 reads neither and writes neither —
  `countryName` alone round-trips, verified live.
- **`roaming:false` WITH a stale country is producible** (`{"roaming":false,
  "countryCode":208,"countryName":["FR"]}`). The `roaming` flag is the
  authoritative half; this is "not roaming", not a country.
- **Reachability is a closed enum**: `CONNECTED_DATA | CONNECTED_SMS |
  NOT_CONNECTED`. Anything else is refused by the Admin API with a `400` naming
  the allowed values, and the rejected write does NOT take effect.
- **An Admin `UPDATE` REPLACES a sub-object rather than merging it** — writing
  `{"reachability":{"reachabilityStatus":…}}` drops the `lastStatusTime` that
  was there. M5 writes all three axes in one call for that reason.
- **`READ` on a built-in the app never claimed** answers `400 "PhoneNumber Not
  Found"`, and a claimed one is SHADOWED: it appears in `LIST` while `READ` and
  the CAMARA reads keep serving the built-in dataset.

Nothing in the spike contradicted the M5 adapter shape, so the build proceeded.
Quota was left exactly as found (1 of 10 custom numbers).

## 2026-08-16 — M5 built: live Orange facts adapter, 44 offline + 10 live cases, 32/32 mutants killed

**EVIDENCE**
`poc/m5-facts-orange.mjs` — the same `setBackstory` / `getFacts` interface as
M4's mock with a real operator behind it. **`evaluatePredicate` is not
reimplemented**: M5 exports `createOrangeFacts` and nothing else, and the check
asserts that, because swapping the facts SOURCE must not touch the step where
the profile invariant lives. `setBackstory`/`getFacts` are async here (there is
a network); the clock stays INJECTED, and the relative→absolute conversion M4
only simulates happens at this boundary for real.

**What was measured, not asserted:**

- **Offline suite: 44/44, exit 0, zero credentials, zero network**
  (`node poc/m5-check.mjs`). The transport is injected and replays the spike's
  CAPTURED bytes, so it runs on a clean clone.
- **Live suite: 10/10, exit 0** (`node poc/m5-check-live.mjs`) against the real
  Playground. It proves the FR1 negative live (a 120-day-old SIM answers `true`
  to `simSwapAge ≥ P90D`; the SAME number re-scripted to 1 day answers `false`,
  same code, same predicate), that the write-trap defence fires on a real
  built-in **with the custom-slot control succeeding**, that all three axes
  serve real values, and that an unavailable axis refuses.
- **32 mutations, 32 killed, 0 survivors.** Including the two that matter most:
  removing READ-after-write entirely, and comparing against the ECHO instead of
  the stored state — each turns the suite red on its own case. Backups were
  working-copy `cp`, never `git checkout`.

**Two defects the mutation sweep found in the check itself**, both fixed:

1. **A VACUOUS redaction case.** Case 8 (client id redacted when no client id
   can be derived from a non-base64 credential) used a `403` body — but a body
   containing "does not exist for" routes to the unknown-number branch, whose
   message is built from the NUMBER and never quotes the body. The client id
   could not have leaked however the redactor behaved: the case could not fail.
   Caught because deleting the redactor's pattern layer left the suite green.
   Re-aimed at a `500`, which reaches the branch that does quote the body.
2. **A too-crude assertion.** Case 11 asserted the auth-403 message does not
   contain "unknown number" — but the message legitimately explains that it is
   "not an unknown number". Tightened to the classification itself
   (`/^unknown number:/`), which still catches a branch regression.

**The live redaction case demonstrates its own precondition.** Case 10 fetches
the RAW `403` for the same call and confirms the body genuinely contains the
client id (`true`), THEN asserts the adapter's error does not. Without that
half it would pass against a Playground that had simply stopped echoing it — a
redaction proof with nothing to redact.

**The security pass ran AFTER the build, and found three real defects** (a fix
round is the least-reviewed code there is, and this one was no exception). All
three are the same class M4's release gate found, carried across rather than
re-learned:

1. **Diagnostics invoked caller-supplied conversions.** `assertTestNumber` and
   `assertNow` rendered their argument with `String(value)` / `JSON.stringify(
   String(value))`, which runs a caller's `toString`/`valueOf`. Replaced with a
   `brief()` renderer that invokes nothing caller-supplied and clamps a string
   BEFORE serializing it. **Pre-registered expectation for the guard-off
   control was exit 134** (M4's fatal OOM); **measured exit 1** — `String()` on
   a 3e8-char return allocates fine here, so the case catches the regression
   cleanly instead of the process dying. Recorded as a clean kill, and M4's
   process-fatal claim deliberately NOT carried over: that one came through
   `JSON.stringify`'s JsonStringifier, a different path.
2. **A backstory field carried on the PROTOTYPE was used but never checked.**
   Destructuring reads a prototype-borne `swappedDaysAgo`, while `Object.keys`
   never sees it — so the unknown-field check that catches a typo'd axis passed
   straight over it. M4 measured the mirror image (a prototype-borne axis
   DROPPED and defaults used); either direction is a scripted story that is not
   the story in force. Now refused by an `isPlainData` bound matching M4's.
3. **A live-check assertion could pass with nothing to compare.**
   `msg.includes(tok)` coerces an `undefined` token to the string
   `'undefined'`, so a failed token exchange would have satisfied the redaction
   case. Now gated on the token actually being one.

Fixes took the offline suite 41 → 44 cases and the sweep 29 → 32 mutations,
all killed; the live suite was **re-run after the fix round** (10/10, exit 0)
rather than reusing the pre-fix run. Credential and client id confirmed absent
from the tracked tree AND from all 33 commits of history.

**Honest limits, recorded rather than cleaned up:**

- The live check costs quota: it CREATEs and DELETEs one slot for the trap case.
  Verified restored (`LIST` = 1 of 10) after every run.
- Token caching has NO time-based expiry, deliberately — refresh is driven by
  the server's own `401` (one retry, then loud failure), which keeps this
  module free of any wall-clock read. A revoked-but-unexpired token is handled
  by the same path; a token that expires mid-`getFacts` costs one extra round
  trip, not a failure.
- `/check`'s `maxAge` behaviour was not re-tested (unused by M5), and is
  recorded above as untested rather than carried forward as verified.
- "Unwired axis" could not be demonstrated by an axis being missing — all three
  are wired. It is demonstrated instead by a state the Playground genuinely
  produces and the adapter genuinely cannot answer from (`{"roaming":true}`,
  no country), which is the honest version of the same proof.

## 2026-08-16 — user validation at v0.2.0 (`7c41c83`): all four suites green, M4 at 33/33

**EVIDENCE**
After the v0.2.0 release — main at merge commit `7c41c83`, tag `v0.2.0` — the
user personally ran the full runbook on their own machine and reported all four
suites clean: `node poc/m1-check.mjs` **19/19**, `node poc/m2-check.mjs`
**10/10**, `node poc/m3-check.mjs` **22/22**, `node poc/m4-check.mjs` **33/33**.

**This closes the release-gate round's "M4 user re-run pending"** — the one
marker the tree was still carrying (recorded in the entry below and in PRD
§4.4). M4's 33 cases include the three added by that round, which pin the
TOCTOU `length` re-read, the process-fatal `toJSON` allocation, and the
nested-input bound — so the guards found at the release gate are now
user-validated, not just agent-run and mutation-proven.

Ladder status: **all four modules user-validated at current counts — M1 19/19,
M2 10/10, M3 22/22, M4 33/33 — with no asterisk and no pending re-run.**
M5–M6 not started.

## 2026-08-16 — v0.2.0 release gate: three unbounded-wire-work fail-opens, one of them process-fatal (30 → 33 cases)

**EVIDENCE**
The release gate for 0.2.0 ran `/security` and `/diff-review` over
`origin/main...HEAD` as independent passes. Between them they found **three**
defects, all of one shape — **work reachable from wire input that no cap
actually bounded** — and all three defeating a guard the module explicitly
claimed, in-source and in the entry below. **None of the 30 cases could catch
their regression.** Every one was reproduced against the unfixed file before it
was accepted, and every fix was re-probed after.

**1. The country-set cap was time-of-check/time-of-use — and it reached a
SIGNED answer.** `countrySet()` tested `v.length` against `MAX_COUNTRIES = 300`
and then re-read `v.length` on every loop iteration. `Array.isArray` passes
straight through a Proxy, so a `length` trap could answer honestly for the cap
test and enormously for the walk. Measured against the unfixed module: cap
checked against **2**, loop then walked **5,000,000 indices in 6.5s**, and the
predicate returned **`{answered: true}`** — an answer built from a set the cap
exists to refuse. Fixed by capturing `const n = v.length` once and walking `n`.

**2. `describe()` could kill the process — exit 134.** The renderer tried
`JSON.stringify` → `String` → `Object.prototype.toString` in turn, each wrapped
in a try/catch. **A try/catch bounds a THROW; it cannot bound an ALLOCATION.** A
~40-byte predicate value whose `toJSON` returned `'x'.repeat(3e8)` produced a
**fatal OOM inside V8's `JsonStringifier::Stringify` — SIGABRT, core dumped,
exit 134**, which no `catch` can degrade. This is strictly worse than the throw
the fallback chain was built to prevent: a dead process cannot return
`{answered: false}`, so "wire input never throws" failed in the one way that
leaves nothing behind to report it.

**3. The input bound covered two shapes only.** The same entry below claimed
"the input is bounded first". It bounded a **top-level** long string and an
array's **length** — a long string one level down was still serialized in full.
Measured with a control: a 50MB string **nested** in a one-element array cost
**657ms**, the same string at **top level** (where the bound applied) **83ms**,
and inside a plain object **527ms**.

**The fix is one decision, not three patches: the renderer now invokes NOTHING
caller-supplied.** Primitives render directly; arrays render at most 16 elements
one level deep; an object is described by its **key names** via
`getOwnPropertyNames`, which reads no accessor and calls no hook. There is no
`toJSON`/`toString`/`toStringTag` path left to allocate down. `[unrenderable]`
survives as the floor and is still reachable — by a **revoked Proxy**, where
enumeration itself throws — so case 25 still pins it, via that shape now.

**Two pinned messages changed, deliberately.** A circular object renders
`{self}` instead of `[object Object]`, and case 25's hostile object renders
`{self, toString, valueOf}` instead of `[unrenderable]`. Both old spellings were
*products of the caller-invoking fallbacks that were removed* — the object is no
longer "unrenderable", it is simply described without being asked anything. Both
new spellings are strictly more informative. Post-fix cost: nested 657ms →
**77.7ms**, object 527ms → **2.2ms** (both now at the cost of the harness's own
string allocation, not the renderer's).

**`DESC_MAX_STRING` was moved 64 → 48, below the 60-char output clamp.** At 64
the per-string bound was real but **invisible**: the output clamp always cut
first, so no assertion could distinguish a clamped string from an unclamped one
and the bound could regress silently. Below the output clamp it shows in the
rendered text, which is what makes case 33 able to fail at all.

**Mutation-proven, by exit code — four mutations, each red on exactly its own
case, each restored byte-identical by sha256 → 33/33 exit 0:**

| Mutation | Result |
|---|---|
| `countrySet` re-reads `v.length` per iteration | case 31 red, **walked 100,000** indices; suite exit 1 |
| object branch calls `JSON.stringify` again | case 32 red (`toJSON` invoked 1×), 4 cases red, exit 1 — **and the OOM probe returns to exit 134** |
| array depth cap removed | case 33 red (`[[["deep"]]]` instead of `[[array of 1]]`), exit 1 |
| per-string clamp removed | case 33 red (100000-char string rendered in full), exit 1 |

The second row is the guard-off negative control that matters: **with the
mutation the fatal-OOM probe exits 134, without it exits 0.** Three new cases
carry these — 31 (cap survives a lying `length`), 32 (renderer never calls
caller code), 33 (nested/oversized values bounded) — so the declared count goes
**30 → 33**.

**Deployed risk today was nil and is stated as such:** a predicate arriving
through `JSON.parse` at the real M5/Orange wire cannot carry a Proxy or a
`toJSON`. These are reachable in-process, which is exactly where the PoC's
assertions run — and the artifact was making bounds claims that measurement
falsified, which in a repo whose PoC exists to make the text undeniable is the
defect regardless of deployment reach.

**These three fixes are POST-user-validation.** The user validated the four
suites at `5d5e8aa` (entry immediately below); the release gate then changed
`poc/m4-facts-mock.mjs` and `poc/m4-check.mjs`. So **M4's 33/33 is agent-run and
a user re-run is pending**, on the 0.1.0 precedent where the user closes that
gap after the release. M1/M2/M3 are untouched by this round — no module source,
no check file, and the shared harness is unchanged — so their user-validated
19/19, 10/10 and 22/22 stand.

## 2026-08-16 — user validation at `5d5e8aa`: all four suites green on the post-code-review tree

**EVIDENCE**
The user personally re-ran the runbook on their own machine at commit `5d5e8aa`
— the state produced by the `/code-review medium` round below — and reported all
four suites clean: `node poc/m1-check.mjs` **19/19**, `node poc/m2-check.mjs`
**10/10**, `node poc/m3-check.mjs` **22/22**, `node poc/m4-check.mjs` **30/30**.

**This closed every "user re-run pending" the tree was carrying** — three
separate markers, all settled by this one run: M4 at its post-review-fix state
(the entry below had it user-validated only at the PRE-fix state); the shared
harness and the spec sketch, both touched by that same round; and M1/M2/M3,
whose module sources were never touched but whose check files gained
`conclude(19|10|22)` post-validation on the shared harness.

So at `5d5e8aa` the ladder read, with no asterisk: **M1 19/19, M2 10/10, M3
22/22, M4 30/30 — all four user-validated at that tree state.** The release-gate
round recorded above then moved M4 to 33 cases, which is agent-run.

## 2026-08-16 — `/code-review medium` round on PR #4: 8 findings, all confirmed by execution, all fixed

**EVIDENCE**
A second review pass over the M4 work already on PR #4 — the least-reviewed code
in the repo is the previous round's own fix code. **Nothing was accepted as a
finding on argument: every one was reproduced against the unfixed file by a
probe, and every fix re-probed afterwards.** Agent-run result after the round:
M1 **19/19**, M2 **10/10**, M3 **22/22**, M4 **30/30**, all exit 0; YAML
re-parsed clean (exit 0). Case count stays a declared **30** — the new guards
were folded into existing cases 16/17 rather than appended.

**1. Wire-supplied country-set arrays ran CALLER-CONTROLLED CODE — three ways,
one of them a signed answer.** `plainSnapshot` copies the predicate's TOP level
only, so `p.value` stayed the requester's own array object, and the sibling
`p.value.every(...)` / `p.value.includes(fact)` iterated *their* object:

| Hostile set | Observed against the unfixed module |
|---|---|
| array with a throwing index GETTER | threw straight out of `evaluatePredicate` — "wire input never throws" broken |
| `Proxy(['FR'])` with a throwing `includes` trap | threw AFTER validation passed — i.e. on the answer path, past every gate |
| **sparse `new Array(5)`** | holes are not `undefined` own props, so the empty-set gate saw length 5 and `every` was VACUOUSLY true → **`{answered:true, result:false}`, SIGNED** — an answer to the malformed empty question case 17 exists to refuse |
| `new Array(2 ** 32 - 1)` | the walk ran past a **60s** timeout — an unbounded stall reachable from the wire |

Fixed by `countrySet()`: an index-walked defensive copy inside a `try/catch`
(a hole reads `undefined` and is rejected, a throw is a rejection), a
`MAX_COUNTRIES = 300` length cap (ISO 3166-1 has 249 codes; bigger is a
malformed question, not a question), and the membership test now runs on OUR
copy — `p.value` is never iterated again. A *transparent* Proxy still simply
answers, which is correct: its reads pass through.

**2. `plainSnapshot`'s `Array.isArray` line ran OUTSIDE its own try.** On a
**revoked** Proxy even `Array.isArray` throws, so a revoked-proxy predicate
escaped the "never throws" contract as a raw `TypeError` instead of coming back
`malformed predicate`. The line moved inside the `try`. (Note the interaction
with the settled decision above: that clause stays as documented redundancy for
the *array* case, but its placement was a real defect.)

**3. `describe()` bounded its OUTPUT but not its INPUT.** It clamps to 60
chars — after fully serializing (or walking) whatever it was handed. A 100MB
string or a `2**32`-element array was therefore paid for in full just to print
60 characters. Now the input is bounded first: strings sliced to 64 chars,
arrays over 16 elements rendered as `[array of N]`, both inside a `try` because
`Array.isArray` can throw (finding 2). Post-fix: the 100MB-string reason
returns in **168 ms** at **129 chars**; the `2**32-1` array returns in **0 ms**
as `invalid country set: [array of 4294967295] …`.

> **RETRACTED 2026-08-16 (same day, release gate) — "the input is bounded
> first" was measurably false.** It bounded a top-level long string and an
> array's length, and nothing else: a long string one level down was still
> serialized in full (657ms nested vs 83ms top-level, same 50MB string). Worse,
> guarding the fallbacks with try/catch bounded throws but not allocations — a
> `toJSON` returning `'x'.repeat(3e8)` killed the process outright at exit 134.
> Both are fixed and the whole fallback chain is gone; see the release-gate
> entry at the top of this file. Left in place rather than edited: this log is
> append-only, and a retraction is the record.

**4. Two diagnostics skipped the clamp — both built from requester-chosen
text.** (a) The unknown-backstory-field throw interpolated the caller's key
RAW: a 5000-char key containing a newline rode verbatim into an `Error`
message, which is both unbounded and **log-forgeable** (an embedded newline in
a logged message fabricates a log line). (b) `unexpected predicate fields` did
a bare `extra.join(', ')`: a predicate carrying 50 huge keys produced a
**~100KB** `reason` — on the wire-facing return, not just a log. Fixed with
`describeKey()` (verbatim only for short printable keys, so the common typo
still reads exactly as typed) plus a 60-char clamp on the joined list. Post-fix
the 50-huge-key reason is **90 chars** and the 5000-char-key message **112
chars with no newline**. **Every pinned message in the suites stayed
byte-identical** — the clamp only fires on input no honest caller sends.

**5. The shared harness printed a GREEN line last on a failing run.**
`conclude()` printed `FAIL CASE COUNT` *before* `RESULT: N/N`, so the final line
of a count-failing run — the line the runbook and any `| tail -1` reads — was a
green tally sitting directly below the failure it hid. Order swapped; the red
line is last now. Exit code was always correct; this is the eyeball fail-open
the count argument exists to close, reintroduced one line lower.

**6. The spec sketch contradicted itself — introduced by the immediately
preceding commit.** `reachable` was minted into the `Predicate` type enum, but
`value` had no boolean branch in its `oneOf` (`string` | `array of string`) and
the module rejects the string spelling `"true"`. So **no `reachable` request
could be both schema-valid and answerable.** `- type: boolean` added to the
`oneOf`; YAML re-parses clean.

**7. Test hygiene, in the check file itself.** The `bit()` helper had no
callers (dead code shipped in the previous round) — removed, along with an
unused `number` parameter on `scripted()` and a stray `const p = P90` alias.
More load-bearing: `threws()` discarded the callee's return value, so case 25
re-ran the call by hand to get the verdict it asserted on — two calls, able to
drift. `threws()` now returns `{threw, msg, value}` and case 25 asserts on the
value of **the same call it probed**.

**Mutation-proven, by exit code.** The new guards were folded into cases 16 and
17 (declared count stays 30, so the seatbelt from the previous round still
matches). Each fix reverted one at a time from a working-copy `cp` backup →
suite exits **1**, red on exactly case 16 or case 17 as intended → restored →
byte-identical by sha256 → **30/30 exit 0**.

**SKIPPED, on record as open items rather than papered over:**

1. **M3 carries the same `describe`-throw class, live and unfixed.**
   `checkFloor({swapAgeMin:'P90D'}, {swapAgeMin: 10n})` throws a raw
   `TypeError: Do not know how to serialize a BigInt` out of the UNTRUSTED-side
   path (re-measured 2026-08-16; a circular value with a throwing `toString`
   throws `Converting circular structure to JSON` the same way). This is
   pre-existing, outside this diff, and already on record: the entry below
   records M3's release-gate open item 1 as only PARTIALLY closed — M4 built the
   throw-proof `describe()`, M3 was never retrofitted with it. Fixing it means
   touching a user-validated module, so it waits for M3's next deliberate touch.
2. **The spec sketch still over-promises relative to the code.** Its
   `Predicate` enum lists seven types; the M4 module answers **three**
   (`simSwapAge`, `roamingIn`, `reachable`). And `required: [type]` leaves
   `operator` optional in the schema while the module rejects any predicate
   whose operator does not match its type exactly. The sketch is illustrative,
   not normative, and **M6 is the declared reconcile point** — restated here
   because a schema looser than the reference implementation is exactly the
   silent-widening shape the profile forbids, and it should not be discovered
   fresh at M6.

## 2026-08-16 — user validation: all four modules green at `1f92792`; two decisions settled; declared case counts extended to M1–M3

**EVIDENCE**
The user personally ran the runbook on their own machine at commit `1f92792`
and reported all four suites clean: `node poc/m1-check.mjs` **19/19**,
`node poc/m2-check.mjs` **10/10**, `node poc/m3-check.mjs` **22/22**,
`node poc/m4-check.mjs` **30/30**. This closes the M4 user gate the entry below
left open and re-confirms M1–M3 at their post-release counts.

**Two user decisions on the carried-forward open items:**

1. **The three deliberately-unpinned redundant guards stay, settled.** The
   `Array.isArray` clause in `plainSnapshot`, `durationMs`'s 2^53 reject, and
   the `\d{6,12}` digit bound — each classified redundant by PROBE rather than
   by argument in the entry below — remain as documented defence-in-depth,
   marked in-source as not relied upon rather than deleted or left looking
   load-bearing. Not to be re-litigated at M6.
2. **`reachable` is minted into the spec sketch now, not deferred to M6.** The
   illustrative `Predicate` enum in `spec/carrier-attestation.yaml` becomes
   `[simSwapAge, tenure, simType, roamingIn, presentIn, numberMatch, reachable]`,
   closing the open item the two entries below carry. YAML re-parsed clean
   after the edit (exit 0). A grep of both proposals and `README.md` for a
   predicate-type list found **no normative surface to sync**: the CAMARA
   proposal's normative profile (rules 1–8) enumerates no predicate types at
   all, and its only predicate list is Mode B prose (§5.3 presentment: "device
   reachable within last hour"), which the addition agrees with rather than
   contradicts. The sketch stays illustrative, not normative. The in-source
   note in `m4-facts-mock.mjs` that flagged the type as deliberately un-minted
   was corrected in the same change rather than left stale.

**Declared case counts extended to M1/M2/M3 — and this change is
POST-VALIDATION.** The shared harness's `conclude(expected)` seatbelt (a suite
that silently loses the cases carrying its guarantee must not read green —
measured below) protected only M4. `m1-check.mjs` now declares `conclude(19)`,
`m2-check.mjs` `conclude(10)`, `m3-check.mjs` `conclude(22)`. Each
mutation-proven: one case block removed → suite exits **1** printing
`FAIL CASE COUNT: expected N cases, ran N−1` (18/19, 9/10, 21/22 respectively)
→ restored from a working-copy `cp` backup, byte-identical by sha256 → **19/19,
10/10, 22/22, all exit 0**. **Honesty note: the user validated the MODULES at
these counts; these three check files were edited afterwards, so a user re-run
of M1/M2/M3 is pending.** No module source was touched — one `conclude`
argument and one comment per check file.

## 2026-08-16 — M4 adversarial review round: 1 code defect, 5 unpinned guards, 2 harness fail-opens (24 → 30 cases)

**EVIDENCE**
Independent review of the M4 build below, run against the challenge "did you fit
to pass? what did you gloss over?". Every verdict by EXIT CODE; every mutation
restored from a working-copy `cp` backup and verified byte-identical (sha256).
**Agent-run 30/30 — the user gate is still the next step.**

**Fit-to-pass probe (written BEFORE reading `poc/m4-check.mjs`).** A 19-case
adversarial check was written from the PRD + the four signed-off decisions only,
then run: **18/19**. One failure was the harness's own confound (the probe used
`'ZW'` as both the subscriber's country and a requester-supplied predicate
value, so the requester's echoed input read as a leak — requester-echoed values
are acceptable, subscriber facts are not); corrected, it passed. The other was
real (below). So the shipped suite was **not** shaped around a broken module —
but it did leave guards unpinned, which an independent mutation set found.

**The one code defect — `describe()` could throw, breaking "wire input never
throws" from inside the message written to prevent it.** Three fallbacks, only
two guarded: `Object.prototype.toString` reads a `Symbol.toStringTag` GETTER,
and the last-resort call sat *inside* the previous `catch`, unprotected. With a
wire value that is circular (`JSON.stringify` throws) AND carries a throwing
`toString`/`valueOf`/`Symbol.toPrimitive` (`String` throws) AND a throwing
`toStringTag`, `evaluatePredicate` **threw**. Fixed by guarding each fallback in
turn with a constant floor (`[unrenderable]`); all previously-observed renderings
are byte-identical (BigInt `10`, circular `[object Object]`, `Symbol(s)`, the
60-char clamp). This means M3's release-gate open item 1 was only PARTIALLY
closed by the build below — the correction is recorded rather than the claim
quietly restated. Pinned by case 25.

**Independent mutation sweep: 28 mutants of my own selection, 20 killed, EIGHT
survived** — against the build's reported 27/28. The gap is the answer to "what
did you gloss over": the 24-case suite left seven load-bearing-looking guards
unpinned beyond the one it documented. Each survivor was then classified by
PROBE against the mutated module, never by argument:

| Survivor | Probe result | Verdict |
|---|---|---|
| `hasOwn(PREDICATES, p.type)` → truthiness lookup | `{type:'toString', operator:undefined, value:true}` returned **`{answered:true, result:true}`** — a signed AFFIRMATIVE to a predicate type that does not exist; 5 more `Object.prototype` keys the same | LOAD-BEARING → case 26 |
| `typeof p.type !== 'string'` | a boxed `String`, `['simSwapAge']` and `{toString}` each coerced to a real key and answered **`{answered:true, result:true}`** — the clause is NOT redundant (predicted redundant, measured load-bearing) | LOAD-BEARING → case 27 |
| `fact < 0` on `swapAgeMs` | a negative age answered **`{answered:true, result:false}`** — "not old enough" as a real bit. Unreachable via the mock, but M5 differences an operator-supplied `latestSimChange` against the injected now, where a skewed clock does exactly this | LOAD-BEARING → case 28 |
| `COUNTRY.test(fact)` on `roamingCountry` | fact `'fr'` answered **`{answered:true, result:false}`** — "not roaming in FR" about a subscriber who IS. The spike's own lowercase trap, arriving from the FACT side; case 17 only pinned it on the request side | LOAD-BEARING → case 29 |
| `typeof number !== 'string'` | `TEST_NUMBER.test()` COERCES, so `{toString:()=>'+990…'}` was accepted and keyed by identity: the store answered for the object and threw `unknown number` for the identical string — two subscribers wearing one number | LOAD-BEARING → case 30 |
| `\d{6,12}` digit bound | admits `+990`, `+9901`, 20-digit numbers; but every real-format number (`+33…`, `+1…`, `+86…`) still threw — the no-real-number rule (no-go 13) is carried by the `+990` PREFIX, not the bound | well-formedness only → folded into case 30 |
| `Array.isArray` in `plainSnapshot` | **the build's redundancy claim REPRODUCES** — re-probed over **13** array shapes (the build probed 8; added `arguments`, a typed array, a prototype-rewritten subclass, `new Array(3)`): 0 slipped past the remaining checks, in both the backstory and predicate directions | genuinely redundant, stays unpinned |
| `durationMs` 2^53 reject | cannot produce a wrong answer: any fact large enough to collide with an unsafe threshold fails the fact side's own safe-integer test first, so the too-fresh SIM came back `fact unavailable`, not a false `true` | redundant (defence in depth), stays unpinned |

Re-run after the six new cases: **26 of 28 killed**, the only survivors the two
proven-unreachable clauses above, each new case red on exactly the mutant it was
written for.

**Two harness fail-opens, both proven with a deliberate break** (`poc/check-harness.mjs`,
shared by all four modules):

1. **`extra.ok` was read for truthiness, not truth.** Setting one case's
   `extra.ok` to the string `'truthy-string'` printed **PASS** and the suite
   exited **0** while asserting nothing. Now `extra.ok === true`. Guard-OFF/ON
   negative control: same mistake, guard off → `30/30` exit 0; guard on → exit 1,
   red on the case. (A *typo'd* key already failed safe — that direction was fine.)
2. **A silently shrinking suite read as green.** Truncating `m4-check.mjs` to
   drop its six assertion cases printed `RESULT: 18/18` and exited **0**;
   emptying the tally entirely printed `RESULT: 0/0` and exited **0**. `conclude()`
   now takes an optional declared count and fails the run when it does not match.
   Guard-OFF/ON control with 12 cases cut: off → `18/18` exit 0; on → exit 1,
   `FAIL CASE COUNT`. M4 declares `conclude(30)`; M1/M2/M3 keep the no-argument
   form (unchanged behaviour — deliberately not re-opening modules the user has
   already validated; their next touch is the place to declare a count).

Both harness changes are behaviour-preserving for the already-validated modules,
proven by **exact case-count parity**: M1 19/19, M2 10/10, M3 22/22, all exit 0
before and after.

**Leak audit (profile rule 2) — CLEAN.** A 200,000-round fuzz over
`evaluatePredicate` returns, with subscriber facts drawn from a token alphabet
DISJOINT from every requester-supplied input, found **0** leaks of swap age,
swap timestamp, country or number — including through rejection `reason`
strings. The fuzz was proven able to fail first: injecting `fact=${describe(fact)}`
into one reason made it red within 1,623 rounds.

**Spike-claims replay — all reproduce, no correction needed.** The naive adapter
described in the entry below was rebuilt from scratch and all **13** claims
reproduced exactly: the headline flip (120d→`true`, 1d→`false`), the negative
control (setter stubbed → bit stays `true` from DEFAULTS), determinism
(2020 vs 2099 both 120d), all six traps, and the `JSON.stringify`-renders-NaN-as-null
harness artifact.

**Cross-module regression:** M1 19/19, M2 10/10, M3 22/22, M4 30/30 — all exit 0.

**Nits fixed:** the `reachable`-not-in-the-spec-enum note cross-referenced
"findings 2026-08-15"; the entry carrying that open item is 2026-08-16. A
same-file sweep found no other stale cross-reference (the two `Array.isArray`
notes were already correct). Separately, `m4-check.mjs` case 11's comment claimed
the store keeps a "frozen copy" — it keeps an unfrozen private snapshot (the
snapshot, not the freezing, is the load-bearing property and is what the case
actually tests); wording corrected rather than the code changed.

## 2026-08-16 — M4 mock facts adapter: spike traps, build, 28 mutants (27 killed, 1 provably redundant)

**EVIDENCE**
Agent-run build of module M4. **Not user-validated** — the user gate is the
next step, exactly as the ladder requires.

**The spike (throwaway, aimed at PRD §4.4's M4 assumption: "flipping the
backstory flips the bit; the fixture can show the negative").** Written the
NAIVE way on purpose — spread-merged defaults, coercing arithmetic, a
"debuggable" evaluate return — so the traps would be OBSERVED rather than
argued. The headline held: with the story scripted "swapped 120 days ago" the
windowed answer was `true`, re-scripted to "yesterday" it was `false`. The
negative control matters more than the result: stubbing the setter to a no-op
left the bit at `true`, so the case can genuinely fail. Determinism held at
both extremes — the same relative story evaluated at `now=2020` and `now=2099`
gave 120 days both times.

Then six fail-opens, each MEASURED, each ending in a confident, wrong,
signable answer rather than an error:

| Trap | Observed |
|---|---|
| `{...DEFAULTS, ...backstory}` merge + typo `swapedDaysAgo` | call looks accepted, fact comes from DEFAULTS (365d) — a scripted story silently never in force |
| backstory axis on the PROTOTYPE / as a NON-ENUMERABLE own prop | spread drops it, adapter answers 365d from defaults (M3's lesson, re-measured on a new surface) |
| unknown number via `store.get(n) ?? DEFAULTS` | confident 365-day-old SIM for a subscriber nobody scripted |
| coerced day counts | `'120'` → 120d silently works; `null` → **0 days** (`Number(null)===0`, a confident "swapped today"); `true` → 1d; `'120d'` → NaN, and `NaN >= x` is false, so the bit is decided by a parse failure |
| unknown / typo'd predicate type | naive evaluate answers a clean `false` — a signed "no" to a question never asked; whether "no" reads as safe depends entirely on the question's polarity |
| "debuggable" return `{result, swapAgeMs}` | the raw age survives `JSON.stringify` — i.e. reaches the wire |

One harness artifact worth naming so it is not re-discovered: printing the
coercion probes via `JSON.stringify` rendered `NaN` as `null`. The assertions
tested the real values (`Number.isNaN`), not the printed ones — the display was
misleading, the verdict was not.

**Build.** `poc/m4-facts-mock.mjs` + `poc/m4-check.mjs`, **24 cases, negatives
first, 24/24 exit 0**. Design points the spike forced: no defaults anywhere and
every backstory field REQUIRED with the call REPLACING the story (so a typo is
both an unknown field and a missing one, and cannot be silent); the clock is a
parameter, never read; facts and answers are separate steps — `getFacts` hands
back raw facts, `evaluatePredicate` hands back `{answered, reason, result}` and
nothing else. Case 20 asserts that answer contains **no digit at all** once
serialized: no age, date, country or number can hide in it.

**Mutation proof: 28 guards reverted one at a time, 27 killed.** Working-copy
backups (`cp` to scratch), never `git checkout` — the module is untracked, so a
checkout restore would delete it outright. Every verdict by EXIT CODE. Each
mutant took the suite to exit 1 with the intended case red; each restore
returned the file byte-identical and the suite to 24/24 exit 0. Three mutants
killed two cases at once (the prototype and non-enumerable checks also cover the
predicate path; the coercion ban also covers the overflow case) — collateral,
not confusion.

**The one survivor, deliberately kept.** Removing `Array.isArray(o)` from
`plainSnapshot` left the suite at 24/24 exit 0. This is NOT a coverage gap: a
probe over 8 array shapes — plain, empty, `JSON.parse`d, with named props,
prototype-rewritten to `Object.prototype`, prototype-set to `null`, subclassed,
sparse — showed **0 slipped past the remaining two checks**, because `length` is
a non-enumerable own property, so the own-property-count check catches even an
array wearing `Object.prototype`. The clause is unreachable by construction. It
stays (it says "a list is not a record" out loud, and mirrors M3's shape) and is
marked in-source as redundant and not relied upon, rather than being quietly
left looking load-bearing.

**Carried forward as an open item:** the predicate type `reachable` has no
counterpart in `spec/carrier-attestation.yaml`'s illustrative `Predicate` enum
(`simSwapAge, tenure, simType, roamingIn, presentIn, numberMatch`).
Reachability is a required mock FACT (FR5, mirroring the Playground admin
model), and a fact no predicate can consume is dead weight — so the type is
carried in M4 and flagged here rather than minted silently into the sketch.
The spec sketch is illustrative, not normative; M6 is the point to reconcile.

Also closed here, one module early: M3's release-gate open item 1
(`JSON.stringify` on an untrusted value can throw — BigInt, circular, throwing
`toJSON`). M4 renders every diagnostic through a `describe()` that cannot throw
and clamps at 60 chars; both properties are pinned by case 6 and both mutants
were killed.

## 2026-08-16 — M4 facts-adapter spec signed off (4 user decisions)

**DECISION**


(1) **Fake clock:** backstories store RELATIVE time ("swapped N days ago")
and every evaluation takes an INJECTED `now` — deterministic forever, no
wall clock anywhere; relative→absolute conversion happens only at the
M5/Orange boundary. (2) **Setter calls:** `setBackstory(number, {…})` is
callable mid-run, mirroring the Playground Admin API — re-scripting a
number and re-asking is how the FR1 negative is shown. (3) **Raw facts
only:** the adapter returns raw facts (swap age, roaming country,
reachability) and NEVER a boolean; a separate `evaluatePredicate(facts,
predicate)` turns facts + predicate into the bit — this split is what
makes M5 a drop-in swap. (4) **Unknown number = loud error**, never a
default backstory (a silent default is fail-open — the trap family M3
closed, measured again here answering for subscribers who do not exist).
Trusted/untrusted follows M2/M3: operator input (backstories, numbers,
clock) throws; wire input (the predicate) never throws.

## 2026-08-15 — user validation run: all three modules green at post-release counts

**EVIDENCE**
After the v0.1.0 merge, the user personally ran the full runbook on their own
machine and reported all green: `node poc/m1-check.mjs` **19/19**,
`node poc/m2-check.mjs` **10/10**, `node poc/m3-check.mjs` **22/22**. This is
the dated user-run record that was pending for M2 (first ever) and for the
post-review M1 (19-case) and M3 (22-case) states. Ladder status: **M1, M2, M3
all user-validated at current counts.**

## 2026-08-15 — 0.1.0 release gate: three unpinned guards found by mutation, fuzz clean at 500k

**EVIDENCE**
Release-gate sweep before merging the M3 module. The floor logic itself came
through clean; what did **not** was the suite's ability to catch a regression
of fixes the previous two rounds had just made.

**Fuzz (two independent oracles, both written from the rule text, not from
`m3-floor.mjs`):** 200,000 and 300,000 random published/requested pairs
compared against BigInt reference implementations — **0 monotonicity
violations across ~156,000 allow-verdicts**, and for every `allowed:true` the
returned `effective` was ≥ published on every duration axis with no axis
silently dropped. The fuzz can fail: a rejection-disabled mutant produced
**6,200 violations**. Precision past 2^53 verified by reasoning *and* probe —
any true product > 2^53−1 rounds to a double ≥ 2^53, so `isSafeInteger` can
never let a collapsed ordering through.

**Three surviving mutants (the real finding).** Cases 18/19 pinned only one
diagonal of {published,requested} × {prototype,non-enumerable}; removing any
of these three guards left the suite at **19/19 exit 0**:

| Guard removed | Observed fail-open |
|---|---|
| `m3-floor.mjs:63` published prototype | `checkFloor(Object.create({tenureMin:'P3M',swapAgeMin:'P90D'}), {swapAgeMin:'P1D'})` → `{allowed:true}` — the operator's ENTIRE floor unenforced |
| `m3-floor.mjs:95` requested non-enumerable | request demanding `swapAgeMin:'P180D'` non-enumerably → `{allowed:true, effective.swapAgeMin:'P90D'}` — demanded constraint silently dropped |
| `m3-floor.mjs:33` `Number.isSafeInteger` | pub `P9007199254740993D` vs req `P9007199254740992D` (1 day looser) → `{allowed:true}` |

The shipping code was **correct throughout** — every guard was present and
load-bearing (verified by probe: each rejects/throws correctly with the guard
in place). This was a test-coverage gap, not a defect.

**Closed by cases 20/21/22**, each mutation-proven with the guard reverted
then restored from a working-copy backup (`git checkout` stays banned here —
it reverts tracked files to HEAD and would wipe the uncommitted fix under
test): guard removed → that case **alone** red, `21/22 exit 1`; restored →
`22/22 exit 0`, module byte-identical (md5 `dfe8c276`). No collateral: each
mutant killed exactly its own case, so each case pins one guard.

**Docs honesty fix:** `poc/README.md` said M2 was `(user re-run pending)`,
implying a prior user run that `findings.md` and `prd.md` both record as
never having happened — corrected to `(user validation pending)`.

**Open items, deliberately NOT fixed in this release** (recorded so they are
on the books rather than papered over):

1. **`m3-floor.mjs:41,46` — `JSON.stringify(value)` on an untrusted value can
   throw**, breaking the module's own "wire input never throws" line. Observed:
   BigInt → `TypeError: Do not know how to serialize a BigInt`; circular →
   `TypeError: Converting circular structure to JSON`; a throwing `toJSON` →
   the attacker's `Error` escapes verbatim. **Not reachable through the
   current wire path** — `JSON.parse` cannot produce any of the three — and it
   fails *closed*, not open. Matters if a non-JSON codec (CBOR/COSE, the
   natural M2 direction) ever feeds this, or for the in-process M6 caller.
   Fix when that lands: a total `safeStr()` used at both sites, plus extending
   case 19's extra to a throwing `toJSON`.
2. **`m3-floor.mjs:118` — untrusted key echoed unescaped** into
   `unknown floor field: ${k}` (every other interpolation goes through
   `JSON.stringify`). Observed: `JSON.parse('{"a\\nPASS ALLOW":1}')` yields a
   reason containing a literal newline — forged log lines if an operator logs
   rejection reasons.
3. **`m3-floor.mjs:41,46,118` — unbounded echo of untrusted input** into
   `reason`. Measured: a 5 MB value → a 5,000,083-char reason (161 ms). No
   ReDoS (`^P(\d+)(D|Y)$` is linear — 2 MB non-matching input, 77 ms), but a
   rejected request costs a multi-megabyte log write.
4. **Spec/profile do not bound duration magnitude.** `^P\d+(D|Y)$`
   (`spec/carrier-attestation.yaml:78,83`) and rule 5 admit
   `P99999999999999999999D`, which the gate rejects. A third-party
   implementation following only the text, in any IEEE-754 language,
   reintroduces the equality-collapse fail-open. For a standards repo an
   invariant enforced only in the reference PoC is not enforced.
5. **`poc/m3-check.mjs:71,87,114`** compare `effective` to `PUB` via
   `JSON.stringify`, which is key-order sensitive. They coincide today;
   reordering `AXES` — a legal refactor — would red three cases for a non-bug.

**Validation state:** the 22/22 (M3), 19/19 (M1) and 10/10 (M2) counts in this
entry are **agent-run**; user runs are pending. The standing user-validated M3
record is 14/14 on the pre-review build.

---

## 2026-08-15 — M3 review round 2: two in-process fail-opens closed, harness hardened, rule-5 reached the text

**EVIDENCE**
Second adversarial `/code-review` over the M3 module + check + harness: **8
findings, 7 confirmed, 1 plausible**. The two that mattered were both
*fail-opens* — the gate answering when it should have rejected:

1. **Non-enumerable published axis went UNENFORCED.** A published floor
   carrying an axis as a non-enumerable own property passes the plain-object
   prototype check but VANISHES in the `{ ...published }` snapshot, so the
   operator's intended constraint was simply not compared. Closed by
   asserting the plain-object contract on own-property COUNT
   (`getOwnPropertyNames` vs `keys`), not the prototype alone.
2. **Requested prototype-carried axes were silently STRIPPED.** A request
   floor built on a prototype (`Object.create({ swapAgeMin: 'P180D' })`) came
   back `allowed: true` with the demanded constraint dropped — the same class
   as an ignored typo, but arriving off the wire. Closed in the untrusted-side
   mirror, which also catches a THROWING getter and returns `malformed floor`
   rather than letting a raw `TypeError` escape ("wire input never throws").

Mutation evidence (module restored byte-identical from a working-copy backup
after each; `git checkout` is banned here — it reverts tracked files to HEAD
and wipes the fix under test): removing the non-enumerable check → case 18
red (`expected REJECT, got ALLOW — got 'did not throw'`); removing the
prototype check in the requested-side normalizer → case 19 red (`expected
REJECT, got ALLOW — reason 'ok'`, i.e. the pre-fix fail-open reproduced
exactly). 19/19 exit 0 with both restored.

Harness hardened: `check()` now defaults an absent verdict to `{}`. A
regressed module returning `undefined` previously killed the whole suite as a
`TypeError` with **no RESULT line** — proven by mutating one reject path to a
bare `return;`: without the guard the run dies at case 4 (0 FAIL lines, no
tally); with it the run prints FAIL lines and `RESULT: 15/17`, exit 1. The
hand-rolled expect-throw blocks (cases 14/17) folded into a shared
`checkThrows(name, fn, substrings)` so a throw with a useless message still
fails.

Rule-5 sync: the three signed-off M3 rules had never reached the normative
text, breaking the repo's code+text precedent. Proposal rule 5 now states the
closed axis set, the `P<n>D`/`P<n>Y`-only grammar with 1Y = 365D declared and
months rejected as ambiguous, and numeric-not-lexicographic comparison; the
spec's `Floor` schema gained `additionalProperties: false` and a
`^P\d+(D|Y)$` pattern with quoted descriptions (unquoted commas in an inline
YAML flow mapping silently truncate — a previously confirmed bug in this
file). Verified: the spec parses and no key came back null-valued.

Docs honesty: "user-validated" was overclaiming the current state. M3 was
user-run at 14/14 on the pre-review build; the 17→19-case state is agent-run
only. M1 was user-run at 17/17 pre-hardening, 19/19 agent-run. M2 has **no
dated user-run record at all**. PRD ladder status, `poc/README.md` and the
CHANGELOG now say so, with user re-runs marked pending.

---

## 2026-08-15 — M3 floor gate: spike traps, build, mutation proofs (user-validated 14/14)

**EVIDENCE**
Spike (throwaway, scratchpad) attacked the toughest assumption — "no silent
widening path exists" — and confirmed six JS traps a naive gate would ship:

1. **Lexicographic string compare WIDENS silently**: `'P100D' < 'P90D'` is
   true as strings — a naive `requested >= published` compare rejects
   tighter requests and (mirrored) admits looser ones. Parse, never compare
   strings.
2. **`parseInt('3M') === 3`** — a lenient parser reads months as days.
3. **`Number(null) === 0`, `Number('') === 0`** — coercion turns a garbage
   PUBLISHED floor into "0 days", admitting EVERY request. Hence: broken
   published config THROWS (operator's own fault, loud); wire input rejects.
4. Strict grammar `^P(\d+)(D|Y)$` kills `P3M`/`P90d`/`90D`/`PT90H`/
   `P-90D`/compound forms/non-strings in one regex.
5. Precision past 2^53: `Number()` is monotone non-DECREASING, so an
   ordering cannot reverse — but strict-less can COLLAPSE to equal, and the
   gate's strict `<` then admits a marginally looser request. Absurd at
   profile magnitudes (~10^13 years); closed anyway by rejecting
   non-safe-integer day counts (review round).
6. Enum compare is exact-match, case-sensitive.

Build: `poc/m3-floor.mjs` (pure function, no crypto) + `poc/m3-check.mjs`
(14 cases, negatives first). USER ran the check personally: 14/14 exit 0.

Mutation proofs (module restored byte-identical from working-copy backup
after each): (A) below-floor rejection disabled → cases 1+2 red; (B)
unknown axes ignored → cases 4+5 red; (C) numeric compare replaced with
string compare → cases 2, 9, 11 red. Mutant C's FIRST run died as a stack
trace with no RESULT line — the check's own `v.effective.x` derefs were
unguarded, the exact "dead process instead of a FAIL" defect M2's review
caught — fixed with `?.` so a regressed module prints clean FAIL lines to
a RESULT tally.

Review round (opus, adversarial): 200k-iteration differential fuzz vs an
independently-written BigInt oracle — 36,452 allow-verdicts audited, 0
violations on wire-shaped (JSON.parse'd) input; the fuzz's own negative
control (a rejection-disabled mutant) produced 14,725 violations, so it
could fail. 7 warnings, all fixed and re-proven:

1. **Non-plain objects bypassed "throws loud" and failed OPEN** (validation
   iterates OWN keys; the compare read `obj[axis]` through the prototype
   chain, and getters were read twice — validate-once/compare-different
   TOCTOU). Demonstrated: `Object.create({tenureMin:'P3M'})` admitted a
   P1D request. Not wire-reachable (`JSON.parse('{"__proto__":…}')` yields
   an OWN key, caught as unknown field — verified) but M6 hands this
   function in-process objects. Fixed: non-plain-prototype published
   config now THROWS ('not a plain object'); both inputs snapshotted to
   own props before validation so validate and compare see the same data.
2. **`r < null` coerces to `r < 0` = allowed** — explicit null guard added
   to the compare (defense in depth behind validation).
3. `effective` could carry a never-validated value (same root; closed by 1).
4. The null/absent-floor branch guarding "wire never throws" was untested —
   canary case 15 added (null AND absent both inherit, mutation-proven).
5. The declared 1Y=365D constant was unpinned (a 360-day mutant survived
   14/14) — canary case 16 pins it from both sides (P364D rejects, P365D
   allows, tie keeps the operator's 'P1Y' spelling).
6. poc/README still said "M3–M6 not started" beside the M3 run line → M4–M6.
7. This log's own 2^53 claim was worded wrong (see corrected item 5 above);
   non-safe-integer day counts now rejected outright.

Post-fix: 17/17 exit 0 (user-validated build + 3 canaries), m1 19/19,
m2 10/10, five mutants killed total, all restores byte-identical.

## 2026-08-15 — The two v0.0.3 security Mediums closed (duplicate keys + key pinning)

**EVIDENCE**
Closed same-day on user decision ("fix both now"), not parked to M3.

1. **Duplicate-key equivocation — RUN and OBSERVED, then fixed.** A signed
   payload carrying `"result":true … "result":false` passed the full M1
   verifier (V8 last-wins; the closed-set check can't see it — Object.keys
   shows one `result`). With the new byte-level scan removed (mutation),
   both new check cases print `expected REJECT, got ACCEPT — got 'ok'`;
   with it, 19/19. The scan compares keys AFTER JSON escape decoding —
   case 18 proves `\u0072esult` cannot impersonate a fresh key. Normative:
   rule 2 sentence added (README copy synced, spec YAML description synced).
2. **Key pinning — text-only today.** Rule 3 now requires the verifier to
   pin the expected operator key BEFORE verification; unsigned `iss` is a
   lookup hint only. The reference verifier already takes a caller-pinned
   key, so no code change exists to test; the enforceable surface arrives
   with the trust directory at M6.

Regression: m1-check 19/19 exit 0 (2 new cases), m2-check 10/10 exit 0
(E2E composes through the patched verifier), spec YAML parses with zero
null-valued keys, mutated module restored byte-identical from backup.

## 2026-08-15 — Whole-branch release gates (code-review 8/8 fixed; security + diff-review)

**EVIDENCE**
First review of the branch as a unit (each module had only per-build
reviews). `/code-review medium`: 8 confirmed findings, all fixed and re-run
green (m1 17/17 byte-identical output, m2 10/10) — headline items: README
advertised a `demo.mjs` that doesn't exist yet (M6 target); two docs still
said ECDH+AES-GCM after the RSA-OAEP decision; the spec sketch and the
reference verifier were mutually unimplementable (iat/iss inside claims,
ISO-string exp); 6 of 8 hub-blind key attempts crashed on key-type before
any crypto (attack theater — reduced to the decryption-capable set);
`.gitignore`'s `.*/` silently ignored `.github/`. **Supersedes M2 finding 6
below:** the check-harness duplication WAS extracted
(`poc/check-harness.mjs`) once the whole-branch view made it a third-copy
risk; proven behavior-preserving by byte-identical m1 output.

Release-gate round on top (fresh agents, read-only, mutation-proving):
diff-review found the spec's unquoted inline YAML descriptions silently
truncating (the epoch-ms `exp` detail — the parity fix's own point — was
being dropped by any YAML parser), and that case 8's reason string had
become derived-from-verdict (tautology) rather than observed — both fixed,
observation restored. Security: nothing Critical/High; two Mediums are
normative-text gaps (duplicate-JSON-key ambiguity under sign-what-you-ship;
no rule pinning WHICH operator key a verifier expects) — WG-facing, held
as open decisions for the submission round, not merge blockers.

M2 built (`poc/m2-envelope.mjs` seal/open + `poc/m2-check.mjs`, 10 cases,
10/10 exit 0; M1 regression-checked at 17/17). The review's orchestrator
died on a session limit, so the finders' raw candidates were validated
manually before fixing (a dead reviewer's silence is never a clean bill).

1. **seal()'s capacity guard was hard-coded to the RSA-4096 value (446).**
   Proven live: a 300-byte payload sealed to an RSA-2048 key passed the
   guard and died inside OpenSSL as raw `data too large for key size` —
   the exact unhelpful failure the guard exists to replace; a larger key
   would falsely reject legal payloads. Fixed: capacity DERIVED from the
   recipient key's modulus (`bits/8 − 66`); non-RSA/PEM-string recipients
   get a clear "must be an RSA KeyObject" throw. Mutation-proven: restoring
   the hard-coded guard turns the new RSA-2048 case red. Lesson: a
   constant that is a property of a KEY must be derived from the key.
2. **A hardcoded `ok: true` extra assertion** (TAMPER case) printed as if
   verified while asserting nothing. Dropped — a decorative always-true
   assertion is worse than none.
3. **HUB BLIND redundancy/mislabeling** — the extra duplicated the verdict
   condition, and a catastrophic recovery would have printed as a
   taxonomy note ('mixed reasons') instead of the actual event. Fixed:
   reason now says 'recovered' when the hub reads plaintext.
4. **Triple hand-synced copies of one predicate** (SIZE CONSTANT) — now
   computed once.
5. **Unguarded parses after open() in the E2E** — a regression would have
   died as a stack trace with NO RESULT line instead of a FAIL. Fixed with
   ok-gated steps; negative control run both ways (gated → clean
   `RESULT: 9/10` exit 1; ungated shape → dead process, no RESULT).
6. **Documented, NOT fixed: the check-harness duplication** between
   m1-check and m2-check (~20 lines). Deliberate: each module's check must
   run standalone, and refactoring would touch the already-user-validated
   M1 files. Accepted drift risk, revisit only if a third copy appears
   with an actual harness bug to sync.

Post-build honesty audit (user challenge, answered item-by-item):
- **The hub is a ROLE in the check, not code** — the routing/metering hub
  actor is M6's to build; M2 delivered the envelope primitives + the
  blindness proof.
- **Requests are encrypted but NOT authenticated** — the response carries
  M1's signature, the request carries none; nothing cryptographically ties
  a request to a requester, and no ladder module owns sender authentication yet.
  OPEN ITEM — assign at M6 spec time (options: requester signature over the
  request, or accept hub-level API auth as the demo answer, stated).
- **Envelope-level replay**: a captured request ciphertext re-sent to the
  operator burns a query (billing nuisance); the requester still rejects the
  stale answer via nonce. Stateless, same story as M1 — now stated.
- **No forward secrecy**: a stolen private key decrypts recorded past
  traffic; subsumed under "demo transport, production = TLS/HPKE" but
  named here explicitly.
- **512 B constancy assumes uniform RSA-4096** (pinned by
  generateEnvelopeKeys); mixed key sizes would fingerprint key size.
- Validation split, stated: green paths re-run by the orchestrator
  directly (exit codes); mutation proofs and the live RSA-2048 probe
  validated from agents' verbatim captured output, not re-executed.

## 2026-08-15 — M2 throwaway spike (blind envelope, scratchpad)

**EVIDENCE**
RSA-4096 OAEP-SHA256 (`crypto.publicEncrypt`/`privateDecrypt`, one vetted
stdlib primitive, zero deps, no hand-composed crypto), keys exchanged via
the trust directory — never inside payloads. 8 checks, exit 0.

- **Fit is real but not roomy.** OAEP capacity is 446 bytes. Measured:
  request 148 B (33% of cap), response 270 B (60% of cap, 176 B headroom).
  Overflow control proved the cap genuinely refuses (966 B →
  `DATA_TOO_LARGE_FOR_KEY_SIZE`) — the fit tests could fail. **Constraint
  for later modules: one added claim field or a bigger payload (Mode B,
  multi-attestation) blows the envelope — that would require a vetted AEAD
  hybrid scheme as an explicit new decision, not glue.**
- **Hub blindness proven structurally, and falsifiably.** The hub tried
  all 3 directory public keys AND its own private key against both
  ciphertexts: 8 attempts, 0 recoveries, 0 plaintext substrings.
  Mutation-verified: handing the hub the true recipient's private key
  flips the blindness checks red. Positive control: operator read the
  request exactly; requester verified the M1 signature end-to-end.
- **Size side channel: does NOT exist at this layer.** All content
  variants (3 predicates, both result values, plaintexts 141–274 B)
  produced EXACTLY 512-byte ciphertexts — RSA is fixed-width, so the
  hub's byte-metering log records a constant. The rule-6 padding worry is
  answered for the demo envelope. **Honest remainder: message COUNT,
  TIMING, and the requester↔operator PAIRING stay visible to the hub — that is
  the real metadata surface, and the docs must say so.**
- **Tamper = reject, not crash**: one flipped ciphertext bit →
  `OAEP_DECODING_ERROR`, caught — the hub cannot mutate an in-flight
  answer undetected, on top of the Ed25519 signature underneath.
- Implementation note: `privateDecrypt` THROWS on every failure mode
  (wrong key, public key, tamper) — a real hub/recipient must catch
  per-attempt or die on its own probe.

## 2026-08-15 — M1 round-2 review (8 findings on the fix round + doc sweep)

**EVIDENCE**
A second review of the FIXED M1 (a fix round is the least-reviewed code)
found the fixes themselves sound but surfaced a deeper invariant hole and a
doc-drift class: **a design change (predicate-in-the-signature) must be
swept across EVERY doc surface in the same round** — spec sketch, normative
profile rules, README diagram, and PRD ladder all still described the old
shape.

1. **Raw-value smuggling through a valid signature.** A validly signed
   payload carrying `swapTimestamp` alongside the boolean VERIFIED CLEAN
   and handed the raw value to the caller — the repo's one invariant, open
   at its requester-side enforcement point. Fixed: closed claim set — any
   field beyond `{predicate, result, nonce, exp}` rejects.
2. **Incomplete response shape gate.** Only `signature === undefined` was
   caught; `null`/number/string signatures — and even a broken TRUSTED KEY
   (caller's own config) — misreported as the attack-shaped 'bad signature
   (malformed)'. Fixed: `Buffer.isBuffer` on the signature in the shape
   gate; the try/catch stays as a defensive backstop for broken caller keys
   (measured: a non-key makes `crypto.verify` throw).
3. **The check harness never asserted rejection REASONS** — collapsing
   'malformed response' into 'bad signature' (the exact regression case 1
   exists to catch) stayed green. Fixed: expected-reason assertions folded
   into pass/fail; happy-path fidelity folded into one verdict (no more
   possible PASS-then-FAIL double line).
4. **Spec sketch described a different signing mechanism than the PoC** —
   a field-tuple signature `(predicate, result, nonce, iat, exp, iss)` with
   optional members and no canonicalization is unimplementable as written.
   Fixed: sig restated as a detached signature over the exact payload bytes
   (sign-what-you-ship).
5. **The NORMATIVE profile (rule 2) never required the predicate echo** —
   the illustrative artifacts were stricter than the document that carries
   the rules; an implementer building to §3.2 alone stayed vulnerable to
   answer-substitution. Fixed: rule 2 now requires predicate echo + names
   the stateless-verification limit (single-use nonces are requester-side).
6. **README architecture diagram** still showed `signed {result, nonce,
   exp}` — the exact wire shape the check suite rejects as an attack. Fixed.
7. **PRD §4.4 M1 row** still claimed "replay … genuinely REJECT" for a
   deliberately stateless verifier. Fixed: row reworded to binding-only;
   the single-use-nonce obligation explicitly assigned to M6's requester side.
8. **`Predicate.value` was typed `string`** while its own example is the
   array `["FR","BE"]` — the schema couldn't express its documented
   set-membership case. Fixed: `oneOf` string | string-array.

Follow-up: the one flagged coverage gap (`unparseable payload` had no test,
since `attest()` can only produce valid JSON) was closed by signing
genuinely non-JSON bytes directly with `crypto.sign` — a valid signature
over garbage, proving the parse failure alone causes the rejection.
Mutation-proven to pin the exact branch: a mutant that still REJECTS but
with the sibling reason (`malformed claims`) turns only that case red —
a verdict-only assertion would have passed it. Final: 17/17, exit 0.

## 2026-08-15 — M1 review round (8 findings on the first M1 build)

**EVIDENCE**
A medium code-review of the freshly built `poc/m1-attestation.mjs` +
`poc/m1-check.mjs` surfaced 8 execution-verified findings. The lesson
class: **a verifier must type-gate every field of the signed claims — each
unguarded field was a real accept-what-should-reject hole.**

1. **`result` was never validated.** A validly signed payload with `result`
   missing, or `result: "false"` (a string), was ACCEPTED. A requester
   branching on the claim reads `undefined` (falsy) or a truthy string —
   the opposite of what was attested. Fixed: `result` must be a boolean
   (matches the repo invariant: the answer IS a signed boolean).
2. **Nonce check failed open.** `claims.nonce !== expected.nonce` passes
   when BOTH are `undefined` — a caller that forgot to generate a nonce
   silently lost all replay binding. Fixed with a string type-gate.
3. **Verifier could throw on validly-signed weird payloads.** `attest(key,
   null)` signs the 4-byte payload `null`; the verifier then crashed on
   `claims.predicate` instead of rejecting. Broke the stated
   "reject, never throw, on untrusted input" invariant. Fixed with a
   non-null-object gate after parse.
4. **Wrong factual comment about `crypto.verify`** (see spike finding below
   — the module comment stated the unmeasured claim).
5. **The try/catch around `crypto.verify` had zero test coverage.** The
   "garbage signature Buffer" case exercises the ordinary `false` path, not
   the catch. The case that actually throws: a signature that is NOT a
   Buffer at all — e.g. a base64 string straight off a JSON wire. Covered
   now with its own case.
6. **PoC vs `spec/carrier-attestation.yaml` divergence.** The sketch's
   signed set was `(result, nonce, iat, exp, iss)` — NO predicate — so
   under the sketch, a signed answer to a DIFFERENT question verifies.
   Fixed: `predicate` added to the sketch's response + signed set.
   Deliberately NOT changed: the sketch's `exp` stays RFC3339 (WG-friendly,
   illustrative) while the demo uses unix-ms (deterministic tests); the
   divergence is format-only and recorded here on purpose.
7. **Caller/config errors were attack-shaped.** A broken trusted key
   (undefined, wrong type) rejected as "bad signature (malformed)" —
   pointing debugging at a nonexistent forger. Fixed: malformed responses
   get a distinct reason before the crypto call.
8. **The "REPLAY" test overclaimed.** It proves a response bound to nonce A
   does not verify against nonce B — nothing more. The verifier is
   STATELESS: re-presenting the same response against the SAME expected
   nonce within `exp` verifies again. Single-use, per-request nonces are
   the requester's job. Test renamed/reworded to what it proves; no
   nonce-consumption state added in M1 (honest limit, stated).

## 2026-08-15 — M1 throwaway spike (scratchpad, user-validated)

**EVIDENCE**
Ed25519 attestation core spike: 5 cases (tamper / replay-nonce / expired /
wrong key / happy), 3 guard-off negative controls, 1 sabotage run.

- **All 4 negatives genuinely reject, and each guard is load-bearing**:
  disabling each guard flips exactly its own case to wrongly-ACCEPT and
  nothing else. Sabotaged always-accept verifier → harness goes red, exit 1
  (the test can fail).
- **Measured (Node 22): `crypto.verify` returns `false` on a malformed
  signature *Buffer*** (7-byte, 64-byte random, empty). It THROWS
  (`ERR_INVALID_ARG_TYPE`) only when the signature is not a Buffer at all
  (string/number/null/object). The prior assumption ("throws on malformed
  buffer") was wrong — worth knowing because a base64 string off the wire
  is the realistic throwing input.
- **Sign-the-exact-bytes works with zero canonicalization**: serialize
  once, sign those bytes, ship those bytes, verify before parse. No JSON
  key-order problem exists in this shape.
- **Gap found by the spike's own tamper case**: with signatures disabled, a
  one-bit flip inside the KEY `"predicate"` still parsed as valid JSON with
  the right nonce/exp — i.e. a verifier that only checks sig/nonce/exp will
  accept an answer whose predicate field is renamed or missing. This drove
  the predicate-match check into the real M1 (and then finding 6 above
  drove it into the spec sketch).

## 2026-08-15 — G0 rollback (process, not code)

**EVIDENCE**
**What didn't work: building G1+G2 as a monolith, integrate-then-show.**
Modules chained without user validation between them; orchestrator-only
checks. Result: full rollback to G0, code archived out of the repo, the
M1–M6 ladder made binding (POC → user-approved spec → build → works alone
→ user validates via runbook → next). Measured Orange facts survived in
`poc/README.md` — knowledge is cheap to keep; unvalidated code is not.

## 2026-08-15 — Versioning scheme corrected (user-decided)

**DECISION**

Module
releases are features, not patches: this M3 release ships as **0.1.0**
(not 0.0.5); each subsequent module bumps MINOR (M4→0.2.0 … M6→0.4.0);
PATCH is for fixes; **1.0.0 = PoC complete + proposals submission-ready**.
Existing 0.0.x tags stay untouched (history is not rewritten).

## 2026-08-15 — M3 floor-gate spec signed off (3 user decisions)

**DECISION**


(1) Durations: `P<n>D` and `P<n>Y` only, 1 year = 365 days stated;
months REJECTED as ambiguous (28–31 days — no honest compare exists).
(2) Omitted axis in a request floor: the operator's published value
applies anyway (omission = silent tightening, allowed); the returned
`effective` floor makes the inheritance visible. (3) Unknown/typo'd
axis: closed-set rejection (an ignored typo silently drops a constraint
— the exact widening path M3 kills). Gate = pure function
`checkFloor(published, requested)`; published floor is per-OPERATOR
config (never hardcoded — the §3.4 reference values are the demo
operator's choice); broken published config throws loud, wire input
never throws.

## 2026-08-15 — Both v0.0.3 security Mediums closed now (user-decided: "fix both now")

**DECISION**

(1) Duplicate claim keys are a rejection — normative in
profile rule 2, implemented in the M1 verifier (byte-level scan, keys
compared after escape decoding; mutation-proven: guard off, one signed
blob reading true-to-last-wins/false-to-first-wins parsers is ACCEPTED;
guard on, 19/19). (2) Key pinning — normative in profile rule 3: the
verifier pins the expected operator key before verification; unsigned
`iss` is a lookup hint and must never select the trusted key (the
reference verifier already had this shape — text-only; code lands with
the trust directory at M6).

## 2026-08-15 — Decisions round after the M2 gate (all user-decided)

**DECISION**


(1) Profile rule 6 gains the size line: envelopes MUST NOT expose payload
size to the aggregator (fixed-length or padded) — backed by the M2
measurement that a length-tracking transport turns the billing log into a
side channel. (2) Request authenticity assigned to M6: the requester signs
requests, the operator verifies via the trust directory before answering
(closes the M2 audit open item). (3) Envelope replay to the operator =
documented honest limit (billing noise only; production API auth, rate
limits and billing reconciliation cover it) — no stateful nonce memory in
the demo. (4) Guardrails pre-tool hook wired locally (`.claude/`,
gitignored): denies secret-file writes and destructive shell, asks on
auth/CI/settings — armed before M5 touches Orange credentials. (5) Author
placeholders filled: Amr Hassan. (6) AAIF submission process grounded
(§7) from the aaif/project-proposals repo.

## 2026-08-15 — M2 envelope shape settled

**DECISION**

One vetted stdlib primitive:
RSA-4096 OAEP-SHA256 (`publicEncrypt`/`privateDecrypt`), keys exchanged
via the trust directory — NEVER inside payloads (this is what makes the
446-byte cap workable). `seal` throws loudly on the sender's own faults
(oversize, non-RSA key — capacity derived from the recipient key);
`open` rejects-never-throws on untrusted wire input, with failure modes
deliberately collapsed to one reason (padding-oracle avoidance).
Measured: ciphertexts constant 512 B → the hub's byte log carries no
content signal; count/timing/pairing remain visible (stated honestly).
Bigger payloads (Mode B, bundles) exceed one envelope and require a
vetted AEAD hybrid as an explicit future decision — never hand-glued
primitives. Demo transport only; production = TLS + HPKE-class.

## 2026-08-15 — M1 built under the ladder; verifier shape settled

**DECISION**


Spike (throwaway, user-validated) → build → review round. Attestation =
Ed25519 (`node:crypto`, one vetted primitive, zero deps), sign-the-exact-
bytes (no canonicalization), unix-ms `exp` in the demo. Verify order:
response shape → signature over raw bytes (throw-safe) → parse →
non-null-object claims → predicate matches the question asked → `result`
is a boolean → nonce (type-gated) → expiry → closed claim set (any field
beyond `{predicate, result, nonce, exp}` rejects — the one-invariant's
requester-side enforcement point). Verifier is STATELESS —
single-use nonces are the requester's job (honest limit, in the tests'
wording). `predicate` added to the spec sketch's signed set (it was
missing — a signed answer to a different question would have verified).
Production note: demo picks Ed25519 for determinism; the profile picks
whatever standard JOSE algorithm the WG settles on.

## 2026-08-15 — `findings.md` created (user-ordered)

**DECISION**

Dated evidence log
at `docs/logs/findings.md`: experiments and dead ends, complementing
this PRD. Not a design side-doc — design still folds into the 3 docs.

## 2026-08-15 — PoC build ROLLED BACK to G0; module ladder made binding (§4.4)

**DECISION**

The first build went monolith-then-integrate with orchestrator-only
checks — violating AGENT_RULES build-incrementally and keeping the user out
of validation. Code archived out of the repo; grounded spike findings
(Playground token endpoints, maxAge in HOURS capped 2400, built-in
write-shadowing, 403=unknown-number) are KEPT as dated evidence in
`poc/README.md` — knowledge survives, code restarts. Every module: POC →
build → user validates → only then the next.

## 2026-08-14/15 — Orange Network Playground (live, measured)

**EVIDENCE**
Full dated facts live in `poc/README.md` (kept as evidence through the
rollback). Headlines: two NON-interchangeable token endpoints (CAMARA vs
Admin); sim-swap `/check` `maxAge` is in HOURS (cap 2400 ≈ 100 days,
proven with a discriminating 20-day backstory); `403 FORBIDDEN` means
UNKNOWN NUMBER, not bad auth; built-in numbers `200/201`-echo Admin writes
while IGNORING them — only a READ after the write proves persistence
(READ-verify is load-bearing); `DELETE` returns `204` with an empty
non-JSON body.

## 2026-08-14 — Consolidation (this PRD)

**DECISION**

3-doc inventory (PRD + CAMARA +
AAIF proposals); `carrier-attestation-proposal.md`, `camara-plan.md`,
`aaif-plan.md`, and `docs/02-features/attested-windowed-disclosure.md`
folded and deleted. PoC = Node zero-dep, mock backend default + swappable
Orange adapter, one command, four assertions with negatives. No-go list
made a first-class PRD section.

## 2026-08-14 — Template re-grounded

**DECISION**

APIBacklog template gained a scope-
alignment section (northbound type, charter fit, overlap declaration) —
folded into D2's pre-filled mapping.

## 2026-08-14 (earlier) — Core standard = attested windowed disclosure

**DECISION**


Signed, nonce-bound, expiring booleans under monotone floors; never raw
values.

## 2026-08-14 (earlier) — Two modes; Mode A ships first

**DECISION**

Mode A preserves
per-query billing + aggregator revenue share (the adoption wedge); Mode B
(holder presentment, true ZK) is roadmap. A2P lesson → the hub is
structurally blind, not contractually trusted.

## 2026-08-14 (earlier) — Horizontal profile, not a new vertical API

**DECISION**


CAMARA precedent (`/retrieve-age-band`, `GET /device-phone-number`'s
no-body shape, `kyc-age-verification`) makes "finish what you started,
catalog-wide" the ask; CarrierAttestation new-case only for agent floors +
Mode B.
**Correction (2026-08-24 re-verification):** the premise as originally
worded here — "identifier-free 3-legged flows" — did not survive.
`POST /verify` is 3-legged and REQUIRES an identifier
(`phoneNumber`/`hashedPhoneNumber`); there is no CAMARA rule making
identifier omission normative across 3-legged flows generally. Only
`GET /device-phone-number` is structurally identifier-free (no request
body; subject derived from the 3-legged token). The decision above stands;
only the cited precedent is narrowed to that one endpoint.

## 2026-08-14 (earlier) — Two tracks, one seam

**DECISION**

CAMARA = operator side,
AAIF = agent side; they meet at the RFC 9421 header; neither depends on the
other's approval.

## 2026-08-14 (earlier) — Agent-grade floor

**DECISION**

Consumer:
`voice+data ∧ tenure ≥ 2y ∧ swapAge ≥ 90d (∧ postpaid optional)`, monotone.
Machine-agent profile is separate and embraces M2M. Economic scarcity,
explicitly not uniqueness.

## 2026-08-14 (earlier) — Name: justabit; repo-first, not npm-first

**DECISION**
