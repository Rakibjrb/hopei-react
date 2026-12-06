import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Eye, PackageSearch, Search } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { ORDER_STATUSES } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { handleImageError } from "@/lib/images";
import {
  selectOrders,
  updateOrderStatus,
} from "@/redux/slices/ordersSlice";

const statusFilters = ["All", ...ORDER_STATUSES];
const statusItems = statusFilters.map((entry) => ({
  value: entry,
  label: entry === "All" ? "All statuses" : entry,
}));

export default function OrdersPage() {
  usePageTitle("Orders");

  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [activeOrderId, setActiveOrderId] = useState(null);
  const activeOrder =
    orders.find((order) => order.id === activeOrderId) ?? null;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = status === "All" || order.status === status;
      const matchesTerm =
        !term ||
        order.id.toLowerCase().includes(term) ||
        order.customer.name.toLowerCase().includes(term) ||
        order.customer.email.toLowerCase().includes(term);

      return matchesStatus && matchesTerm;
    });
  }, [orders, query, status]);

  function handleStatusChange(order, nextStatus) {
    if (nextStatus === order.status) return;
    dispatch(updateOrderStatus({ id: order.id, status: nextStatus }));
    toast.success(`Order ${order.id} updated`, {
      description: `Status changed to ${nextStatus.toLowerCase()}.`,
    });
  }

  const counts = ORDER_STATUSES.reduce((acc, entry) => {
    acc[entry] = orders.filter((order) => order.status === entry).length;
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Orders</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track customer orders and move them through fulfilment.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ORDER_STATUSES.map((entry) => (
          <div key={entry} className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={entry} />
              <span className="text-lg font-semibold tabular-nums">
                {counts[entry] ?? 0}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {entry === "Processing"
                ? "Awaiting fulfilment"
                : entry === "Shipped"
                  ? "On the way"
                  : entry === "Delivered"
                    ? "Completed"
                    : "Refunded or voided"}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by order, name or email…"
            aria-label="Search orders"
            className="h-9 pl-8"
          />
        </div>
        <Select items={statusItems} value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-[190px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent align="end">
            {statusItems.map((entry) => (
              <SelectItem key={entry.value} value={entry.value}>
                {entry.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<PackageSearch />}
          title="No orders match"
          description="Try a different search term or status filter."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("All");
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
                <TableHead className="pl-5">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="pr-5 text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="pl-5 font-medium">{order.id}</TableCell>
                  <TableCell>
                    <p className="font-medium">{order.customer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customer.email}
                    </p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.totals.count}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(value) => handleStatusChange(order, value)}
                    >
                      <SelectTrigger
                        className="h-8 w-[140px] border-0 bg-transparent px-1 shadow-none"
                        aria-label={`Status for ${order.id}`}
                      >
                        <StatusBadge status={order.status} />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUSES.map((entry) => (
                          <SelectItem key={entry} value={entry}>
                            {entry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatCurrency(order.totals.total)}
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`View order ${order.id}`}
                      onClick={() => setActiveOrderId(order.id)}
                    >
                      <Eye />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(activeOrderId)}
        onOpenChange={(open) => {
          if (!open) setActiveOrderId(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {activeOrder ? (
            <>
              <DialogHeader>
                <DialogTitle>Order {activeOrder.id}</DialogTitle>
                <DialogDescription>
                  Placed {formatDate(activeOrder.createdAt)} by{" "}
                  {activeOrder.customer.name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge status={activeOrder.status} />
                </div>

                <div>
                  <p className="text-sm font-medium">Items</p>
                  <ul className="mt-2 divide-y rounded-xl border">
                    {activeOrder.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 p-2.5"
                      >
                        <div className="size-10 shrink-0 overflow-hidden rounded-md bg-white p-1 ring-1 ring-foreground/10">
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            onError={handleImageError}
                            className="size-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-medium">
                            {item.title.trim()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.quantity} × {formatCurrency(item.price)}
                          </p>
                        </div>
                        <span className="text-sm font-medium tabular-nums">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium">Shipping address</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {activeOrder.shippingAddress.address}
                      <br />
                      {activeOrder.shippingAddress.city},{" "}
                      {activeOrder.shippingAddress.state}{" "}
                      {activeOrder.shippingAddress.zip}
                      <br />
                      {activeOrder.shippingAddress.country}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Payment</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {activeOrder.paymentMethod}
                    </p>
                    <p className="mt-2 text-sm font-medium">Shipping</p>
                    <p className="mt-1 text-sm capitalize text-muted-foreground">
                      {activeOrder.shippingMethod}
                    </p>
                  </div>
                </div>

                <dl className="space-y-1.5 rounded-xl bg-muted/40 p-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="tabular-nums">
                      {formatCurrency(activeOrder.totals.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Shipping</dt>
                    <dd className="tabular-nums">
                      {activeOrder.totals.shipping === 0
                        ? "Free"
                        : formatCurrency(activeOrder.totals.shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Tax</dt>
                    <dd className="tabular-nums">
                      {formatCurrency(activeOrder.totals.tax)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t pt-1.5 font-semibold">
                    <dt>Total</dt>
                    <dd className="tabular-nums">
                      {formatCurrency(activeOrder.totals.total)}
                    </dd>
                  </div>
                </dl>
              </div>

              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Close
                </DialogClose>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
