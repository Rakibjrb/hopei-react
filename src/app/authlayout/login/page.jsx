import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
import { DEMO_ACCOUNT } from "@/data/demoUsers";
import {
  clearAuthError,
  loginUser,
  selectAuthError,
  selectAuthStatus,
} from "@/redux/slices/authSlice";

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export default function LoginPage() {
  usePageTitle("Sign in");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const status = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const [remember, setRemember] = useState(true);

  const redirectTo = location.state?.from ?? "/dashboard";

  const form = useForm(
    {
      email: "",
      password: "",
    },
    validate,
  );

  const { values, errors, handleChange, setValues, validateForm } = form;
  const submitting = status === "loading";

  useEffect(() => {
    return () => dispatch(clearAuthError());
  }, [dispatch]);

  function handleDemoFill() {
    setValues({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
    dispatch(clearAuthError());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    if (!validateForm()) return;

    const result = await dispatch(
      loginUser({ email: values.email, password: values.password }),
    );

    if (loginUser.fulfilled.match(result)) {
      const firstName = result.payload.firstName ?? "there";
      toast.success(`Welcome back, ${firstName}`, {
        description: "You're signed in. Your cart is right where you left it.",
      });
      navigate(redirectTo, { replace: true });
    }
  }

  return (
    <AuthFormShell
      eyebrow="Sign in"
      title="Welcome back"
      description="Sign in to track orders, save your details and check out faster."
      footer={
        <>
          New to Hopei?{" "}
          <Link
            to="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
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

        <FormField
          id="login-email"
          label="Email"
          required
          error={errors.email}
        >
          <Input
            id="login-email"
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
          id="login-password"
          label="Password"
          name="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={remember}
              onCheckedChange={(checked) => setRemember(Boolean(checked))}
            />
            Remember me
          </label>
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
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
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight />
            </>
          )}
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-dashed bg-muted/40 p-4">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Demo account
        </p>
        <p className="mt-1.5 text-sm">
          {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={handleDemoFill}
        >
          Use demo credentials
        </Button>
      </div>
    </AuthFormShell>
  );
}
