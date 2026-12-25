> Two OAuth WG list messages of 25 December 2026, taken from the list archive on 2026-12-25. They follow `oauth-wg-evidence-signers-thread-2026-12-25.md` (this same directory).
> Thread: [OAUTH-WG] draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?
> Quoted earlier messages are left out. Line breaks are those of the archive.
> The second message is the user's reply. The user confirmed "sent as is" on 2026-12-25.
> Verbatim record — do not edit.

## 1. Thomas Madaras to Amr Hassan and Jonghak Na

https://mailarchive.ietf.org/arch/msg/oauth/Wot5KWYp1gtA6_jrtaiC3uQIFws/

Hi Amr and Jonghak,

Thank you. I think we are converging on an important separation between
delegated authority, authenticated action requests, admission decisions,
and evidence of actual execution.

Amr, the signed-request approach you describe for -05 is particularly
valuable because it establishes agent-origin evidence independently of the
broker's assertion. Binding the delegation chain, method, target, content
and nonce to the agent's signing key provides a meaningful foundation for
subsequent verification.

One distinction worth preserving is between the identity of the signed
request, the identity of the logical business action, and the identity of
each actual execution event.

An identical signed request may be retransmitted without representing a new
authorized action. Conversely, an admitted order may produce multiple
partial executions, followed by cancellation of the remaining quantity and
subsequent settlement.

The signed-request fingerprint provides a valuable correlation anchor, but
replay prevention and logical-action idempotency still need to be enforced
at the applicable execution boundary.

I also agree that the delegation specification need not prescribe who signs
every possible downstream execution or settlement event. That should depend
upon the receipt profile, the executing party's observational authority,
and the applicable market or use-case requirements.

The important point is that each party authenticates what it is competent
to establish, and that a relayed assertion remains distinguishable from
direct observation.

I see considerable value in examining how the signed-request mechanism in
-05 could interoperate with independently verifiable admission, execution,
cancellation and settlement receipts without duplicating responsibilities
between specifications.

I would be pleased to review -05 when it is published.

Best regards,

Thomas Madaras

## 2. Amr Hassan to Thomas Madaras (SENT)

https://mailarchive.ietf.org/arch/msg/oauth/Z9YAmCCtmcGGeKth-NPzONxrZtU/

Hi Thomas,

Thank you, that is a fair correction. The hash identifies one signed
request, not one business order. If the agent signs the same order again
with a new nonce, for example after a lost response, the verifier sees a
new call.

In -05, the nonce rule stops a copy of an x call at one verifier. To
recognize the same order in a second request is a task for the service
that executes it.

I agree with the rest, and I would welcome your review when -05 is posted.

Amr
