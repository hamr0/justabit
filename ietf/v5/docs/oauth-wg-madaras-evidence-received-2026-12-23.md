> RECEIVED on or before 2026-12-23 (the user pasted it into the session on 2026-12-23; date and channel not given). Addressed "Hi Amr, Jonghak and all", so most likely the OAuth WG list.
> From: Tom (Thomas Madaras, GuardSuite, by the drafts it names: GNA and PRE-RCT). The paste has no full signature.
> Subject: not given; about the customer's approval, the broker's receipt and the timestamp. It continues the thread of `oauth-wg-jonghak-receipt-reply-sent-2026-12.md` (this same directory).
> Not answered: the user decided on 2026-12-23 not to reply now; the mail asks no question.
> Verbatim record — do not edit.

Hi Amr, Jonghak and all,

I agree with the separation of the customer's approval, the broker's receipt and the independent timestamp.

Each establishes a different claim, and I think it would be useful to preserve those boundaries explicitly.

The customer's signature binds the grant and, where applicable, the authenticated chain identifier.

The broker's signature binds its statement concerning the specific order and associated authorization context.

An independently trusted timestamp provides evidence that the protected content existed by a particular time. It should not independently be interpreted as verification of the underlying authority, the customer's intention, or successful execution of the order.

For higher-risk transactions, I would also distinguish the broker accepting or admitting an order from the downstream service actually executing or settling it.

Where settlement is asserted, the additional evidence should be bound to the individual order or operation and authenticated under the relevant observation authority.

This is consistent with the separation between approval, enforcement and independently verifiable outcome evidence that Pat and I explored in GNA and PRE-RCT.

I think this would be a useful point of alignment between the delegation and receipt specifications.

Best,

Tom
