import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import Container from "@/components/shared/Container";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <Container className="flex min-h-[60vh] items-center py-16">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Compass className="size-7" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.24em] text-primary">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          This page took a wrong turn.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you're looking for doesn't exist, may have moved, or the link
          is out of date. Let's get you back to something useful.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Button render={<Link to="/" />} size="lg">
            Back home
            <ArrowRight />
          </Button>
          <Button render={<Link to="/products" />} variant="outline" size="lg">
            Browse products
          </Button>
        </div>
      </div>
    </Container>
  );
}
