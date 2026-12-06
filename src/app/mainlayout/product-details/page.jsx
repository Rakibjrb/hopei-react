import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  CheckCircle2,
  ChevronRight,
  PackageOpen,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/shared/Container";
import EmptyState from "@/components/shared/EmptyState";
import ProductGrid from "@/components/shared/ProductGrid";
import QuantitySelector from "@/components/shared/QuantitySelector";
import Rating from "@/components/shared/Rating";
import SectionHeading from "@/components/shared/SectionHeading";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatCurrency, getInitials, titleCase } from "@/lib/format";
import { IMAGE_FALLBACK, handleImageError } from "@/lib/images";
import { addToCart } from "@/redux/slices/cartSlice";
import {
  fetchProductById,
  fetchProducts,
  selectDetailError,
  selectDetailStatus,
  selectProductById,
  selectProductItems,
} from "@/redux/slices/productsSlice";

const reviews = [
  {
    name: "Jordan Lee",
    rating: 5,
    title: "Exactly as described",
    body: "The quality is genuinely better than I expected. Packaging was careful and it arrived ahead of schedule.",
  },
  {
    name: "Sam Rivera",
    rating: 4,
    title: "Great everyday piece",
    body: "I've used it daily for a few weeks now and it still looks new. Would happily buy again.",
  },
  {
    name: "Avery Kim",
    rating: 5,
    title: "Worth the price",
    body: "Simple, well made and easy to pair with everything else I own. The kind of purchase that quietly becomes a favorite.",
  },
];

function ProductDetailsSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <Skeleton className="aspect-square w-full rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-2/3" />
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const product = useSelector((state) => selectProductById(state, id));
  const products = useSelector(selectProductItems);
  const detailStatus = useSelector(selectDetailStatus);
  const detailError = useSelector(selectDetailError);
  const [quantity, setQuantity] = useState(1);
  const requestedId = useRef(null);
  const listRequested = useRef(false);

  usePageTitle(product?.title ? product.title.trim() : "Product");

  useEffect(() => {
    if (listRequested.current) return;
    listRequested.current = true;
    if (products.length === 0) dispatch(fetchProducts());
  }, [dispatch, products.length]);

  useEffect(() => {
    if (!id || product) return;
    if (requestedId.current === id) return;

    requestedId.current = id;
    dispatch(fetchProductById(id));
  }, [dispatch, id, product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (item) => item.category === product.category && item.id !== product.id,
    );
    const others = products.filter(
      (item) => item.category !== product.category && item.id !== product.id,
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [product, products]);

  const isLoading = !product && detailStatus === "loading";
  const isError = !product && detailStatus === "failed";

  function handleAddToCart(redirect = false) {
    dispatch(addToCart({ product, quantity }));
    toast.success("Added to cart", {
      description: `${quantity} × ${product.title.trim()}`,
    });
    if (redirect) navigate("/checkout");
  }

  function retry() {
    requestedId.current = null;
    dispatch(fetchProductById(id));
  }

  return (
    <Container className="py-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to="/products" className="transition-colors hover:text-foreground">
          Shop
        </Link>
        {product ? (
          <>
            <ChevronRight className="size-3.5" />
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="transition-colors hover:text-foreground"
            >
              {titleCase(product.category)}
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="max-w-[16rem] truncate text-foreground">
              {product.title.trim()}
            </span>
          </>
        ) : null}
      </nav>

      {isLoading ? <ProductDetailsSkeleton /> : null}

      {isError ? (
        <EmptyState
          icon={<PackageOpen />}
          title="Product not found"
          description={
            detailError ??
            "We couldn't find that product. It may have been removed from the catalog."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button type="button" variant="outline" onClick={retry}>
                Try again
              </Button>
              <Button render={<Link to="/products" />}>Back to shop</Button>
            </div>
          }
        />
      ) : null}

      {product ? (
        <>
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-foreground/10 sm:p-10 lg:sticky lg:top-24 lg:self-start">
              <Badge
                variant="secondary"
                className="absolute left-5 top-5 bg-background/90 backdrop-blur"
              >
                {titleCase(product.category)}
              </Badge>
              <img
                src={product.image ?? IMAGE_FALLBACK}
                alt={product.title}
                onError={handleImageError}
                className="mx-auto aspect-square w-full max-w-md object-contain"
              />
            </div>

            <div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-primary transition-opacity hover:opacity-80"
              >
                {titleCase(product.category)}
              </Link>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl">
                {product.title.trim()}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Rating
                  rate={product.rating?.rate}
                  count={product.rating?.count}
                />
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckCircle2 className="size-4" />
                  In stock
                </span>
              </div>

              <p className="mt-6 text-3xl font-semibold tracking-tight tabular-nums">
                {formatCurrency(product.price)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tax calculated at checkout. Free shipping over $50.
              </p>

              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <QuantitySelector value={quantity} onChange={setQuantity} />
                  <span className="text-xs text-muted-foreground">
                    Max 99 per order
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    size="lg"
                    className="h-11 flex-1"
                    onClick={() => handleAddToCart(false)}
                  >
                    <ShoppingBag />
                    Add to cart
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-11 flex-1"
                    onClick={() => handleAddToCart(true)}
                  >
                    Buy now
                  </Button>
                </div>
              </div>

              <div className="mt-6 grid gap-3 rounded-2xl bg-muted/40 p-4 text-sm sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium">Free shipping</p>
                    <p className="text-xs text-muted-foreground">Orders over $50</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <RotateCcw className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium">30-day returns</p>
                    <p className="text-xs text-muted-foreground">No questions asked</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium">Secure checkout</p>
                    <p className="text-xs text-muted-foreground">Encrypted payment</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="description" className="mt-16">
            <TabsList variant="line" className="w-full justify-start border-b">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="shipping">Shipping & returns</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="max-w-3xl pt-6">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  Category: {titleCase(product.category)}
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  Average rating: {product.rating?.rate} out of 5 from{" "}
                  {product.rating?.count} reviews
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  Ships from our San Francisco warehouse
                </li>
              </ul>
            </TabsContent>

            <TabsContent value="shipping" className="max-w-3xl pt-6">
              <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Standard shipping is free on orders over $50 and $5.99
                  otherwise. Express shipping is available at checkout for
                  $9.99. Orders placed before 2pm PT ship the same business day.
                </p>
                <p>
                  Not the right fit? Return any unused item in its original
                  packaging within 30 days for a full refund. Start a return by
                  emailing our support team — we'll send a prepaid label.
                </p>
                <p>
                  Every order is packed with care and tracked from our door to
                  yours. You'll receive tracking details as soon as your parcel
                  leaves the warehouse.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="pt-6">
              <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
                <div className="rounded-2xl border bg-card p-5 text-center">
                  <p className="text-4xl font-semibold tracking-tight">
                    {product.rating?.rate}
                  </p>
                  <div className="mt-2 flex justify-center">
                    <Rating
                      rate={product.rating?.rate}
                      showValue={false}
                      size="sm"
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Based on {product.rating?.count} reviews
                  </p>
                </div>

                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.name} className="rounded-2xl border p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                              {getInitials(review.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{review.name}</p>
                            <Rating
                              rate={review.rating}
                              showValue={false}
                              size="sm"
                            />
                          </div>
                        </div>
                        <Badge variant="outline">Verified buyer</Badge>
                      </div>
                      <p className="mt-3 text-sm font-medium">{review.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {review.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {relatedProducts.length > 0 ? (
            <section className="mt-16 space-y-8">
              <SectionHeading
                eyebrow="You may also like"
                title="Pairs well with"
                description={`More from ${titleCase(product.category)} and the rest of the collection.`}
                action={
                  <Button
                    render={
                      <Link
                        to={`/products?category=${encodeURIComponent(product.category)}`}
                      />
                    }
                    variant="outline"
                    size="sm"
                  >
                    View category
                    <ChevronRight />
                  </Button>
                }
              />
              <ProductGrid products={relatedProducts} />
            </section>
          ) : null}
        </>
      ) : null}
    </Container>
  );
}
