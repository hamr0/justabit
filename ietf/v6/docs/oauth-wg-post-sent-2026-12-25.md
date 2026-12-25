> SENT 2026-12-25, OAuth WG mailing list (oauth@ietf.org), the user confirmed "sent as is".
> Archive: https://mailarchive.ietf.org/arch/msg/oauth/rVQHH3ZJhrNI5c8qbk00_TDjla4/
> Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed
> The main session compared the archive text with the approved text on 2026-12-25: the same words, only the line breaks and the table spacing differ.
> Verbatim record — do not edit.

Hi all,

I posted -05 of draft-hamr-oauth-agent-delegation: 
https://www.ietf.org/archive/id/draft-hamr-oauth-agent-delegation-05.html

I rewrote it around one premise: authentication by default, 
authorization as needed.

- By default: every request that carries a chain is signed by the agent, 
and the verifier checks that signature. It covers the chain, the  
  method, the target and the content.
- As needed: a read (r) can go with or without a chain. A change that 
can be set back (w) can need one, where the service or the owner wants 
it. A call that cannot be undone (x) is where a chain matters most: it 
can start with a human act, expire soon, and carry a count.

The aim is to slow down unattended automation where it can do harm, with 
an accountable person or organization behind it, and to leave the rest 
alone.

Who does what, with an agent that buys shares through a broker (from 
Section 2.1):

   Role         In this example          What it does
   -----------  ----------------------- ------------------------------
   Delegator    The customer             Signs the link for the agent
   Delegate     The agent                Signs each order
   Service      The broker               Runs the API and executes the order
   Verifier     The broker, or a         Checks the chain and the order,
                gateway in front of      then admits or refuses it
                its API
   Attestation  For example an           Signs yes or no about the
   Issuer       accredited CA or a       customer, and does not see the
                mobile network operator  order

The last row is the flexible one. Each jurisdiction or deployment 
decides who may be an Attestation Issuer. It could be an accredited CA 
in Korea, a qualified trust service provider in the EU, a mobile 
operator, or another party. The form of the answer stays the same: a 
signed yes or no, never the data behind it. The other rows do not 
change. No issuer gives this answer today, and Appendix A says what each 
candidate still lacks.

The text is also shorter, 28 pages instead of 38. A test program runs 
the verification steps and the test vectors:
https://github.com/hamr0/justabit/tree/main/ietf/v6/poc

Three questions, to people whose comments shaped this version:
- Jonghak: is the text on accredited CAs in Appendix A right for Korea?
- Thomas: do Section 3.2 (the request signature) and Section 11 (a 
second request for the same action) match what we discussed?
- Sai: do vector V12 (concurrent calls), Section 4.3 (counts) and 
Section 4.5 (the local revoked mark) match what you saw in TARA?

Comments from everyone else are welcome too.

Amr
