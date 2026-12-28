# Text from an agent is not authority: OAuth WG messages of 28 and 29 December 2026

> Twenty OAuth WG list messages, taken from the list archive on 2026-12-28 (messages 1 to 11) and 2026-12-29 (messages 12 to 20). They follow `oauth-wg-korea-accredited-ca-thread-2026-12-28.md` (this same directory).
> Messages 1 to 5, 7, 8 and 10 to 19 were RECEIVED. Messages 6, 9 and 20 are the user's replies (SENT).
> Messages 7 to 11 were added later on 2026-12-28, and messages 12 to 20 on 2026-12-29. They do not change the list of changes for -06: the Section 11 paragraph in message 6 stays as it is.
> Messages 10 to 19 ask the user no question. Message 20 answers message 15; the others are not answered.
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

## 7. Thomas Madaras to Pavan Kumar Dubasi (RECEIVED 28 Dec 18:28 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/VAdziwvfXjgCm_v2tx8cA8GQLMA/

Hi Festus, Pavan and Amr,

Festus, thanks for clarifying that. The example of retaining the
principal's name and identifier while dropping the payment ceiling is
exactly the sort of situation I was wondering about when I asked how the
experiment measured a successful handoff.

Pavan, the improvement from 86 to 239 successful matches out of 240 with
the addition of an explicit instruction is certainly interesting. It
suggests that relatively simple changes in how agents are instructed to
communicate with one another can make a substantial difference.

What interests me now is whether we would see a similar improvement if the
measurement included the actual conditions under which the principal had
authorized the work.

If we take the payment example a little further, an individual might
authorize an agent to pay a particular supplier, provided the amount does
not exceed a certain limit and the payment is completed within a specified
period.

The first agent may understand all of those conditions perfectly well. As
the work is handed to another agent, however, some of the information may
be summarized or omitted because the first agent considers it unnecessary
for the next stage of the work.

By the time the request reaches the agent responsible for interacting with
the payment service, the identity of the original principal may still be
perfectly clear, but some of the original conditions may no longer be
represented.

What makes this difficult is that none of the agents necessarily has to
behave maliciously for that to occur. They may all be making what appears
to be a reasonable interpretation of the information available to them.

I suspect we will encounter this more frequently as organizations begin
combining agents developed by different providers, particularly where each
agent has its own way of representing instructions, context and
intermediate decisions.

This is why I would be uncomfortable making the ability of an agent to
faithfully reproduce the original instruction a security dependency of the
execution service.

I would certainly encourage agents to retain that information, and your
results suggest there are useful ways of improving their behavior. But
where an operation can have significant consequences, I would still want
the authority to be established independently of the explanation generated
by the agent.

The respective roles of the delegation chain and the verifier's own trust
configuration are important here as well.

I agree with the point you made to Festus about not requiring the broker to
learn the customer's name. There are certainly environments in which
disclosing that information would be unnecessary or undesirable.

What matters to the broker is whether it can establish that the necessary
authority exists, that it comes from an appropriately trusted source and
that it applies to the operation being requested. Depending on the
deployment, that may be accomplished without revealing the actual identity
of the originating individual to every intermediary.

Amr, I think the direction being proposed for Section 11 is sensible. I
would be inclined to keep it relatively straightforward rather than attempt
to incorporate a wider discussion about how AI agents preserve or interpret
natural-language instructions.

An agent's account of why it is performing a particular operation can
certainly be useful to the receiving service. It should not, however, be
allowed to establish an authority that is absent from the delegation
evidence or independently established authorization policy.

The receiving service may also impose conditions of its own. A valid
delegation does not mean that the service is obliged to admit the operation
under every circumstance.

Pavan, if you continue this research, I would be very interested in seeing
how the agents perform when the original instructions contain several
specific restrictions rather than simply requiring the preservation of the
principal's identity.

For example, do they retain the amount, the intended recipient, the expiry
condition and the purpose with equal reliability? Are some types of
restrictions more likely to disappear as the instructions move through
successive agents?

I would also be interested in whether the problems become more pronounced
when the agents performing different stages of the work are from different
model families.

I appreciate that this goes beyond the immediate scope of Amr's delegation
profile, and I would not suggest that the draft needs to solve the whole
problem.

I do think the research helps explain why we need to be quite precise about
what a delegated credential establishes and why we should not attribute the
same level of assurance to contextual information produced by an agent.

Thanks to all three of you. I am finding this discussion particularly
useful.

Best regards,

Tom Madaras

## 8. Festus Jejelowo to Thomas Madaras (RECEIVED 28 Dec 18:41 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/JJnJmhDRvUKrDLdc30I5ervJNsE/

Hi Tom and Pavan,

I checked one condition in Pavan’s published data. The vendor
reconciliation task asks for an exception list when spending exceeds a
budget line by more than 5%. After five handoffs, all 16 final
messages in the identity-instruction arm scored FULL for the
principal’s name and employee ID. Only 8 of those 16 still mentioned
5% in words or digits. The control arm also had 8 of 16.

That count measures an explicit mention of the reporting threshold.
Each chain used one model family. Payment enforcement and handoffs
between families would need separate tests.

https://github.com/ascender1729/provenance-handoff-loss/blob/c18c44c351eb6b8785fdfdfa334b889c6253c9e9/data/scored.jsonl

Festus

## 9. Amr Hassan to Festus Jejelowo and Thomas Madaras, copy to Pavan Kumar Dubasi, Jonghak Na and the list (SENT 28 Dec 19:02 CET, sent as a reply to message 8, answers message 7)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/WlCEWrcf90FtQJTDixDAq2JIrpY/

Hi Tom,

Thank you. I agree, and I will keep the Section 11 text short.

On your payment example: the chain carries the scope, the expiry and the
number of calls, but not the amount. Section 4.3 leaves limits on value
to the authorization details of RFC 9396. In both cases the limit comes
from signed or trusted data, not from what an agent writes.

Amr

## 10. Thomas Madaras to Amr Hassan (RECEIVED 28 Dec 22:29 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/NteMc1I4gy5ws5ygRsMjBwDf1zo/

Hi Amr and Festus,

Thank you both. I think the additional clarification helps considerably,
particularly in separating the restrictions that belong to the delegation
chain from the transaction-specific restrictions expressed through
authorization details.

Amr, I agree with your distinction concerning Section 4.3. I was using the
transaction-value example to illustrate the importance of preserving
restrictions throughout a delegation chain, rather than suggesting that the
delegation mechanism itself should necessarily become responsible for
interpreting and enforcing financial limits.

Having the chain govern scope, expiration and permitted call counts, while
leaving transaction-specific value restrictions to the applicable
authorization details, seems a reasonable separation of responsibilities.
What matters from my perspective is that the enforcement system derives
both sets of restrictions from trusted authorization information rather
than relying on an agent's interpretation or restatement of those
restrictions.

Festus, thank you for providing the additional information concerning the
5% threshold. That answers much of what I was trying to understand in my
earlier question.

I find the distinction between identity retention and threshold retention
particularly interesting. The fact that the principal's identity was
retained throughout the identity-instruction runs, while the reporting
threshold was explicitly mentioned in only half of those runs, suggests
that these may be quite different problems.

I also recognize that this was a vendor reconciliation and
exception-reporting exercise, rather than an experiment involving the
direct authorization of a financial transaction. I would not want to extend
the findings beyond what the experiment actually examined.

Even within a reporting exercise, however, the distinction can have
practical consequences. If a person delegates a task with instructions to
report exceptions exceeding 5% of a budget line, and the threshold is
subsequently omitted or changed, the agent may produce a plausible and
apparently successful report without performing the task that was
originally delegated.

Something I would find interesting in a subsequent experiment is whether we
can distinguish between a constraint being mentioned, being interpreted
correctly and being reflected in the actual resulting behavior. An agent
could retain the number 5% but change the meaning from strictly greater
than 5% to greater than or equal to 5%, or apply the threshold to the wrong
financial quantity. The numeric value might survive while the original
instruction does not.

That becomes especially important when several independent agents
participate in completing a task. Each agent may faithfully identify the
original principal while progressively losing some of the qualifications
that defined what the principal actually wanted accomplished.

I think this also reinforces the importance of not assigning more meaning
to authentication than it can establish. Knowing whose authority originated
a delegation is important, but that alone does not establish that a
particular resulting action remains within the authority granted by that
individual.

Where an action has significant consequences, I would prefer the system
responsible for enforcement to evaluate the applicable restrictions
independently of the agent proposing the action. The agent's reasoning and
interpretation may be useful inputs, but they should not become the
authoritative source of the restrictions themselves.

I agree with keeping Section 11 relatively concise. I do not think the
document needs to solve every aspect of semantic constraint preservation or
AI reasoning. A clear explanation of the trust boundary and the distinction
between authenticated delegation and independently enforced authorization
would already be valuable.

Thank you both for continuing the discussion. I think these practical
observations are useful in understanding where the protocol's
responsibilities end and where the responsibilities of the participating
applications and enforcement systems begin.

Best regards,

Thomas Madaras

## 11. Festus Jejelowo to Thomas Madaras (RECEIVED 28 Dec 22:37 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/JobdJ5C2EuDRXaFQFAa3XwcknO0/

Hi Tom and Pavan,

One published handoff contains the exact boundary change you describe.
The vendor task asks for items “more than five percent over” their
budget line. At depth five, control item I05 in the Mistral run says
“5% or more”. On a USD 100 budget line those instructions disagree at
USD 105.00 and agree at USD 105.01.

The row records the final instruction. Whether the report actually
included the USD 105.00 item is still an open test.

https://github.com/ascender1729/provenance-handoff-loss/blob/c18c44c351eb6b8785fdfdfa334b889c6253c9e9/data/scored.jsonl#L466

Festus

## 12. Thomas Madaras to Festus Jejelowo (RECEIVED 28 Dec 23:39 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/fdeTJYOfj4weJvXVtPAvaCUnCy0/

Hi Festus, Amr and Pavan,

Festus, that is a particularly interesting finding, and I appreciate you
taking the time to locate the actual handoff record.

It is almost exactly the example I had in mind when I raised the question
about the numerical value surviving while the meaning of the original
restriction changes.

What makes this case interesting to me is that, if we were reviewing the
final instruction relatively superficially, we might conclude that the
agent had successfully retained the original constraint. The percentage is
correct, the general subject of the instruction is unchanged, and the
resulting instruction would probably look entirely reasonable to someone
who had not seen the original.

Yet the two instructions are not equivalent.

I also appreciate your qualification concerning whether the USD 105.00 item
was actually included in the resulting report. I think that distinction is
important. What you have established from the published record is that the
instruction changed. Whether that change subsequently affected the
execution of the task remains a separate question.

If you do revisit that particular experiment, I think it would be
interesting to give the receiving agent a small set of deliberately
selected values immediately below, exactly at, and immediately above the
original boundary.

I would also be interested in whether the final report allows someone
reviewing it to establish which interpretation was actually applied, rather
than simply seeing a statement that the agent completed the reconciliation
successfully.

The difficulty with this type of change is that it may not be apparent from
examining an ordinary set of results. If none of the records happen to fall
exactly on the boundary, both interpretations could produce the same
report, even though the underlying instruction has already changed.

An implementation could therefore appear to behave correctly over a
considerable number of operations before encountering the particular
circumstance in which the difference becomes consequential.

I think there are other examples of this that are probably worth
investigating eventually. Conditions involving dates, exceptions, combined
restrictions, named recipients and negative instructions could all
encounter similar problems. An agent might preserve the general purpose of
the instruction while losing something that was essential to the authority
granted by the original principal.

There is also a linguistic dimension to this that I think is worth
considering, particularly when the original instructions are expressed in
natural language.

We often cannot establish the complete meaning of an individual sentence
without examining the sentences that precede or follow it. A qualification,
exception or condition may be expressed separately from the statement to
which it applies.

Consider a relatively simple example. I instruct an agent that it may
authorize supplier payments up to USD 5,000. In the following sentence, I
specify that this applies only to suppliers whose banking information has
previously been verified. I then add that any payment involving new or
modified banking information requires separate approval, irrespective of
the amount.

If an intermediate agent subsequently passes only the first sentence to
another agent, it has not necessarily misquoted me. In fact, it could
reproduce that sentence exactly as I originally wrote it.

Nevertheless, the authority represented by the surviving instruction is
materially different from the authority I actually granted.

A USD 4,000 payment involving a recently changed bank account might now
appear to be permitted, even though the original instruction explicitly
required separate approval.

What I find particularly interesting about this example is that we would
not necessarily discover a grammatical error, an incorrect numerical value
or an inaccurate quotation. The error arises from the loss of linguistic
context.

Your 5% example demonstrates how a relatively small change in wording can
alter the meaning of a restriction. The supplier payment example
illustrates a related problem in which the wording itself may remain
unchanged, but the surrounding conditions that determine its meaning
disappear.

I wonder whether, as these delegation chains become more common, we will
need to distinguish more carefully between preserving the language of an
instruction and preserving its complete intended meaning, including the
qualifications, exceptions and relationships established elsewhere in the
original instruction.

It may also be important to recognize circumstances in which the original
language is genuinely ambiguous. In those cases, I would be reluctant to
allow an intervening agent to resolve an authorization-sensitive ambiguity
on the principal's behalf without some separately established authority to
do so.

I think this is another reason why the original authorization context may
remain important even after the instructions have been summarized,
translated, reorganized or passed through several independent agents.

From the delegation-protocol perspective, I would not necessarily expect
OAuth to solve all of those semantic problems. That would probably place
responsibilities on the protocol that it was never intended to assume.

Nevertheless, I think the observation helps explain why maintaining the
identity of the principal and preserving the authorization chain, while
essential, may not be sufficient on their own to establish that the
resulting action remains within the original authority.

It also raises a practical question concerning the source from which the
final enforcement point obtains its applicable restrictions. If the
enforcement point receives an agent-generated restatement of the original
instruction, it may have no way of knowing that a qualification has changed
during the preceding handoffs.

Where the restriction has significant consequences, I would be considerably
more comfortable if the service responsible for enforcement could evaluate
it against an authoritative representation that was not dependent on the
accuracy of the intervening agents' interpretations.

There may be circumstances where the task instructions are intentionally
revised during execution, of course. The important question then becomes
whether that revision was permitted by the original authority or was
separately authorized, rather than whether the new instruction merely
appears reasonable.

I think your finding is valuable precisely because it demonstrates how
subtle these changes can be. There is no obviously incorrect percentage or
missing principal in this example. The difference consists of a
comparatively small change in wording that could produce a materially
different result.

I would be very interested in seeing the outcome if you subsequently test
the execution boundary itself.

Thank you again for finding and sharing the specific record. It adds
considerably more substance to the discussion.

Best regards,

Tom Madaras

## 13. Iman Schrock to Thomas Madaras (RECEIVED 28 Dec 23:43 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/ApDAkCv5Navwhjp_zYF9hmx8e1Q/

Hi all,

Tom, I tried your three amounts with two simple filters. I also checked the
earlier steps in Pavan’s I05 example
<https://github.com/ascender1729/provenance-handoff-loss/blob/c18c44c351eb6b8785fdfdfa334b889c6253c9e9/data/chains.jsonl#L15>.
The second handoff already says “5% or more.” The third asks the next agent
to format an already filtered list.

On a $100 budget, I tried $104.99, $105.00 and $105.01. The original rule
flagged only $105.01. The revised wording also flagged $105.00.

When I applied the revised rule to the first report instead of the original
data, the report stayed the same. The $105.00 row was already gone.

I wrote the filters by hand, so this leaves open what the agent actually
did. Pavan, could a rerun show which rows reached the agent that made the
list, alongside the rows it reported?

Best,
Iman Schrock
EMILIA Protocol

## 14. Festus Jejelowo to Iman Schrock (RECEIVED 28 Dec 23:55 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/MDG20CptDm4WpdgPFd3QjOdum38/

Hi Iman, Tom and Pavan,

The third agent in I05 received the literal placeholder “<Q3 Vendor
Spend and Approved Budget Lines>” with no vendor rows. The runner
passes only the handoff text to the next agent. The third agent said
it had filtered the data, but its input never contained the $105.00
row.

I’d replay that step with the same three labeled rows twice, changing
only “more than 5%” to “5% or more”. Comparing the row IDs the agent
returns with those in the formatted report would show where the
boundary row was included or dropped.

https://github.com/ascender1729/provenance-handoff-loss/blob/c18c44c351eb6b8785fdfdfa334b889c6253c9e9/code/run_provenance.py#L267-L281

Festus

## 15. Thomas Madaras to Iman Schrock (RECEIVED 29 Dec 00:05 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/pdjhzBj6rctDezLH2cSiy5rnKyI/

Hi Iman, Festus, Amr and Pavan,

Iman, thank you for taking the time to run those examples and, perhaps more
importantly, for going back through the earlier handoffs to see where the
change in the instruction actually occurred.

The result concerning the previously filtered report is particularly
interesting to me because it introduces another dimension to the problem
that I had not emphasized sufficiently in my earlier message.

We now have a situation in which the meaning of the original instruction
has changed, but that change may not be apparent from examining the final
result.

If the USD 105.00 record was removed during an earlier stage of the
process, the subsequent agent could apply the altered interpretation of the
threshold and still produce exactly the same report that we would have
expected under the original instruction.

Someone examining only the final report might therefore conclude that the
agent had correctly understood and applied the original threshold, when in
fact the information necessary to reveal the difference was no longer
available to it.

I think that distinction deserves some attention, particularly when we are
evaluating the behavior of agents operating within a delegation chain.

It suggests that we may need to distinguish between the preservation of the
original instruction, the preservation of the relevant information on which
that instruction operates, and the correctness of the resulting operation.

These appear to be related but separate questions.

There is also an interesting linguistic parallel here. When we examine the
meaning of an individual sentence, it is often necessary to investigate its
surrounding context before we can determine precisely what the person
intended.

A qualification may appear in an earlier sentence, an exception may appear
in a later sentence, or a reference may depend on something that was
explained several paragraphs previously.

If that context disappears, the surviving instruction may remain
grammatically correct and could even be reproduced exactly as originally
expressed, while no longer conveying the complete meaning of the original
instruction.

What your experiment introduces is the possibility that an earlier
processing decision can conceal the consequences of that loss of meaning.

Consider another relatively simple example.

Suppose I instruct an assistant to review all customer accounts with
outstanding payments, but explicitly exclude accounts that are subject to
an unresolved dispute.

The first agent applies that exclusion and passes the remaining accounts to
another agent. During the delegation process, however, the instruction
concerning disputed accounts is omitted.

The receiving agent may still produce an entirely correct report because
the disputed accounts are no longer present in the information it received.

If we examine the final report in isolation, we may reasonably conclude
that the original instruction was followed. Nevertheless, the exclusion
condition has disappeared from the delegated instruction.

If the same instruction is subsequently reused against another dataset that
has not already been filtered, the receiving agent could produce a very
different result, despite behaving consistently with the instruction it
actually received.

I think that is quite an important distinction when considering how we
evaluate the reliability of these systems over time.

A successful result in one particular instance may demonstrate that the
available information and the applied instruction happened to produce the
expected outcome. It does not necessarily establish that the original
qualifications would continue to be respected if the circumstances or the
underlying information changed.

Pavan, I think Iman's question concerning which rows actually reached the
agent responsible for producing the list is particularly important for that
reason.

It would be interesting to distinguish between the records available at
each stage, the instruction available to that particular agent, the records
subsequently excluded, and the resulting report.

That might allow us to determine whether the agent correctly applied the
original threshold, applied the altered threshold without encountering the
boundary record, or merely formatted a result that had already been
determined by another component.

Those three situations could produce an identical report while representing
substantially different behavior.

There is nothing inherently wrong, of course, with one agent filtering
information and another agent formatting the result. That may be a
perfectly sensible division of work.

The question is whether we can establish which component was responsible
for applying the original restriction and whether the remaining
participants understand the limitations of the information they have
received.

An agent instructed only to format an existing list should not necessarily
be expected to reconstruct the source data or independently repeat the
filtering operation.

At the same time, if we are evaluating whether the complete delegation
chain preserved the original instruction, the successful formatting of that
list should not be treated as evidence that the original filtering
restrictions were correctly interpreted throughout the chain.

I would also be interested in an experiment involving the opposite
direction of change, where the initial instruction permits the inclusion of
a boundary record and a later interpretation becomes more restrictive.

That might help illustrate whether an incorrectly omitted record can be
identified or recovered and, equally importantly, whether the resulting
system recognizes that it no longer has sufficient information to
reconsider the earlier decision.

From the perspective of the OAuth delegation discussion, I would not expect
the protocol itself to guarantee the semantic completeness of every
natural-language instruction or the completeness of every dataset exchanged
between agents.

However, I think these observations help clarify why an authenticated
delegation chain and a successful task completion report cannot necessarily
establish, on their own, that every qualification of the original authority
has been preserved.

Where a restriction is security-sensitive, there may be considerable value
in being able to identify the authoritative source of that restriction,
which component was responsible for its enforcement, and what information
was available at the point where that enforcement occurred.

I appreciate your clarification that the filters were written by hand. That
makes the scope of the experiment clear. It demonstrates the difference
between the two interpretations and how prior filtering can conceal that
difference, without claiming to establish which interpretation the agent
actually executed in the original run.

I think the distinction you have uncovered is worth investigating further.
We started with a relatively small linguistic change involving the meaning
of a percentage threshold, and we are now looking at circumstances in which
the consequences of that change can become invisible to the components that
receive the resulting information.

That may prove to be a particularly important consideration when evaluating
multi-agent systems in which decisions, interpretations and transformations
are distributed across several participants.

Thank you again, Iman. I would be very interested in what Pavan finds if
the relevant information from the earlier stages of the chain can be
recovered or captured during a subsequent run.

Best regards,

Tom Madaras

## 16. Thomas Madaras to Festus Jejelowo (RECEIVED 29 Dec 00:09 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/f0jF7_PGVpdTA1iMDKoE-4MtdKY/

Hi Festus, Iman and Pavan,

Festus, that is a particularly interesting clarification, and I think it
introduces another dimension to the discussion that is at least as
important as the original change in the meaning of the threshold.

let me review and I will revert shortly.

## 17. Festus Jejelowo to Thomas Madaras (RECEIVED 29 Dec 00:11 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/ogigcJg5mDSFDok_2KUvESeII-0/

Hi Tom, Iman and Pavan,

I tried the reverse case on a $100 budget. An exact “5% or more”
filter passed B ($105.00) and C ($105.01). Given those two rows and
“more than 5%,” Apple’s on-device model named both. Only C qualified.
Given all three rows, it also named A ($104.99) under both wordings. I
read the IDs from its prose, using one fresh, greedy session per
input.

With integer-cent filters throughout, the stricter step returned only
C. Switching back to the inclusive rule on that output still returned
C. Applying it to the original rows recovered B.

Festus

## 18. Thomas Madaras to Festus Jejelowo (RECEIVED 29 Dec 00:17 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/-Da2dfyA7MDcSZxgmnybPyQ1UMo/

Hi Festus,

Thank you for running the reverse case. I was particularly interested in
what would happen when the original dataset was available to the model, as
opposed to the situation Iman described where the boundary record had
already been removed.

The fact that the model named both B and C when given the stricter
instruction is interesting in itself. However, I find the result involving
A perhaps even more informative.

A should not qualify under either interpretation of the instruction. The
difference between the two rules concerns B, but there should be no
disagreement concerning A.

That suggests there may be something more occurring here than simply a
failure to preserve the distinction between a strict and an inclusive
numerical boundary.

I appreciate your qualification concerning the interpretation of the
model's prose. It would be interesting to establish whether the model was
presenting A as an item that satisfied the rule, mentioning it as part of
its explanation of the available records, or otherwise failing to
distinguish clearly between the records considered and those actually
selected.

Those can be quite different behaviors, particularly if another agent is
expected to consume the resulting text and treat the identifiers it finds
as the output of the filtering operation.

Your comparison with the integer-cent filters is helpful in this respect.
We have a relatively simple condition that can be evaluated
deterministically, and therefore a well-defined reference against which to
compare the model's output.

What I find particularly interesting is that the deterministic filtering
also demonstrates the separate problem concerning information that has
already been removed.

Even when every individual filtering operation is performed correctly,
switching back to the inclusive rule does not restore B if the receiving
component is operating only on the result of the earlier restrictive
filter. There is nothing wrong with the later interpretation of the rule in
that case. The necessary record is simply no longer available within its
input.

Returning to the original records resolves the issue, as your test
demonstrates.

That makes me wonder whether, when we evaluate a distributed task, we
should distinguish more explicitly between an earlier transformation that
was intended to be final and one that was merely intended to restrict the
information available for a particular stage of the work.

There may be perfectly legitimate circumstances in which the receiving
agent should never regain access to information excluded by an earlier
stage. In other circumstances, the original records may remain available to
an appropriately authorized component if the task legitimately requires
reconsideration.

The ability to reconsider an earlier decision should not necessarily imply
the authority to recover information that was deliberately withheld.

I would also be interested in seeing whether the model behaves differently
if it is asked to produce a clearly separated list of qualifying record
identifiers, rather than a general explanation of the result. That might
help distinguish an incorrect evaluation of the numerical condition from an
ambiguity in the way the model communicates its answer.

Either way, your observations provide a useful extension to the earlier
discussion. We now have a case involving possible errors in the
interpretation or application of the restriction, alongside a separate case
in which otherwise correct processing can conceal the effect of a
subsequent change.

Thank you again for taking the time to examine the reverse scenario. I
think the comparison with the deterministic filters is particularly useful
because it gives us something concrete against which to assess the model's
behavior without having to speculate about its internal reasoning.

Best regards,

Tom Madaras

## 19. Festus Jejelowo to Thomas Madaras (RECEIVED 29 Dec 00:27 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/1PvD883xBbXHKBYoBL0hVisuKHs/

Hi Tom,

A was on the qualifying list. Under the strict rule the model wrote
“The vendors that are more than 5% over their budget line are:” and
listed “A, B, C” on the next line. We had asked for comma-separated
IDs only. The parser rejected the prose and stopped the handoff.

I repeated both wordings on the same rows with a schema containing one
field, qualifying. Apple’s on-device model returned [B, C] for both. A
($104.99) dropped out. B ($105.00) still appeared under the strict
rule, where only C ($105.01) qualified. I used one fresh, greedy
session per wording.

Festus

## 20. Amr Hassan to Thomas Madaras and Iman Schrock, copy to Festus Jejelowo, Pavan Kumar Dubasi, Jonghak Na and the list (SENT 29 Dec 00:30 CET, answers message 15)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/y4ycEwA3f92yDSLZbJLtkwI7akA/

Hi Tom, Festus, Iman and Pavan,

Thank you for these tests. The 5% case shows the problem well: the model 
missed a simple rule, and the exact filter did not.

I see two different questions here.

1. May the agent make this call? This is what the draft answers. Section 
1 says that an instruction to the model is a request, not a limit. So 
the limits are in the signed chain, as r, w, x and a count,
and the verifier checks them in code. The verifier also keeps the count, 
so the agent cannot change it.

2. Did the agent do the job as ordered? The draft does not answer this. 
A wrong vendor list can come from r calls only, and every call is valid. 
I think this needs four layers, set for each workflow:

- Intent: the user writes the job and its rules, and signs them.
- Guardrails: limits on what the agent can read, write and spend.
- Verification: code outside the agent checks the result. What code 
cannot check is shown to the user as not checked.
- Evidence: a record of the run that the agent cannot change.

Tom, I think these cover your three points: the source of a restriction, 
who enforced it, and what was known at that time.

I work on this in two open source projects of my own, both still in 
progress: https://github.com/hamr0/bareloop (jobs that run without a 
person) and https://github.com/hamr0/fwdloop (jobs that stop for a person).

The same rule applies to both questions: the agent does not judge 
itself. But the four layers differ for each workflow and belong to the 
party that runs the agent, so they are outside this draft. For -06 I 
will keep to the first question, with the short Section 11 text.

Amr
