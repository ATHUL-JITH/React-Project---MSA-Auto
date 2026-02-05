import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useCart } from "../context/CartContext";
import BottomNav from "../components/BottomNav";
import {
  ShoppingCart,
  Search,
  X,
  Plus,
  Minus,
  CarFront, // New Icon for Garage
  Filter,
  LogOut,
  Heart,
} from "lucide-react";

// Simple list of cars for the filter
const POPULAR_CARS = [
  "All Cars",
  "Honda City",
  "Suzuki Swift",
  "Toyota Innova",
  "Hyundai Creta",
];

export default function Home({ session }) {
  // --- STATE ---
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  // Filters
  const [selectedCat, setSelectedCat] = useState(null);
  const [searchQuery, setSearchQuery] = useState(""); // Search State
  const [myGarage, setMyGarage] = useState("All Cars"); // Garage Filter State

  // Cart Context
  const { cart, addToCart: contextAddToCart } = useCart();

  // Popup State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Wishlist State
  const [wishlistIds, setWishlistIds] = useState([]);

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchData = async () => {
      // Fetch Categories
      const { data: catData } = await supabase.from("categories").select("*");
      setCategories(catData || []);
      if (catData?.[0]) setSelectedCat(catData[0].id);

      // Fetch products
      const { data: prodData } = await supabase.from("products").select("*");
      setProducts(prodData || []);

      // Fetch User Wishlist
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.user_metadata?.wishlist) {
        setWishlistIds(user.user_metadata.wishlist);
      }
    };
    fetchData();
  }, []);

  const toggleWishlist = async (e, product) => {
    e.stopPropagation(); // Prevent opening popup
    const isSaved = wishlistIds.includes(product.id);
    let newIds;
    if (isSaved) {
      newIds = wishlistIds.filter(id => id !== product.id);
    } else {
      newIds = [...wishlistIds, product.id];
    }
    setWishlistIds(newIds);

    // Save to Supabase
    await supabase.auth.updateUser({
      data: { wishlist: newIds }
    });
  };

  // --- ACTIONS (Popup, Cart) ---
  const openPopup = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };
  const closePopup = () => {
    setSelectedProduct(null);
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    contextAddToCart(selectedProduct, quantity);
    closePopup();
  };

  // --- SMART FILTERING LOGIC ---
  const filteredProducts = products.filter((p) => {
    // 1. Category Filter
    const matchesCategory = p.category_id === selectedCat;

    // 2. Search Filter (Name check)
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    // 3. Garage Filter (Compatibility Check)
    const matchesCar =
      myGarage === "All Cars" ||
      (p.compatible_cars && p.compatible_cars.includes(myGarage)) ||
      !p.compatible_cars ||
      p.compatible_cars.length === 0; // Universal parts fit all

    return matchesCategory && matchesSearch && matchesCar;
  });

  return (
    <div style={styles.page}>
      {/* 1. HOME HEADER (With Filters) */}
      <div style={styles.appBar}>
        <div style={styles.appBarContent}>
          <h1 style={styles.appTitle}>MSA Auto</h1>
          <button
            onClick={() => supabase.auth.signOut()}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white' }}
          >
            <LogOut size={24} />
          </button>
        </div>

        {/* Search & Garage Filter Area */}
        <div style={styles.searchContainer}>
          {/* Search Input */}
          <div style={styles.searchBar}>
            <Search size={20} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search (e.g. Brake Pad)"
              style={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* My Garage Dropdown */}
          <div style={styles.garageBar}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "white",
              }}
            >
              <CarFront size={18} />
              <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.9 }}>
                MY GARAGE:
              </span>
            </div>
            <select
              value={myGarage}
              onChange={(e) => setMyGarage(e.target.value)}
              style={styles.carSelect}
            >
              {POPULAR_CARS.map((car) => (
                <option key={car} value={car} style={{ color: "black" }}>
                  {car}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. BODY CONTENT */}
      <div style={styles.body}>
        {/* Categories */}
        <div className="no-scrollbar" style={styles.categoryContainer}>
          <div style={styles.categoryRow}>
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                style={{
                  ...styles.categoryChip,
                  background: selectedCat === cat.id ? "#ef4444" : "white",
                  color: selectedCat === cat.id ? "white" : "#64748b",
                  border:
                    selectedCat === cat.id ? "none" : "1px solid #e2e8f0",
                }}
              >
                <span>{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Status Text */}
        <div
          style={{
            padding: "0 20px 10px",
            fontSize: 13,
            color: "#64748b",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>
            Showing results for <strong>{myGarage}</strong>
          </span>
          <span>{filteredProducts.length} items</span>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div
            style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}
          >
            <Filter size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
            <p>No parts found for {myGarage}</p>
            <button
              onClick={() => {
                setMyGarage("All Cars");
                setSearchQuery("");
              }}
              style={styles.linkBtn}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {filteredProducts.map((item) => (
              <div
                key={item.id}
                style={styles.card}
                onClick={() => openPopup(item)}
              >
                <div style={styles.imageBox}>
                  {/* Wishlist Heart */}
                  <button
                    onClick={(e) => toggleWishlist(e, item)}
                    style={styles.heartBtn}
                  >
                    <Heart
                      size={18}
                      color={wishlistIds.includes(item.id) ? "#ec4899" : "#cbd5e1"}
                      fill={wishlistIds.includes(item.id) ? "#ec4899" : "none"}
                    />
                  </button>

                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      style={styles.img}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://placehold.co/150x150?text=No+Image";
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 40 }}>⚙️</span>
                  )}
                </div>
                <div style={styles.details}>
                  <h3 style={styles.name}>{item.name}</h3>
                  {/* Show Compatibility Badge if filtering */}
                  {myGarage !== "All Cars" && (
                    <div style={styles.fitBadge}>Fits {myGarage}</div>
                  )}
                  <div style={styles.row}>
                    <span style={styles.price}>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </span>
                    <button style={styles.addBtn}>
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ height: 100 }}></div>
      </div>

      {/* 3. PRODUCT POPUP */}
      {selectedProduct && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <button onClick={closePopup} style={styles.closeBtn}>
              <X size={20} />
            </button>
            <div style={styles.modalImgContainer}>
              <img
                src={selectedProduct.image_url}
                style={{ height: "100%", objectFit: "contain" }}
              />
            </div>
            <h2 style={styles.modalTitle}>{selectedProduct.name}</h2>
            <p style={styles.modalPrice}>
              ₹{Number(selectedProduct.price).toLocaleString("en-IN")}
            </p>

            {/* Show compatibility in Popup too */}
            {selectedProduct.compatible_cars &&
              selectedProduct.compatible_cars.length > 0 && (
                <div
                  style={{ margin: "10px 0", fontSize: 13, color: "#64748b" }}
                >
                  <strong>Fits:</strong>{" "}
                  {selectedProduct.compatible_cars.join(", ")}
                </div>
              )}

            <div style={styles.qtyRow}>
              <span>Quantity</span>
              <div style={styles.qtyControl}>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={styles.qtyBtn}
                >
                  <Minus size={16} />
                </button>
                <span
                  style={{ width: 30, textAlign: "center", fontWeight: "bold" }}
                >
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  style={styles.qtyBtn}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <button onClick={handleAddToCart} style={styles.addToCartBtn}>
              Add to Cart - ₹
              {(selectedProduct.price * quantity).toLocaleString("en-IN")}
            </button>
          </div>
        </div>
      )}

      {/* 4. BOTTOM NAV */}
      <BottomNav />
    </div>
  );
}

const styles = {
  page: {
    background: "#f8fafc",
    minHeight: "100vh",
    fontFamily: '"Inter", sans-serif',
  },

  // --- HEADER WITH FILTERS ---
  appBar: {
    background: "linear-gradient(90deg, #ef4444 0%, #b91c1c 100%)",
    paddingTop: "50px",
    paddingBottom: "15px",
    borderBottomLeftRadius: "24px",
    borderBottomRightRadius: "24px",
    position: "sticky",
    top: 0,
    zIndex: 40,
    boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
  },
  appBarContent: {
    padding: "0 20px 10px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appTitle: {
    color: "white",
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    letterSpacing: "0.5px",
  },
  searchContainer: { padding: "0 20px" },
  searchBar: {
    background: "white",
    borderRadius: "12px",
    padding: "10px 12px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
    marginBottom: 12,
  },
  searchInput: {
    border: "none",
    background: "transparent",
    outline: "none",
    width: "100%",
    fontSize: "14px",
  },

  // Garage Filter Styles
  garageBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 5px",
  },
  carSelect: {
    background: "rgba(255,255,255,0.2)",
    border: "none",
    color: "white",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "bold",
    outline: "none",
    cursor: "pointer",
    backdropFilter: "blur(5px)",
  },

  // --- STANDARD STYLES ---
  categoryContainer: {
    overflowX: "auto",
    padding: "20px",
  },
  categoryRow: {
    display: "flex",
    gap: "12px",
  },
  categoryChip: {
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "15px",
    padding: "20px",
  },
  card: {
    background: "white",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 4px 10px rgba(0,0,0,0.03)",
    cursor: "pointer",
    transition: "transform 0.1s",
  },
  imageBox: {
    height: "140px",
    background: "#f1f5f9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative", // Needed for heart button absolute positioning
    padding: "10px"
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    background: 'white',
    borderRadius: '50%',
    width: 28,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    zIndex: 10
  },
  img: { width: "100%", height: "100%", objectFit: "contain" },
  details: { padding: "12px" },
  name: { margin: "0 0 5px 0", fontSize: "14px", color: "#334155" },
  fitBadge: { fontSize: "10px", color: "#10b981", fontWeight: "bold", marginBottom: 5 },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  price: { fontWeight: "bold", fontSize: "15px" },
  addBtn: {
    background: "#e2e8f0",
    border: "none",
    borderRadius: "8px",
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    fontWeight: "bold",
    cursor: "pointer",
    textDecoration: "underline",
  },

  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.6)",
    zIndex: 200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    background: "white",
    width: "100%",
    maxWidth: 340,
    borderRadius: 24,
    padding: 25,
    position: "relative",
    animation: "popIn 0.2s ease-out",
  },
  closeBtn: {
    position: "absolute",
    top: 15,
    right: 15,
    background: "#f1f5f9",
    border: "none",
    borderRadius: "50%",
    width: 30,
    height: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  modalImgContainer: {
    height: 180,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  modalTitle: { fontSize: 20, margin: "0 0 5px 0" },
  modalPrice: { fontSize: 18, color: "#64748b", margin: 0 },
  qtyRow: { display: "flex", alignItems: "center", justifyContent: "space-between", margin: "20px 0" },
  qtyControl: { display: "flex", alignItems: "center", gap: 10, background: "#f1f5f9", padding: 5, borderRadius: 12 },
  qtyBtn: { width: 30, height: 30, borderRadius: 8, border: "none", background: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" },
  addToCartBtn: { width: "100%", background: "#1e293b", color: "white", padding: 16, borderRadius: 14, border: "none", fontWeight: "bold", fontSize: 16, cursor: "pointer" },
};
