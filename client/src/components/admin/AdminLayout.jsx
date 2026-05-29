// client/src/components/admin/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AiOutlineMenu, AiOutlineClose } from "react-icons/ai";
import Loader from '../Loader';

export default function AdminLayout() {
    const { user, logout, loading } = useAuth();
    const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.body.classList.add('admin-route');
        return () => document.body.classList.remove('admin-route');
    }, []);

    if (loading) {
        return <Loader small label="Admin" />;
    }

    if (!user || user.role !== 'admin') {
        navigate('/auth', { replace: true });
        return null;
    }

    return (
        <div className="admin-layout">
            {/* Desktop Menu */}
            <div className="desktopAdminMenu">
                <aside className="admin-sidebar">
                    <div className="sidebar-header">
                        <h2>ThreadLine Admin</h2>
                        <p>{user?.email}</p>
                    </div>

                    <nav className="sidebar-nav">
                        <Link to="/admin/orders">Orders</Link>
                        <Link to="/admin/products">Products</Link>
                        <Link to="/admin/categories">Categories</Link>
                        {/* <Link to="/admin/staff">Персонал</Link> REMOVE this line */}
                        <Link to="/admin/customers">Customers</Link> {/* NEW line */}
                    </nav>

                    <button onClick={logout} className="logout-button">
                        Log Out
                    </button>
                </aside>
            </div>

            {/* Mobile Menu */}
            <button
                className="admin-menu-toggle"
                onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
            >
                <AiOutlineMenu />
            </button>

            <div className={`mobileAdminMenuSidebar ${isAdminMenuOpen ? 'open' : ''}`}>
                <button
                    className="admin-close-menu"
                    onClick={() => setIsAdminMenuOpen(false)}
                >
                    <AiOutlineClose />
                </button>

                <aside className="admin-sidebar">
                    <div className="sidebar-header">
                        <h2>ThreadLine Admin</h2>
                        <p>{user?.email}</p>
                    </div>

                    <nav className="sidebar-nav">
                        <Link to="/admin/orders" onClick={() => setIsAdminMenuOpen(false)}>Orders</Link>
                        <Link to="/admin/products" onClick={() => setIsAdminMenuOpen(false)}>Products</Link>
                        <Link to="/admin/categories" onClick={() => setIsAdminMenuOpen(false)}>Categories</Link>
                        {/* <Link to="/admin/staff">Персонал</Link> REMOVE this line */}
                        <Link to="/admin/customers" onClick={() => setIsAdminMenuOpen(false)}>Customers</Link>
                    </nav>

                    <button onClick={() => { logout(); setIsAdminMenuOpen(false); navigate('/') }} className="logout-button">
                        Log Out
                    </button>
                </aside>
            </div>

            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
}

// import React, { useState } from 'react';
// import { Link, Outlet,  useNavigate } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { AiOutlineMenu, AiOutlineClose, AiOutlineHome, AiOutlineSecurityScan, AiOutlineUser, AiTwotoneShopping } from "react-icons/ai";

// export default function AdminLayout() {
//   const { user, logout } = useAuth();
//     const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
//     const navigate = useNavigate();

//   return (
//     <div className="admin-layout">
//        {/* this is the desktop menu  */}
//       <div className="desktopAdminMenu">
//       <aside className="admin-sidebar">
//         <div className="sidebar-header">
//           <h2>Панель управления</h2>
//           <p>{user?.email}</p>
//         </div>
        
//         <nav className="sidebar-nav">
//           <Link to="/admin/orders">Заказы</Link>
//           <Link to="/admin/products">Продукты</Link>
//           <Link to="/admin/categories">Категории</Link>
//           <Link to="/admin/staff">Персонал</Link>
//         </nav>

//         <button onClick={logout} className="logout-button">
//           Выйти
//         </button>
//       </aside>
//       </div>


//         {/* this is the mobile menu  */}

//       <button
//         className="admin-menu-toggle"
//           onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
//             >
//               <AiOutlineMenu />
//       </button>

//       <div className={`mobileAdminMenuSidebar ${isAdminMenuOpen ? 'open' : ''}`}>

//         <button
//           className="admin-close-menu"
//             onClick={() => setIsAdminMenuOpen(false)}
//             >
//               <AiOutlineClose />
//         </button>

//       <aside className="admin-sidebar">
//         <div className="sidebar-header">
//           <h2>Панель управления</h2>
//           <p>{user?.email}</p>
//         </div>
        
//         <nav className="sidebar-nav">
//           <Link to="/admin/orders">Заказы</Link>
//           <Link to="/admin/products">Продукты</Link>
//           <Link to="/admin/categories">Категории</Link>
//           <Link to="/admin/staff">Персонал</Link>
//         </nav>

//         <button onClick={logout} className="logout-button">
//           Выйти
//         </button>
//       </aside>
//       </div>

//       <main className="admin-content">
//         <Outlet />
//       </main>
//     </div>
//   );
// }