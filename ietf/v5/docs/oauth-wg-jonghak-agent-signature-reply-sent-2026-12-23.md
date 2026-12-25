> SENT on 2026-12-23; the user confirmed "sent as is" on 2026-12-23. The user did not paste the sent text back. Channel not given.
> To: Jonghak Na, in reply to `oauth-wg-jonghak-agent-signature-received-2026-12-23.md` (this same directory).
> Verbatim record of the session draft the user sent — do not edit.
> Checked 2026-12-23 against the -05 working copy at `498f4d0`, not yet posted: Section 3.2 (request signature), Section 4.1 (the Service decides which calls need a chain), Section 9 (the receipt format decides who signs).

Hi Jonghak,

It is already a requirement, and not only for x calls. Authentication is the default: in -05, the agent signs every request that carries a chain, with the key named in the last link. The signature covers the chain, the method, the target and the content, so for your broker it covers the order itself.

What stays with the use case is authorization and evidence: which calls need a chain, how tight its limits are, and what is kept afterwards. For x calls such as your order, a broker can require a chain, keep the signed request, and put its hash in the receipt, as you describe. I agree that this closes the gap: the broker cannot produce an order on its own, as long as it does not hold the agent's key.

One limit remains. The signature shows that the agent's key signed the order. It does not show that the key was not stolen, or that the customer wanted that order. The limits in the grant, a short expiry and a count reduce that risk.

Thank you for offering to review the CA and QTSP text. I will write to you when -05 is posted.

Best regards,
Amr
