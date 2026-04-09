import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, TrendingUp, PieChart, History, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Stock Market', path: '/market', icon: TrendingUp },
    { name: 'Portfolio', path: '/portfolio', icon: PieChart },
    { name: 'Transactions', path: '/transactions', icon: History },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/admin', icon: Settings });
  }

  return (
    <aside style={styles.sidebar} className="glass-panel">
      <div style={styles.logoContainer}>
        <div style={styles.logoIcon} className="bg-gradient">📈</div>
        <h2 style={styles.logoText} className="text-gradient">TradeSim</h2>
      </div>

      <nav style={styles.nav}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              style={{ ...styles.navItem, ...(isActive ? styles.activeNavItem : {}) }}
            >
              <Icon size={20} color={isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'} />
              <span style={{ color: isActive ? 'white' : 'var(--text-secondary)' }}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div style={styles.footer}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>{user.username.charAt(0).toUpperCase()}</div>
          <div>
            <p style={styles.username}>{user.username}</p>
            <p style={styles.balance}>${user.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
        </div>
        <button className="btn btn-danger" style={{ width: '100%', marginTop: '1rem' }} onClick={logout}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '250px',
    height: '100vh',
    position: 'fixed',
    left: 0,
    top: 0,
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid var(--border-color)',
    borderTop: 'none',
    borderBottom: 'none',
    borderLeft: 'none',
    borderRadius: 0,
    zIndex: 100,
  },
  logoContainer: {
    padding: '2rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  logoIcon: {
    fontSize: '1.5rem',
  },
  logoText: {
    fontSize: '1.5rem',
    margin: 0,
  },
  nav: {
    flex: 1,
    padding: '0 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    transition: 'all 0.2s',
    fontWeight: 500,
  },
  activeNavItem: {
    background: 'rgba(59, 130, 246, 0.15)',
    borderLeft: '3px solid var(--accent-primary)',
  },
  footer: {
    padding: '1.5rem',
    borderTop: '1px solid var(--border-color)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.2rem',
  },
  username: {
    fontWeight: 600,
    margin: 0,
  },
  balance: {
    fontSize: '0.875rem',
    color: 'var(--success)',
    margin: 0,
    fontWeight: 500,
  }
};

export default Sidebar;
