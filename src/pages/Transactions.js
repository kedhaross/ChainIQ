import React, { useState, useEffect, useContext } from 'react';
import { TransactionTable } from '../components/Tables';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { DataContext } from '../contexts/DataContext';

const Transactions = () => {
    const { transactionDataState, cryptoDataState, userSettingsState } = useContext(DataContext);
    const [filteredData, setFilteredData] = useState(transactionDataState);
    const [type, setType] = useState('all');
    const [asset, setAsset] = useState('all');
    const [dateRange, setDateRange] = useState([null, null]);

    useEffect(() => {
        setFilteredData(transactionDataState);
    }, [transactionDataState]);

    const handleFilter = () => {
        let data = [...transactionDataState];

        if (type !== 'all') {
            data = data.filter(tx => tx.type === type);
        }

        if (asset !== 'all') {
            data = data.filter(tx => tx.asset === asset);
        }

        if (dateRange[0] && dateRange[1]) {
            data = data.filter(tx => new Date(tx.date) >= dateRange[0] && new Date(tx.date) <= dateRange[1]);
        }

        setFilteredData(data);
    }

  return (
    <div id="transactions-page" className="page-content active">
        <div className="table-container">
            <div className="table-controls grid grid-cols-1 md:grid-cols-4 gap-4">
                <select id="tx-filter-type" className="form-select" onChange={(e) => setType(e.target.value)}>
                    <option value="all">All Types</option>
                    <option value="Deposit">Deposit</option>
                    <option value="Withdrawal">Withdrawal</option>
                    <option value="Trade">Trade</option>
                </select>
                <select id="tx-filter-asset" className="form-select" onChange={(e) => setAsset(e.target.value)}>
                    <option value="all">All Assets</option>
                    {cryptoDataState.map(c => <option key={c.id} value={c.asset}>{c.asset}</option>)}
                </select>
                <DatePicker
                    selectsRange={true}
                    startDate={dateRange[0]}
                    endDate={dateRange[1]}
                    onChange={(update) => {
                        setDateRange(update);
                    }}
                    isClearable={true}
                    placeholderText="Select Date Range"
                    className="form-input"
                />
                <button id="tx-filter-apply" className="btn-action" onClick={handleFilter}>Apply Filters</button>
            </div>
        </div>
        <div id="transactions-page-table-container">
            <TransactionTable data={filteredData} userSettings={userSettingsState} />
        </div>
    </div>
  );
};


export default Transactions;