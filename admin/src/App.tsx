import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./lib/firebase";
import Login from "./components/Login";
import Orders from "./components/Orders";
import Dealers from "./components/Dealers";
import ServiceDesk from "./components/ServiceDesk";
import "./App.css";

type Tab = "orders" | "dealers" | "service";

export default function App() {
  const [user, setUser] = useState(auth.currentUser);
  const [tab, setTab] = useState<Tab>("orders");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
    return unsub;
  }, []);

  if (!ready) return <div className="center">Loading...</div>;
  if (!user) return <Login onLogin={() => setUser(auth.currentUser)} />;

  return (
    <div className="app">
      <header className="topbar">
        <h1>WaterPure Admin</h1>
        <nav>
          <button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>
            Orders
          </button>
          <button className={tab === "dealers" ? "active" : ""} onClick={() => setTab("dealers")}>
            Dealers
          </button>
          <button className={tab === "service" ? "active" : ""} onClick={() => setTab("service")}>
            Service Desk
          </button>
          <button onClick={() => signOut(auth)}>Logout</button>
        </nav>
      </header>
      <main>
        {tab === "orders" && <Orders />}
        {tab === "dealers" && <Dealers />}
        {tab === "service" && <ServiceDesk />}
      </main>
    </div>
  );
}
