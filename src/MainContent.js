import React from 'react';
import DashboardPage from './pages/DashboardPage';
import CryptoAssets from './pages/CryptoAssets';
import Cards from './pages/Cards';
import Withdrawals from './pages/Withdrawals';
import Transactions from './pages/Transactions';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

const MainContent = ({ activePage, cryptoData, transactionData, cardData, notificationsData, platformSettings, displaySettings, userSettings, exchangeRates, setActiveModal, setActivePage, shuffleCards }) => {

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage cryptoData={cryptoData} transactionData={transactionData} cardData={cardData} setActiveModal={setActiveModal} userSettings={userSettings} platformSettings={platformSettings} displaySettings={displaySettings} setActivePage={setActivePage} />;
      case 'crypto-assets':
        return <CryptoAssets cryptoData={cryptoData} transactionData={transactionData} cardData={cardData} setActiveModal={setActiveModal} userSettings={userSettings} setActivePage={setActivePage} />;
      case 'cards':
        return <Cards cardData={cardData} setActiveModal={setActiveModal} userSettings={userSettings} platformSettings={platformSettings} displaySettings={displaySettings} setActivePage={setActivePage} shuffleCards={shuffleCards} />;
      case 'withdrawals':
        return <Withdrawals cryptoData={cryptoData} transactionData={transactionData} cardData={cardData} setActiveModal={setActiveModal} userSettings={userSettings} setActivePage={setActivePage} />;
      case 'transactions':
        return <Transactions transactionData={transactionData} cryptoData={cryptoData} userSettings={userSettings} setActivePage={setActivePage} />;
      case 'settings':
        return <Settings userSettings={userSettings} platformSettings={platformSettings} displaySettings={displaySettings} exchangeRates={exchangeRates} cryptoData={cryptoData} setActivePage={setActivePage} />;
      case 'profile':
        return <Profile userSettings={userSettings} setActiveModal={setActiveModal} setActivePage={setActivePage} />;
      case 'notifications':
        return <Notifications notificationsData={notificationsData} userSettings={userSettings} setActivePage={setActivePage} />;
      default:
        return <DashboardPage cryptoData={cryptoData} transactionData={transactionData} cardData={cardData} setActiveModal={setActiveModal} userSettings={userSettings} platformSettings={platformSettings} displaySettings={displaySettings} setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="scrollable-content">
        <div className="app-container">
            {renderPage()}
        </div>
    </div>
  );
};

export default MainContent;