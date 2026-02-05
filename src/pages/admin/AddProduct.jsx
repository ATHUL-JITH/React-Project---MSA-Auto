// src/AddProduct.jsx
import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Upload, Loader2, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

// The same car list from Home.jsx
const POPULAR_CARS = [
  "All Cars",
  "Honda City",
  "Suzuki Swift",
  "Toyota Innova",
  "Hyundai Creta",
];

export default function AddProduct() {
  const navigate = useNavigate();
  const onBack = () => navigate(-1);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Ref for file input clearing
  const fileInputRef = useRef(null);

  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [compatibleCars, setCompatibleCars] = useState(["All Cars"]); // Default to All Cars

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    const { data } = await supabase.from("categories").select("*");
    setCategories(data || []);
    if (data && data.length > 0) setCategoryId(data[0].id);
  }

  // Toggle car selection
  const toggleCar = (car) => {
    if (car === "All Cars") {
      // If "All Cars" is clicked, clear others and set only "All Cars"
      setCompatibleCars(["All Cars"]);
      return;
    }

    // If another car is clicked
    if (compatibleCars.includes("All Cars")) {
      // If currently "All Cars" is selected, deselect it and select the new car
      setCompatibleCars([car]);
    } else {
      if (compatibleCars.includes(car)) {
        // Deselecting a car
        const newCars = compatibleCars.filter((c) => c !== car);
        // If we deselect everything, assume default back to "All Cars" (User Request: "if nothing is given... it means compactable for all")
        if (newCars.length === 0) {
          setCompatibleCars(["All Cars"]);
        } else {
          setCompatibleCars(newCars);
        }
      } else {
        // Selecting a car
        setCompatibleCars([...compatibleCars, car]);
      }
    }
  };

  const handleImageSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || !categoryId || !imageFile) {
      alert("Please fill all fields and select an image.");
      return;
    }

    setUploading(true);
    try {
      // 1. Upload Image to Supabase Storage
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("images").getPublicUrl(filePath);

      // Determine what to save for cars.
      // If "All Cars" is selected OR array is empty, save as empty array (Universal).
      let carsToSave = compatibleCars;
      if (compatibleCars.includes("All Cars") || compatibleCars.length === 0) {
        carsToSave = [];
      }

      // 3. Insert Product into Database
      const { error: insertError } = await supabase.from("products").insert([
        {
          name: name,
          price: Number(price),
          category_id: categoryId,
          image_url: publicUrl,
          compatible_cars: carsToSave,
        },
      ]);

      if (insertError) throw insertError;

      alert("Product Added Successfully!");

      // Clear Form
      setName("");
      setPrice("");
      setImageFile(null);
      setCompatibleCars(["All Cars"]); // Reset to default
      if (fileInputRef.current) {
        fileInputRef.current.value = ""; // Clear file input manually
      }

    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button onClick={onBack} style={styles.backBtn}>
          Cancel
        </button>
        <h2 style={styles.title}>Add New Product</h2>
        <div style={{ width: 50 }}></div>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Image Upload Box */}
        <div style={styles.uploadBox}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            style={styles.hiddenInput}
            id="file-upload"
            ref={fileInputRef}
          />
          <label htmlFor="file-upload" style={styles.uploadLabel}>
            {imageFile ? (
              <div style={styles.textCenter}>
                <span style={{ color: "#10b981", fontWeight: "bold" }}>
                  {imageFile.name}
                </span>
                <p style={{ fontSize: 12, color: "#64748b" }}>Tap to change</p>
              </div>
            ) : (
              <>
                <Upload size={32} color="#94a3b8" />
                <span style={{ marginTop: 10, color: "#64748b" }}>
                  Tap to upload product image
                </span>
              </>
            )}
          </label>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Product Name</label>
          <input
            style={styles.input}
            placeholder="e.g. Apollo Alpha H1"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div style={styles.row}>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Price (₹)</label>
            <input
              type="number"
              style={styles.input}
              placeholder="6000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Category</label>
            <select
              style={styles.select}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Compatible Cars Selector */}
        <div style={styles.field}>
          <label style={styles.label}>
            Compatible Cars (Select all that apply)
          </label>
          <div style={styles.chipContainer}>
            {POPULAR_CARS.map((car) => {
              const isSelected = compatibleCars.includes(car);
              return (
                <div
                  key={car}
                  onClick={() => toggleCar(car)}
                  style={{
                    ...styles.chip,
                    background: isSelected ? "#ef4444" : "#f1f5f9",
                    color: isSelected ? "white" : "#64748b",
                  }}
                >
                  {isSelected && <Check size={14} style={{ marginRight: 4 }} />}
                  {car}
                </div>
              );
            })}
          </div>
        </div>

        <button disabled={uploading} style={styles.submitBtn}>
          {uploading ? (
            <>
              <Loader2 className="spin" size={20} /> Uploading...
            </>
          ) : (
            "Add Product"
          )}
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    background: "#fff",
    minHeight: "100vh",
    fontFamily: '"Inter", sans-serif',
  },
  header: {
    padding: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #f1f5f9",
  },
  backBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    fontWeight: "bold",
    cursor: "pointer",
  },
  title: { fontSize: 18, margin: 0 },
  form: { padding: 20, display: "flex", flexDirection: "column", gap: 20 },

  uploadBox: {
    height: 150,
    border: "2px dashed #cbd5e1",
    borderRadius: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f8fafc",
    overflow: "hidden",
  },
  hiddenInput: { display: "none" },
  uploadLabel: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    cursor: "pointer",
    width: "100%",
    height: "100%",
    justifyContent: "center",
  },
  textCenter: { textAlign: "center" },

  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 14, fontWeight: "600", color: "#334155" },
  input: {
    padding: 14,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    fontSize: 16,
    outline: "none",
  },
  select: {
    padding: 14,
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    fontSize: 16,
    outline: "none",
    background: "white",
  },
  row: { display: "flex", gap: 15 },

  chipContainer: { display: "flex", flexWrap: "wrap", gap: 10 },
  chip: {
    padding: "8px 16px",
    borderRadius: 50,
    fontSize: 13,
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
  },

  submitBtn: {
    padding: 16,
    background: "#1e293b",
    color: "white",
    border: "none",
    borderRadius: 14,
    fontSize: 16,
    fontWeight: "bold",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 10,
  },
};
