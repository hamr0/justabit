# Accredited CAs in Korea: OAuth WG messages of 28 December 2026

> Three OAuth WG list messages, taken from the list archive on 2026-12-28. They answer the -05 post, `oauth-wg-post-sent-2026-12-25.md` (this same directory).
> Messages 1 and 2 were RECEIVED. Message 3 is the user's reply (SENT).
> Quoted earlier messages and signature blocks are left out. The archive has some line-break changes.
> Verbatim record — do not edit.

## 1. Jonghak Na to Amr Hassan (RECEIVED 28 Dec 01:36 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/SE4UelPzdWGdJYPYnF-fiCPbwc8/

Hi Amr,

Mostly right, but I'd change "some accredited CAs check". In Korea the
identity check isn't optional. Under Article 14 of the Electronic Signature
Act, every accredited CA has to verify who the applicant is before issuing
a certificate.

For a person, that means comparing the face with an ID card in person, or
an equivalent remote check. For a company, it means checking the business
registration and the representative's ID.

One note on the word "accredited": since the 2020 revision of the Act, it
means a CA recognized as meeting the government's operating standards. That
recognition is voluntary, so a CA without it can still operate, and Article
14 doesn't cover it.

The two limits you list look right to me. Could the text say "accredited
CAs are required by law to check" instead of "some"?

Jonghak

## 2. Thomas Madaras to Jonghak Na, copy to Amr Hassan and the list (RECEIVED 28 Dec 01:59 CET)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/9eWWrAZUGYKCDgIEnLTNqwzUm0g/

Hi Amr and Jonghak,

Amr, thank you for specifically revisiting the points we discussed. I have
now read revision 05, including Sections 3.2 and 11, together with the
example in Section 2.1 and the counting provisions in Section 4.3.

Yes, I think the changes substantially address the distinction I was trying
to make.

Section 3.2 is particularly helpful because the request signature now
establishes a much more specific relationship between the delegated
authority and the request actually being presented. Binding the method,
destination and applicable request content to the delegation chain is
important. Otherwise, there is a risk of verifying the authority of the
requesting party without adequately establishing the relationship between
that authority and the particular operation being requested.

I also appreciate the clarification in Section 11 regarding the difference
between replaying an existing signed request and creating a newly signed
request for the same underlying action.

The distinction is important, particularly when dealing with financial
transactions, privileged administrative operations, or other actions where
unintended repetition can have significant consequences.

A legitimate agent can submit a properly signed request, the verifier can
admit it, and the service can execute it. If the response is subsequently
lost, the agent may have no way of knowing whether the operation completed.
It may then generate another properly signed request with a different nonce.

From the perspective of request-signature verification, that second request
may be entirely legitimate. From the perspective of the business
transaction, however, executing it could produce an unintended duplicate
effect.

Your brokerage example in Section 2.1 captures this problem well, and I
agree with placing responsibility for recognizing the repeated operation at
the service.

Where I think we need to remain particularly careful is in distinguishing
the admission of a request from the execution of the underlying operation.

An admitted request does not necessarily produce a successful execution.
Conversely, a missing response does not establish that execution failed.
There can also be a difference between an operation having started, having
completed, and having produced an independently verifiable outcome.

This becomes especially important in distributed environments, where a
verifier, the actual execution service and the system responsible for
retaining transaction evidence may be separate components operated by
different parties.

I also noted the clarification in Section 4.3 concerning concurrency,
counts and verifiers that do not share state. I think that is an
appropriate limitation to state explicitly. A count maintained by an
individual verifier should not be interpreted as providing a global
execution guarantee across otherwise independent enforcement points.

Similarly, counting admitted requests is not necessarily equivalent to
counting completed transactions. I would preserve that distinction rather
than attempt to make the delegation profile responsible for every aspect of
application-level transaction management.

One practical scenario I continue to find useful is where the execution
service receives a second request for an operation whose previous outcome
is uncertain. The service should be able to distinguish an intentional new
transaction from a retry of an existing transaction. Simply comparing the
request contents may not be sufficient, since two intentionally separate
transactions can legitimately contain identical details.

An application-level transaction reference, together with an appropriate
association to the authorization context and authoritative execution state,
can help establish that distinction.

I do not necessarily think the delegation profile needs to prescribe a
universal mechanism for this. Different services will have different
transaction semantics. However, making the boundary between the guarantees
provided by the profile and those expected from the execution service
explicit is valuable.

Jonghak, thank you also for clarifying the role of accredited certification
authorities in the Korean context. I think this provides a useful practical
example of how trusted identity attestations might be incorporated without
requiring the protocol itself to prescribe the underlying
identity-verification framework for every jurisdiction.

I would nevertheless distinguish the assurance that an identified person or
organization exists from the assurance that the same party has authorized a
particular action under a specific set of conditions.

An identity attestation can make an important contribution to a trust
decision, but it does not by itself establish consent to an individual
transaction, the scope of delegated authority or the continuing validity of
that authority when the transaction is presented for execution.

I think your separation of the Attestation Issuer, Delegator, Delegate,
Verifier and Service helps make these distinctions easier to understand.

There is also a useful relationship here to the broader discussions
concerning execution boundaries and evidence. The cryptographic
verification of an authorization, the decision to admit a request, the
actual execution of the intended operation and the subsequent ability to
establish what occurred should remain distinguishable, even if a particular
implementation performs several of these functions within the same system.

Overall, I think revision 05 is moving in a constructive direction. The
changes to Sections 3.2 and 11 address the principal concern I raised, and
the additional explanation concerning concurrent requests and independently
maintained counts strengthens the description of the profile's guarantees
and limitations.

I would favor retaining these distinctions clearly in the document without
unnecessarily expanding its scope into a comprehensive
transaction-processing or execution-evidence protocol.

Thank you both for the continued discussion.

Best regards,

Tom Madaras

## 3. Amr Hassan to Jonghak Na, copy to Thomas Madaras and the list (SENT 28 Dec 02:39 CET, answers message 1)

Subject: draft-hamr-oauth-agent-delegation-05: authenticated by default, authorized as needed

https://mailarchive.ietf.org/arch/msg/oauth/blSaMn_rKddWG_-F_3u9K2NytRg/

Hi Jonghak and Thomas,

Jonghak, thank you for the correction. You are right that "some" is 
wrong. I will change it in -06, for example to:

"In Korea, an accredited CA is required by law to check the identity of 
each applicant before it issues a certificate. Accreditation is 
voluntary, and this duty does not apply to a CA without it."

Thomas, thank you for reading -05 against your earlier points. I agree 
with the limit you describe: the draft covers admitting or refusing a 
call. Execution, retries and evidence of the outcome stay with the service.

I will collect more changes before I post -06.

Amr

Ciao, Amr
