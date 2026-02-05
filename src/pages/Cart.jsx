import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabaseClient';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';

export default function Cart() {
    const { cart, removeFromCart, clearCart } = useCart();
    const navigate = useNavigate();

    const [checkoutView, setCheckoutView] = useState(false);
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [fullName, setFullName] = useState("");
    const [placingOrder, setPlacingOrder] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user && user.user_metadata) {
                if (user.user_metadata.full_name) setFullName(user.user_metadata.full_name);
                if (user.user_metadata.phone) setPhone(user.user_metadata.phone);
                if (user.user_metadata.address) setAddress(user.user_metadata.address);
            }
        };
        fetchProfile();
    }, []);

    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (!address || !phone || !fullName) return alert("Please fill all details");

        setPlacingOrder(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not logged in");

            const { data: orderData, error: orderError } = await supabase
                .from("orders")
                .insert([{
                    user_id: user.id,
                    total_amount: cartTotal,
                    customer_name: fullName,
                    phone,
                    address,
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            const itemsToInsert = cart.map((item) => ({
                order_id: orderData.id,
                product_id: item.id,
                product_name: item.name,
                quantity: item.qty,
                price: item.price,
            }));

            const { error: itemsError } = await supabase.from("order_items").insert(itemsToInsert);
            if (itemsError) throw itemsError;

            alert("Order Placed Successfully!");
            clearCart();
            navigate('/'); // Go home
        } catch (error) {
            alert("Error: " + error.message);
        } finally {
            setPlacingOrder(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.cartContainer}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 20 }}>
                    {checkoutView && (
                        <button onClick={() => setCheckoutView(false)} style={styles.backBtn}>
                            ← Back
                        </button>
                    )}
                    <h2 style={{ fontSize: 24, margin: 0 }}>
                        {checkoutView ? "Checkout" : `Your Cart (${cart.length})`}
                    </h2>
                </div>

                {cart.length === 0 ? (
                    <div style={styles.emptyState}>
                        <ShoppingCart size={48} style={{ marginBottom: 10, opacity: 0.5 }} />
                        <p>Cart is empty</p>
                        <button onClick={() => navigate('/')} style={styles.linkBtn}>Go Shopping</button>
                    </div>
                ) : checkoutView ? (
                    <form onSubmit={handlePlaceOrder} style={styles.checkoutForm}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Full Name</label>
                            <input required style={styles.input} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your name" />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Phone Number</label>
                            <input required style={styles.input} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Delivery Address</label>
                            <textarea required style={{ ...styles.input, height: 80 }} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no, Street, City, Pincode" />
                        </div>
                        <div style={styles.cartSummary}>
                            <div style={styles.row}>
                                <span>Total to Pay</span>
                                <span style={{ fontWeight: "bold", fontSize: 20 }}>₹{cartTotal.toLocaleString("en-IN")}</span>
                            </div>
                            <button disabled={placingOrder} style={styles.checkoutBtn}>
                                {placingOrder ? "Placing Order..." : "Confirm Order"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div>
                        {cart.map((item) => (
                            <div key={item.id} style={styles.cartItem}>
                                <div style={styles.imgBox}>
                                    <img src={item.image_url} style={styles.img} />
                                </div>
                                <div style={{ flex: 1, paddingLeft: 15 }}>
                                    <h4 style={{ margin: "0 0 5px 0" }}>{item.name}</h4>
                                    <span style={{ fontSize: 13, color: "#64748b" }}>₹{item.price} x {item.qty}</span>
                                </div>
                                <div style={{ fontWeight: "bold", fontSize: 16 }}>
                                    ₹{(item.price * item.qty).toLocaleString("en-IN")}
                                </div>
                                <button onClick={() => removeFromCart(item.id)} style={styles.trashBtn}>
                                    <Trash2 size={18} color="#ef4444" />
                                </button>
                            </div>
                        ))}
                        <div style={styles.cartSummary}>
                            <div style={styles.row}>
                                <span>Total Amount</span>
                                <span style={{ fontWeight: "bold", fontSize: 20 }}>₹{cartTotal.toLocaleString("en-IN")}</span>
                            </div>
                            <button style={styles.checkoutBtn} onClick={() => setCheckoutView(true)}>
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                )}
            </div>
            <div style={{ height: 80 }}></div>
            <BottomNav />
        </div>
    );
}

const styles = {
    page: { background: "#f8fafc", minHeight: "100vh", fontFamily: '"Inter", sans-serif' },
    cartContainer: { paddingTop: "40px", paddingLeft: "20px", paddingRight: "20px", paddingBottom: "20px" },
    cartItem: { display: "flex", alignItems: "center", background: "white", padding: 12, marginBottom: 15, borderRadius: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.03)" },
    trashBtn: { background: "#fee2e2", borderRadius: 8, border: "none", padding: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
    cartSummary: { marginTop: 30, background: "white", padding: 25, borderRadius: 20, boxShadow: "0 4px 15px rgba(0,0,0,0.05)" },
    checkoutBtn: { width: "100%", background: "#1e293b", color: "white", padding: 16, borderRadius: 14, border: "none", marginTop: 20, fontWeight: "bold", fontSize: 16, cursor: "pointer" },
    linkBtn: { background: "none", border: "none", color: "#ef4444", fontWeight: "bold", cursor: "pointer", textDecoration: "underline" },
    checkoutForm: { background: "white", padding: 20, borderRadius: 16 },
    formGroup: { marginBottom: 15 },
    label: { display: "block", marginBottom: 8, fontWeight: "600", fontSize: 14, color: "#334155" },
    input: { width: "100%", padding: "12px", borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 15, outline: "none" },
    backBtn: { background: "none", border: "none", marginRight: 10, cursor: "pointer" },
    emptyState: { textAlign: "center", marginTop: 100, color: "#94a3b8" },
    row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    imgBox: { width: 60, height: 60, background: "#f1f5f9", borderRadius: 12, overflow: "hidden" },
    img: { width: "100%", height: "100%", objectFit: "cover" }
};
