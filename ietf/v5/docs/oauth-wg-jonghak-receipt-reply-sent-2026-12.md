> SENT on or before 2026-12-23; the user confirmed "sent" on 2026-12-23, after approving this text. The user did not paste the sent text back. Channel not given.
> To: Jonghak Na, in reply to `oauth-wg-jonghak-receipt-received-2026-12.md` (this same directory).
> Verbatim record of the session draft the user approved — do not edit.

Hi Jonghak,

Thank you, that is the right test. I would expect two signatures and one independent timestamp, each for a different thing:

- The customer signs at the start: the grant, together with the chain identifier once the chain exists. This is what answers "I never agreed", and the broker cannot attach the grant to another chain later.
- The broker signs the receipt for each order: the chain identifier, a hash of the grant, and a hash of the order. This commits the broker to one account, and the order can be checked against the grant.
- An independent timestamp, from outside the transaction, proves only the time: this hash existed by this moment. This shows that the receipt was not written after the complaint. An accredited CA or an EU qualified trust service provider (QTSP) could issue it, for example with RFC 3161, and where legal recognition is not needed, a public service such as OpenTimestamps could do it. Either one sees only a hash, not the order.

Not every call needs this. I see authorization as an additional layer, set by risk, and the r, w and x classes give the scale:

- r (reads): with or without it.
- w (changes that can be set back): where the service or the owner wants it.
- x (calls that cannot be undone, such as your order): this is where it matters. The chain should start with a human act, have a short expiry and, if needed, a count.

A personal agent that does everyday things on general APIs may never need it. A broker, a bank, or a future "know your agent" rule can require it. The aim is to slow down unattended automation where it can do harm, with an accountable person or organization behind it, and to leave the rest alone. How a chain is traced to a person, and who may ask, is for each jurisdiction.

The draft covers the chain and its limits, and stops at admission. The receipt belongs in a receipt format, and your use case could require it for x calls: who signs, what is covered, and who timestamps.

When -05 is posted, would you review the accredited CA and QTSP text on the list? You know that side better than I do.

Best regards,
Amr
