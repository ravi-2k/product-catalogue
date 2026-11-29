import { enquiryInputSchema, type FieldErrors, type Product } from "@catalogue/shared";
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, ApiError, type EnquiryFormValues } from "../api/client";
import styles from "./EnquiryForm.module.css";

type Values = Omit<EnquiryFormValues, "productId">;
type Field = Exclude<keyof Values, "website">;

const emptyValues: Values = { name: "", email: "", phone: "", message: "", website: "" };

/**
 * Inline enquiry form. Validates with the same schema as the API, maps server field errors back onto fields,
 * keeps the customer's input on failure, and is replaced by a "Thank you" message on success.
 */
export function EnquiryForm({ product }: { product: Product }) {
  const [values, setValues] = useState<Values>(emptyValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [status, setStatus] = useState<"editing" | "sending" | "sent">("editing");
  const id = useId();

  if (status === "sent") {
    return (
      <div className={styles.done}>
        <p role="status" className={styles.thanks}>
          Thank you! We&apos;ve received your enquiry about {product.title} and will be in touch soon.
        </p>
        <Link to={`/category/${product.category.slug}`} className={styles.continue}>
          Continue browsing
        </Link>
      </div>
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;

    const enquiry: EnquiryFormValues = { productId: product.id, ...values };
    const parsed = enquiryInputSchema.safeParse(enquiry);
    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error.issues));
      setFormError(undefined);
      return;
    }

    setStatus("sending");
    setFieldErrors({});
    setFormError(undefined);
    try {
      await api.submitEnquiry(enquiry);
      setStatus("sent");
    } catch (err) {
      const error = err instanceof ApiError ? err : undefined;
      setFieldErrors(error?.details ?? {});
      setFormError(error?.message ?? "Something went wrong. Please try again later.");
      setStatus("editing");
    }
  }

  const fieldProps = (field: Field) => {
    const error = fieldErrors[field]?.[0];
    return {
      id: `${id}-${field}`,
      name: field,
      value: values[field],
      onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: e.target.value })),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${field}-error` : undefined,
      className: styles.input,
    };
  };

  const errorFor = (field: Field) => {
    const error = fieldErrors[field]?.[0];
    return error ? (
      <p id={`${id}-${field}-error`} className={styles.fieldError}>
        {error}
      </p>
    ) : null;
  };

  return (
    <form aria-label={`Enquire about ${product.title}`} onSubmit={onSubmit} noValidate className={styles.form}>
      {formError && (
        <p role="alert" className={styles.formError}>
          {formError}
        </p>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-name`}>Name</label>
          <input type="text" autoComplete="name" autoFocus {...fieldProps("name")} />
          {errorFor("name")}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-email`}>Email</label>
          <input type="email" autoComplete="email" {...fieldProps("email")} />
          {errorFor("email")}
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-phone`}>Phone (optional)</label>
        <input type="tel" autoComplete="tel" {...fieldProps("phone")} />
        {errorFor("phone")}
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-message`}>Message (optional)</label>
        <textarea rows={4} {...fieldProps("message")} />
        {errorFor("message")}
      </div>

      {/* Honeypot: invisible to people (and screen readers), but bots fill it in. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setValues((v) => ({ ...v, website: e.target.value }))}
        />
      </div>

      <button type="submit" disabled={status === "sending"} className={styles.submit}>
        {status === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? "_");
    (errors[field] ??= []).push(issue.message);
  }
  return errors;
}
