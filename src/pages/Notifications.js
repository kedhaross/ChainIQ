import React, { useContext } from 'react';
import { DataContext } from '../contexts/DataContext';

const Notifications = () => {
    const { notificationsDataState, userSettingsState } = useContext(DataContext);

    const handleMarkAllRead = () => {
        // This should be handled in the Dashboard component
    }

  return (
    <div id="notifications-page" className="page-content active">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="table-container p-6">
                <h3 className="text-xl font-bold mb-4">Notification Settings</h3>
                <div className="space-y-4">
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="flex items-center justify-between"><div><div className="font-semibold">Security Alerts</div><div className="text-sm text-gray-400">Login attempts and security updates</div></div><label className="toggle-switch"><input type="checkbox" id="security-alerts-toggle" defaultChecked/><span className="toggle-slider"></span></label></div></div>
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="flex items-center justify-between"><div><div className="font-semibold">Transaction Notifications</div><div className="text-sm text-gray-400">Deposits, withdrawals, and trades</div></div><label className="toggle-switch"><input type="checkbox" defaultChecked/><span className="toggle-slider"></span></label></div></div>
                    <div className="p-4 bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-semibold">Price Alerts</div>
                                <div className="text-sm text-gray-400">Cryptocurrency price movements</div>
                            </div>
                            <label className="toggle-switch">
                                <input type="checkbox" id="price-alerts-toggle"/>
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                        <div id="price-alert-asset-selector" className="hidden mt-4">
                            <label htmlFor="price-alert-asset" className="form-label">Select Asset for Alerts</label>
                            <select id="price-alert-asset" className="form-select"></select>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="flex items-center justify-between"><div><div className="font-semibold">Newsletter</div><div className="text-sm text-gray-400">Weekly updates and news</div></div><label className="toggle-switch"><input type="checkbox"/><span className="toggle-slider"></span></label></div></div>
                </div>
            </div>
            <div className="table-container p-6">
                <h3 className="text-xl font-bold mb-4">Delivery Methods</h3>
                <div className="space-y-4">
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><i className="fas fa-envelope text-yellow-400"></i><div><div className="font-semibold">Email Notifications</div><div className="text-sm text-gray-400">j***@example.com</div></div></div><label className="toggle-switch"><input type="checkbox" defaultChecked/><span className="toggle-slider"></span></label></div></div>
                    <div className="p-4 bg-gray-800 rounded-lg"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><i className="fas fa-mobile-alt text-yellow-400"></i><div><div className="font-semibold">Push Notifications</div><div className="text-sm text-gray-400">Mobile & Desktop</div></div></div><label className="toggle-switch"><input type="checkbox" defaultChecked/><span className="toggle-slider"></span></label></div></div>
                </div>
            </div>
        </div>
        <div className="table-container p-6 mt-6">
            <div className="flex items-center justify-between mb-4"><h3 className="text-xl font-bold">Recent Notifications</h3><button className="btn-action btn-secondary" id="mark-all-read-btn" style={{padding: '8px 16px', fontSize: '0.875rem', borderRadius: '8px', flex: '0 0 auto'}} onClick={handleMarkAllRead}>Mark All as Read</button></div>
            <div className="notification-list" id="notifications-list-container">
                {notificationsDataState.map(n => (
                    <div key={n.id} className={`notification-item ${n.read ? 'opacity-60' : ''}`}>
                        <i className="fas fa-info-circle notification-icon"></i>
                        <div className="notification-content">
                            <p className="notification-message">{n.message}</p>
                            <span className="notification-time">{new Date(n.timestamp).toLocaleString(undefined, { timeZone: userSettingsState.timezone })}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
};


export default Notifications;