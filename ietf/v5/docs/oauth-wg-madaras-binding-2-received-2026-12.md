> RECEIVED on or before 2026-12-22 (the user pasted it into the session on 2026-12-22; date and channel not given).
> From: Thomas Madaras, GuardSuite, in answer to `oauth-wg-madaras-binding-reply-sent-2026-12.md` (this same directory).
> No reply recorded: the mail asks no question, and the session recommended none.
> Verbatim record — do not edit.

Hi Amr,

Thank you for your thoughtful response and for reviewing PRE-RCT-00.

I agree that the delegation draft should preserve its defined scope and that cryptographic binding between the verified delegation chain, grant, exact action and authorization evidence is better addressed through complementary authorization and receipt specifications.

Your clarification regarding verifier-local revocation is also important, particularly when distinguishing the cancellation of authority from independently verifiable evidence that previously issued authority can no longer be exercised at a specified enforcement boundary.

Regarding approver_identities, you have identified an important refinement to PRE-RCT-00.

The objective of that field was to establish accountable authorization and support verification of approval policies, including multiple-approver requirements, rather than to require unnecessary disclosure of personally identifying information.

Our direction for the revision is to distinguish identity verification and accountability from identity disclosure. Depending on the verification context, an appropriately authorized verifier should be able to establish that an eligible approver authorized the exact action, and that the required approval policy was satisfied, without necessarily receiving that individual's directly identifying information.

For multiple-approver requirements, the evidence must also establish that the approvals satisfy the required distinctness and eligibility conditions. Merely observing different signing keys would not necessarily establish that they represent different authorized individuals.

We also recognize that pseudonymous identifiers and cryptographic metadata may themselves introduce correlation risks, which the privacy considerations need to address.

Regarding the chain identifier, I agree that incorporating a cryptographically protected association into the receipt is the appropriate direction, provided the underlying delegation chain and effective authority are independently verified.

Thank you also for suggesting the Chen agent authorization use-case draft. We will examine how our high-risk financial transaction and cumulative authorization scenarios could contribute to that work.

We are currently completing technical refinement and review of GNA and PRE-RCT and will share the revisions with the list when they are ready.

I appreciate your engagement and look forward to continuing the discussion.

Best regards,

Thomas Madaras
Founder and CEO
GuardSuite
