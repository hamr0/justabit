# Gateways and counts: OAuth WG messages of 29 and 30 December 2026

> Four OAuth WG list messages, taken from the list archive on 2026-12-30 (messages 1 to 3) and 2026-12-31 (message 4). They answer the -05 post, `oauth-wg-post-sent-2026-12-25.md` (this same directory).
> Messages 1, 2 and 4 were RECEIVED. Message 3 is the user's reply (SENT).
> Quoted earlier messages and signature blocks are left out. The archive has some line-break changes.
> Verbatim record — do not edit.

## 1. Kieran Sweeney to Amr Hassan, copy to the list, Thomas Madaras and Jonghak Na (RECEIVED 29 Dec 19:47 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/eHH39xw4qcQ7q9jawpqUXxzZDUo/

Hi Amr,

Two comments on -05, both where it meets
draft-sweeney-wimse-credential-delegation, which Section 9 lists as close
work.

1. Gateway deployments. Section 1 lets the party that runs the agent place
the verifier in front of a Service that does not verify the profile.
Section 7 requires every path to a protected effect to cross a verifier.
That holds only if the agent cannot reach the Service on its own, which in
practice means it does not hold a credential the Service accepts. Section 7
should say so. Keeping that credential at the intermediary is what
draft-sweeney-oauth-brokered-authorization and Section 6 of the WIMSE draft
specify.

2. Counts. Section 4.3 says N verifiers that share no state can together
admit N times the limit. That belongs in Section 11 as well, next to the
same point about nonces. My draft takes the other position: a cumulative
limit is enforced only where one writer holds the total, and a verifier
without the total denies (Section 5.5).

For Section 9, a one-line contrast: the WIMSE draft keeps a server in the
path at every hop, holding the credential and the running totals. Yours has
no issuing server in the path and counts at each verifier.

Kieran

## 2. Thomas Madaras to Kieran Sweeney, copy to Amr Hassan, the list and Jonghak Na (RECEIVED 29 Dec 20:32 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/5k3AYMomhI-IlRapn_fnZmzjS8c/

Hi Amr and Kieran,

Thanks, Amr. From what you've described, the direction is consistent with
our earlier discussion.

One distinction I would like to preserve in Section 11 is between replaying
the same signed request and submitting a newly signed request for an
operation that has already been performed. A new signature or nonce doesn't
necessarily make it a new business operation. An agent recovering from a
lost response is one example where that distinction matters.

I also agree with Kieran's point about cumulative limits. If the customer
authorizes three operations in total, I would not expect that permission to
become three operations per verifier simply because the deployment has
several independent verification points.

The gateway question is equally important. Its enforcement only provides
the intended protection if the agent cannot reach the service through
another authorized path.

I haven't been able to recheck the exact wording of Sections 3.2 and 11
yet, so I'll reserve any more specific comments until I have done so.

Best,

Tom

## 3. Amr Hassan to Kieran Sweeney, copy to the list, Thomas Madaras and Jonghak Na (SENT 30 Dec 19:26 CET, answers messages 1 and 2)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/ujwbNMNPm85xZyl9TQl6iT3dnKI/

Hi Kieran and Tom,

Thank you. Kieran, I agree with both points, and I plan three additions 
for -06.

Section 7: "A gateway in front of a Service protects an effect only if 
the agent cannot reach that Service in another way. In practice, the 
gateway holds the credential that the Service accepts, and the agent 
does not." I will point to Section 6 of your WIMSE draft for this.

Section 11: "Verifiers that share no state do not share their counts. 
Together they can admit more calls than the link allows. A deployment 
that needs one total uses one verifier for these calls, or verifiers 
that share one count."

I will not add a rule that a verifier without the total denies. A link 
does not say how many verifiers there are, so a verifier cannot know if 
its own count is the total. The deployment knows this.

Section 9: "That draft keeps a server in the path, which holds the 
credential and the running totals. Here, no issuing server is in the 
path, and each verifier keeps its own count." I left out "at every hop", 
because Section 5.5 of your draft also covers a verifier away from that 
server. Please correct me if I read it wrong.

Tom, on the total of three: this is the reason for the Section 11 text. 
On a new signature for the same operation: Section 11 says that the 
nonce stops a copy, not a second request for the same action, and that 
the Service has to recognize a repeated action. I will keep that.

Amr

## 4. Thomas Madaras to Amr Hassan, copy to Kieran Sweeney, the list and Jonghak Na (RECEIVED 30 Dec 19:41 CET, answers message 3)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/H63toJcnIb8-qbtYNRxI2vDrVF0/

Hi Amr,

Thanks. I think the proposed additions address the concerns I raised.

The clarification regarding the gateway is particularly useful. Its ability
to enforce authorization depends on whether the agent has another route to
the protected service.

Regarding the shared count, one case worth testing would be two verifiers
simultaneously admitting a request when only one authorized operation
remains.

Even where the verifiers share a count, the admission decision and the
consumption of that remaining allowance would need to be coordinated.

I agree with retaining the distinction between nonce reuse and a newly
signed request for the same underlying action.

Best,

Tom
