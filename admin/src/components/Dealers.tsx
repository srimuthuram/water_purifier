import { useEffect, useState } from "react";
import {
  collection, query, where, onSnapshot, doc, updateDoc, db,
} from "../lib/firebase";
import type { UserProfile, DealerStatus } from "../lib/types";

export default function Dealers() {
  const [dealers, setDealers] = useState<UserProfile[]>([]);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "Dealer"));
    const unsub = onSnapshot(q, (snap) => {
      setDealers(snap.docs.map((d) => ({ uid: d.id, ...d.data() } as UserProfile)));
    });
    return unsub;
  }, []);

  async function setStatus(dealer: UserProfile, status: DealerStatus) {
    await updateDoc(doc(db, "users", dealer.uid), { dealerStatus: status });
  }

  return (
    <div className="panel">
      <h2>Dealers ({dealers.length})</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Business</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {dealers.map((d) => (
            <tr key={d.uid}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.phone || "—"}</td>
              <td>{(d as any).businessName || "—"}</td>
              <td>
                <span className={`badge badge-${(d.dealerStatus || "Pending").toLowerCase()}`}>
                  {d.dealerStatus || "Pending"}
                </span>
              </td>
              <td>
                <button className="btn-ok" onClick={() => setStatus(d, "Approved")}>
                  Approve
                </button>{" "}
                <button className="btn-danger" onClick={() => setStatus(d, "Rejected")}>
                  Reject
                </button>
              </td>
            </tr>
          ))}
          {dealers.length === 0 && (
            <tr>
              <td colSpan={6} className="muted">No dealer accounts yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
