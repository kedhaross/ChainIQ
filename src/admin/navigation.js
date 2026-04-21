import {
  faChartLine,
  faUsers,
  faWallet,
  faExchangeAlt,
  faCreditCard,
  faLocationDot,
  faCog,
  faClipboardList,
  faBell,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';

export const adminNavItems = [
  { id: 'analytics-section', path: '/analytics-section', text: 'Dashboard', icon: faChartLine },
  { id: 'client-management-section', path: '/client-management-section', text: 'Clients', icon: faUsers },
  { id: 'balances-section', path: '/balances-section', text: 'Balances', icon: faWallet },
  { id: 'transactions-section', path: '/transactions-section', text: 'Transactions', icon: faExchangeAlt },
  { id: 'cards-section', path: '/cards-section', text: 'Cards', icon: faCreditCard },
  { id: 'crypto-addresses-section', path: '/crypto-addresses-section', text: 'Crypto Addresses', icon: faLocationDot },
  { id: 'settings-section', path: '/settings-section', text: 'Settings', icon: faCog },
  { id: 'audit-log-section', path: '/audit-log-section', text: 'Audit Log', icon: faClipboardList },
  { id: 'notifications-section', path: '/notifications-section', text: 'Notifications', icon: faBell },
];

export const adminLogoutItem = {
  id: 'logout',
  path: '/logout',
  text: 'Logout',
  icon: faRightFromBracket,
};
