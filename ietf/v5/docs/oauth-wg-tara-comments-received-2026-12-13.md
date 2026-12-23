> RECEIVED 2026-12-13 20:17:07 -0600 (2026-12-14 02:17 UTC), OAuth WG mailing list (oauth@ietf.org), Cc the author; seen by the user in the OAuth digest of 2026-12-14 and pasted into the session on 2026-12-21.
> From: Manju (manjureddy.katha@gmail.com), signed "Sai Manjunath Reddy Katha"; implements TARA, https://github.com/manju-reddyy/TARA (not checked).
> Subject: [OAUTH-WG] Comments on draft-hamr-oauth-agent-delegation-04: budgets, concurrency, revocation
> Section numbers are -04's: 10.1 Budget Axes, 10.2 Limit and Count, 10.3 Chain Identifier, 10.4 Limits, 17 Security Considerations, Appendix B Test Vectors.
> Answered by `oauth-wg-tara-reply-sent-2026-12.md` (this same directory).
> Verbatim record — do not edit.

Hello Amr and all,

A few comments on draft-hamr-oauth-agent-delegation-04 from implementing attenuated delegation and cumulative limits in TARA, an open-source authorization layer that sits between an AI agent and its tools (https://github.com/manju-reddyy/TARA).

1. Section 10.2, atomic decrement. Our experience supports keeping this a MUST. In our concurrency tests, parallel requests on the same delegation chain each saw the same remaining budget and were all admitted, jointly exceeding the limit, until the check and the decrement were made a single atomic step. Since sequential tests pass either way, it may be worth adding a concurrent-admission case to Appendix B: N simultaneous requests against a budget of N-1, where exactly one must be rejected.

2. Section 10.1, count versus value. Budgets bound the number of r, w, and x calls, but one x call can move any amount. For payment-like actions, the limit a delegator actually means is a value ("$100 across this chain"), not a count. An optional value-weighted budget axis, with the same attenuation, chain-identifier, and atomicity rules, would cover this; otherwise it may help to say explicitly in Section 10.4 that counts do not bound value, as the draft already does for read size.

3. Section 17, revocation. The draft defines none and relies on short expiry. Because a verifier already holds per-chain state keyed by the identifier of Section 10.3, a verifier-local "revoked" flag on the same key is cheap and would let an operator stop one chain immediately without waiting for expiry or touching other chains. We found an automatic variant useful too: suspending a chain after a configured number of denials within a time window.

Thank you for a clear and careful draft.

Sai Manjunath Reddy Katha
