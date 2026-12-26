import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, db } from "../lib/firebase";
import type { ServiceRequest } from "../lib/types";

const STATUSES = ["Pending", "Scheduled", "Completed", "Cancelled"] as const;

export default function ServiceDesk() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "service_requests"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() } as ServiceRequest)));
    });
    return unsub;
  }, []);

  async function setStatus(req: ServiceRequest, status: (typeof STATUSES)[number]) {
    await updateDoc(doc(db, "service_requests", req.id), { status });
  }

  return (
    <div className="panel">
      <h2>Service Desk ({requests.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Phone</th>
            <th>Product</th>
            <th>Issue</th>
            <th>Preferred Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => (
            <tr key={r.id}>
              <td>{r.customerName}</td>
              <td>{r.phone}</td>
              <td>{r.productName}</td>
              <td>
                {r.issue}
                <br />
                <small>{r.address}</small>
              </td>
              <td>{r.preferredDate}</td>
              <td>
                <select value={r.status} onChange={(e) => setStatus(r, e.target.value as typeof STATUSES[number])}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
          {requests.length === 0 && (
            <tr>
              <td colSpan={6} className="muted">No service requests yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
