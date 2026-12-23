> RECEIVED on or before 2026-12-23 (the user pasted it into the session on 2026-12-23; date, channel and sender name not given).
> From: Jonghak Na, by its content: it answers `oauth-wg-jonghak-receipt-reply-sent-2026-12.md` (this same directory). The paste has no signature line.
> Subject: not given; about the agent's signature on x calls.
> Answered by `oauth-wg-jonghak-agent-signature-reply-sent-2026-12-23.md` (this same directory).
> Verbatim record — do not edit.

Hi Amr,

Two signatures and an independent timestamp is how I would split it too. The signatures show who committed to what, and the timestamp shows it existed by then and hasn't changed since.

One gap is left for x calls. The customer signs the grant, not each order. If the customer says "my agent never sent that order", the receipt is still the broker's own statement, and the timestamp only fixes when it was made. If the agent also signs the order request, and the receipt carries a hash of that signed request, the broker can't produce an order on its own.

And yes, I can review the accredited CA and QTSP text when -05 is out.

Would you make the agent's signature a requirement for x calls, or leave that to the use case?
