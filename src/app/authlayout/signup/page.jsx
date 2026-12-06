import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import AuthFormShell from "@/components/shared/AuthFormShell";
import FormField from "@/components/shared/FormField";
import PasswordField from "@/components/shared/PasswordField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useForm } from "@/hooks/useForm";
import { usePageTitle } from "@/hooks/usePageTitle";
import {
  clearAuthError,
  registerUser,
  selectAuthError,
  selectAuthStatus,
  selectCurrentUser,
} from "@/redux/slices/authSlice";

function validate(values) {
  const errors = {};

  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords don't match.";
  }

  if (!values.terms) {
    errors.terms = "Please accept the terms to continue.";
  }

  return errors;
}

export default function SignUpPage() {
  usePageTitle("Create account");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const user = useSelector(selectCurrentUser);

  const form = useForm(
    {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
    validate,
  );

  const { values, errors, handleChange, setValue, validateForm } = form;
  const submitting = status === "loading";

  useEffect(() => {
    return () => dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    if (!validateForm()) return;

    const result = await dispatch(
      registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      }),
    );

    if (registerUser.fulfilled.match(result)) {
      toast.success("Account created", {
        description: "Welcome to Hopei. You're already signed in.",
      });
      navigate("/dashboard", { replace: true });
    }
  }

  return (
    <AuthFormShell
      eyebrow="Create account"
      title="Join Hopei"
      description="One account for faster checkout, order history and saved details."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {authError ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {authError}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="register-first-name"
            label="First name"
            required
            error={errors.firstName}
          >
            <Input
              id="register-first-name"
              name="firstName"
              autoComplete="given-name"
              value={values.firstName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.firstName)}
            />
          </FormField>

          <FormField
            id="register-last-name"
            label="Last name"
            required
            error={errors.lastName}
          >
            <Input
              id="register-last-name"
              name="lastName"
              autoComplete="family-name"
              value={values.lastName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.lastName)}
            />
          </FormField>
        </div>

        <FormField
          id="register-email"
          label="Email"
          required
          error={errors.email}
        >
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
          />
        </FormField>

        <PasswordField
          id="register-password"
          label="Password"
          name="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
          hint="At least 8 characters."
        />

        <PasswordField
          id="register-confirm-password"
          label="Confirm password"
          name="confirmPassword"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-start gap-2 text-sm text-muted-foreground">
            <Checkbox
              className="mt-0.5"
              checked={values.terms}
              onCheckedChange={(checked) => setValue("terms", Boolean(checked))}
            />
            <span>
              I agree to the{" "}
              <span className="font-medium text-foreground">Terms of service</span>{" "}
              and{" "}
              <span className="font-medium text-foreground">Privacy policy</span>.
            </span>
          </label>
          {errors.terms ? (
            <p className="text-xs font-medium text-destructive" role="alert">
              {errors.terms}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthFormShell>
  );
}
