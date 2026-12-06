import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatCurrency, formatShortDate, titleCase } from "@/lib/format";
import { selectProfile } from "@/redux/slices/authSlice";
import {
  resetDemoOrders,
  selectOrderStats,
  selectRecentOrders,
  selectRevenueSeries,
} from "@/redux/slices/ordersSlice";
import {
  fetchProducts,
  selectListStatus,
  selectProductItems,
} from "@/redux/slices/productsSlice";

export default function DashboardPage() {
  usePageTitle("Dashboard");

  const dispatch = useDispatch();
  const profile = useSelector(selectProfile);
  const products = useSelector(selectProductItems);
  const listStatus = useSelector(selectListStatus);
  const stats = useSelector(selectOrderStats);
  const recentOrders = useSelector(selectRecentOrders);
  const revenueSeries = useSelector(selectRevenueSeries);
  const [confirmReset, setConfirmReset] = useState(false);
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    if (listStatus === "idle") dispatch(fetchProducts());
  }, [dispatch, listStatus]);

  const maxRevenue = Math.max(...revenueSeries.map((day) => day.revenue), 1);
  const weekRevenue = revenueSeries.reduce((sum, day) => sum + day.revenue, 0);

  const categoryBreakdown = Object.entries(
    products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .map(([category, count]) => ({
      category,
      count,
      percent: products.length
        ? Math.round((count / products.length) * 100)
        : 0,
    }))
    .sort((a, b) => b.count - a.count);

  function handleReset() {
    dispatch(resetDemoOrders());
    toast.success("Demo orders restored", {
      description: "The order list is back to its seeded state.",
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Welcome back, {profile.firstName}. Here's how the store is doing.
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            Store overview
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirmReset(true)}
          >
            <RefreshCw />
            Reset demo data
          </Button>
          <Button render={<Link to="/products" />} size="sm">
            <Package />
            Browse catalog
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatCurrency(stats.revenue)}
          icon={DollarSign}
          hint="All non-cancelled orders"
        />
        <StatCard
          label="Orders"
          value={stats.totalOrders}
          icon={ShoppingBag}
          hint={`${stats.pendingOrders} in progress`}
        />
        <StatCard
          label="Products"
          value={products.length || (listStatus === "loading" ? "…" : 0)}
          icon={Package}
          hint={`${categoryBreakdown.length || 4} categories`}
        />
        <StatCard
          label="Customers"
          value={stats.customers}
          icon={Users}
          hint={`${stats.deliveredOrders} delivered orders`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">Revenue, last 7 days</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {formatCurrency(weekRevenue)} across the past week
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <TrendingUp className="size-3.5" />
              Live from demo orders
            </span>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
            {revenueSeries.map((day) => {
              const height = Math.max(
                4,
                Math.round((day.revenue / maxRevenue) * 100),
              );

              return (
                <div
                  key={day.date}
                  className="group flex flex-1 flex-col items-center gap-2"
                >
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-lg bg-primary/20 transition-colors group-hover:bg-primary/40"
                      style={{ height: `${height}%` }}
                      title={`${day.label}: ${formatCurrency(day.revenue)}`}
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 rounded-t-lg bg-primary/70 transition-colors group-hover:bg-primary"
                      style={{ height: `${Math.max(2, height * 0.55)}%` }}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="text-base font-semibold">Catalog by category</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            How the {products.length || "—"} products are distributed.
          </p>

          <div className="mt-5 space-y-4">
            {categoryBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Loading catalog data…
              </p>
            ) : (
              categoryBreakdown.map((entry) => (
                <div key={entry.category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {titleCase(entry.category)}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {entry.count} · {entry.percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${entry.percent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <Button
            render={<Link to="/dashboard/products" />}
            variant="outline"
            size="sm"
            className="mt-6 w-full"
          >
            Manage products
            <ArrowRight />
          </Button>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h3 className="text-base font-semibold">Recent orders</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The latest five orders across all channels.
            </p>
          </div>
          <Button
            render={<Link to="/dashboard/orders" />}
            variant="ghost"
            size="sm"
          >
            View all
            <ArrowRight />
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-5 text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="pl-5 font-medium">{order.id}</TableCell>
                <TableCell>
                  <p className="font-medium">{order.customer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.customer.email}
                  </p>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatShortDate(order.createdAt)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell className="pr-5 text-right font-medium tabular-nums">
                  {formatCurrency(order.totals.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo orders?"
        description="This replaces every order with the original seeded set. Any orders placed during this session will be removed."
        confirmLabel="Reset orders"
        onConfirm={handleReset}
      />
    </div>
  );
}
