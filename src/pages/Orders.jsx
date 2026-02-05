// src/Orders.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import {
  ArrowLeft,
  Package,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import BottomNav from "../components/BottomNav";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const navigate = useNavigate();
  const onBack = () => navigate(-1);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null); // To toggle details

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Fetch Orders + The Items inside them
    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        order_items (
          product_name,
          quantity,
          price
        )
      `,
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setOrders(data);
    setLoading(false);
  }

  const toggleOrder = (id) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  const getStatusColor = (status) => {
    if (status === "Delivered") return "#10b981"; // Green
    if (status === "Shipped") return "#3b82f6"; // Blue
    return "#f59e0b"; // Amber (Pending)
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={onBack} style={styles.backBtn}>
          <ArrowLeft size={24} color="#1e293b" />
        </button>
        <h2 style={styles.title}>My Orders</h2>
      </div>

      {loading ? (
        <p style={{ textAlign: "center", marginTop: 50 }}>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div style={styles.emptyState}>
          <Package size={64} color="#cbd5e1" />
          <p>No orders yet</p>
        </div>
      ) : (
        <div style={styles.list}>
          {orders.map((order) => (
            <div key={order.id} style={styles.card}>
              {/* Order Summary Row */}
              <div
                style={styles.cardHeader}
                onClick={() => toggleOrder(order.id)}
              >
                <div>
                  <div style={styles.orderId}>Order #{order.id}</div>
                  <div style={styles.date}>
                    {new Date(order.created_at).toLocaleDateString()} •{" "}
                    {new Date(order.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      ...styles.statusBadge,
                      background: getStatusColor(order.status),
                    }}
                  >
                    {order.status}
                  </div>
                  <div style={styles.totalPrice}>₹{order.total_amount}</div>
                </div>
              </div>

              {/* Expanded Details (Items) */}
              {expandedOrder === order.id && (
                <div style={styles.details}>
                  <div style={styles.divider}></div>
                  {order.order_items.map((item, index) => (
                    <div key={index} style={styles.itemRow}>
                      <span>
                        {item.quantity}x {item.product_name}
                      </span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div style={styles.divider}></div>
                  <div style={styles.addressBox}>
                    <strong>Delivery To:</strong>
                    <br />
                    {order.customer_name}
                    <br />
                    {order.address}
                    <br />
                    Phone: {order.phone}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <div style={{ height: 80 }}></div>
      <BottomNav />
    </div>
  );
}

const styles = {
  page: {
    background: "#f8fafc",
    minHeight: "100vh",
    paddingBottom: 20,
    fontFamily: '"Inter", sans-serif',
  },
  header: {
    background: "white",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: 15,
    position: "sticky",
    top: 0,
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    zIndex: 10,
  },
  backBtn: { background: "none", border: "none", cursor: "pointer" },
  title: { margin: 0, fontSize: 20 },
  list: { padding: 20 },
  card: {
    background: "white",
    borderRadius: 12,
    marginBottom: 15,
    boxShadow: "0 2px 5px rgba(0,0,0,0.03)",
    overflow: "hidden",
  },
  cardHeader: {
    padding: 15,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    cursor: "pointer",
  },
  orderId: { fontWeight: "bold", color: "#334155" },
  date: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  statusBadge: {
    fontSize: 10,
    color: "white",
    padding: "3px 8px",
    borderRadius: 10,
    display: "inline-block",
    marginBottom: 4,
  },
  totalPrice: { fontWeight: "bold", fontSize: 16 },
  details: { background: "#f8fafc", padding: 15 },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 14,
    marginBottom: 5,
    color: "#475569",
  },
  divider: { height: 1, background: "#e2e8f0", margin: "10px 0" },
  addressBox: { fontSize: 12, color: "#64748b", lineHeight: 1.5 },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginTop: 100,
    color: "#94a3b8",
  },
};
