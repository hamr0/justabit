> Two OAuth WG list messages RECEIVED 2026-12-25, taken from the list archive on 2026-12-25. They follow `../../v5/docs/oauth-wg-madaras-repeated-order-thread-2026-12-25.md`.
> Thread: [OAUTH-WG] Re: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?
> Quoted earlier messages are left out. Line breaks are those of the archive.
> Not answered yet.
> Verbatim record — do not edit.

## 1. Iman Schrock to Amr Hassan and Thomas Madaras

https://mailarchive.ietf.org/arch/msg/oauth/HR-D4CqkQTnRQQELTWMa3WAc_X0/

Hi Amr and Thomas,

One example might help readers of -05. An agent submits order 42 and
loses the reply. A replacement agent signs a fresh request for order
42. Both signatures can be valid. What does the order service use to
recognize the second request as a retry?

Could the example show which field stays the same when the signer and
nonce change, and what the service does if the quantity changes under
that same order ID?

I wrote up the handoff case here, in case it helps with the example.

https://datatracker.ietf.org/doc/draft-schrock-agent-operation-continuity/

I’d be happy to try it against your -05 example.


Iman

## 2. Festus (signature "Founder, CEO, Decionis") to Iman Schrock, Amr Hassan and Thomas Madaras

https://mailarchive.ietf.org/arch/msg/oauth/UYitN3U-1eLHWmS7UDp8uC57IQ0/

Hi Iman, Amr and Thomas,

Suppose the service submitted 10 units for order 42 and lost the
supplier's reply. I'd keep the buyer's order ID stable across the
handoff. A replacement authorized to read the order gets its recorded
status, including "outcome unknown" while reconciliation is pending.
Asking for 12 units under the same ID gets a conflict and leaves the
original 10 intact.

In the trace I'd include the grant ID that authorized the
replacement's lookup and the number of submissions to the supplier.
That count should stay at one in both cases.

Festus
