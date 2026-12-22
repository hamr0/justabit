> RECEIVED 2026-12-21 on the OAuth WG list (date per the list archive).
> URL: https://mailarchive.ietf.org/arch/msg/oauth/4RZZcvO6bZqoQVvlDld9kpwz1a8/
> From: Thomas Madaras, GuardSuite. Subject: [OAUTH-WG] Re: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers
> Pasted by the user on 2026-12-22. The quoted earlier messages below his signature are left out; they are in the two `oauth-wg-jonghak-issuer-*` records in this directory.
> Verbatim record — do not edit.

Hi Amr, Jonghak, and all,

Thank you for the discussion. I agree that establishing whether a verified person exists behind an agent is different from establishing the authority that person granted, and from determining whether a specific action is authorized at the point of execution.

Pat Estis and I previously submitted three related individual Internet-Drafts:

    GuardNet Authorization Protocol (GNA), published December 2, 2025.

    Pre-Authorization Receipts (PRE-RCT), published December 3, 2025.

    High-Assurance Execution Environment (HAE), published December 3, 2025.

Although the original drafts have expired, their publication records remain available. GNA and PRE-RCT revisions are currently under technical review.

https://datatracker.ietf.org/doc/html/draft-madaras-guardsuite-gna-00

https://datatracker.ietf.org/doc/html/draft-madaras-preauth-receipts-00

https://datatracker.ietf.org/doc/html/draft-madaras-high-assurance-exec-00

Regarding the question about retaining the chain identifier alongside the signed grant, I think this is a useful association, provided the verifier derives the identifier from the verified delegation chain, authenticates the grant, and checks the trusted binding between the two.

I would also preserve the privacy-conscious yes/no attestation approach rather than introduce a globally correlatable principal identifier.

For a financial order or other high-consequence action, I believe it is important to distinguish:

    Verified identity and identity assurance.

    Delegated authority and its limitations.

    The exact action and its material parameters.

    Applicable policy and approval requirements.

    Authorization enforcement and one-time consumption at the execution boundary.

    Independently verifiable authorization and execution outcome evidence.

Similarly, acknowledgment of a cancellation does not necessarily establish that previously issued authority has become unusable at all relevant enforcement points.

RFC 9396, the EP authorization receipts work, and the agent authorization use-case draft provide useful complementary mechanisms.

Would the authors consider documenting an interoperability requirement for binding the verified delegation chain and signed grant to the exact action, policy decision, and relevant authorization receipt, without exposing unnecessary identity information?

We would welcome the opportunity to contribute implementation-neutral requirements and high-risk financial use cases, and to have GNA, PRE-RCT, and HAE considered as earlier related work where relevant.

Best regards,

Thomas Madaras
Founder and CEO
GuardSuite
