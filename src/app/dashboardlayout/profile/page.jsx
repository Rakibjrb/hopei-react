import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  BellRing,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import FormField from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useForm } from "@/hooks/useForm";
import { usePageTitle } from "@/hooks/usePageTitle";
import { STORAGE_KEYS } from "@/lib/constants";
import { readStorage, writeStorage } from "@/lib/storage";
import {
  logout,
  saveProfile,
  selectProfile,
} from "@/redux/slices/authSlice";
import { resetDemoOrders } from "@/redux/slices/ordersSlice";

function validate(values) {
  const errors = {};

  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (values.phone && values.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a valid phone number.";
  }

  if (values.zip && !/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(values.zip.trim())) {
    errors.zip = "Enter a valid ZIP or postal code.";
  }

  return errors;
}

const defaultPreferences = {
  orderUpdates: true,
  newsletter: false,
};

export default function ProfilePage() {
  usePageTitle("Profile settings");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const profile = useSelector(selectProfile);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [preferences, setPreferences] = useState(() =>
    readStorage(STORAGE_KEYS.preferences, defaultPreferences),
  );

  const form = useForm(
    {
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
      address: profile.address ?? "",
      city: profile.city ?? "",
      state: profile.state ?? "",
      zip: profile.zip ?? "",
      country: profile.country ?? "United States",
    },
    validate,
  );

  const { values, errors, handleChange, validateForm } = form;

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    if (!validateForm()) {
      toast.error("Please check the highlighted fields.");
      return;
    }

    setSaving(true);
    const result = await dispatch(
      saveProfile({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        zip: values.zip.trim(),
        country: values.country.trim(),
      }),
    );
    setSaving(false);

    if (saveProfile.fulfilled.match(result)) {
      toast.success("Profile updated", {
        description: "Your details have been saved.",
      });
    }
  }

  function updatePreference(key, value) {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    writeStorage(STORAGE_KEYS.preferences, next);
    toast.success("Preferences updated", {
      description:
        key === "orderUpdates"
          ? `Order updates ${value ? "enabled" : "disabled"}.`
          : `Newsletter ${value ? "enabled" : "disabled"}.`,
    });
  }

  function handleReset() {
    dispatch(resetDemoOrders());
    toast.success("Demo orders restored");
  }

  function handleLogout() {
    dispatch(logout());
    toast.success("Signed out");
    navigate("/");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Profile settings
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your contact and shipping details up to date.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {(profile.firstName?.[0] ?? "G").toUpperCase()}
          {(profile.lastName?.[0] ?? "S").toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            {profile.role} account
          </p>
        </div>
        <Button render={<Link to="/dashboard/orders" />} variant="outline" size="sm">
          View orders
        </Button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRound className="size-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold">Personal details</h3>
              <p className="text-sm text-muted-foreground">
                Used on receipts and order confirmations.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="profile-first-name"
              label="First name"
              required
              error={errors.firstName}
            >
              <Input
                id="profile-first-name"
                name="firstName"
                autoComplete="given-name"
                value={values.firstName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.firstName)}
              />
            </FormField>

            <FormField
              id="profile-last-name"
              label="Last name"
              required
              error={errors.lastName}
            >
              <Input
                id="profile-last-name"
                name="lastName"
                autoComplete="family-name"
                value={values.lastName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.lastName)}
              />
            </FormField>

            <FormField
              id="profile-email"
              label="Email"
              required
              error={errors.email}
            >
              <div className="relative">
                <Mail className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  className="pl-8"
                  aria-invalid={Boolean(errors.email)}
                />
              </div>
            </FormField>

            <FormField
              id="profile-phone"
              label="Phone"
              error={errors.phone}
            >
              <Input
                id="profile-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={handleChange}
                placeholder="+1 (415) 555-0132"
                aria-invalid={Boolean(errors.phone)}
              />
            </FormField>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold">Shipping address</h3>
              <p className="text-sm text-muted-foreground">
                Pre-fills checkout so you can order in fewer steps.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="profile-address"
              label="Street address"
              className="sm:col-span-2"
            >
              <Input
                id="profile-address"
                name="address"
                autoComplete="street-address"
                value={values.address}
                onChange={handleChange}
              />
            </FormField>

            <FormField id="profile-city" label="City">
              <Input
                id="profile-city"
                name="city"
                autoComplete="address-level2"
                value={values.city}
                onChange={handleChange}
              />
            </FormField>

            <FormField id="profile-state" label="State / province">
              <Input
                id="profile-state"
                name="state"
                autoComplete="address-level1"
                value={values.state}
                onChange={handleChange}
              />
            </FormField>

            <FormField id="profile-zip" label="ZIP / postal code" error={errors.zip}>
              <Input
                id="profile-zip"
                name="zip"
                autoComplete="postal-code"
                value={values.zip}
                onChange={handleChange}
                aria-invalid={Boolean(errors.zip)}
              />
            </FormField>

            <FormField id="profile-country" label="Country">
              <Input
                id="profile-country"
                name="country"
                autoComplete="country-name"
                value={values.country}
                onChange={handleChange}
              />
            </FormField>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <CheckCircle2 />
                Save changes
              </>
            )}
          </Button>
        </div>
      </form>

      <section className="rounded-2xl border bg-card p-5 sm:p-6">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BellRing className="size-4" />
          </span>
          <div>
            <h3 className="text-base font-semibold">Email preferences</h3>
            <p className="text-sm text-muted-foreground">
              Choose what lands in your inbox.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Order updates</p>
              <p className="text-xs text-muted-foreground">
                Shipping confirmations and delivery notifications.
              </p>
            </div>
            <Switch
              checked={preferences.orderUpdates}
              onCheckedChange={(checked) =>
                updatePreference("orderUpdates", checked)
              }
              aria-label="Order updates"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Newsletter</p>
              <p className="text-xs text-muted-foreground">
                New arrivals and occasional offers. No noise.
              </p>
            </div>
            <Switch
              checked={preferences.newsletter}
              onCheckedChange={(checked) =>
                updatePreference("newsletter", checked)
              }
              aria-label="Newsletter"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 sm:p-6">
        <h3 className="text-base font-semibold">Account actions</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          This is a demo store. Actions here only affect your local data.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmReset(true)}
          >
            <RefreshCw />
            Reset demo orders
          </Button>
          <Button type="button" variant="ghost" onClick={handleLogout}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo orders?"
        description="Any orders placed during this session will be replaced with the original seeded set."
        confirmLabel="Reset orders"
        onConfirm={handleReset}
      />
    </div>
  );
}
