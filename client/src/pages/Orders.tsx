import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useRoute } from "wouter";
import { toast } from "sonner";
import { PackageCheck, RefreshCw } from "lucide-react";

const money = (value: number) => "₹" + value.toFixed(2).replace(/\\.00$/, "");
const nextStatus = (status: string) => status === "PLACED" ? "ACCEPTED" : status === "ACCEPTED" ? "PREPARING" : status === "PREPARING" ? "READY" : status === "OUT_FOR_DELIVERY" ? "DELIVERED" : null;

export default function Orders() {
  const [, params] = useRoute("/app/orders/:id");
  const restaurantId = Number(params?.id);
  const utils = trpc.useUtils();
  const orders = trpc.orders.list.useQuery({ restaurantId }, { enabled: Number.isInteger(restaurantId) && restaurantId > 0, refetchInterval: 10000 });
  const update = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success("Order status updated."); utils.orders.list.invalidate({ restaurantId }); },
    onError: error => toast.error(error.message),
  });
  return <DashboardLayout><main className="mx-auto max-w-6xl">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-[#8b7560]">Restaurant operations</p><h1 className="mt-3 font-display text-5xl text-[#201d19]">Incoming orders</h1><p className="mt-2 text-sm text-[#756b60]">Live refresh every 10 seconds · Shared QRServe delivery network</p></div><Button variant="outline" onClick={() => orders.refetch()}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>
    {orders.isLoading ? <p className="mt-8">Loading orders…</p> : !orders.data?.length ? <section className="mt-8 rounded-3xl border border-dashed border-[#d8cec2] bg-[#fbf9f5] p-10 text-center"><PackageCheck className="mx-auto h-8 w-8 text-[#a48e75]"/><h2 className="mt-4 font-display text-3xl">No orders yet</h2><p className="mt-2 text-sm text-[#756b60]">New guest checkouts will appear here.</p></section> : <div className="mt-8 space-y-4">{orders.data.map(order => <article key={order.id} className="rounded-3xl border border-[#e2dad0] bg-[#fbf9f5] p-5 sm:p-7"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#8b7560]">Order {order.publicId}</p><h2 className="mt-2 font-display text-2xl">{order.customerName}</h2><p className="mt-1 text-sm text-[#756b60]">{order.phone} · {order.deliveryType === "DELIVERY" ? "Delivery" : "Takeaway"}</p><p className="mt-1 text-sm text-[#756b60]">{order.deliveryAddress}</p></div><div className="text-right"><p className="font-display text-2xl">{money(order.total)}</p><p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#ed5739]">{order.status.replaceAll("_"," ")}</p></div></div><div className="mt-4 border-t border-[#e6ddd3] pt-4">{order.items.map(item => <div key={item.id} className="flex justify-between py-1 text-sm"><span>{item.quantity} × {item.itemName}</span><span>{money(Number(item.unitPrice) * item.quantity)}</span></div>)}</div>{order.deliveryType === "DELIVERY" && order.status === "READY" && <p className="mt-3 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#8a4935]">Ready for pickup by the shared QRServe rider pool. Dispatch assigns a rider.</p>}{nextStatus(order.status) && <Button disabled={update.isPending} onClick={() => update.mutate({ id: order.id, status: nextStatus(order.status)! })} className="mt-4 rounded-xl bg-[#201d19] text-white">Mark {nextStatus(order.status)?.replaceAll("_"," ").toLowerCase()}</Button>}</article>)}</div>}
  </main></DashboardLayout>;
}
