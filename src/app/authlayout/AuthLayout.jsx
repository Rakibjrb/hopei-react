import { Suspense } from "react";
import { Link, Outlet } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import PageLoader from "@/components/shared/PageLoader";
import { SITE } from "@/lib/constants";

const benefits = [
  {
    icon: Truck,
    title: "Free shipping over $50",
    description: "Fast, tracked delivery on every qualifying order.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    description: "Encrypted checkout and a 30-day return window.",
  },
  {
    icon: Sparkles,
    title: "Curated, not cluttered",
    description: "A tight catalog of pieces that earn their place.",
  },
];

export default function AuthLayout() {
  return (
    <div className="flex min-h-svh bg-background">
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-black/10 blur-3xl"
          aria-hidden="true"
        />

        <Link to="/" className="relative flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Leaf className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            {SITE.name}
          </span>
        </Link>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary-foreground/70">
            Welcome to Hopei
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-balance">
            Fewer, better things for the way you live.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
            Sign in to keep your cart, track orders, and pick up exactly where
            you left off.
          </p>

          <ul className="mt-8 space-y-4">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <benefit.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{benefit.title}</p>
                  <p className="text-xs leading-relaxed text-primary-foreground/70">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <blockquote className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <p className="text-sm leading-relaxed">
            "The kind of store I keep coming back to — good products, no noise,
            and checkout that just works."
          </p>
          <footer className="mt-3 flex items-center gap-2 text-xs text-primary-foreground/70">
            <CheckCircle2 className="size-3.5" />
            Maya C. — verified customer
          </footer>
        </blockquote>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf className="size-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {SITE.name}
            </span>
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to store
          </Link>
        </div>

        <main className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
