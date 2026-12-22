> SENT on or before 2026-12-22; the user confirmed on 2026-12-22 "sent as is" (the session draft). Channel not given; the list archive did not show it when read on 2026-12-22.
> To: Thomas Madaras, in reply to `oauth-wg-madaras-binding-received-2026-12-21.md` (this same directory).
> Verbatim record of the session draft the user confirmed — do not edit.

Hi Thomas,

Thank you. I agree with your separation of identity, delegated authority, the exact action, and evidence of the outcome.

On the chain identifier, I agree with your conditions. Keeping it next to the grant only associates the two in the broker's records. To bind them, something must sign over both. A receipt created after the chain exists can do that, because the verifier derives the identifier from the root link's signature (Section 10.3).

On cancellation, I also agree. The revoked flag I plan for -05 is local to one verifier, and the text will say so.

I would not add the interoperability requirement to this draft. It covers the delegation chain and its floors. Section 3 leaves the exact action and the receipt to other work. A receipt format that carries the chain identifier seems the better place, and your high-risk financial cases would fit draft-chen-oauth-agent-authz-use-cases.

One question on PRE-RCT: -00 requires approver_identities in every receipt. How would the revision meet your goal of not exposing unnecessary identity information?

Please post the GNA and PRE-RCT revisions to the list when they are ready, and I will read them.

Best regards,
Amr
