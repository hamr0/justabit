> SENT on or before 2026-12-21; the user confirmed on 2026-12-21 that the text was copied "as is" from the final session draft. Send date and channel not given; the text refers to the list ("As I wrote to Sai").
> To: Jonghak Na, in reply to `oauth-wg-jonghak-issuer-received-2026-12.md` (this same directory).
> Verbatim record of the user's own text — do not edit.
> Checked 2026-12-21 against the posted -04: Section 1 (no person identifier, on purpose), Section 3 (no per-call argument binding; RFC 9396), Section 10.3 (chain identifier from L(0)'s signature), Section 11 (attestation), Section 13 step 5 (key from a configured trust source), Section 14 (issuer-side query log), Appendix A (directions 1 mobile operator, 2 8een, 3 zkagent).

Hi Jonghak,

Thank you. Accredited CAs that already check legal real-name identity fit the Attestation Issuer role well.

1. Who can be an Attestation Issuer. It is meant to stay open, and I will make that explicit in -05. The answer has one shape everywhere: a signed yes/no, bound to the verifier's nonce, with an expiry (Section 11). Who may sign it depends on the jurisdiction: a CA accredited under the Electronic Signature Act, an EU qualified trust service provider, a mobile operator, or an identity-document check. A deployment applies its own jurisdiction's accreditation and liability rules where it configures its trust source (Section 13, step 5). The draft does not define how an issuer checks the person, only the signed answer. I plan to add accredited CAs and QTSPs to Appendix A, next to the mobile-operator and identity-document directions. Such a CA would need an online service that signs the yes/no, instead of a certificate the user presents. Two limits stay in the text: that service sees which verifier asks about which person (Section 14), and a real-name check shows who holds the certificate, not that this person controls the agent at the time of the request.

2. Linking the floor answer to the signed grant. I would keep the floor answer a bare yes/no. A pointer to the person's grant would give every verifier a reference to that person, and -04 defines no person identifier on purpose (Section 1). The link can sit one level up. The chain has an identifier that the verifier derives from the root link's signature (Section 10.3), and a broker can keep it next to the signed grant. Checking each order against the grant, such as your KRW limit, is per-call argument binding. As I wrote to Sai on value limits, Section 3 leaves that to RFC 9396, and to draft-schrock-ep-authorization-receipts for evidence. Your use case on draft-chen-oauth-agent-authz-use-cases looks like the right home for it.

Would keeping the chain identifier next to the signed grant meet the evidence need in your scenario?

Best regards,
Amr
