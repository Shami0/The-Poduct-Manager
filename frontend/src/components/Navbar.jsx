// src/components/Navbar.jsx

import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <span className="navbar-brand">ProductManager</span>

      {user && (
        <div className="navbar-right">
          <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
            {user.role}
          </span>
          <span className="navbar-name">👋 {user.name}</span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
