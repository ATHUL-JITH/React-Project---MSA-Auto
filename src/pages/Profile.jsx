import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { User, MapPin, Phone, Save, Loader2, Package } from "lucide-react";
import BottomNav from "../components/BottomNav";

export default function Profile() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [user, setUser] = useState(null);

    // Form State
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");

    useEffect(() => {
        getProfile();
    }, []);

    const getProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user && user.user_metadata) {
            setFullName(user.user_metadata.full_name || "");
            setPhone(user.user_metadata.phone || "");
            setAddress(user.user_metadata.address || "");
        }
        setLoading(false);
    };

    const updateProfile = async () => {
        if (!user) return;
        setSaving(true);
        const { error } = await supabase.auth.updateUser({
            data: {
                full_name: fullName,
                phone,
                address
            }
        });

        if (error) {
            alert("Error updating profile");
        } else {
            alert("Profile updated successfully!");
        }
        setSaving(false);
    };

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <h1 style={styles.title}>My Profile</h1>
                <div style={styles.avatar}>
                    <User size={40} color="#64748b" />
                </div>
                <p style={styles.email}>{user?.email}</p>
            </div>

            <div style={styles.section}>
                <div
                    onClick={() => window.location.href = '/orders'}
                    style={styles.menuItem}
                >
                    <Package size={20} color="#3b82f6" />
                    <span style={{ flex: 1, fontWeight: '600' }}>My Orders</span>
                    <span style={{ color: '#94a3b8' }}>→</span>
                </div>

                <h2 style={styles.sectionTitle}>Shipping Details</h2>
                <p style={styles.hint}>Saved for faster checkout</p>

                <div style={styles.formGroup}>
                    <label style={styles.label}>Full Name</label>
                    <input
                        style={styles.input}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your name"
                    />
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>
                        <Phone size={14} style={{ marginRight: 5 }} /> Phone Number
                    </label>
                    <input
                        type="tel"
                        style={styles.input}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Official contact number"
                    />
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>
                        <MapPin size={14} style={{ marginRight: 5 }} /> Delivery Address
                    </label>
                    <textarea
                        style={{ ...styles.input, height: 80, resize: 'none' }}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House, Street, City, Pincode"
                    />
                </div>

                <button onClick={updateProfile} disabled={saving} style={styles.saveBtn}>
                    {saving ? <Loader2 className="spin" /> : <><Save size={18} /> Save Changes</>}
                </button>
            </div>

            <div style={{ height: 100 }}></div>
            <BottomNav />
        </div>
    );
}

const styles = {
    page: { background: "#f8fafc", minHeight: "100vh", fontFamily: '"Inter", sans-serif', paddingBottom: 80 },
    header: { background: "white", padding: "40px 20px 30px", textAlign: "center", borderBottomRightRadius: 30, borderBottomLeftRadius: 30, boxShadow: "0 4px 10px rgba(0,0,0,0.03)" },
    title: { margin: 0, fontSize: 24, fontWeight: "800", color: "#1e293b" },
    email: { color: "#64748b", fontSize: 14, marginTop: 5 },
    avatar: { width: 80, height: 80, background: "#f1f5f9", borderRadius: "50%", margin: "20px auto 10px", display: "flex", alignItems: "center", justifyContent: "center" },
    section: { padding: 25 },
    sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 5 },
    hint: { fontSize: 13, color: "#94a3b8", marginBottom: 20 },
    menuItem: { display: "flex", alignItems: "center", gap: 15, background: "white", padding: 15, borderRadius: 16, marginBottom: 25, boxShadow: "0 2px 8px rgba(0,0,0,0.03)", cursor: "pointer" },
    formGroup: { marginBottom: 20 },
    label: { display: "flex", alignItems: "center", marginBottom: 8, fontSize: 14, fontWeight: "600", color: "#475569" },
    input: { width: "100%", padding: 14, borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 15, outline: "none", background: "white" },
    saveBtn: { background: "#1e293b", color: "white", width: "100%", padding: 16, borderRadius: 14, border: "none", fontSize: 16, fontWeight: "bold", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 },
};
