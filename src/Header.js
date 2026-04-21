import React, { useState, useEffect, useContext } from 'react';
import { useLocation, NavLink, useNavigate } from 'react-router-dom';
import { DataContext } from './contexts/DataContext';

const Header = ({ toggleSidebar }) => {
    const { userSettingsState, cryptoDataState, transactionDataState, cardDataState, currentUser, logout } = useContext(DataContext);
    const [isUserMenuOpen, setUserMenuOpen] = useState(false);
    const [isNotificationMenuOpen, setNotificationMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const toggleUserMenu = () => {
        setUserMenuOpen(!isUserMenuOpen);
        setNotificationMenuOpen(false);
    }

    const toggleNotificationMenu = () => {
        setNotificationMenuOpen(!isNotificationMenuOpen);
        setUserMenuOpen(false);
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isUserMenuOpen && !event.target.closest('#user-menu-button')) {
                setUserMenuOpen(false);
            }
            if (isNotificationMenuOpen && !event.target.closest('#notification-bell')) {
                setNotificationMenuOpen(false);
            }
        }

        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [isUserMenuOpen, isNotificationMenuOpen]);

    const pageMap = {
        '/dashboard': { title: 'Dashboard' },
        '/dashboard/trades': { title: 'Trades' },
        '/dashboard/crypto-assets': { title: 'Crypto Assets' },
        '/dashboard/cards': { title: 'Cards' },
        '/dashboard/withdrawals': { title: 'Withdrawals' },
        '/dashboard/transactions': { title: 'Transaction History' },
        '/dashboard/notifications': { title: 'Notifications' },
        '/dashboard/settings': { title: 'Settings' },
        '/dashboard/profile': { title: 'Profile' },
        '/dashboard/support': { title: 'Support' }
    };

    const getActivePage = () => {
        return pageMap[location.pathname] || { title: 'Dashboard' };
    }

    const getInitials = (name) => {
        if (!name) return '';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    const profileName = currentUser?.name || userSettingsState?.name;
    const profileEmail = currentUser?.email || userSettingsState?.email;

    const getNotificationCount = () => {
        const badge = document.getElementById('notification-badge');
        return badge ? parseInt(badge.textContent) || 0 : 0;
    }

    return (
        <header className="header" id="header">
            <div className="header-left">
                <button 
                    className="mobile-nav-toggle"
                    onClick={toggleSidebar}
                    title="Toggle Navigation"
                    aria-label="Toggle Navigation Menu"
                >
                    <i className="fas fa-bars"></i>
                </button>
                <h1 className="page-title" id="page-title">{getActivePage().title}</h1>
            </div>

            <div className="header-center"></div>

            <div className="header-right">
                <div className="header-divider"></div>
                
                <div className="header-icon notification-icon" id="notification-bell" style={{position: 'relative'}} onClick={toggleNotificationMenu} title="Notifications">
                    <i className="fas fa-bell"></i>
                    {getNotificationCount() > 0 && (
                        <span className="notification-badge" id="notification-badge">{getNotificationCount()}</span>
                    )}
                    
                    {/* Notification Dropdown */}
                    <div id="notification-dropdown" className={`header-dropdown notification-dropdown ${isNotificationMenuOpen ? 'open' : ''}`}>
                        <div className="dropdown-header">
                            <h3>Notifications</h3>
                            <button id="modal-mark-all-read-btn" className="dropdown-action-btn" title="Mark all as read">Mark all as read</button>
                        </div>
                        <div id="header-notification-list" className="dropdown-content">
                            {/* JS will render notifications here */}
                        </div>
                        <NavLink to="/dashboard/notifications" className="dropdown-footer">View All Notifications</NavLink>
                    </div>
                </div>

                {profileName && (
                    <div className="user-profile-menu" id="user-menu-button" style={{position: 'relative'}} onClick={toggleUserMenu}>
                        <div className="user-avatar" id="header-avatar" title={profileName}>
                            {getInitials(profileName)}
                        </div>
                        <span className="user-name-header" id="header-user-name">{profileName}</span>
                        <i className="fas fa-chevron-down chevron-icon"></i>
                        
                        {/* User Dropdown */}
                        <div id="user-dropdown" className={`header-dropdown user-dropdown ${isUserMenuOpen ? 'open' : ''}`}>
                            <div className="dropdown-header user-info">
                                <div className="dropdown-user-avatar">{getInitials(profileName)}</div>
                                <div className="dropdown-user-details">
                                    <div className="dropdown-user-name" id="dropdown-user-name">{profileName}</div>
                                    <div className="dropdown-user-email" id="dropdown-user-email">{profileEmail}</div>
                                </div>
                            </div>
                            <NavLink to="/dashboard/profile" className="dropdown-item">
                                <i className="fas fa-user"></i>
                                <span>Profile</span>
                            </NavLink>
                            <NavLink to="/dashboard/settings" className="dropdown-item">
                                <i className="fas fa-cog"></i>
                                <span>Settings</span>
                            </NavLink>
                            <NavLink to="/dashboard/support" className="dropdown-item">
                                <i className="fas fa-headset"></i>
                                <span>Support</span>
                            </NavLink>
                            <button
                                type="button"
                                className="dropdown-item logout-item"
                                onClick={() => {
                                    logout();
                                    navigate('/login');
                                }}
                            >
                                <i className="fas fa-sign-out-alt"></i>
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    )
}

export default Header;