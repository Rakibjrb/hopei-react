import { Suspense, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ExternalLink,
  LayoutDashboard,
  Leaf,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import PageLoader from "@/components/shared/PageLoader";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SITE } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { selectProfile } from "@/redux/slices/authSlice";

const navItems = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Products", to: "/dashboard/products", icon: Package },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingBag },
  { label: "Profile", to: "/dashboard/profile", icon: Settings },
];

const pageTitles = {
  "/dashboard": "Overview",
  "/dashboard/products": "Manage products",
  "/dashboard/orders": "Orders",
  "/dashboard/profile": "Profile settings",
};

function SidebarContent({ profile, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Link
        to="/"
        className="flex items-center gap-2 px-5 py-5"
        onClick={onNavigate}
      >
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Leaf className="size-5" />
        </span>
        <span>
          <span className="block text-base font-semibold leading-tight tracking-tight">
            {SITE.name}
          </span>
          <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Store dashboard
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3">
        <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Manage
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )
            }
          >
            <item.icon className="size-4" />
            {item.label}
          </NavLink>
        ))}

        <p className="px-2 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Shortcuts
        </p>
        <Link
          to="/products"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Store className="size-4" />
          Storefront
        </Link>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ExternalLink className="size-4" />
          Back to home
        </Link>
      </nav>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(`${profile.firstName} ${profile.lastName}`)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {profile.firstName} {profile.lastName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {profile.role}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const location = useLocation();
  const profile = useSelector(selectProfile);
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = pageTitles[location.pathname] ?? "Dashboard";

  return (
    <div className="flex min-h-svh bg-muted/30">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r bg-background lg:block">
        <SidebarContent profile={profile} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open dashboard menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Dashboard navigation</SheetTitle>
                <SheetDescription>Move between dashboard pages.</SheetDescription>
              </SheetHeader>
              <SidebarContent
                profile={profile}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Dashboard
            </p>
            <h1 className="truncate text-base font-semibold tracking-tight">
              {title}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button
              render={<Link to="/products" />}
              variant="outline"
              size="sm"
            >
              <Store />
              <span className="hidden sm:inline">View store</span>
            </Button>
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(`${profile.firstName} ${profile.lastName}`)}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
