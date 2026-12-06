import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Gem,
  Headphones,
  Laptop,
  RotateCcw,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import Container from "@/components/shared/Container";
import ProductGrid from "@/components/shared/ProductGrid";
import SectionHeading from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePageTitle } from "@/hooks/usePageTitle";
import { CATEGORY_NAMES, SITE } from "@/lib/constants";
import { formatCurrency, titleCase } from "@/lib/format";
import { IMAGE_FALLBACK, handleImageError } from "@/lib/images";
import { cn } from "@/lib/utils";
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectCategoriesStatus,
  selectListError,
  selectListStatus,
  selectProductItems,
} from "@/redux/slices/productsSlice";

const valueProps = [
  {
    icon: Truck,
    title: "Free shipping",
    description: "On every order over $50, no code needed.",
  },
  {
    icon: RotateCcw,
    title: "30-day returns",
    description: "Changed your mind? Send it back, no questions.",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    description: "Your details stay encrypted from cart to door.",
  },
  {
    icon: Headphones,
    title: "Human support",
    description: "Real people, ready to help seven days a week.",
  },
];

const categoryIcons = {
  "men's clothing": Shirt,
  "women's clothing": ShoppingBag,
  jewelery: Gem,
  electronics: Laptop,
};

export default function HomePage() {
  usePageTitle("Home");

  const dispatch = useDispatch();
  const products = useSelector(selectProductItems);
  const categories = useSelector(selectCategories);
  const listStatus = useSelector(selectListStatus);
  const categoriesStatus = useSelector(selectCategoriesStatus);
  const listError = useSelector(selectListError);
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;

    if (listStatus === "idle") dispatch(fetchProducts());
    if (categoriesStatus === "idle") dispatch(fetchCategories());
  }, [dispatch, listStatus, categoriesStatus]);

  const featured = useMemo(
    () =>
      [...products]
        .sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))
        .slice(0, 8),
    [products],
  );

  const categoryCards = useMemo(() => {
    const names = categories.length ? categories : CATEGORY_NAMES;
    return names.map((category) => ({
      category,
      count: products.filter((product) => product.category === category).length,
      image: products.find((product) => product.category === category)?.image,
    }));
  }, [categories, products]);

  const heroProduct = featured[0];

  function retry() {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }

  return (
    <>
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-emerald-50 via-background to-background">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="max-w-xl">
            <Badge
              variant="secondary"
              className="mb-5 gap-1.5 bg-primary/10 px-3 py-1 text-primary"
            >
              <Sparkles className="size-3.5" />
              The 2026 essentials edit
            </Badge>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Everyday essentials, thoughtfully chosen.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Apparel, jewelry and tech that earn their place in your day —
              curated for quality, comfort and quiet style.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                render={<Link to="/products" />}
                size="lg"
                className="h-11 px-6 text-sm"
              >
                Shop the collection
                <ArrowRight />
              </Button>
              <Button
                render={<a href="#categories" />}
                variant="outline"
                size="lg"
                className="h-11 px-6 text-sm"
              >
                Browse categories
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Truck className="size-4 text-primary" />
                Free shipping over $50
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw className="size-4 text-primary" />
                30-day returns
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-primary" />
                Secure checkout
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div
              className="absolute -inset-5 rounded-[2.5rem] bg-primary/10 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative grid grid-cols-2 gap-4">
              <div className="col-span-2 overflow-hidden rounded-3xl bg-white p-6 shadow-xl ring-1 ring-foreground/10 sm:p-8">
                {listStatus === "loading" && !heroProduct ? (
                  <Skeleton className="mx-auto h-64 w-4/5 rounded-2xl" />
                ) : (
                  <img
                    src={heroProduct?.image ?? IMAGE_FALLBACK}
                    alt={heroProduct?.title ?? "Featured product"}
                    onError={handleImageError}
                    className="mx-auto h-56 max-w-full object-contain sm:h-64"
                  />
                )}
                <div className="mt-4 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
                      Editor's pick
                    </p>
                    <p className="mt-1 line-clamp-1 text-sm font-medium">
                      {heroProduct?.title ?? "Loading today's pick…"}
                    </p>
                  </div>
                  <span className="shrink-0 text-lg font-semibold tabular-nums">
                    {heroProduct ? formatCurrency(heroProduct.price) : "—"}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-semibold text-foreground">
                    {heroProduct?.rating?.rate ?? "4.8"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Loved by {heroProduct?.rating?.count ?? "2,000+"} shoppers
                </p>
              </div>

              <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] opacity-80">
                  Free shipping
                </p>
                <p className="mt-1 text-sm font-semibold">
                  On orders over $50
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b bg-muted/30">
        <Container className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {valueProps.map((prop) => (
            <div key={prop.title} className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <prop.icon className="size-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">{prop.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {prop.description}
                </p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      <section id="categories" className="scroll-mt-24 py-16">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Categories"
            title="Shop by category"
            description="Four considered departments, each stocked with pieces that work harder than they look."
            action={
              <Button
                render={<Link to="/products" />}
                variant="outline"
                size="sm"
              >
                All products
                <ArrowRight />
              </Button>
            }
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map(({ category, count, image }) => {
              const Icon = categoryIcons[category] ?? Sparkles;

              return (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="group relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl bg-muted/50 p-5 ring-1 ring-foreground/10 transition-colors hover:bg-accent"
                >
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {count > 0 ? `${count} products` : "Explore"}
                    </p>
                    <h3 className="mt-1 flex items-center gap-2 text-lg font-semibold">
                      <Icon className="size-4 text-primary" />
                      {titleCase(category)}
                    </h3>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-medium text-primary">
                    Shop now
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  {image ? (
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      onError={handleImageError}
                      className="absolute -bottom-5 -right-5 size-24 object-contain opacity-20 transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="py-8">
        <Container className="space-y-8">
          <SectionHeading
            eyebrow="Featured"
            title="Pieces worth making room for"
            description="The highest-rated products in the store right now, chosen by people who actually use them."
            action={
              <Button
                render={<Link to="/products" />}
                variant="outline"
                size="sm"
              >
                View all
                <ArrowRight />
              </Button>
            }
          />

          {listStatus === "failed" ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">We couldn't load the collection.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {listError ?? "Check your connection and try again."}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={retry}>
                Try again
              </Button>
            </div>
          ) : (
            <ProductGrid
              products={featured}
              loading={listStatus === "loading" && products.length === 0}
            />
          )}
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <div
            className={cn(
              "relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-14",
            )}
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
                  The Hopei edit
                </p>
                <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Fewer, better things for the way you actually live.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                  We keep the catalog tight on purpose. Every product is picked
                  for how it feels on day one and how it holds up on day one
                  hundred.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button
                    render={<Link to="/products" />}
                    variant="secondary"
                    size="lg"
                    className="h-11 bg-white px-6 text-foreground hover:bg-white/90"
                  >
                    Start shopping
                    <ArrowRight />
                  </Button>
                  <Button
                    render={<Link to="/login" />}
                    variant="outline"
                    size="lg"
                    className="h-11 border-white/30 bg-transparent px-6 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                  >
                    Sign in
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 text-sm">
                {[
                  "Curated, never cluttered",
                  "Fair prices, no markdown games",
                  "Free returns within 30 days",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-16">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold">
                Questions before you order?
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Email {SITE.email} and a real person will get back to you.
              </p>
            </div>
            <Button
              render={<a href={`mailto:${SITE.email}`} />}
              variant="outline"
            >
              Contact support
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
