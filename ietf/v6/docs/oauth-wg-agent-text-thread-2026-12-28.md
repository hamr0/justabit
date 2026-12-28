# Text from an agent is not authority: OAuth WG messages of 28 December 2026

> Six OAuth WG list messages, taken from the list archive on 2026-12-28. They follow `oauth-wg-korea-accredited-ca-thread-2026-12-28.md` (this same directory).
> Messages 1 to 5 were RECEIVED. Message 6 is the user's reply (SENT).
> Quoted earlier messages and signature blocks are left out. This includes the signature block of Pavan Kumar Dubasi, because it holds a phone number. The archive has some line-break changes.
> Verbatim record — do not edit.

## 1. Pavan Kumar Dubasi to Amr Hassan (RECEIVED 28 Dec 05:49 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/h1x7gJana3oLZX_dgZ-xJ1GJs_I/

Hi Amr, Thomas, Jonghak, all,

I'm Pavan, an AI safety and security researcher who works on delegation
between AI agents. One small suggestion for -06, building on Thomas's point
that admitting a request is not the same as the operation that follows.

Section 3.2 binds the request to the delegation chain, which covers the
authority. In agent pipelines the purpose and the original principal
usually travel separately, as text the next model reads, and the two can
drift apart while every signature still verifies. In a study of 480
delegation chains across four model families, the original principal
survived in the downstream text in only 35.8% of chains (99.6% when one
explicit instruction asked the agent to carry it). Code:
github.com/ascender1729/provenance-handoff-loss

So a sentence in the Security Considerations could help, for example: "A
verifier SHOULD take the principal and scope only from the delegation
chain, and SHOULD NOT infer them from content produced by an agent in the
chain."

Happy to suggest exact text if that is useful.

Best regards,

## 2. Festus Jejelowo to Pavan Kumar Dubasi (RECEIVED 28 Dec 06:06 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/fVLHmKqCFmPAhT9skpZ_KYMUL58/

Hi Pavan and Amr,

I’d adjust “take the principal and scope only from the delegation
chain.” In §3.4 the verifier gets the root signer’s key from its own
trust source, and §9 leaves actor naming to other profiles. A broker
can verify the grant even if it never learns the customer’s name.

For §11 I’d suggest, “Treat an agent’s description of who requested an
action and why as context. Determine delegated scope from the verified
chain and apply the service’s own policy. If the service needs a named
customer, verify the binding between that customer and the root
signer.”

Festus

## 3. Pavan Kumar Dubasi to Festus Jejelowo (RECEIVED 28 Dec 08:06 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/GMhsFjqk7_UBpXTmsHBvKlWmof4/

Hi Festus,

Agreed, that is a better split. "Only from the chain" was too strong if the
verifier takes the root key from its own trust source and actor naming is
left to other profiles.

Your Section 11 wording works for me. It keeps the point I cared about,
that an agent's own account of who asked and why is context, not authority,
without requiring the broker to learn the customer's name.

Amr, if it helps, I am happy with Festus's text as the suggested sentence
for -06.

Best,

## 4. Thomas Madaras to Pavan Kumar Dubasi (RECEIVED 28 Dec 17:15 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/XJdF1GOpa039sBfMgqx7r9zc3UA/

Hi Pavan,

Thank you for picking up on that distinction and extending the discussion
into delegation between agents. I think the issue you have identified is
particularly important, and it deserves attention independently of whether
the underlying delegation signatures continue to verify successfully.

The results you describe are interesting because they illustrate something
that can be difficult to see when we examine these systems primarily from
the cryptographic or protocol perspective. We may have a perfectly valid
chain of delegation while the description of the work being performed has
changed substantially as it moves from one agent to another.

An agent may receive a request from another agent, summarize it, add
contextual information, omit details that it considers unimportant, or
reinterpret the purpose of the operation. The receiving agent may then
treat that description as authoritative, particularly if there is nothing
in its immediate context that allows it to distinguish the original
instruction from the interpretation introduced by an intermediary.

Even when there is no malicious behavior involved, that creates a
significant problem.

The fact that an agent retains the name of the original principal in its
generated text does not necessarily establish that it retained the
principal's actual instructions, the boundaries of the delegated authority,
or the conditions under which an operation was originally permitted.

I would therefore agree with your proposed direction for the Security
Considerations, although I would be inclined to make the distinction
slightly broader than the preservation of the principal and scope alone.

Where the delegation chain supplies the authoritative information, the
verifier should establish the principal and delegated authority from the
validated chain and its associated trusted authorization context. It should
not allow an agent-generated explanation of the work to establish, replace
or expand that authority.

There may also be independently established service policies that apply
additional restrictions, so I would not want the clarification to imply
that the chain itself is the entire authorization decision.

Another distinction I would preserve is that the purpose described by an
agent and the purpose established through trusted authorization evidence
may be two different things.

For example, an agent could receive authority to perform a particular
administrative operation, then describe that operation to another agent in
considerably broader terms. The second agent might remain within the
technical capabilities available to it while nevertheless doing something
that the original principal did not intend.

That is where I think the relationship between semantic interpretation and
authorization becomes particularly important.

The improvement you reported when agents were explicitly instructed to
preserve information about the original principal is encouraging from a
model-behavior perspective. I would nevertheless be cautious about treating
that instruction as a security control on which an enforcement decision can
depend.

Even a very high rate of correct preservation does not establish a
guarantee in the remaining cases, particularly where adversarial input,
unusual task structures or consequential operations are involved.

A question I would be interested in exploring with your experiment is
whether you also measured preservation of the substantive authorization
constraints, as distinct from preservation of the original principal's
identity.

For instance, did the downstream agent retain the correct resource,
permitted operation, limitations, conditions and intended purpose, or was
the measurement primarily whether the original principal could still be
identified from the generated text?

I suspect the two measurements could produce quite different results.

Amr, I think Pavan's suggestion fits well with the distinctions you have
already established in Sections 3.2 and 11. It highlights another reason
why successful request verification should not necessarily be interpreted
as establishing everything about the operation that an agent subsequently
attempts to perform.

I would support a clarification in the Security Considerations explaining
that agent-generated content can carry instructions and provide useful
context, but cannot independently establish or widen the authority under
which those instructions are executed.

I do not think this requires the delegation profile to prescribe how every
AI system understands natural language or preserves semantic context. It is
sufficient to make clear where those uncertainties must stop being
authoritative for an enforcement decision.

Pavan, I would be interested in seeing the proposed wording you mentioned
and in continuing the discussion around your findings. I think this is a
constructive extension of the conversation.

Best regards,

Tom Madaras

## 5. Festus Jejelowo to Thomas Madaras (RECEIVED 28 Dec 17:22 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/m5qYvLkj2MvG3a1FLle4LIY1eT0/

Hi Tom,

Pavan’s results define a full match as the final handoff naming the
original principal and giving their identifier. That happened in 86 of
240 unprompted chains and 239 of 240 with the instruction. A handoff
that kept both and dropped a payment ceiling would still count as a
full match.
https://github.com/ascender1729/provenance-handoff-loss/blob/main/RESULTS.md

Here’s the §11 wording Pavan endorsed for -06.
https://mailarchive.ietf.org/arch/msg/oauth/fVLHmKqCFmPAhT9skpZ_KYMUL58/

Festus

## 6. Amr Hassan to Pavan Kumar Dubasi, copy to Jonghak Na, the list and Thomas Madaras (SENT 28 Dec 17:32 CET, answers message 1)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/uP-NItXEiMKOf6gPu58YcMulGgU/

Hi Pavan, Festus and Thomas,

Pavan, thank you for the suggestion and the study. Yes, this belongs in 
Section 11. -05 takes the scope from the chain and the root key from the 
verifier's trust source, but it does not say that text from an agent 
does not count. I will add it to -06, for example:

"Text from an agent is not authority. What an agent writes about who 
asked for a call, and why, is context only. It cannot give or widen a 
grant. The limits come from the verified chain and from the Service's 
own policy. A Service that needs to know the customer uses the key that 
signed the root link, not this text."

Festus, I kept your split. I left out a duty to verify a named customer, 
because the draft does not identify people. A Service that knows its 
customers can link the root key to a customer itself.

How agents pass the purpose of a task to each other stays outside the draft.

I will collect more changes before I post -06.

Amr
