import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Home, ShoppingCart, User, PlusCircle, Heart } from 'lucide-react';

export default function BottomNav() {
    const navigate = useNavigate();
    const location = useLocation();
    const path = location.pathname;
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && user.email === 'admin@msa.com') { // Strict check as per requirement
            setIsAdmin(true);
        }
    };

    return (
        <div style={styles.bottomNav}>
            <NavItem
                icon={<Home />}
                label="Home"
                active={path === '/'}
                onClick={() => navigate('/')}
            />

            <NavItem
                icon={<Heart />}
                label="Wishlist"
                active={path === '/wishlist'}
                onClick={() => navigate('/wishlist')}
            />

            {isAdmin && (
                <NavItem
                    icon={<PlusCircle />}
                    label="Add"
                    active={path.startsWith('/admin')}
                    onClick={() => navigate('/admin')}
                />
            )}

            <NavItem
                icon={<ShoppingCart />}
                label="Cart"
                active={path === '/cart'}
                onClick={() => navigate('/cart')}
            />
            <NavItem
                icon={<User />}
                label="Profile"
                active={path === '/profile'}
                onClick={() => navigate('/profile')}
            />
        </div>
    );
}

const NavItem = ({ icon, label, active, onClick }) => (
    <div onClick={onClick} style={{ ...styles.navItem, color: active ? '#ef4444' : '#94a3b8' }}>
        {icon}
        <span style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>{label}</span>
    </div>
);

const styles = {
    bottomNav: {
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'white', padding: '10px 20px',
        display: 'flex', justifyContent: 'space-around', alignItems: 'center',
        borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
        boxShadow: '0 -5px 20px rgba(0,0,0,0.05)', zIndex: 50, paddingBottom: 25 // safe area
    },
    navItem: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        cursor: 'pointer', transition: 'color 0.2s'
    }
};
