import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, Search, PlusCircle } from "lucide-react";

export default function ManageInventory() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) console.error(error);
        else setProducts(data || []);
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) {
            alert("Failed to delete product");
        } else {
            setProducts(products.filter((p) => p.id !== id));
        }
    };

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button onClick={() => navigate("/admin")} style={styles.backBtn}>
                        <ArrowLeft size={24} />
                    </button>
                    <h1 style={styles.title}>Inventory</h1>
                </div>
                <button onClick={() => navigate("/admin/products/add")} style={styles.addBtn}>
                    <PlusCircle size={20} /> Add New
                </button>
            </div>

            <div style={styles.searchBar}>
                <Search size={20} color="#94a3b8" />
                <input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={styles.searchInput}
                />
            </div>

            {loading ? (
                <div style={{ textAlign: "center", padding: 40 }}>Loading...</div>
            ) : (
                <div style={styles.list}>
                    {filteredProducts.map((item) => (
                        <div key={item.id} style={styles.item}>
                            <img src={item.image_url} style={styles.img} />
                            <div style={styles.info}>
                                <h4 style={styles.name}>{item.name}</h4>
                                <div style={styles.price}>₹{item.price}</div>
                            </div>
                            <div style={styles.actions}>
                                <button
                                    onClick={() => navigate(`/admin/products/edit/${item.id}`)}
                                    style={styles.iconBtn}
                                >
                                    <Edit size={18} color="#3b82f6" />
                                </button>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    style={styles.iconBtn}
                                >
                                    <Trash2 size={18} color="#ef4444" />
                                </button>
                            </div>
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
        justifyContent: "space-between",
        alignItems: "center",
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
    title: { fontSize: 22, fontWeight: "800", margin: 0 },
    addBtn: {
        background: "#1e293b",
        color: "white",
        border: "none",
        padding: "8px 16px",
        borderRadius: 8,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontWeight: "600",
    },
    searchBar: {
        background: "white",
        padding: 12,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 20,
        border: "1px solid #e2e8f0",
    },
    searchInput: { border: "none", width: "100%", outline: "none", fontSize: 15 },
    list: { display: "flex", flexDirection: "column", gap: 10 },
    item: {
        background: "white",
        padding: 10,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        gap: 15,
        border: "1px solid #f1f5f9",
    },
    img: { width: 50, height: 50, borderRadius: 8, objectFit: "cover", background: "#f1f5f9" },
    info: { flex: 1 },
    name: { margin: "0 0 4px 0", fontSize: 14, color: "#1e293b" },
    price: { fontSize: 13, color: "#64748b", fontWeight: "bold" },
    actions: { display: "flex", gap: 8 },
    iconBtn: {
        background: "#f8fafc",
        border: "none",
        width: 36,
        height: 36,
        borderRadius: 8,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
};
