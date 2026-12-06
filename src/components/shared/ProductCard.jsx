import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/redux/slices/cartSlice";
import { formatCurrency, titleCase, truncate } from "@/lib/format";
import { handleImageError } from "@/lib/images";
import Rating from "./Rating";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();

  function handleAddToCart() {
    dispatch(addToCart({ product }));
    toast.success("Added to cart", {
      description: truncate(product.title, 48),
    });
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-white p-5"
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          onError={handleImageError}
          className="size-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        <Badge
          variant="secondary"
          className="absolute left-3 top-3 bg-background/90 text-[11px] backdrop-blur"
        >
          {titleCase(product.category)}
        </Badge>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to={`/products/${product.id}`} className="block">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug transition-colors group-hover:text-primary">
            {product.title.trim()}
          </h3>
        </Link>

        <Rating rate={product.rating?.rate} count={product.rating?.count} size="sm" />

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-base font-semibold tracking-tight tabular-nums">
            {formatCurrency(product.price)}
          </span>
          <Button
            type="button"
            size="icon-sm"
            className="rounded-full"
            aria-label={`Add ${product.title} to cart`}
            onClick={handleAddToCart}
          >
            <ShoppingBag />
          </Button>
        </div>
      </div>
    </article>
  );
}
