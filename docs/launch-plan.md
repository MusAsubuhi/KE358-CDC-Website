# Launch plan: what waits for what

## Possible before any domain
- [x] Public mailbox set in `js/config.js`
- [ ] Confirm a public phone number and add it there
- [ ] Church confirms office hours
- [ ] Child protection lead reviews safeguarding, volunteer and partner wording
- [ ] Ask Compassion what the site may say about sponsorship and giving
- [ ] Collect signed consent before any photo of a person

## Gate 1: domain
- [ ] Register it in the church's name, with renewal reminders
- [ ] Run `tools/set-domain.py`, commit
- [ ] Create enquiry and receipts mailboxes on the domain; set SPF, DKIM, DMARC
- Done when: share preview shows on WhatsApp and a test email arrives, not in spam

## Gate 2: hosting
- [ ] Decide: stay on Vercel or move. Check the current plan's terms allow a site that takes donations
- [ ] Put the account under a church-controlled login with two-step sign-in and a second admin
- Done when: two named people can deploy and roll back

## Gate 3: database and back end
- [ ] Register with the Office of the Data Protection Commissioner if required, publish a fuller privacy notice
- [ ] Apply `db/schema.sql` to a test project, then production, with backups on
- [ ] Endpoint for enquiries: validate, rate-limit, spam trap, store, notify the owner. Set `formEndpoint`
- [ ] Payment provider (e.g. Pesapal or Flutterwave) on an account in the church's name. Server confirms every
      payment by the provider's callback before issuing a receipt. No card or PIN data on our side
- [ ] Staff sign-in with roles; monthly use-of-funds summary for donors
- [ ] News editor that refuses to publish a child's image without a consent reference
- Done when: a test enquiry and a test payment can each be followed from visitor to receipt

## Social media (later)
- [ ] Name an owner, agree posting and consent rules, then add links in `js/config.js`

## Not planned without written approval from Compassion
Child profiles, child progress reports or sponsor to child messaging on this site.
