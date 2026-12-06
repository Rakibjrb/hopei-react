import { useEffect, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Container from "@/components/shared/Container";
import ProductGrid from "@/components/shared/ProductGrid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { usePageTitle } from "@/hooks/usePageTitle";
import { CATEGORY_NAMES, SORT_OPTIONS } from "@/lib/constants";
import { pluralize, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectListError,
  selectListStatus,
  selectProductItems,
} from "@/redux/slices/productsSlice";

function sortProducts(products, sort) {
  const list = [...products];

  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "rating":
      return list.sort(
        (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
      );
    case "name":
      return list.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return list.sort((a, b) => a.id - b.id);
  }
}

export default function ProductsPage() {
  usePageTitle("Shop");

  const dispatch = useDispatch();
  const products = useSelector(selectProductItems);
  const categories = useSelector(selectCategories);
  const listStatus = useSelector(selectListStatus);
  const listError = useSelector(selectListError);
  const requested = useRef(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const activeCategory = searchParams.get("category") ?? "all";
  const sort = searchParams.get("sort") ?? "featured";

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;

    if (listStatus === "idle") dispatch(fetchProducts());
    if (categories.length === 0) dispatch(fetchCategories());
  }, [dispatch, listStatus, categories.length]);

  const categoryOptions = useMemo(() => {
    const names = categories.length ? categories : CATEGORY_NAMES;
    return names.map((category) => ({
      name: category,
      count: products.filter((product) => product.category === category).length,
    }));
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    let list = products;

    if (activeCategory !== "all") {
      list = list.filter((product) => product.category === activeCategory);
    }

    const term = query.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (product) =>
          product.title.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term),
      );
    }

    return sortProducts(list, sort);
  }, [products, activeCategory, query, sort]);

  const hasFilters =
    Boolean(query) || activeCategory !== "all" || sort !== "featured";

  function updateParam(key, value, fallback) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === fallback) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  function retry() {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }

  return (
    <>
      <section className="border-b bg-muted/30 py-10">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Shop
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            All products
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Browse the full Hopei collection. Filter by category, search by
            name, and sort to find exactly what you need.
          </p>
        </Container>
      </section>

      <Container className="py-8">
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => updateParam("q", event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className="h-9 pl-8"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
              <SlidersHorizontal className="size-4" />
              Sort
            </span>
            <Select
              items={SORT_OPTIONS}
              value={sort}
              onValueChange={(value) => updateParam("sort", value, "featured")}
            >
              <SelectTrigger className="w-full sm:w-[190px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-medium text-foreground">
              {pluralize(filteredProducts.length, "product")}
            </span>
            {activeCategory !== "all" ? (
              <>
                {" "}
                in{" "}
                <span className="font-medium text-foreground">
                  {titleCase(activeCategory)}
                </span>
              </>
            ) : null}
          </p>
          {hasFilters ? (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              <X />
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6 rounded-2xl border bg-card p-5">
              <div>
                <h2 className="text-sm font-semibold">Category</h2>
                <div className="mt-3 space-y-1">
                  <button
                    type="button"
                    onClick={() => updateParam("category", "all", "all")}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      activeCategory === "all"
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    All products
                    <span className="text-xs tabular-nums">{products.length}</span>
                  </button>

                  {categoryOptions.map((option) => (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() =>
                        updateParam("category", option.name, "all")
                      }
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                        activeCategory === option.name
                          ? "bg-primary/10 font-medium text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {titleCase(option.name)}
                      <span className="text-xs tabular-nums">{option.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="rounded-xl bg-muted/50 p-4">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  Free shipping
                </Badge>
                <p className="mt-2 text-sm font-medium">
                  On orders over $50
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Stock up on essentials and we'll cover the shipping.
                </p>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              <button
                type="button"
                onClick={() => updateParam("category", "all", "all")}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  activeCategory === "all"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                All
              </button>
              {categoryOptions.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => updateParam("category", option.name, "all")}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
                    activeCategory === option.name
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {titleCase(option.name)}
                </button>
              ))}
            </div>

            {listStatus === "failed" && products.length === 0 ? (
              <div className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
                <div>
                  <p className="font-medium">We couldn't load the catalog.</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {listError ?? "Check your connection and try again."}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={retry}>
                    Try again
                  </Button>
                  <Button render={<Link to="/" />} variant="ghost">
                    Back home
                  </Button>
                </div>
              </div>
            ) : (
              <ProductGrid
                products={filteredProducts}
                loading={listStatus === "loading" && products.length === 0}
                emptyTitle="No products match those filters"
                emptyDescription="Try a different search term, or clear the filters to see the full collection."
                emptyAction={
                  hasFilters ? (
                    <Button type="button" variant="outline" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : null
                }
              />
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
