> Four OAuth WG list messages of 24 and 25 December 2026, taken from the list archive on 2026-12-25. They follow `oauth-wg-madaras-evidence-received-2026-12-23.md` (this same directory).
> Thread: [OAUTH-WG] draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?
> Quoted earlier messages are left out. Line breaks are those of the archive.
> The fourth message is the user's reply. The user confirmed "sent as is" on 2026-12-25, and the archive text matches the approved text except for the sign-off.
> Verbatim record — do not edit.

## 1. Jonghak Na to Thomas Madaras

https://mailarchive.ietf.org/arch/msg/oauth/Cdvj86CqemWGJi2OKVaxZmqizI4/

Hi Tom,

Agreed, accepting an order and executing it are separate claims. For a
dispute I'd want signed evidence of both. The customer will ask what
happened to the order, not only whether the broker received it.

The result doesn't exist yet when the order is accepted, so I'd expect two
signed statements: one at acceptance, and one when the order is filled,
rejected or cancelled. If both carry the hash of the same signed order
request, anyone can check that they belong together.

Who would you expect to sign the second one: the broker, or whoever
executes or settles the trade?

Jonghak

## 2. Thomas Madaras to Jonghak Na

https://mailarchive.ietf.org/arch/msg/oauth/Rl2RUtO-bQsI50tCg7eMFha8VVs/

Hi Jonghak, Amr and all,

I would expect the party authoritative for the particular event to sign the
evidence of that event.

The broker can sign its acceptance, admission or refusal of the order.
Where execution occurs at another service or venue, that service should
provide authenticated evidence of the execution outcome if that outcome is
to be independently established.

Similarly, where settlement is a separate operation, I would expect
settlement evidence from the appropriate settlement authority.

The broker could retain or incorporate those statements into its own
receipt, but it should be clear whether it is reporting its own observation
or relaying another party's authenticated statement.

I agree with binding these statements to the same signed order request. I
would also preserve sufficient information to distinguish partial fills,
multiple execution events, cancellations and final settlement. The order
hash identifies the originating request, while an execution or settlement
identifier distinguishes the individual effects.

An independently trusted timestamp can establish when the protected
evidence existed, but it should not be interpreted as independent
confirmation that the underlying event occurred.

This allows a verifier to distinguish what the customer approved, what the
agent requested, what the broker admitted, what the execution service
performed and what was ultimately settled.

I believe that separation is especially important for high-risk,
irreversible and regulated transactions.

Best regards,

Tom
President / Founder
GuardSuite

## 3. Jonghak Na to Thomas Madaras

https://mailarchive.ietf.org/arch/msg/oauth/Hp28bTlqGqYEDR0R78gBMOKj6rE/

Hi Tom,

Agreed, the receipt should say whether the broker saw the event itself or
is passing on someone else's statement. And an order can be filled in
parts, so an execution ID is needed on top of the order hash.

I'd make the exchange's own signature optional, though. In Korea, brokers
already authenticate to the exchange with certificates from accredited CAs,
so the exchange knows which broker an order came from. If the broker signs
the execution report and marks it as relayed from the exchange, the broker
is accountable for what it told the customer. In a dispute, that report can
be checked against the exchange's own records.

Would that be enough for your high-risk cases, or do you see one where the
exchange has to sign every time?

Jonghak

## 4. Amr Hassan to Jonghak Na and Thomas Madaras (SENT)

https://mailarchive.ietf.org/arch/msg/oauth/yRjr1nT2kIwfDA7oXMuynedZQT8/

Hi Jonghak, Tom and all,

I agree that each party should sign what it did or saw itself, and say
so when it passes on a statement from someone else.

On the signed order request that you both want to build on: -05 requires
it, for every call that carries a chain and not only for x calls. The
agent signs each request with the key named in the last link. The
signature covers the chain, the method, the target and the content, and
it includes a nonce. A hash over the request and its signature therefore
identifies one order, even if the same order is sent twice. The broker
cannot produce that request on its own, as long as it does not hold the
agent's key.

The delegation draft stops there: the verifier admits or refuses the
call. Who signs the execution and the settlement, and how partial fills
are identified, belongs in the receipt format or in the use case.
Whether the exchange has to sign every time also depends on the market
and its rules, so I would leave that open.

I will post -05 soon, and I would welcome your review.

Amr
