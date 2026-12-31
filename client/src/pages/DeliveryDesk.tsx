import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useState } from "react";
import { Truck, RefreshCw } from "lucide-react";

export default function DeliveryDesk() {
  const utils = trpc.useUtils();
  const queue = trpc.delivery.queue.useQuery(undefined, { refetchInterval: 10000 });
  const [riderNames, setRiderNames] = useState<Record<number,string>>({});
  const [riderPhones, setRiderPhones] = useState<Record<number,string>>({});
  const assign = trpc.delivery.assignRider.useMutation({
    onSuccess: () => { toast.success("Rider assigned; order is out for delivery."); utils.delivery.queue.invalidate(); },
    onError: error => toast.error(error.message),
  });
  return <DashboardLayout><main className="mx-auto max-w-6xl">
    <p className="eyebrow text-[#8b7560]">QRServe operations</p>
    <div className="mt-3 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-5xl text-[#201d19]">Shared delivery desk</h1><p className="mt-2 text-sm text-[#756b60]">Ready orders from every connected restaurant · refreshes every 10 seconds</p></div><Button variant="outline" onClick={() => queue.refetch()}><RefreshCw className="mr-2 h-4 w-4"/>Refresh queue</Button></div>
    {queue.isLoading ? <p className="mt-8">Loading delivery queue…</p> : !queue.data?.length ? <section className="mt-8 rounded-3xl border border-dashed border-[#d8cec2] bg-[#fbf9f5] p-10 text-center"><Truck className="mx-auto h-8 w-8 text-[#a48e75]"/><h2 className="mt-4 font-display text-3xl">No ready deliveries</h2><p className="mt-2 text-sm text-[#756b60]">Orders marked ready by restaurants will appear here.</p></section> : <div className="mt-8 grid gap-4 lg:grid-cols-2">{queue.data.map(order => <article key={order.id} className="rounded-3xl border border-[#e2dad0] bg-[#fbf9f5] p-6"><p className="text-xs font-bold uppercase tracking-widest text-[#ed5739]">Order {order.publicId}</p><h2 className="mt-2 font-display text-2xl">{order.restaurantName}</h2><p className="mt-2 text-sm font-semibold">{order.customerName} · {order.phone}</p><p className="mt-1 text-sm leading-6 text-[#756b60]">{order.deliveryAddress}</p><div className="mt-5 grid gap-2"><input value={riderNames[order.id] ?? ""} onChange={event => setRiderNames(current => ({...current,[order.id]:event.target.value}))} placeholder="Shared-pool rider name" className="h-11 rounded-xl border border-[#d8cec2] bg-white px-3 text-sm"/><input value={riderPhones[order.id] ?? ""} onChange={event => setRiderPhones(current => ({...current,[order.id]:event.target.value}))} placeholder="Rider contact number" inputMode="tel" className="h-11 rounded-xl border border-[#d8cec2] bg-white px-3 text-sm"/><Button disabled={assign.isPending || (riderNames[order.id] ?? "").trim().length < 2 || (riderPhones[order.id] ?? "").trim().length < 8} onClick={() => assign.mutate({id:order.id,riderName:riderNames[order.id].trim(),riderPhone:riderPhones[order.id].trim()})} className="mt-1 rounded-xl bg-[#201d19] text-white">Assign shared-pool rider</Button></div></article>)}</div>}
  </main></DashboardLayout>;
}
