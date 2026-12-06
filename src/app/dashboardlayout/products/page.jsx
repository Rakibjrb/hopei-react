import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
import Rating from "@/components/shared/Rating";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePageTitle } from "@/hooks/usePageTitle";
import { CATEGORY_NAMES } from "@/lib/constants";
import { formatCurrency, titleCase } from "@/lib/format";
import { IMAGE_FALLBACK, handleImageError } from "@/lib/images";
import { addToCart } from "@/redux/slices/cartSlice";
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectListError,
  selectListStatus,
  selectProductItems,
} from "@/redux/slices/productsSlice";

const PAGE_SIZE = 8;

const sortOptions = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name: A to Z" },
];

export default function ManageProductsPage() {
  usePageTitle("Manage products");

  const dispatch = useDispatch();
  const products = useSelector(selectProductItems);
  const categories = useSelector(selectCategories);
  const listStatus = useSelector(selectListStatus);
  const listError = useSelector(selectListError);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [page, setPage] = useState(1);
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    if (listStatus === "idle") dispatch(fetchProducts());
    if (categories.length === 0) dispatch(fetchCategories());
  }, [dispatch, listStatus, categories.length]);

  const categoryNames = categories.length ? categories : CATEGORY_NAMES;

  const categoryItems = [
    { value: "all", label: "All categories" },
    ...categoryNames.map((name) => ({ value: name, label: titleCase(name) })),
  ];

  const filtered = useMemo(() => {
    let list = [...products];
    const term = query.trim().toLowerCase();

    if (category !== "all") {
      list = list.filter((product) => product.category === category);
    }

    if (term) {
      list = list.filter((product) =>
        product.title.toLowerCase().includes(term),
      );
    }

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort(
          (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
        );
        break;
      case "name":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        list.sort((a, b) => a.id - b.id);
    }

    return list;
  }, [products, category, query, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setPage(1);
  }

  function retry() {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }

  function handleAdd(product) {
    dispatch(addToCart({ product, quantity: 1 }));
    toast.success("Added to cart", {
      description: product.title.trim(),
    });
  }

  const isLoading = listStatus === "loading" && products.length === 0;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Manage products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The full catalog, loaded live from the store API.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={retry}
          disabled={listStatus === "loading"}
        >
          {listStatus === "loading" ? (
            <Loader2 className="animate-spin" />
          ) : (
            <RefreshCw />
          )}
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetPage();
            }}
            placeholder="Search by product name…"
            aria-label="Search products"
            className="h-9 pl-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={categoryItems}
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              resetPage();
            }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categoryItems.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={sortOptions}
            value={sort}
            onValueChange={(value) => {
              setSort(value);
              resetPage();
            }}
          >
            <SelectTrigger className="w-[180px]">
              <ArrowUpDown className="size-4" />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {listStatus === "failed" && products.length === 0 ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
          <p className="font-medium">We couldn't load the catalog.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {listError ?? "Check your connection and try again."}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={retry}
          >
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border bg-card py-20 text-sm text-muted-foreground">
          <Loader2 className="mr-2 size-4 animate-spin" />
          Loading products…
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title="No products found"
          description="Nothing matches this search or filter. Try clearing both to see the full catalog."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setSort("default");
                resetPage();
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-white p-1 ring-1 ring-foreground/10">
                        <img
                          src={product.image ?? IMAGE_FALLBACK}
                          alt=""
                          loading="lazy"
                          onError={handleImageError}
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 max-w-[22rem]">
                        <p className="truncate font-medium">
                          {product.title.trim()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ID #{product.id}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="whitespace-nowrap">
                      {titleCase(product.category)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCurrency(product.price)}
                  </TableCell>
                  <TableCell>
                    <Rating
                      rate={product.rating?.rate}
                      showValue={false}
                      size="sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      {product.rating?.count ?? 0} reviews
                    </p>
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAdd(product)}
                      >
                        Add to cart
                      </Button>
                      <Button
                        render={<Link to={`/products/${product.id}`} />}
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View ${product.title}`}
                      >
                        <ExternalLink />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 text-sm">
            <p className="text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeft />
                Prev
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
              >
                Next
                <ChevronRight />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
