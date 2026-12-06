import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import AuthFormShell from "@/components/shared/AuthFormShell";
import FormField from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "@/hooks/useForm";
import { usePageTitle } from "@/hooks/usePageTitle";

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  return errors;
}

export default function ForgotPasswordPage() {
  usePageTitle("Reset password");

  const [sentTo, setSentTo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const form = useForm({ email: "" }, validate);
  const { values, errors, handleChange, validateForm } = form;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    const email = values.email.trim();
    setSentTo(email);
    setSubmitting(false);

    toast.success("Reset link sent", {
      description: `If an account exists for ${email}, a reset link is on its way.`,
    });
  }

  if (sentTo) {
    return (
      <AuthFormShell
        eyebrow="Check your inbox"
        title="Reset link sent"
        description={`If an account exists for ${sentTo}, you'll receive an email with a link to reset your password.`}
        footer={
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            Back to sign in
          </Link>
        }
      >
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailCheck className="size-7" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Didn't get the email? Check spam, or{" "}
            <button
              type="button"
              onClick={() => setSentTo("")}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              try another address
            </button>
            .
          </p>
        </div>
      </AuthFormShell>
    );
  }

  return (
    <AuthFormShell
      eyebrow="Reset password"
      title="Forgot your password?"
      description="Enter the email you signed up with and we'll send a link to reset it."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="forgot-email"
          label="Email"
          required
          error={errors.email}
        >
          <Input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Sending link…
            </>
          ) : (
            <>
              Send reset link
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthFormShell>
  );
}
