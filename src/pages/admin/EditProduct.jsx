import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Upload, Loader2, Check } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const POPULAR_CARS = [
    "All Cars",
    "Honda City",
    "Suzuki Swift",
    "Toyota Innova",
    "Hyundai Creta",
];

export default function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    // Data State
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [currentImageUrl, setCurrentImageUrl] = useState("");
    const [newImageFile, setNewImageFile] = useState(null);
    const [compatibleCars, setCompatibleCars] = useState(["All Cars"]);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            // Fetch Categories
            const { data: catData } = await supabase.from("categories").select("*");
            setCategories(catData || []);

            // Fetch Product
            const { data: prodData, error } = await supabase
                .from("products")
                .select("*")
                .eq("id", id)
                .single();

            if (error) throw error;

            setName(prodData.name);
            setPrice(prodData.price);
            setCategoryId(prodData.category_id);
            setCurrentImageUrl(prodData.image_url);
            if (prodData.compatible_cars && prodData.compatible_cars.length > 0) {
                setCompatibleCars(prodData.compatible_cars);
            }
        } catch (err) {
            alert("Error fetching product");
            navigate("/admin/inventory");
        } finally {
            setLoading(false);
        }
    };

    const handleImageSelect = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setNewImageFile(e.target.files[0]);
        }
    };

    // Same logic as AddProduct
    const toggleCar = (car) => {
        if (car === "All Cars") {
            setCompatibleCars(["All Cars"]);
            return;
        }
        if (compatibleCars.includes("All Cars")) {
            setCompatibleCars([car]);
        } else {
            if (compatibleCars.includes(car)) {
                const newCars = compatibleCars.filter((c) => c !== car);
                setCompatibleCars(newCars.length === 0 ? ["All Cars"] : newCars);
            } else {
                setCompatibleCars([...compatibleCars, car]);
            }
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUploading(true);

        try {
            let finalImageUrl = currentImageUrl;

            // Upload new image if selected
            if (newImageFile) {
                const fileExt = newImageFile.name.split(".").pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from("images")
                    .upload(filePath, newImageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from("images")
                    .getPublicUrl(filePath);

                finalImageUrl = publicUrl;
            }

            // Determine cars to save
            let carsToSave = compatibleCars;
            if (compatibleCars.includes("All Cars") || compatibleCars.length === 0) {
                carsToSave = [];
            }

            // Update Supabase
            const { error: updateError } = await supabase
                .from("products")
                .update({
                    name,
                    price: Number(price),
                    category_id: categoryId,
                    image_url: finalImageUrl,
                    compatible_cars: carsToSave,
                })
                .eq("id", id);

            if (updateError) throw updateError;

            alert("Product Updated!");
            navigate("/admin/inventory");
        } catch (err) {
            alert("Error submitting: " + err.message);
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div style={{ padding: 50, textAlign: 'center' }}>Loading...</div>;

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <button onClick={() => navigate("/admin/inventory")} style={styles.backBtn}>
                    Cancel
                </button>
                <h2 style={styles.title}>Edit Product</h2>
                <div style={{ width: 50 }}></div>
            </div>

            <form onSubmit={handleUpdate} style={styles.form}>
                <div style={styles.uploadBox}>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        style={{ display: 'none' }}
                        id="edit-upload"
                        ref={fileInputRef}
                    />
                    <label htmlFor="edit-upload" style={styles.uploadLabel}>
                        {newImageFile ? (
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ color: '#10b981' }}>{newImageFile.name}</span>
                                <p style={{ fontSize: 10, color: '#64748b' }}>New Image Selected</p>
                            </div>
                        ) : (
                            <img src={currentImageUrl} style={{ height: '100%', objectFit: 'contain' }} />
                        )}
                        <div style={styles.editOverlay}>Change Image</div>
                    </label>
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Product Name</label>
                    <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div style={styles.row}>
                    <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Price (₹)</label>
                        <input type="number" style={styles.input} value={price} onChange={(e) => setPrice(e.target.value)} />
                    </div>
                    <div style={{ ...styles.field, flex: 1 }}>
                        <label style={styles.label}>Category</label>
                        <select style={styles.select} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Compatible Cars</label>
                    <div style={styles.chipContainer}>
                        {POPULAR_CARS.map(car => {
                            const isSelected = compatibleCars.includes(car);
                            return (
                                <div
                                    key={car}
                                    onClick={() => toggleCar(car)}
                                    style={{
                                        ...styles.chip,
                                        background: isSelected ? '#ef4444' : '#f1f5f9',
                                        color: isSelected ? 'white' : '#64748b'
                                    }}
                                >
                                    {isSelected && <Check size={14} style={{ marginRight: 4 }} />}
                                    {car}
                                </div>
                            )
                        })}
                    </div>
                </div>

                <button disabled={uploading} style={styles.submitBtn}>
                    {uploading ? <Loader2 className="spin" /> : "Save Changes"}
                </button>
            </form>
        </div>
    );
}

const styles = {
    page: { background: "#fff", minHeight: "100vh", fontFamily: '"Inter", sans-serif' },
    header: { padding: 20, display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", alignItems: 'center' },
    backBtn: { background: "none", border: "none", color: "#ef4444", fontWeight: "bold", cursor: "pointer" },
    title: { fontSize: 18, margin: 0 },
    form: { padding: 20, display: 'flex', flexDirection: 'column', gap: 20 },
    uploadBox: { height: 160, background: '#f8fafc', borderRadius: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', position: 'relative' },
    uploadLabel: { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    editOverlay: { position: 'absolute', bottom: 10, background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 12px', borderRadius: 20, fontSize: 12 },
    field: { display: 'flex', flexDirection: 'column', gap: 8 },
    label: { fontSize: 14, fontWeight: '600', color: '#334155' },
    input: { padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 16 },
    select: { padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 16, background: 'white' },
    row: { display: 'flex', gap: 15 },
    chipContainer: { display: 'flex', flexWrap: 'wrap', gap: 10 },
    chip: { padding: '8px 16px', borderRadius: 50, fontSize: 13, fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' },
    submitBtn: { padding: 16, background: '#1e293b', color: 'white', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center' }
};
