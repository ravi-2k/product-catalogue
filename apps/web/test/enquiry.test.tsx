import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

beforeEach(() => {
  server.use(http.get("/api/products/5", () => HttpResponse.json(products.ring)));
});

/** Records enquiry submissions and answers with the given response. */
function respondToEnquiry(respond: () => Response | Promise<Response>) {
  const received: unknown[] = [];
  server.use(
    http.post("/api/enquiries", async ({ request }) => {
      received.push(await request.json());
      return respond();
    }),
  );
  return received;
}

async function openEnquiryForm() {
  const utils = renderApp("/product/5");
  await utils.user.click(await screen.findByRole("button", { name: "Enquire" }));
  const form = screen.getByRole("form", { name: "Enquire about Gold Dragon Ring" });
  return { ...utils, form: within(form) };
}

describe("enquiry", () => {
  it("sends the customer's details for this product and thanks them", async () => {
    const received = respondToEnquiry(() => HttpResponse.json({ status: "received" }, { status: 201 }));
    const { user, form } = await openEnquiryForm();

    await user.type(form.getByLabelText("Name"), "Ada Lovelace");
    await user.type(form.getByLabelText("Email"), "ada@example.com");
    await user.type(form.getByLabelText("Phone (optional)"), "+44 20 7946 0958");
    await user.type(form.getByLabelText("Message (optional)"), "Is this available in size 7?");
    await user.click(form.getByRole("button", { name: "Send enquiry" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Thank you! We've received your enquiry about Gold Dragon Ring and will be in touch soon.",
    );
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue browsing" })).toHaveAttribute("href", "/category/jewelery");
    expect(received).toEqual([
      {
        productId: "5",
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "+44 20 7946 0958",
        message: "Is this available in size 7?",
        website: "",
      },
    ]);
  });

  it("points out missing or invalid details next to each field, without sending anything", async () => {
    const received = respondToEnquiry(() => HttpResponse.json({ status: "received" }, { status: 201 }));
    const { user, form } = await openEnquiryForm();

    await user.type(form.getByLabelText("Email"), "not-an-email");
    await user.click(form.getByRole("button", { name: "Send enquiry" }));

    expect(form.getByLabelText("Name")).toHaveAccessibleDescription("Enter your name");
    expect(form.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(form.getByLabelText("Email")).toHaveAccessibleDescription("Enter a valid email address");
    expect(received).toEqual([]);
  });

  it("shows a field error reported by the server next to that field", async () => {
    respondToEnquiry(() =>
      HttpResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Please check the highlighted fields",
            details: { email: ["This email domain cannot receive mail"] },
          },
        },
        { status: 400 },
      ),
    );
    const { user, form } = await openEnquiryForm();

    await user.type(form.getByLabelText("Name"), "Ada");
    await user.type(form.getByLabelText("Email"), "ada@example.com");
    await user.click(form.getByRole("button", { name: "Send enquiry" }));

    expect(await form.findByText("This email domain cannot receive mail")).toBeInTheDocument();
    expect(form.getByLabelText("Email")).toHaveAccessibleDescription("This email domain cannot receive mail");
  });

  it("keeps what the customer typed and explains when sending fails, so they can retry", async () => {
    respondToEnquiry(() =>
      HttpResponse.json(
        {
          error: {
            code: "EMAIL_DELIVERY_FAILED",
            message: "We couldn't send your enquiry just now. Please try again in a moment.",
          },
        },
        { status: 502 },
      ),
    );
    const { user, form } = await openEnquiryForm();

    await user.type(form.getByLabelText("Name"), "Ada");
    await user.type(form.getByLabelText("Email"), "ada@example.com");
    await user.click(form.getByRole("button", { name: "Send enquiry" }));

    expect(await form.findByRole("alert")).toHaveTextContent(
      "We couldn't send your enquiry just now. Please try again in a moment.",
    );
    expect(form.getByLabelText("Name")).toHaveValue("Ada");
    expect(form.getByLabelText("Email")).toHaveValue("ada@example.com");
    expect(form.getByRole("button", { name: "Send enquiry" })).toBeEnabled();
  });

  it("disables the send button while the enquiry is being sent, so it can't be sent twice", async () => {
    let release!: () => void;
    const released = new Promise<void>((resolve) => (release = resolve));
    const received = respondToEnquiry(async () => {
      await released;
      return HttpResponse.json({ status: "received" }, { status: 201 });
    });
    const { user, form } = await openEnquiryForm();

    await user.type(form.getByLabelText("Name"), "Ada");
    await user.type(form.getByLabelText("Email"), "ada@example.com");
    await user.click(form.getByRole("button", { name: "Send enquiry" }));

    const sending = await form.findByRole("button", { name: "Sending…" });
    expect(sending).toBeDisabled();
    await user.click(sending);
    release();
    await screen.findByRole("status");
    expect(received).toHaveLength(1);
  });
});
