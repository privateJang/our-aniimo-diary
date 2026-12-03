import { useState } from 'react';

import {
  BookHeart,
  House,
  Images,
  Map,
  CalendarDays,
  Heart,
  Plus,
  Sparkles,
  LogOut,
  Menu,
  X
} from 'lucide-react';

import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import './Sidebar.css';

const navigation = [
  { name: 'Home', path: '/', icon: House },
  { name: 'Gallery', path: '/gallery', icon: Images },
  { name: 'Explore Map', path: '/map', icon: Map },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Favorites', path: '/favorites', icon: Heart },
];

function Sidebar({ onAddMemory }) {
  const { logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  const handleLogout = async () => {
    closeMobileMenu();

    const { error } = await logout();

    if (error) {
      console.error('Logout error:', error.message);
    }
  };

  const handleAddMemory = () => {
    closeMobileMenu();
    onAddMemory();
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isMobileOpen}
        aria-controls="main-sidebar"
      >
        {isMobileOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={closeMobileMenu}
          aria-label="Close navigation menu"
        />
      )}

      <aside
        id="main-sidebar"
        className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <BookHeart size={25} />
          </div>

          <div>
            <h2>Our Aniimo</h2>
            <span>Diary ♡</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU</p>

          <nav className="sidebar-navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-add">
          <div className="add-icon">
            <Sparkles size={20} />
          </div>

          <h3>New memories await!</h3>
          <p>Let's capture another beautiful adventure.</p>

          <button
            type="button"
            className="add-photo-button"
            onClick={handleAddMemory}
          >
            <Plus size={17} />
            Add a Memory
          </button>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">♡</div>

          <div className="profile-info">
            <strong>Our Little Diary</strong>
            <span>Two adventurers</span>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
