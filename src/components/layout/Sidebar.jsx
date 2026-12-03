import {
  BookHeart,
  House,
  Images,
  Map,
  CalendarDays,
  Heart,
  Settings,
  Plus,
  Sparkles
} from 'lucide-react';

import { NavLink } from 'react-router-dom';

import './Sidebar.css';

const navigation = [
  { name: 'Home', path: '/', icon: House },
  { name: 'Gallery', path: '/gallery', icon: Images },
  { name: 'Explore Map', path: '/map', icon: Map },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Favorites', path: '/favorites', icon: Heart },
];

function Sidebar({ onAddMemory }) {
  return (
    <aside className="sidebar">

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
          className="add-photo-button"
          onClick={onAddMemory}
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

        <Settings size={18} className="settings-icon" />
      </div>

    </aside>
  );
}

export default Sidebar;
