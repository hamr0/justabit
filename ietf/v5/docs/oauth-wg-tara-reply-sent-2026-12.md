> SENT on or before 2026-12-21 (the user pasted the sent text into the session on 2026-12-21; the send date and whether it went to the list or direct were not given). The OAuth mail archive was not checked successfully.
> To: Sai Manjunath Reddy Katha ("Manju", manjureddy.katha@gmail.com), in reply to `oauth-wg-tara-comments-received-2026-12-13.md` (this same directory).
> Verbatim record of the user's own text, as pasted — do not edit.
> Checked 2026-12-21 against the posted -04 (`draft-hamr-oauth-agent-delegation-04.xml`): every section number matches; §3 says "This document does not perform per-call argument binding" and cites RFC 9396; §17 says "This profile defines no revocation."

Hi Sai,

Thank you for the careful review, and for testing these points in TARA rather than on paper. As context, the draft deliberately stays at the authorization layer: what an agent may do and how that narrows down a delegation chain. Authentication and per-call argument binding are out of scope, which shapes my answers below.

1. Atomic decrement (10.2): agreed, it stays a MUST. TARA is the first independent implementation to hit the race, and your result shows why sequential tests aren't enough. I will add the concurrent-admission case to Appendix B: N simultaneous requests against a budget of N-1, where exactly one must be rejected.

2. Count versus value (10.1): you're right that counts don't bound value, and I will say so explicitly in 10.4. I don't plan to add a value-weighted budget, though. Weighting by value means reading call arguments, and Section 3 keeps per-call argument binding out of this draft. I think that belongs with the RFC 9396 authorization details work already being discussed on the list, and 10.4 will point there.

3. Revocation (17): a verifier-local revoked flag keyed on the 10.3 chain identifier fits, because it is state the verifier already holds rather than a credential revocation protocol. I will add it as an optional MAY that stops one chain without waiting for expiry, with the same per-verifier caveat as budget counts. Automatic suspension after repeated denials I'd leave to operator policy.

Thanks again,
Amr
