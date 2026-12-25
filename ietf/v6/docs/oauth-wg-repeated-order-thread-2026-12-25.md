> Three OAuth WG list messages of 25 December 2026, taken from the list archive on 2026-12-25. They follow `oauth-wg-repeated-order-replies-received-2026-12-25.md` (this same directory).
> Messages 1 and 3 are the user's replies (SENT); message 2 was RECEIVED. Messages 1 and 2 crossed.
> Quoted earlier messages at the end are left out. The archive has some line-break changes.
> The user confirmed "sent as is".
> Verbatim record — do not edit.

## 1. Amr Hassan to Iman Schrock and Festus Jejelowo (SENT 20:27 CET)

Subject: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/kMat9yK0vXAGprAdB5PpJUfY7pg/

Hi Iman, Festus and all,

I am replying to your two messages on the list today, about order 42.

On 25 Dec 2026, Iman Schrock wrote:
 > An agent submits order 42 and loses the reply. A replacement agent 
signs a fresh request for order 42. Both signatures can be valid. What 
does the order service use to recognize the second request as a retry?
 >
 > Could the example show which field stays the same when the signer and 
nonce change, and what the service does if the quantity changes under 
that same order ID?

I posted -05 of draft-hamr-oauth-agent-delegation: 
https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-05.html now, 
and it answers part of this.

What stays the same is the order number in the content. Section 2.1, 
step 6 has this case: the order is signed again, the verifier sees a new 
call, and the broker recognizes the order by its number. The signer, the 
nonce and even the chain can change. The signature covers the content, 
so the order number and the quantity cannot change without a new signature.

What -05 does not say is what happens if the quantity changes under the 
same number. That is for the service, and I agree with Festus: a 
conflict, and the first order stays as it is.

For the trace that Festus describes, the chain identifier (Section 4.5) 
shows which grant each request came from. The number of submissions to 
the supplier is something only the broker can record.

One thing to watch: a second request is a new x call, so it uses the 
count again. It is better to ask for the status of order 42 first, which 
is an r call, and to send the order again only if the broker does not 
have it.

Iman, please do try your handoff case against Section 2.1, and tell me 
where it does not fit.

Amr

## 2. Festus Jejelowo to Amr Hassan (RECEIVED 20:26 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/iNSV6WiGjfthGajl2AkWo2UpowU/

Hi Amr,

Could Section 2.1 include a run with xBudget set to 1? Suppose the
broker submitted order 42 and the agent never got the reply. A
replacement with permission to read that order can ask for its status.
If the broker is still waiting for confirmation, it can say the
outcome is unknown.

I'd check the counts before and after that lookup. The verifier should
still show one admitted x call in its own trace, and the broker should
still show one submission for order 42.

Festus

## 3. Amr Hassan to Festus Jejelowo (SENT 20:29 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/gV0VrWlf3nwFVnW-HgJCIrRPDPU/

Hi Festus,

Yes, that is how -05 works. With xBudget 1, order 42 uses the only x 
call. Asking for its status is an r call, so the x count stays at 
one,and the broker still has one order. If the replacement signs the 
order again instead, the verifier rejects it. What the broker answers, 
for example that the outcome is unknown, is for the broker. The draft 
stops at admitting or refusing the call.

Amr

Ciao, Amr
