import { Link, useNavigate } from 'react-router-dom';
import { Package, List, ArrowLeft, PlusCircle } from 'lucide-react';

export default function AdminDashboard() {
    const navigate = useNavigate();

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <button onClick={() => navigate('/')} style={styles.backBtn}>
                    <ArrowLeft size={24} />
                </button>
                <h1 style={styles.title}>Admin Dashboard</h1>
            </div>

            <div style={styles.grid}>
                <Link to="/admin/categories" style={styles.card}>
                    <div style={styles.iconBox}>
                        <List size={32} color="#ef4444" />
                    </div>
                    <h3>Manage Categories</h3>
                    <p style={styles.desc}>Add, edit, or remove product categories</p>
                </Link>

                <Link to="/admin/products/add" style={styles.card}>
                    <div style={styles.iconBox}>
                        <PlusCircle size={32} color="#3b82f6" />
                    </div>
                    <h3>Add New Product</h3>
                    <p style={styles.desc}>List a new spare part in the store</p>
                </Link>

                <Link to="/admin/orders" style={styles.card}>
                    <div style={styles.iconBox}>
                        <Package size={32} color="#f59e0b" />
                    </div>
                    <h3>Customer Orders</h3>
                    <p style={styles.desc}>View and manage incoming orders</p>
                </Link>

                <Link to="/admin/inventory" style={styles.card}>
                    <div style={styles.iconBox}>
                        <Package size={32} color="#8b5cf6" />
                    </div>
                    <h3>Manage Inventory</h3>
                    <p style={styles.desc}>Edit or remove products</p>
                </Link>
            </div>
        </div>
    );
}

const styles = {
    page: { padding: 20, background: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", sans-serif' },
    header: { display: 'flex', alignItems: 'center', gap: 15, marginBottom: 30 },
    backBtn: { background: 'white', border: '1px solid #e2e8f0', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: '800', margin: 0 },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 },
    card: {
        background: 'white',
        padding: 25,
        borderRadius: 20,
        textDecoration: 'none',
        color: '#1e293b',
        boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
        transition: 'transform 0.2s',
        border: '1px solid #f1f5f9',
        display: 'block'
    },
    iconBox: {
        width: 60, height: 60,
        background: '#f1f5f9',
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15
    },
    desc: { color: '#64748b', fontSize: 14 }
};
