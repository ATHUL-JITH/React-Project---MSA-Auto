import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useCart } from "../context/CartContext";
import BottomNav from "../components/BottomNav";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Wishlist() {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [wishlistIds, setWishlistIds] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWishlistAndProducts();
    }, []);

    const fetchWishlistAndProducts = async () => {
        setLoading(true);
        // 1. Get User Wishlist from Metadata
        const { data: { user } } = await supabase.auth.getUser();
        const ids = user?.user_metadata?.wishlist || [];
        setWishlistIds(ids);

        if (ids.length > 0) {
            // 2. Fetch Products matching IDs
            const { data } = await supabase
                .from("products")
                .select("*")
                .in("id", ids);
            setProducts(data || []);
        } else {
            setProducts([]);
        }
        setLoading(false);
    };

    const removeFromWishlist = async (id) => {
        const newIds = wishlistIds.filter(wid => wid !== id);
        setWishlistIds(newIds);
        setProducts(products.filter(p => p.id !== id));

        // Update Supabase
        await supabase.auth.updateUser({
            data: { wishlist: newIds }
        });
    };

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <h1 style={styles.title}>My Wishlist</h1>
                <p style={{ color: "#fff", opacity: 0.8 }}>{products.length} Items saved</p>
            </div>

            <div style={styles.content}>
                {loading ? (
                    <div style={{ textAlign: "center", marginTop: 50 }}>Loading...</div>
                ) : products.length === 0 ? (
                    <div style={styles.empty}>
                        <Heart size={48} color="#cbd5e1" style={{ marginBottom: 15 }} />
                        <h3>Your wishlist is empty</h3>
                        <p>Save items you love for later.</p>
                        <button onClick={() => navigate("/")} style={styles.shopBtn}>
                            Explore Products
                        </button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {products.map(item => (
                            <div key={item.id} style={styles.card}>
                                <div style={styles.imgContainer}>
                                    <img src={item.image_url} style={styles.img} />
                                    <button onClick={() => removeFromWishlist(item.id)} style={styles.removeBtn}>
                                        <Heart size={18} fill="#ef4444" color="#ef4444" />
                                    </button>
                                </div>
                                <div style={styles.info}>
                                    <h4 style={styles.name}>{item.name}</h4>
                                    <p style={styles.price}>₹{item.price}</p>
                                    <button
                                        onClick={() => { addToCart(item, 1); alert("Added to cart"); }}
                                        style={styles.cartBtn}
                                    >
                                        Move to Cart <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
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
    header: {
        background: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
        padding: "40px 20px 30px",
        color: "white",
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        boxShadow: "0 4px 15px rgba(219, 39, 119, 0.3)"
    },
    title: { margin: 0, fontSize: 28, fontWeight: "800" },
    content: { padding: 20 },
    empty: { textAlign: "center", marginTop: 60, color: "#64748b" },
    shopBtn: { marginTop: 20, padding: "12px 24px", background: "#1e293b", color: "white", borderRadius: 12, border: "none", fontSize: 15, fontWeight: "bold", cursor: "pointer" },
    grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 },
    card: { background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 10px rgba(0,0,0,0.03)" },
    imgContainer: { height: 140, background: "#f1f5f9", position: "relative", display: "flex", justifyContent: "center", alignItems: "center", padding: "10px" },
    img: { width: "100%", height: "100%", objectFit: "contain" },
    removeBtn: { position: "absolute", top: 10, right: 10, background: "white", borderRadius: "50%", width: 32, height: 32, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.1)" },
    info: { padding: 12 },
    name: { fontSize: 14, margin: "0 0 5px 0", color: "#334155", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
    price: { fontSize: 16, fontWeight: "bold", color: "#1e293b", marginBottom: 10 },
    cartBtn: { width: "100%", padding: "8px", background: "#f1f5f9", border: "none", borderRadius: 8, fontSize: 12, fontWeight: "600", color: "#334155", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 },
};
