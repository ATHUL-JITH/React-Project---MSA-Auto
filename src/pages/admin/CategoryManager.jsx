import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient'; // Adjusted path
import { ArrowLeft, Trash2, Plus, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CategoryManager() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCatName, setNewCatName] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    async function fetchCategories() {
        const { data, error } = await supabase.from('categories').select('*').order('created_at');
        if (error) console.error(error);
        else setCategories(data || []);
        setLoading(false);
    }

    async function addCategory(e) {
        e.preventDefault();
        if (!newCatName.trim()) return;
        setAdding(true);

        const { data, error } = await supabase
            .from('categories')
            .insert([{ name: newCatName }])
            .select()
            .single();

        if (error) {
            alert(error.message);
        } else {
            setCategories([...categories, data]);
            setNewCatName('');
        }
        setAdding(false);
    }

    async function deleteCategory(id) {
        if (!confirm('Are you sure? This might affect products linked to this category.')) return;

        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) {
            alert(error.message);
        } else {
            setCategories(categories.filter(c => c.id !== id));
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <button onClick={() => navigate('/admin')} style={styles.backBtn}>
                    <ArrowLeft size={24} />
                </button>
                <h1 style={styles.title}>Manage Categories</h1>
            </div>

            <div style={styles.container}>
                {/* Add Form */}
                <form onSubmit={addCategory} style={styles.form}>
                    <input
                        style={styles.input}
                        placeholder="New Category Name (e.g. Fluids)"
                        value={newCatName}
                        onChange={e => setNewCatName(e.target.value)}
                    />
                    <button disabled={adding} style={styles.addBtn}>
                        {adding ? <Loader2 className="spin" /> : <Plus />}
                    </button>
                </form>

                {/* List */}
                {loading ? <p>Loading...</p> : (
                    <div style={styles.list}>
                        {categories.map(cat => (
                            <div key={cat.id} style={styles.item}>
                                <span style={styles.catName}>{cat.name}</span>
                                <button onClick={() => deleteCategory(cat.id)} style={styles.deleteBtn}>
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: { padding: 20, background: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", sans-serif' },
    header: { display: 'flex', alignItems: 'center', gap: 15, marginBottom: 30 },
    backBtn: { background: 'white', border: '1px solid #e2e8f0', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: '800', margin: 0 },
    container: { maxWidth: 600, margin: '0 auto' },
    form: { display: 'flex', gap: 10, marginBottom: 30 },
    input: { flex: 1, padding: 15, borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 16, outline: 'none' },
    addBtn: { background: '#1e293b', color: 'white', border: 'none', borderRadius: 12, width: 50, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    list: { display: 'flex', flexDirection: 'column', gap: 10 },
    item: { background: 'white', padding: '15px 20px', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
    catName: { fontWeight: '600', color: '#334155' },
    deleteBtn: { background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer' }
};
