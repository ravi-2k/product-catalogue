# 06: Enquiry → sales inbox → "Thank you"

**What to build:** On a product page, the customer clicks **Enquire** and a form opens right there. It asks for name and email (required), phone and message (optional). Problems are shown next to the field they belong to. On submit, the **sales inbox** receives an email with the customer's details and the product (name, ID and price, looked up on the server). The reply-to is the customer's address, and everything the customer typed is safely escaped. The form is then replaced by a "Thank you" message naming the product. If sending fails, the customer sees an error and keeps what they typed. Bots filling the hidden honeypot field get a normal success response but no email is sent, and repeated submissions from the same IP are rate-limited. Covers the **Enquiry** acceptance criterion.

**Blocked by:** 03: Product details page

**Status:** ready-for-agent

- [ ] The shared package defines the enquiry input schema: product ID; name 1–100 characters, trimmed; email valid, max 254; phone optional, max 30 characters of digits, spaces and `+-()`; message optional, max 2000; honeypot `website` must be empty. Web and API both use this one schema.
- [ ] Email sender interface, with an SMTP implementation configured from env (Mailpit locally).
- [ ] The enquiry service:
  - looks up the product through the catalogue service (unknown → not found)
  - writes the plain-text and HTML email, escaping everything the customer typed
  - sends it to the configured sales inbox from the configured "from" address, with reply-to set to the customer
  - turns a send failure into `EMAIL_DELIVERY_FAILED`
- [ ] `POST /api/enquiries` responses:
  - 201 `{ status: "received" }`
  - 400 with field details for invalid input
  - 404 for an unknown product
  - 429 `RATE_LIMITED` (per-IP window and max set from env)
  - 502 when email delivery fails
  - honeypot filled → 201 and no email sent
- [ ] Web: an Enquire button on the product page opens the inline enquiry form, which has labelled fields and errors linked to their fields. It validates on the client with the shared schema, disables submit while sending, and maps server field errors back to their fields. On success it's replaced by a "Thank you" message naming the product, announced to screen readers through a live region. On failure it shows an error banner and keeps the input.
- [ ] API tests (recording fake email sender) cover:
  - exactly one email sent, to the sales inbox, with the customer as reply-to
  - the product name taken from the catalogue
  - HTML in the input is escaped
  - validation 400 with field details, unknown product 404
  - honeypot → 201 with no email sent
  - rate limit → 429
  - sender failure → 502
- [ ] Web tests cover Enquire → fill → submit → "Thank you", client-side validation messages, a server field error mapped to its field, and a server failure keeping the input.
- [ ] Demo: with `docker compose up`, submitting an enquiry shows "Thank you" and the email appears in the Mailpit inbox.
