import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Clock, CheckCircle, Truck } from "lucide-react";

export default function AdminOrders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedOrderId, setExpandedOrderId] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        // Fetch orders and their items
        const { data, error } = await supabase
            .from("orders")
            .select("*, order_items(*)")
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching orders:", error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const updateStatus = async (orderId, newStatus) => {
        const { error } = await supabase
            .from("orders")
            .update({ status: newStatus })
            .eq("id", orderId);

        if (error) {
            alert("Failed to update status");
            console.error(error);
        } else {
            // Optimistic update locally
            setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
            );
        }
    };

    const toggleExpand = (id) => {
        setExpandedOrderId(expandedOrderId === id ? null : id);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "delivered":
                return "#10b981"; // green
            case "shipped":
                return "#3b82f6"; // blue
            default:
                return "#f59e0b"; // yellow/orange (Pending)
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <button onClick={() => navigate("/admin")} style={styles.backBtn}>
                    <ArrowLeft size={24} />
                </button>
                <h1 style={styles.title}>Customer Orders</h1>
            </div>

            {loading ? (
                <div style={{ textAlign: "center", padding: 40 }}>Loading orders...</div>
            ) : orders.length === 0 ? (
                <div style={styles.emptyState}>
                    <Package size={48} style={{ opacity: 0.3, marginBottom: 10 }} />
                    <p>No orders found.</p>
                </div>
            ) : (
                <div style={styles.list}>
                    {orders.map((order) => (
                        <div key={order.id} style={styles.card}>
                            {/* Order Header */}
                            <div style={styles.cardHeader} onClick={() => toggleExpand(order.id)}>
                                <div>
                                    <h3 style={{ margin: "0 0 5px 0", fontSize: 16 }}>
                                        {order.customer_name}
                                    </h3>
                                    <div style={styles.metaRow}>
                                        <span style={styles.date}>
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </span>
                                        <span style={styles.price}>
                                            ₹{order.total_amount?.toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                </div>
                                <div style={styles.statusBadge(getStatusColor(order.status || "pending"))}>
                                    {order.status || "Pending"}
                                </div>
                            </div>

                            {/* Order Details (Collapsible) */}
                            {expandedOrderId === order.id && (
                                <div style={styles.details}>
                                    <div style={styles.divider} />

                                    {/* Customer Info */}
                                    <div style={styles.section}>
                                        <strong>Contact:</strong> {order.phone} <br />
                                        <strong>Address:</strong> {order.address}
                                    </div>

                                    {/* Items List */}
                                    <div style={styles.itemsList}>
                                        {order.order_items?.map((item, idx) => (
                                            <div key={idx} style={styles.itemRow}>
                                                <span>
                                                    {item.quantity}x {item.product_name}
                                                </span>
                                                <span>₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Actions */}
                                    <div style={styles.actions}>
                                        <p style={{ marginBottom: 5, fontSize: 12, color: '#64748b' }}>Update Status:</p>
                                        <div style={{ display: 'flex', gap: 10 }}>
                                            <button
                                                onClick={() => updateStatus(order.id, 'Shipped')}
                                                style={{ ...styles.actionBtn, background: '#e0f2fe', color: '#0284c7' }}
                                            >
                                                <Truck size={16} style={{ marginRight: 5 }} /> Mark Shipped
                                            </button>
                                            <button
                                                onClick={() => updateStatus(order.id, 'Delivered')}
                                                style={{ ...styles.actionBtn, background: '#dcfce7', color: '#16a34a' }}
                                            >
                                                <CheckCircle size={16} style={{ marginRight: 5 }} /> Mark Delivered
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    page: {
        padding: 20,
        background: "#f8fafc",
        minHeight: "100vh",
        fontFamily: '"Inter", sans-serif',
    },
    header: {
        display: "flex",
        alignItems: "center",
        gap: 15,
        marginBottom: 20,
    },
    backBtn: {
        background: "white",
        border: "1px solid #e2e8f0",
        borderRadius: "50%",
        width: 40,
        height: 40,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    title: { fontSize: 22, fontWeight: "800", margin: 0, color: "#1e293b" },
    emptyState: {
        textAlign: "center",
        color: "#94a3b8",
        marginTop: 50,
    },
    list: {
        display: "flex",
        flexDirection: "column",
        gap: 15,
    },
    card: {
        background: "white",
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 2px 5px rgba(0,0,0,0.03)",
        border: "1px solid #f1f5f9",
    },
    cardHeader: {
        padding: 20,
        cursor: "pointer",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    metaRow: {
        display: "flex",
        gap: 15,
        fontSize: 13,
        color: "#64748b",
    },
    price: { fontWeight: "bold", color: "#1e293b" },
    statusBadge: (color) => ({
        background: color,
        color: "white",
        padding: "4px 12px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: "600",
        textTransform: "capitalize",
        opacity: 0.9,
    }),
    details: {
        background: "#f8fafc",
        padding: "0 20px 20px",
    },
    divider: { height: 1, background: "#e2e8f0", marginBottom: 15 },
    section: { fontSize: 13, color: "#475569", marginBottom: 15, lineHeight: 1.5 },
    itemsList: { marginBottom: 15 },
    itemRow: {
        display: "flex",
        justifyContent: "space-between",
        fontSize: 13,
        marginBottom: 5,
        color: "#334155",
    },
    actions: { background: "white", padding: 15, borderRadius: 12, border: "1px solid #e2e8f0" },
    actionBtn: {
        border: "none",
        padding: "8px 12px",
        borderRadius: 8,
        fontSize: 12,
        fontWeight: "bold",
        cursor: "pointer",
        display: 'flex',
        alignItems: 'center'
    }
};
