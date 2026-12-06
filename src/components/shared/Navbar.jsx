import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  Truck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import Container from "./Container";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CATEGORY_NAMES, SITE } from "@/lib/constants";
import { getInitials, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { selectCartCount } from "@/redux/slices/cartSlice";
import {
  logout,
  selectCurrentUser,
} from "@/redux/slices/authSlice";

const navLinkClass = ({ isActive }) =>
  cn(
    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "text-foreground"
      : "text-muted-foreground hover:text-foreground",
  );

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartCount = useSelector(selectCartCount);
  const user = useSelector(selectCurrentUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/products?q=${encodeURIComponent(value)}` : "/products");
    setQuery("");
    setMobileOpen(false);
  }

  function handleLogout() {
    dispatch(logout());
    toast.success("Signed out", {
      description: "You can sign back in any time.",
    });
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="hidden bg-primary text-primary-foreground sm:block">
        <Container className="flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2 font-medium">
            <Truck className="size-3.5" />
            Free shipping on orders over $50
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="transition-opacity hover:opacity-80"
            >
              Store dashboard
            </Link>
            {!user ? (
              <Link to="/login" className="transition-opacity hover:opacity-80">
                Sign in
              </Link>
            ) : (
              <span>Hi, {user.firstName}</span>
            )}
          </div>
        </Container>
      </div>

      <Container className="flex h-16 items-center gap-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Leaf className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{SITE.name}</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              Shop
              <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem render={<Link to="/products" />}>
                All products
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {CATEGORY_NAMES.map((category) => (
                <DropdownMenuItem
                  key={category}
                  render={
                    <Link
                      to={`/products?category=${encodeURIComponent(category)}`}
                    />
                  }
                >
                  {titleCase(category)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <NavLink to="/cart" className={navLinkClass}>
            Cart
          </NavLink>
        </nav>

        <form
          onSubmit={handleSearch}
          className="relative ml-auto hidden w-full max-w-xs md:block"
          role="search"
        >
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-9 bg-muted/50 pl-8"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Button
            render={<Link to="/cart" aria-label={`Cart, ${cartCount} items`} />}
            variant="ghost"
            size="icon"
            className="relative"
          >
            <ShoppingBag className="size-5" />
            {cartCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex size-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            ) : null}
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="h-9 gap-2 px-1.5"
                    aria-label="Account menu"
                  />
                }
              >
                <Avatar className="size-7">
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(`${user.firstName} ${user.lastName}`)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">
                  {user.firstName}
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="px-2 py-1.5">
                  <span className="block text-sm font-medium text-foreground">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link to="/dashboard" />}>
                  <LayoutDashboard />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link to="/dashboard/orders" />}>
                  <ShoppingBag />
                  Orders
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link to="/dashboard/profile" />}>
                  <Settings />
                  Profile settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <LogOut />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              render={<Link to="/login" />}
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <UserRound />
              Sign in
            </Button>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent className="w-[85vw] sm:max-w-sm">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Leaf className="size-4" />
                  </span>
                  {SITE.name}
                </SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation and search
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-6 px-4">
                <form onSubmit={handleSearch} role="search" className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search products…"
                    aria-label="Search products"
                    className="h-10 pl-8"
                  />
                </form>

                <nav className="flex flex-col gap-1">
                  {[
                    { label: "Home", to: "/" },
                    { label: "All products", to: "/products" },
                    { label: "Cart", to: "/cart" },
                    { label: "Dashboard", to: "/dashboard" },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div>
                  <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Categories
                  </p>
                  <div className="flex flex-col gap-1">
                    {CATEGORY_NAMES.map((category) => (
                      <Link
                        key={category}
                        to={`/products?category=${encodeURIComponent(category)}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {titleCase(category)}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-auto border-t p-4">
                {user ? (
                  <div className="flex flex-col gap-2">
                    <Button
                      render={<Link to="/dashboard" />}
                      onClick={() => setMobileOpen(false)}
                      className="w-full"
                    >
                      Open dashboard
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setMobileOpen(false);
                        handleLogout();
                      }}
                    >
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button
                      render={<Link to="/login" />}
                      onClick={() => setMobileOpen(false)}
                      className="w-full"
                    >
                      Sign in
                    </Button>
                    <Button
                      render={<Link to="/register" />}
                      variant="outline"
                      onClick={() => setMobileOpen(false)}
                      className="w-full"
                    >
                      Create account
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
