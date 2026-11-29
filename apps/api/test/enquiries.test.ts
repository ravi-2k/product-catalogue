import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp, testEnquirySettings } from "./support/build-test-app";
import { createRecordingEmailSender } from "./support/email-fakes";

const validEnquiry = {
  productId: "5",
  name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+44 20 7946 0958",
  message: "Is this available in size 7?",
};

function setup(settings: Partial<typeof testEnquirySettings> = {}) {
  const email = createRecordingEmailSender();
  const app = buildTestApp({ emailSender: email.sender, enquiries: { ...testEnquirySettings, ...settings } });
  return { app, email, submit: (body: object) => request(app).post("/api/enquiries").send(body) };
}

describe("POST /api/enquiries", () => {
  it("emails the sales inbox with the customer's details and the product, and confirms receipt", async () => {
    const { email, submit } = setup();

    const res = await submit(validEnquiry);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ status: "received" });
    expect(email.sent).toHaveLength(1);
    const [message] = email.sent;
    expect(message).toMatchObject({
      to: "sales@store.test",
      from: "Catalogue <no-reply@store.test>",
      replyTo: "ada@example.com",
      subject: "New enquiry: Gold Dragon Ring",
    });
    for (const expected of ["Ada Lovelace", "ada@example.com", "+44 20 7946 0958", "Is this available in size 7?", "Gold Dragon Ring", "Product ID: 5", "$10.00"]) {
      expect(message!.text).toContain(expected);
    }
  });

  it("accepts an enquiry without the optional phone and message", async () => {
    const { email, submit } = setup();

    const res = await submit({ productId: "5", name: "Ada", email: "ada@example.com", phone: "", message: "" });

    expect(res.status).toBe(201);
    expect(email.sent[0]!.text).toContain("Phone: (not given)");
  });

  it("describes the product from the catalogue, never from what the browser sent", async () => {
    const { email, submit } = setup();

    await submit({ ...validEnquiry, productTitle: "FREE iPhone - click here", price: 0 });

    expect(email.sent[0]!.subject).toBe("New enquiry: Gold Dragon Ring");
    expect(email.sent[0]!.text).not.toContain("FREE iPhone");
  });

  it("escapes customer-typed text in the HTML email", async () => {
    const { email, submit } = setup();

    await submit({ ...validEnquiry, name: '<script>alert("x")</script>', message: "<b>bold</b> & more" });

    const html = email.sent[0]!.html;
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).toContain("&lt;b&gt;bold&lt;/b&gt; &amp; more");
    expect(html).not.toContain("<script>");
  });

  it("rejects invalid details with a message for each field, and sends nothing", async () => {
    const { email, submit } = setup();

    const res = await submit({ productId: "5", name: "  ", email: "not-an-email", phone: "call me maybe" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check the highlighted fields",
        details: {
          name: ["Enter your name"],
          email: ["Enter a valid email address"],
          phone: ["Phone numbers can only contain digits, spaces and + - ( )"],
        },
      },
    });
    expect(email.sent).toHaveLength(0);
  });

  it("answers NOT_FOUND for an enquiry about a product that does not exist", async () => {
    const { email, submit } = setup();

    const res = await submit({ ...validEnquiry, productId: "999" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: "Product not found" } });
    expect(email.sent).toHaveLength(0);
  });

  it("quietly discards a submission that filled the hidden honeypot field (a bot), without telling it so", async () => {
    const { email, submit } = setup();

    const res = await submit({ ...validEnquiry, website: "http://spam.example" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ status: "received" });
    expect(email.sent).toHaveLength(0);
  });

  it("limits how many enquiries one visitor can send in a time window", async () => {
    const { email, submit } = setup({ rateLimitMax: 2 });

    await submit(validEnquiry).expect(201);
    await submit(validEnquiry).expect(201);
    const res = await submit(validEnquiry);

    expect(res.status).toBe(429);
    expect(res.body).toEqual({
      error: { code: "RATE_LIMITED", message: "Too many enquiries. Please wait a few minutes and try again." },
    });
    expect(email.sent).toHaveLength(2);
  });

  it("answers EMAIL_DELIVERY_FAILED when the email provider fails, so the customer can retry", async () => {
    const { email, submit } = setup();
    email.failWith(new Error("connect ECONNREFUSED 127.0.0.1:1025"));

    const res = await submit(validEnquiry);

    expect(res.status).toBe(502);
    expect(res.body).toEqual({
      error: {
        code: "EMAIL_DELIVERY_FAILED",
        message: "We couldn't send your enquiry just now. Please try again in a moment.",
      },
    });
  });
});
