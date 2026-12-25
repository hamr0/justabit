# Unknown outcome of order 42: OAuth WG messages of 25 and 26 December 2026

> Five OAuth WG list messages, taken from the list archive on 2026-12-26. They follow `oauth-wg-handoff-trace-received-2026-12-25.md` (this same directory).
> Messages 1 to 4 were RECEIVED. Message 5 is the user's reply (SENT).
> Quoted earlier messages and signature blocks are left out. The archive has some line-break changes.
> Verbatim record — do not edit.

## 1. Iman Schrock to Amr Hassan and Festus Jejelowo (RECEIVED 25 Dec 22:18 CET)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/znFeHktz9a-VkI90UWIqxEwEaCs/

Hi Amr and Festus,

Festus’s trace would help me read the handoff. I’d keep the buyer’s order
ID alongside the chain ID and acting delegate. If the replacement has a new
root grant, the chain changes while order 42 stays the same.

For the example, could the lookup show the grant that authorized the
replacement to read the status, and the supplier submission count? I’d
expect the count to stay at one, even if the original outcome is still
unknown.

Thanks for working through this with me.

Iman Schrock

## 2. Thomas Madaras to Jonghak Na, copy to Amr Hassan and the list (RECEIVED 25 Dec 22:23 CET)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/YgC7EzfYwJEC8aTNRTbARsW2cZ8/

Hi Amr, Festus and Iman,

Thank you for continuing to work through the order 42 example. I think the
latest clarification helps distinguish several important properties that
should remain separate throughout the handoff.

I agree that the buyer's order identifier should remain stable even when
the acting delegate, nonce, or delegation root changes. Retaining the chain
identifier and acting delegate alongside that order identifier would
provide important context for reconstructing the authorization history.

I also agree with Iman's suggestion that the status lookup should identify
the grant authorizing the replacement agent to perform that lookup.

One additional distinction may be useful in the example: the number of
authorized calls, the number of submissions to the supplier, and the number
of completed external effects are not necessarily equivalent.

For example:

   -

   The original agent submits order 42.
   -

   The response is lost, leaving the outcome unknown.
   -

   A replacement agent receives authority under a different delegation root.
   -

   The replacement agent performs an independently authorized status lookup
   for order 42.
   -

   The supplier submission count remains one, while the original outcome
   may still be unresolved.

In this situation, the absence of a definitive success record should not,
by itself, establish that the original action did not occur.

If the broker cannot determine whether the supplier accepted or completed
the original operation, it would seem important to preserve that
uncertainty rather than automatically treat the operation as eligible for
resubmission.

Similarly, if the replacement agent presents a different quantity under the
same order identifier, the service should distinguish that material change
from a retry of the original operation.

This suggests that the example would benefit from explicitly distinguishing:

   1.

   The stable logical operation identifier and its material parameters.
   2.

   The acting delegate and applicable delegation chain.
   3.

   The authority exercised for each individual request, including status
   queries.
   4.

   The recorded submission and execution state.
   5.

   The evidence supporting the reported outcome, including an unresolved
   outcome where appropriate.

The distinction is particularly relevant when an agent handoff occurs
across delegation roots or when execution takes place beyond the immediate
authorization boundary.

I believe these clarifications would strengthen the example without
necessarily requiring OAuth itself to define application-specific
transaction or reconciliation semantics.

Best regards,

Thomas Madaras

## 3. Festus Jejelowo to Iman Schrock and Amr Hassan (RECEIVED 25 Dec 22:28 CET)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/RcRdb3wWOg5tW1h1CVEt32Kkt0A/

Hi Iman and Amr,

Yes. I’d record two rows for the buyer’s order 42 (10 units) in the
new-root example.

1. Delegate A submits under grant A. The broker logs one send to the
supplier. It has no confirmation, so completion is unknown.
2. Delegate B reads order 42. The lookup names B and the grant under
its new root that authorized the read. The broker’s submission count
is one before the lookup and one after it. Completion is still
unknown.

A later confirmation from the supplier can resolve the original
submission. The verifier’s separate x count stays internal under §4.3
of -05.

Festus

## 4. Iman Schrock to Festus Jejelowo, Amr Hassan and Thomas Madaras (RECEIVED 25 Dec 23:05 CET)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/f0pS2GLEcW2718jBic53KFbD--k/

Hi Festus, Amr and Thomas,

Thanks, Festus. Your two rows answer my question. Amr, I walked
through §2.1, step 6 of -05. It works for the repeat order. The one
place I’d add a sentence is where the replacement agent checks first.

Suppose the broker sent order 42 and lost the supplier’s reply. The
replacement can read the order under its own grant. It sees one
submission and an unknown outcome. What should it do next?

I’d suggest this wording for the example.

“If the broker has already submitted the order and cannot confirm the
outcome, it reports that uncertainty. The replacement agent does not
submit the order again just because confirmation is missing.”

That keeps the supplier’s response separate from the verifier’s call
count, as Thomas and Festus suggested. Would that fit after step 6?


Iman

## 5. Amr Hassan to Iman Schrock and Festus Jejelowo (SENT 26 Dec 00:13 CET, answers message 4)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/SpPMQNIt_wL_w_7DeF21oDLUB4M/

Hi Iman, Festus and Thomas,

Thank you for trying the case against Section 2.1, step 6.

Yes, it fits after step 6. -05 is posted, so I will consider it for -06, 
as one short sentence, for example:

"If the broker answers that the outcome is not known, that alone is no 
reason for the agent to sign the order again."

How the broker records and reports the outcome stays with the broker. 
The draft stops at admitting or refusing the call.

The new root grant shows why this matters. It gives a new chain 
identifier, so the replacement has its own x count. The count of the 
first grant does not stop it from sending order 42 again. Only the 
broker can, by the order number.

Thomas, I agree that these are three different numbers: calls admitted, 
submissions to the supplier, and completed orders. The verifier knows 
only the first.

Amr

Ciao, Amr
