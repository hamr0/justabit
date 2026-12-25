> One OAuth WG list message RECEIVED 2026-12-25, taken from the list archive on 2026-12-25. It follows `oauth-wg-repeated-order-thread-2026-12-25.md` (this same directory) and answers message 1 of that file.
> The quoted earlier message is left out, and so is the signature block below it.
> Not answered. It asks no question.
> Verbatim record — do not edit.

## 1. Festus Jejelowo to Amr Hassan, copy to Iman Schrock and the list (RECEIVED 20:41 CET)

Subject: Re: draft-hamr-oauth-agent-delegation-04: accredited CAs as Attestation Issuers?

https://mailarchive.ietf.org/arch/msg/oauth/qlyZKvPvRalFBoWkwM3gYOVE0R0/

Hi Amr and Iman,

In the handoff trace I'd record the acting delegate alongside the
Section 4.5 chain ID. If one agent submits order 42 and its
replacement reads the status through a different child link under the
same root, both rows have the same chain ID and different delegates.
If the replacement uses a new root grant, the chain ID changes while
the buyer's order number stays 42.

Festus
