import React from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Sidebar = ({ navItems, logoutItem }) => {
  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-header">
          <span className="sidebar-logo">Chain-IQ</span>
          <span className="sidebar-title">Admin</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <FontAwesomeIcon icon={item.icon} />
              {item.text}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="sidebar-footer">
        <NavLink to={logoutItem.path}>
          <FontAwesomeIcon icon={logoutItem.icon} />
          {logoutItem.text}
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
