import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  Leaf,
  Mail,
  MessageCircle,
  Phone,
  Play,
  Send,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import Container from "./Container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { CATEGORY_NAMES, SITE } from "@/lib/constants";
import { titleCase } from "@/lib/format";

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com", icon: Camera },
  { label: "Facebook", href: "https://facebook.com", icon: Users },
  { label: "X", href: "https://x.com", icon: MessageCircle },
  { label: "YouTube", href: "https://youtube.com", icon: Play },
];

const CURRENT_YEAR = new Date().getFullYear();

const accountLinks = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Orders", to: "/dashboard/orders" },
  { label: "Profile settings", to: "/dashboard/profile" },
  { label: "Sign in", to: "/login" },
];

export default function Footer() {
  const [email, setEmail] = useState("");

  function handleSubscribe(event) {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;

    toast.success("You're on the list", {
      description: `We'll send the next drop to ${value}.`,
    });
    setEmail("");
  }

  return (
    <footer className="mt-20 border-t bg-muted/30">
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Leaf className="size-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                {SITE.name}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {SITE.description}
            </p>
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => (
                <Button
                  key={social.label}
                  render={
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                    />
                  }
                  variant="outline"
                  size="icon-sm"
                  className="rounded-full"
                >
                  <social.icon className="size-3.5" />
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/products"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  All products
                </Link>
              </li>
              {CATEGORY_NAMES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {titleCase(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/cart"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  View cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold">Stay in the loop</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              New arrivals, thoughtful edits and occasional offers. No noise.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="h-9 bg-background"
              />
              <Button type="submit" size="icon" aria-label="Subscribe">
                <Send className="size-4" />
              </Button>
            </form>
            <div className="mt-5 space-y-2 text-sm text-muted-foreground">
              <a
                href={`mailto:${SITE.email}`}
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <Mail className="size-4" />
                {SITE.email}
              </a>
              <a
                href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <Phone className="size-4" />
                {SITE.phone}
              </a>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {CURRENT_YEAR} {SITE.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["Visa", "Mastercard", "Amex", "PayPal"].map((method) => (
              <span
                key={method}
                className="rounded-md border bg-background px-2 py-1 font-medium"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
