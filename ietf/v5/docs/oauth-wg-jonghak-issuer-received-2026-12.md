> RECEIVED on or before 2026-12-21 (the user pasted it into the session on 2026-12-21; date, channel and sender address not given). Addressed "Hi Amr, all,", so most likely the OAuth WG list.
> From: Jonghak (Jonghak Na, by the linked archive message; PKI / electronic signature, Korea, personal capacity).
> Subject: not given; about the Attestation Issuer role in -04.
> The link points to his OAuth list message "draft-chen-oauth-agent-authz-use-cases: proposed use case - agent grants anchored in legally recognized e-signatures" (read 2026-12-21 at that URL).
> Verbatim record — do not edit.

Hi Amr, all,

One thought on the Attestation Issuer role in -04.

In Korea, a few CAs accredited under the Electronic Signature Act already check people and companies against their legal real-name identity before they issue a certificate, and banks and brokers verify those certificates every day. So the "is there a real, verified person behind this agent" check is already being done. The difference is that today the answer comes as a certificate the user presents, not as a yes/no bound to a verifier nonce.

It doesn't look like a big step for such a CA to answer the floor query directly. It would also give the verifier someone who is legally liable if the answer turns out to be wrong. EU qualified trust service providers may be in a similar position.

Two questions:

- Is the Attestation Issuer meant to be left to each ecosystem, or is there room in the draft to say what makes one trustworthy (accreditation, liability)?

- Would it make sense for the floor answer to point to the person's signed grant, so "who is behind the agent" and "what they actually agreed to" stay linked? I raised something close to this on the use-cases draft last week:

https://mailarchive.ietf.org/arch/msg/oauth/s1NynWtZ34ETE9vvQHKMmZG43LE/

Jonghak
