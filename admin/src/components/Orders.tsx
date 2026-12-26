import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, db } from "../lib/firebase";
import type { Order, OrderStatus } from "../lib/types";

const STATUSES: OrderStatus[] = ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"];

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order)));
    });
    return unsub;
  }, []);

  async function setStatus(order: Order, status: OrderStatus) {
    await updateDoc(doc(db, "orders", order.id), { orderStatus: status });
  }

  return (
    <div className="panel">
      <h2>Orders ({orders.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Role</th>
            <th>Items</th>
            <th>Total (₹)</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.id.slice(0, 8)}</td>
              <td>
                {o.customerName}
                <br />
                <small>{o.customerPhone}</small>
              </td>
              <td>{o.role}</td>
              <td>
                {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                <br />
                <small>{o.address}</small>
              </td>
              <td>₹{o.total}</td>
              <td>
                {o.paymentMethod}
                <br />
                <small className={o.paymentStatus === "Paid" ? "ok" : "error"}>
                  {o.paymentStatus}
                </small>
              </td>
              <td>
                <select
                  value={o.orderStatus}
                  onChange={(e) => setStatus(o, e.target.value as OrderStatus)}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td>
                {o.createdAt &&
                  new Date(
                    (o.createdAt as { toDate: () => Date }).toDate?.() ?? o.createdAt
                  ).toLocaleString()}
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={8} className="muted">No orders yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
