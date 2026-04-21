
import React, { useState, useContext } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { requestCard, deposit, withdraw } from '../api';
import { DataContext } from '../contexts/DataContext';
import { globalAddressData } from '../admin/data/data';

export const RequestCardModal = ({ activeModal, setActiveModal, userProfile, userKycStatus }) => {
    const [step, setStep] = useState(1);
    const [tier, setTier] = useState('platinum');
    const [cardType, setCardType] = useState('virtual');
    const [fullName, setFullName] = useState(userProfile?.fullName || userProfile?.name || '');
    const [email, setEmail] = useState(userProfile?.email || '');
    const [phone, setPhone] = useState('');
    const [country, setCountry] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zip, setZip] = useState('');
    const [agreed, setAgreed] = useState(false);

    const isKycCompleted = userKycStatus?.status === 'verified' || userKycStatus?.isVerified === true;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 1 && !isKycCompleted) {
            alert('You must complete KYC verification before requesting a card. Please go to Settings to complete KYC.');
            return;
        }
        if (step < 3) {
            setStep(step + 1);
            return;
        }
        if (!userProfile?.id) {
            alert('Please sign in to request a card.');
            return;
        }
        const cardDetails = { tier, cardType, fullName, email, phone, country, address, city, state, zip, agreed };
        const result = await requestCard(userProfile.id, cardDetails);
        if (result.success) setActiveModal(null);
    };

    const tiers = [
        { id: 'platinum', name: 'Platinum', price: '$500/yr', icon: 'fas fa-crown', iconBg: 'rgba(240,185,11,0.15)', iconColor: '#F0B90B', features: ['$50,000 monthly limit', '5% crypto cashback', 'Priority support', 'Lounge access'] },
        { id: 'gold', name: 'Gold', price: '$200/yr', icon: 'fas fa-medal', iconBg: 'rgba(240,185,11,0.10)', iconColor: '#F0B90B', features: ['$25,000 monthly limit', '3% crypto cashback', '24/7 support', 'Travel insurance'] },
        { id: 'premium', name: 'Premium', price: '$50/yr', icon: 'fas fa-star', iconBg: 'rgba(132,142,156,0.15)', iconColor: '#848E9C', features: ['$10,000 monthly limit', '1% crypto cashback', 'Email support', 'Basic insurance'] },
    ];

    return (
        <div className={`modal ${activeModal === 'request-card-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-lg">
                <div className="modal-header">
                    <h2 className="modal-title">Request a New Card</h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body">
                    <div className="modal-steps" style={{ marginBottom: '20px' }}>
                        {[1, 2, 3].map((s) => (
                            <React.Fragment key={s}>
                                <div className={`modal-step-circle ${step >= s ? 'active' : ''}`}>{s}</div>
                                {s < 3 && <div className={`modal-step-line ${step > s ? 'active' : ''}`}></div>}
                            </React.Fragment>
                        ))}
                    </div>

                    {step === 1 && !isKycCompleted && (
                        <div className="modal-note modal-error" style={{ marginBottom: '16px' }}>
                            <i className="fas fa-exclamation-circle"></i>
                            <div className="modal-note-body">
                                <p className="modal-note-title">KYC Verification Required</p>
                                <p className="modal-note-text">Complete KYC verification in Settings before requesting a card.</p>
                            </div>
                        </div>
                    )}

                    <form id="card-request-form" onSubmit={handleSubmit}>
                        {step === 1 && (
                            <div>
                                <p style={{ textAlign: 'center', fontWeight: 600, fontSize: 14, color: '#EAECEF', marginBottom: 16 }}>Choose Your Card Tier</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                                    {tiers.map(t => (
                                        <div key={t.id} className={`modal-tier-option ${tier === t.id ? 'selected' : ''}`} onClick={() => setTier(t.id)}>
                                            <div className="modal-tier-header">
                                                <div className="modal-tier-icon" style={{ background: t.iconBg, color: t.iconColor }}>
                                                    <i className={t.icon}></i>
                                                </div>
                                                <div className="modal-tier-name">{t.name}</div>
                                                <div className="modal-tier-price">{t.price}</div>
                                            </div>
                                            <ul className="modal-tier-features">
                                                {t.features.map((f, i) => (
                                                    <li key={i}><i className="fas fa-check"></i>{f}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div>
                                <p style={{ fontWeight: 600, fontSize: 14, color: '#EAECEF', marginBottom: 14 }}>Card Type & Personal Information</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                                    <div className={`modal-type-option ${cardType === 'virtual' ? 'selected' : ''}`} onClick={() => setCardType('virtual')}>
                                        <div className="modal-type-icon blue"><i className="fas fa-mobile-alt"></i></div>
                                        <div>
                                            <div className="modal-type-name">Virtual</div>
                                            <div className="modal-type-desc">Instant activation</div>
                                        </div>
                                    </div>
                                    <div className={`modal-type-option ${cardType === 'physical' ? 'selected' : ''}`} onClick={() => setCardType('physical')}>
                                        <div className="modal-type-icon green"><i className="fas fa-credit-card"></i></div>
                                        <div>
                                            <div className="modal-type-name">Physical</div>
                                            <div className="modal-type-desc">Shipped to your address</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <input type="text" className="form-input" placeholder="As on your ID" required value={fullName} onChange={e => setFullName(e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email Address</label>
                                        <input type="email" className="form-input" placeholder="For notifications" required value={email} onChange={e => setEmail(e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone Number</label>
                                        <input type="tel" className="form-input" placeholder="For verification" required value={phone} onChange={e => setPhone(e.target.value)} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Country</label>
                                        <select className="form-select" required value={country} onChange={e => setCountry(e.target.value)}>
                                            <option value="">Select country</option>
                                            <option value="US">United States</option>
                                            <option value="UK">United Kingdom</option>
                                            <option value="CA">Canada</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div>
                                <p style={{ fontWeight: 600, fontSize: 14, color: '#EAECEF', marginBottom: 14 }}>Shipping & Agreement</p>
                                {cardType === 'physical' && (
                                    <div className="modal-block">
                                        <div className="modal-block-title">
                                            <i className="fas fa-map-marker-alt"></i>
                                            Shipping Address
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Street Address</label>
                                            <input type="text" className="form-input" placeholder="Enter street address" required value={address} onChange={e => setAddress(e.target.value)} />
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                            <div className="form-group">
                                                <label className="form-label">City</label>
                                                <input type="text" className="form-input" required value={city} onChange={e => setCity(e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">State</label>
                                                <input type="text" className="form-input" required value={state} onChange={e => setState(e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Postal Code</label>
                                                <input type="text" className="form-input" required value={zip} onChange={e => setZip(e.target.value)} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <label className="modal-agree-block">
                                    <input type="checkbox" required checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                                    <div>
                                        <div className="modal-agree-title">Terms & Conditions</div>
                                        <div className="modal-agree-text">I agree to the <a href="#" style={{ color: '#F0B90B' }}>Terms and Conditions</a> and <a href="#" style={{ color: '#F0B90B' }}>Privacy Policy</a>. I understand the fees and limits for my selected tier.</div>
                                    </div>
                                </label>
                            </div>
                        )}
                    </form>
                </div>

                <div className="modal-footer">
                    {step > 1 && (
                        <button type="button" className="btn-secondary flex-1" onClick={() => setStep(step - 1)}>
                            <i className="fas fa-arrow-left" style={{ marginRight: 6 }}></i>Back
                        </button>
                    )}
                    <button type="submit" form="card-request-form" className="btn-submit-card flex-1" disabled={step === 1 && !isKycCompleted}>
                        {step < 3 ? <><span>Next</span><i className="fas fa-arrow-right" style={{ marginLeft: 6 }}></i></> : 'Submit Request'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const NotificationModal = ({ activeModal, setActiveModal, title, message, type = 'info' }) => {
    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-triangle',
        warning: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle',
    };
    const colorMap = {
        success: '#0ECB81',
        error: '#F6465D',
        warning: '#F0B90B',
        info: '#848E9C',
    };

    return (
        <div className={`modal ${activeModal === 'notification-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-sm">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className={iconMap[type]} style={{ color: colorMap[type] }}></i>
                        {title}
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <p style={{ fontSize: 13, color: '#B7BDC6', lineHeight: 1.6 }}>{message}</p>
                </div>
                <div className="modal-footer">
                    <button className="btn-submit-card" style={{ flex: 1 }} onClick={() => setActiveModal(null)}>
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
};

export const DepositModal = ({ activeModal, setActiveModal, cryptoData, currentUser }) => {
    const [selectedAsset, setSelectedAsset] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [addressGenerated, setAddressGenerated] = useState(false);
    const [generatedAddress, setGeneratedAddress] = useState('');
    const [addressIndex, setAddressIndex] = useState(0);
    const [depositAmount, setDepositAmount] = useState('');
    const [depositError, setDepositError] = useState('');
    const [isDepositing, setIsDepositing] = useState(false);

    const handleAssetChange = (e) => {
        setSelectedAsset(e.target.value);
        setAddressGenerated(false);
        setGeneratedAddress('');
        setAddressIndex(0);
    };

    const getStoredAddresses = (ticker) => {
        const storedEntry = globalAddressData.find(item => item.asset === ticker);
        return storedEntry?.addresses || [];
    };

    const generateCryptoAddress = (ticker) => {
        const prefixMap = { BTC: 'bc1q', ETH: '0x', USDT: '0x', BNB: 'bnb1', SOL: 'So', XRP: 'r', ADA: 'addr1', DOGE: 'D', LTC: 'L', MATIC: '0x', DOT: '1', AVAX: '0x', UNI: '0x', BCH: 'bitcoincash:q', USDC: '0x' };
        const prefix = prefixMap[ticker] || '0x';
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        let addr = prefix;
        const length = Math.max(28, 38 - prefix.length);
        for (let i = 0; i < length; i++) addr += chars.charAt(Math.floor(Math.random() * chars.length));
        return addr;
    };

    const generateAddress = async () => {
        if (!selectedAsset) return;
        setIsGenerating(true);
        setDepositError('');
        const asset = cryptoData.find(a => a.id === selectedAsset);
        const ticker = asset?.ticker || 'BTC';
        const storedAddresses = getStoredAddresses(ticker);
        const shouldAdvance = addressGenerated;
        const currentIndex = addressIndex;
        setTimeout(() => {
            let address, nextIndex = 0;
            if (storedAddresses.length > 0) {
                nextIndex = shouldAdvance ? ((currentIndex + 1) % storedAddresses.length) : 0;
                address = storedAddresses[nextIndex];
                setAddressIndex(nextIndex);
            } else {
                address = generateCryptoAddress(ticker);
            }
            setGeneratedAddress(address);
            setAddressGenerated(true);
            setIsGenerating(false);
        }, 800);
    };

    const handleConfirmDeposit = async () => {
        setDepositError('');
        if (!currentUser?.id) { setDepositError('Please sign in to make a deposit.'); return; }
        if (!selectedAsset) { setDepositError('Please select an asset.'); return; }
        if (!addressGenerated || !generatedAddress) { setDepositError('Please generate a deposit address first.'); return; }
        const amountValue = parseFloat(depositAmount);
        if (!amountValue || amountValue <= 0) { setDepositError('Please enter a valid amount.'); return; }
        setIsDepositing(true);
        try {
            await deposit(currentUser.id, selectedAsset, amountValue, '0');
            setActiveModal(null);
            setDepositAmount(''); setAddressGenerated(false); setGeneratedAddress(''); setSelectedAsset('');
        } catch (error) {
            setDepositError(error.message || 'Deposit failed.');
        } finally {
            setIsDepositing(false);
        }
    };

    const copyToClipboard = (text) => navigator.clipboard.writeText(text);
    const selectedAssetData = cryptoData?.find(a => a.id === selectedAsset);

    return (
        <div className={`modal ${activeModal === 'deposit-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-arrow-down" style={{ color: '#0ECB81' }}></i>
                        Deposit Crypto
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Select Asset</label>
                        <select className="form-select" value={selectedAsset} onChange={handleAssetChange}>
                            <option value="">Choose an asset</option>
                            {cryptoData.map(asset => (
                                <option key={asset.id} value={asset.id}>{asset.asset} — {asset.ticker}</option>
                            ))}
                        </select>
                    </div>

                    {selectedAsset && (
                        <div className="modal-address-section">
                            {!addressGenerated ? (
                                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#2B3139', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 18, color: '#848E9C' }}>
                                        <i className="fas fa-qrcode"></i>
                                    </div>
                                    <p style={{ fontSize: 13, color: '#848E9C', marginBottom: 14 }}>
                                        Generate a deposit address for {selectedAssetData?.asset}
                                    </p>
                                    <button className="btn-submit-card" style={{ width: 'auto', margin: 0 }} onClick={generateAddress} disabled={isGenerating}>
                                        {isGenerating ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Generating...</> : <><i className="fas fa-magic" style={{ marginRight: 6 }}></i>Generate Address</>}
                                    </button>
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ background: '#fff', padding: 8, borderRadius: 8, display: 'inline-block', marginBottom: 12 }}>
                                        {generatedAddress && (
                                            <QRCodeCanvas value={generatedAddress} size={120} level="H" fgColor="#000000" bgColor="#ffffff" />
                                        )}
                                    </div>
                                    <p style={{ fontSize: 11, color: '#848E9C', marginBottom: 10 }}>Scan QR or copy the address below</p>

                                    <div className="modal-address-copy">
                                        <input type="text" readOnly value={generatedAddress} />
                                        <button onClick={() => copyToClipboard(generatedAddress)} title="Copy address">
                                            <i className="fas fa-copy"></i>
                                        </button>
                                    </div>

                                    <button className="btn-secondary" style={{ width: 'auto', marginBottom: 14 }} onClick={generateAddress} disabled={isGenerating}>
                                        {isGenerating ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Regenerating...</> : <><i className="fas fa-sync" style={{ marginRight: 6 }}></i>New Address</>}
                                    </button>

                                    <div className="form-group" style={{ textAlign: 'left', marginBottom: 0 }}>
                                        <label className="form-label">Amount</label>
                                        <input type="number" className="form-input" placeholder="Enter deposit amount" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} min="0" step="any" />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {depositError && (
                        <div className="modal-error-msg">
                            <i className="fas fa-exclamation-circle"></i>
                            {depositError}
                        </div>
                    )}

                    <div className="modal-note">
                        <i className="fas fa-info-circle"></i>
                        <div className="modal-note-body">
                            <p className="modal-note-title">Deposit Tips</p>
                            <ul className="modal-note-list">
                                <li>Double-check the address before sending</li>
                                <li>Minimum deposit: 0.001 {selectedAssetData?.asset || '—'}</li>
                                <li>Deposits arrive within 10–30 minutes</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {addressGenerated && (
                    <div className="modal-footer">
                        <button type="button" className="btn-submit-card" style={{ flex: 1 }} onClick={handleConfirmDeposit} disabled={isDepositing}>
                            {isDepositing ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Confirming...</> : <><i className="fas fa-check" style={{ marginRight: 6 }}></i>Confirm Deposit</>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export const WithdrawModal = ({ activeModal, setActiveModal, cryptoData, currentUser }) => {
    const [selectedAsset, setSelectedAsset] = useState('');
    const [selectedNetwork, setSelectedNetwork] = useState('');
    const [amount, setAmount] = useState('');
    const [address, setAddress] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [withdrawError, setWithdrawError] = useState('');

    const selectedAssetData = cryptoData.find(asset => asset.id === selectedAsset);
    const availableBalance = selectedAssetData ? selectedAssetData.balance : 0;
    const networkFee = selectedNetwork ? 0.0001 : 0;
    const usdValue = selectedAssetData && amount ? (parseFloat(amount) * selectedAssetData.price).toFixed(2) : '0.00';
    const totalAmount = amount ? (parseFloat(amount) + networkFee) : networkFee;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!showConfirmation) { setShowConfirmation(true); return; }
        setWithdrawError('');
        if (!currentUser?.id) { setWithdrawError('Please sign in to complete a withdrawal.'); return; }
        setIsSubmitting(true);
        try {
            await withdraw(currentUser.id, selectedAsset, parseFloat(amount), address, networkFee.toString());
            setActiveModal(null);
            setSelectedAsset(''); setSelectedNetwork(''); setAmount(''); setAddress(''); setShowConfirmation(false);
        } catch (error) {
            setWithdrawError(error.message || 'Withdrawal failed.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (showConfirmation) {
        return (
            <div className={`modal ${activeModal === 'withdraw-modal' ? 'active' : ''}`}>
                <div className="modal-content modal-md">
                    <div className="modal-header">
                        <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <i className="fas fa-exclamation-triangle" style={{ color: '#F0B90B' }}></i>
                            Confirm Withdrawal
                        </h2>
                        <button className="modal-close-btn" onClick={() => setShowConfirmation(false)}><i className="fas fa-times"></i></button>
                    </div>
                    <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {withdrawError && <div className="modal-error-msg"><i className="fas fa-exclamation-circle"></i>{withdrawError}</div>}
                        <div className="modal-summary">
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Asset</span>
                                <span className="modal-summary-value">{selectedAssetData?.asset}</span>
                            </div>
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Amount</span>
                                <span className="modal-summary-value">{amount} {selectedAssetData?.ticker} ≈ ${usdValue}</span>
                            </div>
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Address</span>
                                <span className="modal-summary-value" style={{ fontFamily: 'monospace', fontSize: 11 }}>{address.slice(0, 18)}…</span>
                            </div>
                        </div>
                        <div className="modal-note modal-warning">
                            <i className="fas fa-exclamation-triangle"></i>
                            <div className="modal-note-body">
                                <p className="modal-note-title">Please verify carefully</p>
                                <ul className="modal-note-list">
                                    <li>Withdrawals cannot be reversed once processed</li>
                                    <li>Ensure the recipient address is correct</li>
                                    <li>Network fees will be deducted</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setShowConfirmation(false)}>
                            <i className="fas fa-arrow-left" style={{ marginRight: 6 }}></i>Back
                        </button>
                        <button type="button" className="btn-danger flex-1" onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Processing...</> : <><i className="fas fa-paper-plane" style={{ marginRight: 6 }}></i>Confirm</>}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`modal ${activeModal === 'withdraw-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-arrow-up" style={{ color: '#F6465D' }}></i>
                        Withdraw Crypto
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body">
                    <form id="withdraw-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Select Asset</label>
                                <select className="form-input" value={selectedAsset} onChange={e => setSelectedAsset(e.target.value)}>
                                    <option value="">Choose a crypto asset...</option>
                                    {cryptoData.map(asset => (
                                        <option key={asset.id} value={asset.id}>
                                            {asset.asset} ({asset.balance.toFixed(6)} | ${(asset.balance * asset.price).toFixed(2)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Select Network</label>
                                <select className="form-input" value={selectedNetwork} onChange={e => setSelectedNetwork(e.target.value)} required>
                                    <option value="">Select network</option>
                                    <option value="erc20">ERC-20 (Ethereum)</option>
                                    <option value="bep20">BEP-20 (BSC)</option>
                                    <option value="polygon">Polygon</option>
                                    <option value="arbitrum">Arbitrum</option>
                                </select>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Amount</label>
                                <div style={{ position: 'relative' }}>
                                    <input type="number" step="any" className="form-input" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required min="0" max={availableBalance} style={{ paddingRight: '52px' }} />
                                    <button type="button" onClick={() => setAmount(availableBalance.toString())} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#F0B90B', fontSize: 12, fontWeight: 700, cursor: 'pointer', minHeight: 'auto', minWidth: 'auto', padding: '2px 4px' }}>MAX</button>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: '#848E9C' }}>
                                    <span>Available: <strong style={{ color: '#EAECEF' }}>{availableBalance.toFixed(8)} {selectedAssetData?.ticker}</strong></span>
                                    <span>≈ <strong style={{ color: '#EAECEF' }}>${usdValue}</strong></span>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Recipient Address</label>
                                <input type="text" className="form-input" placeholder="Enter wallet address" value={address} onChange={e => setAddress(e.target.value)} required />
                                <p style={{ fontSize: 11, color: '#848E9C', marginTop: 4 }}>
                                    <i className="fas fa-info-circle" style={{ marginRight: 4 }}></i>
                                    Double-check — withdrawals are irreversible
                                </p>
                            </div>

                            <div className="modal-summary">
                                <div className="modal-summary-row">
                                    <span className="modal-summary-label">Amount</span>
                                    <span className="modal-summary-value">{amount || '0.00'} {selectedAssetData?.ticker}</span>
                                </div>
                                <div className="modal-summary-row">
                                    <span className="modal-summary-label">Network Fee</span>
                                    <span className="modal-summary-value">{networkFee.toFixed(6)} {selectedAssetData?.ticker}</span>
                                </div>
                                <div className="modal-summary-row">
                                    <span className="modal-summary-label">USD Value</span>
                                    <span className="modal-summary-value">${usdValue}</span>
                                </div>
                                <div className="modal-summary-row modal-summary-total">
                                    <span className="modal-summary-label">Total</span>
                                    <span className="modal-summary-value">{totalAmount.toFixed(8)} {selectedAssetData?.ticker}</span>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="modal-footer">
                    <button type="submit" form="withdraw-form" className="btn-submit-card" style={{ flex: 1 }} disabled={!selectedAsset || !selectedNetwork || !amount || !address || parseFloat(amount) <= 0}>
                        <i className="fas fa-arrow-right" style={{ marginRight: 6 }}></i>Review Withdrawal
                    </button>
                </div>
            </div>
        </div>
    );
};

export const CryptoToCardModal = ({ activeModal, setActiveModal, cryptoData, selectedCard }) => {
    const [selectedCrypto, setSelectedCrypto] = useState('');
    const [amount, setAmount] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const selectedCryptoData = cryptoData.find(asset => asset.id === selectedCrypto);
    const availableBalance = selectedCryptoData ? selectedCryptoData.balance : 0;
    const usdValue = selectedCryptoData && amount ? (parseFloat(amount) * selectedCryptoData.price).toFixed(2) : '0.00';
    const conversionFee = 0.02;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!showConfirmation) { setShowConfirmation(true); return; }
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            setActiveModal(null);
            setSelectedCrypto(''); setAmount(''); setShowConfirmation(false);
        }, 2000);
    };

    if (showConfirmation) {
        const totalFiatAmount = (parseFloat(usdValue) * (1 - conversionFee)).toFixed(2);
        return (
            <div className={`modal ${activeModal === 'crypto-to-card-modal' ? 'active' : ''}`}>
                <div className="modal-content modal-md">
                    <div className="modal-header">
                        <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <i className="fas fa-exchange-alt" style={{ color: '#0ECB81' }}></i>
                            Confirm Conversion
                        </h2>
                        <button className="modal-close-btn" onClick={() => setShowConfirmation(false)}><i className="fas fa-times"></i></button>
                    </div>
                    <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className="modal-summary">
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Crypto Asset</span>
                                <span className="modal-summary-value">{selectedCryptoData?.asset}</span>
                            </div>
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Amount</span>
                                <span className="modal-summary-value">{amount} {selectedCryptoData?.ticker}</span>
                            </div>
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">USD Value</span>
                                <span className="modal-summary-value">${usdValue}</span>
                            </div>
                            <div className="modal-summary-row">
                                <span className="modal-summary-label">Conversion Fee (2%)</span>
                                <span className="modal-summary-value" style={{ color: '#F6465D' }}>-${(parseFloat(usdValue) * conversionFee).toFixed(2)}</span>
                            </div>
                            <div className="modal-summary-row modal-summary-total">
                                <span className="modal-summary-label">Fiat to Card</span>
                                <span className="modal-summary-value" style={{ color: '#0ECB81' }}>${totalFiatAmount}</span>
                            </div>
                        </div>
                        <div className="modal-note modal-warning">
                            <i className="fas fa-exclamation-circle"></i>
                            <div className="modal-note-body">
                                <p className="modal-note-title">This conversion is irreversible</p>
                                <p className="modal-note-text">Fiat will be credited to your selected card immediately after processing.</p>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn-secondary flex-1" onClick={() => setShowConfirmation(false)}>
                            <i className="fas fa-arrow-left" style={{ marginRight: 6 }}></i>Back
                        </button>
                        <button type="button" className="btn-submit-card flex-1" onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Processing...</> : <><i className="fas fa-arrow-right" style={{ marginRight: 6 }}></i>Convert Now</>}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`modal ${activeModal === 'crypto-to-card-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-exchange-alt" style={{ color: '#0ECB81' }}></i>
                        Convert Crypto to Card
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body">
                    {selectedCard && (
                        <div className="modal-card-preview">
                            <div className="modal-card-preview-icon">
                                <i className="fas fa-credit-card"></i>
                            </div>
                            <div>
                                <div className="modal-card-preview-name">{selectedCard.cardholderName}</div>
                                <div className="modal-card-preview-num">**** **** **** {selectedCard.cardNumber?.slice(-4)}</div>
                            </div>
                        </div>
                    )}

                    <form id="crypto-to-card-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Select Crypto Asset</label>
                                <select className="form-input" value={selectedCrypto} onChange={e => setSelectedCrypto(e.target.value)}>
                                    <option value="">Choose a crypto asset...</option>
                                    {cryptoData && cryptoData.map(asset => (
                                        <option key={asset.id} value={asset.id}>
                                            {asset.asset} — {asset.ticker} ({asset.balance.toFixed(6)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedCrypto && (
                                <>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label">Amount to Convert</label>
                                        <div style={{ position: 'relative' }}>
                                            <input type="number" step="any" className="form-input" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required min="0" max={availableBalance} style={{ paddingRight: '64px' }} />
                                            <button type="button" onClick={() => setAmount(availableBalance.toString())} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#0ECB81', fontSize: 12, fontWeight: 700, cursor: 'pointer', minHeight: 'auto', minWidth: 'auto', padding: '2px 4px' }}>MAX</button>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: '#848E9C' }}>
                                            <span>Available: <strong style={{ color: '#EAECEF' }}>{availableBalance.toFixed(8)} {selectedCryptoData?.ticker}</strong></span>
                                            <span>≈ <strong style={{ color: '#EAECEF' }}>${usdValue}</strong></span>
                                        </div>
                                    </div>

                                    <div className="modal-summary">
                                        <div className="modal-summary-row">
                                            <span className="modal-summary-label">USD Value</span>
                                            <span className="modal-summary-value">${usdValue}</span>
                                        </div>
                                        <div className="modal-summary-row">
                                            <span className="modal-summary-label">Conversion Fee (2%)</span>
                                            <span className="modal-summary-value" style={{ color: '#F6465D' }}>-${(parseFloat(usdValue) * conversionFee).toFixed(2)}</span>
                                        </div>
                                        <div className="modal-summary-row modal-summary-total">
                                            <span className="modal-summary-label">Fiat to Card</span>
                                            <span className="modal-summary-value" style={{ color: '#0ECB81' }}>${(parseFloat(usdValue) * (1 - conversionFee)).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </form>
                </div>

                <div className="modal-footer">
                    <button type="submit" form="crypto-to-card-form" className="btn-submit-card" style={{ flex: 1 }} disabled={!selectedCrypto || !amount || parseFloat(amount) <= 0}>
                        <i className="fas fa-exchange-alt" style={{ marginRight: 6 }}></i>Review Conversion
                    </button>
                </div>
            </div>
        </div>
    );
};

export const SetPinModal = ({ activeModal, setActiveModal, selectedCard }) => {
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (newPin.length !== 4) { setError('PIN must be exactly 4 digits'); return; }
        if (newPin !== confirmPin) { setError('PINs do not match'); return; }
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            setActiveModal(null);
            setNewPin(''); setConfirmPin('');
        }, 1500);
    };

    const handlePinChange = (value, setter) => {
        setter(value.replace(/\D/g, '').substring(0, 4));
        setError('');
    };

    const getPinStrength = (pin) => {
        if (pin.length < 4) return { level: 0, text: '', color: '#2B3139' };
        if (/^(.)\1+$/.test(pin) || /^(0123|1234|2345|3456|4567|5678|6789|9876|8765)$/.test(pin)) return { level: 1, text: 'Weak', color: '#F6465D' };
        if (/^(\d)\1{2,}/.test(pin)) return { level: 2, text: 'Fair', color: '#F0B90B' };
        return { level: 3, text: 'Good', color: '#0ECB81' };
    };

    const strength = getPinStrength(newPin);

    return (
        <div className={`modal ${activeModal === 'set-pin-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-sm">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-key" style={{ color: '#F0B90B' }}></i>
                        Set Card PIN
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body">
                    {selectedCard && (
                        <div className="modal-card-preview" style={{ marginBottom: 16 }}>
                            <div className="modal-card-preview-icon"><i className="fas fa-credit-card"></i></div>
                            <div>
                                <div className="modal-card-preview-name">{selectedCard.cardholderName}</div>
                                <div className="modal-card-preview-num">**** **** **** {selectedCard.cardNumber?.slice(-4)}</div>
                            </div>
                        </div>
                    )}

                    <form id="set-pin-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <label className="form-label" style={{ margin: 0 }}>New PIN</label>
                                    {newPin && <span style={{ fontSize: 11, fontWeight: 600, color: strength.color }}>{strength.text}</span>}
                                </div>
                                <input type="password" className="form-input" style={{ textAlign: 'center', fontSize: 22, letterSpacing: '0.3em' }} placeholder="••••" value={newPin} onChange={e => handlePinChange(e.target.value, setNewPin)} required maxLength="4" autoComplete="new-password" />
                                {newPin.length > 0 && (
                                    <div className="pin-strength-bar">
                                        {[1, 2, 3].map(l => (
                                            <div key={l} className="pin-strength-segment" style={{ background: l <= strength.level ? strength.color : '#2B3139' }}></div>
                                        ))}
                                    </div>
                                )}
                                <p style={{ fontSize: 11, color: '#848E9C', marginTop: 4 }}>{newPin.length}/4 digits</p>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Confirm PIN</label>
                                <input type="password" className="form-input" style={{ textAlign: 'center', fontSize: 22, letterSpacing: '0.3em' }} placeholder="••••" value={confirmPin} onChange={e => handlePinChange(e.target.value, setConfirmPin)} required maxLength="4" autoComplete="new-password" />
                                <p style={{ fontSize: 11, color: '#848E9C', marginTop: 4 }}>{confirmPin.length}/4 digits</p>
                            </div>

                            {error && <div className="modal-error-msg"><i className="fas fa-exclamation-triangle"></i>{error}</div>}

                            <div className="modal-note">
                                <i className="fas fa-shield-alt"></i>
                                <div className="modal-note-body">
                                    <p className="modal-note-title">PIN Tips</p>
                                    <ul className="modal-note-list">
                                        <li>Avoid simple patterns like 1234 or 0000</li>
                                        <li>Never share your PIN with anyone</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="modal-footer">
                    <button type="submit" form="set-pin-form" className="btn-submit-card" style={{ flex: 1 }} disabled={newPin.length !== 4 || confirmPin.length !== 4 || isSubmitting}>
                        {isSubmitting ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Setting PIN...</> : <><i className="fas fa-key" style={{ marginRight: 6 }}></i>Set PIN</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const BankWithdrawalModal = ({ activeModal, setActiveModal }) => {
    return (
        <div className={`modal ${activeModal === 'bank-withdrawal-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-university" style={{ color: '#848E9C' }}></i>
                        Bank Transfer
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <form id="bank-withdrawal-form">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Account Name</label>
                                <input type="text" className="form-input" id="bank-account-name" required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Bank Name</label>
                                    <input type="text" className="form-input" id="bank-name" required />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Account Type</label>
                                    <select className="form-select" id="bank-account-type" required>
                                        <option value="checking">Checking</option>
                                        <option value="savings">Savings</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Account Number</label>
                                <input type="text" className="form-input" id="bank-account-number" required />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Routing Number</label>
                                <input type="text" className="form-input" id="bank-routing-number" required />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Amount (USD)</label>
                                <input type="number" className="form-input" id="bank-amount" min="100" step="0.01" placeholder="Minimum $100.00" required />
                            </div>
                            <div className="modal-note">
                                <i className="fas fa-info-circle"></i>
                                <div className="modal-note-body">
                                    <p className="modal-note-text">Fee: $5.00 &nbsp;·&nbsp; 1–3 business days</p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
                <div className="modal-footer">
                    <button type="submit" form="bank-withdrawal-form" className="btn-submit-card" style={{ flex: 1 }}>Withdraw</button>
                </div>
            </div>
        </div>
    );
};

export const CardWithdrawalModal = ({ activeModal, setActiveModal, cardData }) => {
    return (
        <div className={`modal ${activeModal === 'card-withdrawal-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-credit-card" style={{ color: '#848E9C' }}></i>
                        Card Withdrawal
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <form id="card-withdrawal-form">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Payment Method</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <label className="modal-method-option">
                                        <input type="radio" name="card-method" value="saved" id="saved-card-method" style={{ display: 'none' }} />
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <i className="fas fa-credit-card" style={{ color: '#F0B90B', fontSize: 16 }}></i>
                                            <div>
                                                <div className="modal-method-label">Saved Cards</div>
                                                <div className="modal-method-desc">Select from saved cards</div>
                                            </div>
                                        </div>
                                        <span className="modal-method-badge">Fast</span>
                                    </label>
                                    <label className="modal-method-option">
                                        <input type="radio" name="card-method" value="new" id="new-card-method" style={{ display: 'none' }} />
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <i className="fas fa-plus-circle" style={{ color: '#F0B90B', fontSize: 16 }}></i>
                                            <div>
                                                <div className="modal-method-label">New Card</div>
                                                <div className="modal-method-desc">Add a new card</div>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Amount (USD)</label>
                                <input type="number" className="form-input" id="card-amount" min="10" step="0.01" placeholder="Minimum $10.00" required />
                            </div>

                            <div className="modal-note">
                                <i className="fas fa-info-circle"></i>
                                <div className="modal-note-body">
                                    <p className="modal-note-text">Fee: 2.5% &nbsp;·&nbsp; Instant</p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
                <div className="modal-footer">
                    <button type="submit" form="card-withdrawal-form" className="btn-submit-card" style={{ flex: 1 }}>Withdraw</button>
                </div>
            </div>
        </div>
    );
};

export const CryptoWithdrawalModal = ({ activeModal, setActiveModal, cryptoData }) => {
    return (
        <div className={`modal ${activeModal === 'crypto-withdrawal-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-md">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-arrow-up" style={{ color: '#F6465D' }}></i>
                        Crypto Withdrawal
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <form id="crypto-withdrawal-form">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Asset</label>
                                    <select className="form-select" id="crypto-asset-select" required>
                                        <option value="">Choose asset</option>
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Network</label>
                                    <select className="form-select" id="crypto-network-select" required>
                                        <option value="">Select network</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Address</label>
                                <input type="text" className="form-input" id="crypto-address" required />
                                <p style={{ fontSize: 11, color: '#848E9C', marginTop: 4 }}>Double-check address before submitting</p>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Amount</label>
                                <div style={{ position: 'relative' }}>
                                    <input type="number" className="form-input" id="crypto-amount" step="any" required style={{ paddingRight: '52px' }} />
                                    <button type="button" id="max-amount-btn" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#F0B90B', fontSize: 12, fontWeight: 700, cursor: 'pointer', minHeight: 'auto', minWidth: 'auto' }}>MAX</button>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: '#848E9C' }}>
                                    <span>Available: <span id="available-crypto-balance">0.00</span></span>
                                    <span>≈ $<span id="crypto-amount-usd">0.00</span></span>
                                </div>
                            </div>
                            <div className="modal-note modal-warning">
                                <i className="fas fa-exclamation-triangle"></i>
                                <div className="modal-note-body">
                                    <p className="modal-note-title">Important</p>
                                    <ul className="modal-note-list">
                                        <li>Ensure address supports the selected network</li>
                                        <li>Withdrawals cannot be reversed</li>
                                        <li>Minimum: $50.00 equivalent</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="modal-note">
                                <i className="fas fa-info-circle"></i>
                                <div className="modal-note-body">
                                    <p className="modal-note-text">Network fee: <span id="network-fee">0.00</span> &nbsp;·&nbsp; 10–30 minutes</p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
                <div className="modal-footer">
                    <button type="submit" form="crypto-withdrawal-form" className="btn-submit-card" style={{ flex: 1 }}>Withdraw</button>
                </div>
            </div>
        </div>
    );
};

export const KycModal = ({ activeModal, setActiveModal }) => {
    const isActive = activeModal === 'kyc-modal';
    const { currentUser, submitKycDocuments } = React.useContext(DataContext);
    const [pending, setPending] = React.useState([]);
    const [docType, setDocType] = React.useState('Passport');
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState('');
    const fileRef = React.useRef(null);

    const existingDocs = React.useMemo(() => {
        const fromUser = Array.isArray(currentUser?.kycDocuments) ? currentUser.kycDocuments : [];
        try {
            const raw = currentUser?.id ? localStorage.getItem(`chainiq_kyc_${currentUser.id}`) : null;
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed.kycDocuments) && parsed.kycDocuments.length > fromUser.length) {
                    return parsed.kycDocuments;
                }
            }
        } catch (_) {}
        return fromUser;
    }, [currentUser?.id, currentUser?.kycDocuments, isActive]);

    const status = currentUser?.kycStatus || 'Not Submitted';

    const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const handleFiles = async (files) => {
        setError('');
        const accepted = [];
        for (const file of Array.from(files || [])) {
            if (file.size > 8 * 1024 * 1024) {
                setError(`"${file.name}" exceeds the 8MB limit and was skipped.`);
                continue;
            }
            try {
                const dataUrl = await readFileAsDataUrl(file);
                accepted.push({
                    id: `kyc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    name: file.name,
                    type: file.type || 'application/octet-stream',
                    size: file.size,
                    docType,
                    dataUrl,
                    uploadedAt: new Date().toISOString(),
                });
            } catch (e) {
                setError(`Failed to read "${file.name}".`);
            }
        }
        if (accepted.length) setPending(prev => [...prev, ...accepted]);
    };

    const handleSubmit = async () => {
        if (pending.length === 0) {
            setError('Please attach at least one document before submitting.');
            return;
        }
        setSubmitting(true);
        try {
            await submitKycDocuments(pending, 'Pending');
            setPending([]);
            setActiveModal(null);
        } catch (e) {
            setError(e.message || 'Failed to submit documents.');
        } finally {
            setSubmitting(false);
        }
    };

    const removePending = (id) => setPending(prev => prev.filter(p => p.id !== id));

    const statusColor = status === 'Verified' ? '#0ECB81' : status === 'Rejected' ? '#f6465d' : status === 'Pending' ? '#F0B90B' : '#848E9C';

    return (
        <div className={`modal ${isActive ? 'active' : ''}`}>
            <div className="modal-content modal-lg">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-shield-alt" style={{ color: '#F0B90B' }}></i>
                        Identity Verification
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <div style={{ background: '#1E2329', border: '1px solid #2B3139', borderRadius: 10, padding: '12px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <div style={{ fontSize: 12, color: '#848E9C' }}>Current KYC Status</div>
                            <div style={{ fontWeight: 700, color: statusColor, marginTop: 2 }}>{status}</div>
                        </div>
                        <div style={{ fontSize: 12, color: '#848E9C', textAlign: 'right' }}>
                            {existingDocs.length} document{existingDocs.length !== 1 ? 's' : ''} on file
                        </div>
                    </div>

                    {existingDocs.length > 0 && (
                        <div style={{ marginBottom: 16 }}>
                            <p style={{ fontWeight: 600, fontSize: 13, color: '#EAECEF', marginBottom: 8 }}>Submitted documents</p>
                            <div style={{ display: 'grid', gap: 8 }}>
                                {existingDocs.map(doc => (
                                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: '#0B0E11', border: '1px solid #2B3139', borderRadius: 8 }}>
                                        <span style={{ fontSize: 18 }}>{(doc.type || '').startsWith('image/') ? '🖼️' : '📄'}</span>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: 13, color: '#EAECEF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</div>
                                            <div style={{ fontSize: 11, color: '#848E9C' }}>{doc.docType || 'Document'} · {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : ''}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <p style={{ fontWeight: 600, fontSize: 14, color: '#EAECEF', marginBottom: 10 }}>Upload identity document</p>
                        <div className="form-group" style={{ marginBottom: 12 }}>
                            <label className="form-label">Document type</label>
                            <select className="form-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
                                <option>Passport</option>
                                <option>National ID</option>
                                <option>Driver License</option>
                                <option>Proof of Address</option>
                                <option>Selfie with ID</option>
                                <option>Other</option>
                            </select>
                        </div>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*,application/pdf"
                            multiple
                            style={{ display: 'none' }}
                            onChange={(e) => handleFiles(e.target.files)}
                        />
                        <button
                            type="button"
                            onClick={() => fileRef.current && fileRef.current.click()}
                            style={{ width: '100%', padding: '14px', borderRadius: 10, border: '1px dashed #2B3139', background: '#0B0E11', color: '#EAECEF', cursor: 'pointer' }}
                        >
                            <i className="fas fa-cloud-upload-alt" style={{ marginRight: 8, color: '#F0B90B' }}></i>
                            Choose files (images or PDF, up to 8MB each)
                        </button>

                        {pending.length > 0 && (
                            <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                                {pending.map(doc => (
                                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: '#1E2329', border: '1px solid #2B3139', borderRadius: 8 }}>
                                        <span style={{ fontSize: 18 }}>{doc.type.startsWith('image/') ? '🖼️' : '📄'}</span>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: 13, color: '#EAECEF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</div>
                                            <div style={{ fontSize: 11, color: '#848E9C' }}>{doc.docType} · {(doc.size / 1024).toFixed(0)} KB</div>
                                        </div>
                                        <button type="button" onClick={() => removePending(doc.id)} style={{ background: 'transparent', border: 'none', color: '#f6465d', cursor: 'pointer' }}><i className="fas fa-times"></i></button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {error && <div style={{ marginTop: 10, color: '#f6465d', fontSize: 13 }}>{error}</div>}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn-submit-card" style={{ flex: 1 }} disabled={submitting || pending.length === 0} onClick={handleSubmit}>
                        {submitting ? 'Submitting…' : `Submit ${pending.length || ''} document${pending.length !== 1 ? 's' : ''} for review`}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const CardDetailsModal = ({ activeModal, setActiveModal, selectedCard }) => {
    const formatCurrency = (amount, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

    const renderCardFront = () => {
        if (!selectedCard) return null;
        const balanceDisplay = selectedCard.balance ? formatCurrency(selectedCard.balance) : '$0.00';
        return (
            <div className={`virtual-card card-${selectedCard.type} p-5`}>
                <div className="virtual-card-pattern"></div>
                <div className="flex justify-between items-start">
                    <div className="text-lg font-semibold">ChainIQ</div>
                    <div className="text-lg font-semibold">{selectedCard.type.charAt(0).toUpperCase() + selectedCard.type.slice(1)}</div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="card-chip">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="30" viewBox="0 0 40 30">
                            <rect width="40" height="30" fill="#d4af37" rx="4" />
                            <path d="M10 15h20M20 5v20M15 10h10M15 20h10" stroke="#a88823" strokeWidth="1.5" />
                        </svg>
                    </div>
                    <div className="text-lg font-mono tracking-widest">**** **** **** {selectedCard.cardNumber?.slice(-4) || '****'}</div>
                </div>
                <div className="flex justify-between items-end">
                    <div>
                        <div className="text-xs text-gray-400">Balance</div>
                        <div className="text-base font-bold">{balanceDisplay}</div>
                    </div>
                    <i className="fab fa-cc-visa text-2xl italic"></i>
                </div>
            </div>
        );
    };

    return (
        <div className={`modal ${activeModal === 'card-details-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-lg">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-credit-card" style={{ color: '#F0B90B' }}></i>
                        Card Details
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <div style={{ maxWidth: 360, margin: '0 auto', aspectRatio: '16/10', position: 'relative', marginBottom: 16 }}>
                        <div className="virtual-card-container" id="details-card-flipper" onClick={e => e.currentTarget.classList.toggle('flipped')}>
                            <div className="virtual-card-front p-5">{renderCardFront()}</div>
                            <div className="virtual-card-back p-5">
                                <div className={`virtual-card card-${selectedCard?.type} p-5 h-full flex flex-col`}>
                                    <div className="virtual-card-pattern"></div>
                                    <div className="bg-black h-12 rounded mt-4"></div>
                                    <div className="flex justify-between items-end mt-auto">
                                        <div className={`text-xs font-semibold ${selectedCard?.type === 'gold' ? 'text-black' : 'text-white'}`}>Expires: {selectedCard?.expiryDate || 'MM/YY'}</div>
                                        <div className={`text-xs font-semibold ${selectedCard?.type === 'gold' ? 'text-black' : 'text-white'}`}>CVV: {selectedCard?.cvv || '***'}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <p style={{ textAlign: 'center', fontSize: 11, color: '#848E9C', marginBottom: 16 }}>Tap card to flip</p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <span style={{ fontSize: 13, color: '#848E9C', fontFamily: 'monospace' }}>
                            {selectedCard?.cardNumber || '**** **** **** ****'}
                        </span>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12, minHeight: 'auto' }} onClick={() => navigator.clipboard.writeText(selectedCard?.cardNumber || '')}>
                            <i className="fas fa-copy" style={{ marginRight: 4 }}></i>Copy
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {[
                            { label: 'Cardholder', value: selectedCard?.cardholderName || 'N/A' },
                            { label: 'Card Type', value: selectedCard?.type ? selectedCard.type.charAt(0).toUpperCase() + selectedCard.type.slice(1) : 'N/A' },
                            { label: 'Status', value: selectedCard?.isBlocked ? 'Blocked' : (selectedCard?.status || 'Active') },
                            { label: 'Balance', value: selectedCard?.balance ? formatCurrency(selectedCard.balance) : '$0.00' },
                        ].map(({ label, value }) => (
                            <div key={label}>
                                <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 2 }}>{label}</div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#EAECEF' }}>{value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const LockReasonModal = ({ activeModal, setActiveModal }) => {
    return (
        <div className={`modal ${activeModal === 'lock-reason-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-sm">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-lock" style={{ color: '#848E9C' }}></i>
                        Card Request Unavailable
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    <p id="lock-reason-message" style={{ fontSize: 13, color: '#848E9C', textAlign: 'center', lineHeight: 1.6 }}></p>
                </div>
                <div className="modal-footer">
                    <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setActiveModal(null)}>Close</button>
                </div>
            </div>
        </div>
    );
};

export const CardLimitsModal = ({ activeModal, setActiveModal, selectedCard }) => {
    const [limits, setLimits] = useState({
        dailySpending: selectedCard?.limits?.dailySpending || 1000,
        monthlySpending: selectedCard?.limits?.monthlySpending || 5000,
        singleTransaction: selectedCard?.limits?.singleTransaction || 500,
        atmWithdrawal: selectedCard?.limits?.atmWithdrawal || 300,
        onlinePurchases: selectedCard?.limits?.onlinePurchases || 2000,
        international: selectedCard?.limits?.international || 1000,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleLimitChange = (key, value) => setLimits(prev => ({ ...prev, [key]: parseFloat(value) || 0 }));
    const resetToDefaults = () => setLimits({ dailySpending: 1000, monthlySpending: 5000, singleTransaction: 500, atmWithdrawal: 300, onlinePurchases: 2000, international: 1000 });
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setTimeout(() => { setIsSubmitting(false); setActiveModal(null); }, 1500);
    };

    const limitOptions = [
        { key: 'dailySpending', label: 'Daily Spending', icon: 'fas fa-calendar-day', max: 2000, desc: 'Max per day' },
        { key: 'monthlySpending', label: 'Monthly Spending', icon: 'fas fa-calendar-alt', max: 10000, desc: 'Max per month' },
        { key: 'singleTransaction', label: 'Single Transaction', icon: 'fas fa-credit-card', max: 1000, desc: 'Max per transaction' },
        { key: 'atmWithdrawal', label: 'ATM Withdrawal', icon: 'fas fa-money-bill-wave', max: 1000, desc: 'Max ATM per day' },
        { key: 'onlinePurchases', label: 'Online Purchases', icon: 'fas fa-shopping-cart', max: 1000, desc: 'Max online per day' },
        { key: 'international', label: 'International', icon: 'fas fa-globe', max: 1000, desc: 'Max international' },
    ];

    return (
        <div className={`modal ${activeModal === 'card-limits-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-lg">
                <div className="modal-header">
                    <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="fas fa-tachometer-alt" style={{ color: '#F0B90B' }}></i>
                        Card Limits
                    </h2>
                    <button className="modal-close-btn" onClick={() => setActiveModal(null)}><i className="fas fa-times"></i></button>
                </div>

                <div className="modal-body">
                    <div className="modal-note" style={{ marginBottom: 16 }}>
                        <i className="fas fa-info-circle"></i>
                        <div className="modal-note-body">
                            <p className="modal-note-text">Limits protect your card from unauthorized use and reset automatically each period.</p>
                        </div>
                    </div>

                    <form id="card-limits-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {limitOptions.map(opt => (
                                <div key={opt.key} className="modal-limit-row">
                                    <div className="modal-limit-header">
                                        <div className="modal-limit-icon"><i className={opt.icon}></i></div>
                                        <div>
                                            <div className="modal-limit-name">{opt.label}</div>
                                            <div className="modal-limit-desc">{opt.desc}</div>
                                        </div>
                                    </div>
                                    <div className="modal-limit-controls">
                                        <input type="range" className="modal-limit-slider" min="0" max={opt.max} step="10" value={limits[opt.key]} onChange={e => handleLimitChange(opt.key, e.target.value)} />
                                        <div className="modal-limit-value">
                                            <span>$</span>
                                            <input type="number" value={limits[opt.key]} onChange={e => handleLimitChange(opt.key, e.target.value)} min="0" step="10" />
                                        </div>
                                    </div>
                                    <div className="modal-limit-current">Current: <strong>${limits[opt.key].toLocaleString()}</strong></div>
                                </div>
                            ))}
                        </div>
                    </form>
                </div>

                <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={resetToDefaults}>
                        <i className="fas fa-undo" style={{ marginRight: 6 }}></i>Reset
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" form="card-limits-form" className="btn-submit-card" style={{ flex: 1 }} disabled={isSubmitting}>
                        {isSubmitting ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: 6 }}></i>Saving...</> : <><i className="fas fa-save" style={{ marginRight: 6 }}></i>Save Limits</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const ChangeNameModal = ({ activeModal, setActiveModal }) => {
    const { currentUser, updateCurrentUser } = useContext(DataContext);
    const [newName, setNewName] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!newName.trim()) { setError('Name cannot be empty.'); return; }
        if (newName.trim() === currentUser?.name) { setError('That is already your name.'); return; }
        updateCurrentUser({ name: newName.trim() });
        setSuccess('Name updated successfully.');
        setTimeout(() => { setActiveModal(null); setNewName(''); setSuccess(''); }, 1200);
    };

    return (
        <div className={`modal ${activeModal === 'change-name-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-sm">
                <div className="modal-header">
                    <h2 className="modal-title">Change Full Name</h2>
                    <button className="modal-close-btn" onClick={() => { setActiveModal(null); setNewName(''); setError(''); setSuccess(''); }}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    {success && <div className="modal-success-msg">{success}</div>}
                    {error && <div className="modal-error-msg"><i className="fas fa-exclamation-circle"></i>{error}</div>}
                    <form id="change-name-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Current Name</label>
                                <div className="modal-current-value">{currentUser?.name || '—'}</div>
                                <label className="form-label">New Full Name</label>
                                <input type="text" id="new-full-name" className="form-input" value={newName} onChange={e => { setNewName(e.target.value); setError(''); }} placeholder="Enter your new name" required autoFocus />
                            </div>
                        </div>
                    </form>
                </div>
                <div className="modal-footer">
                    <button type="submit" form="change-name-form" className="btn-submit-card" style={{ flex: 1 }}>Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export const ChangeEmailModal = ({ activeModal, setActiveModal }) => {
    const { currentUser, updateCurrentUser } = useContext(DataContext);
    const [newEmail, setNewEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!newEmail.trim()) { setError('Email cannot be empty.'); return; }
        if (newEmail.trim().toLowerCase() === currentUser?.email?.toLowerCase()) { setError('That is already your email address.'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) { setError('Please enter a valid email address.'); return; }
        updateCurrentUser({ email: newEmail.trim().toLowerCase() });
        setSuccess('Email updated successfully.');
        setTimeout(() => { setActiveModal(null); setNewEmail(''); setSuccess(''); }, 1200);
    };

    return (
        <div className={`modal ${activeModal === 'change-email-modal' ? 'active' : ''}`}>
            <div className="modal-content modal-sm">
                <div className="modal-header">
                    <h2 className="modal-title">Change Email Address</h2>
                    <button className="modal-close-btn" onClick={() => { setActiveModal(null); setNewEmail(''); setError(''); setSuccess(''); }}><i className="fas fa-times"></i></button>
                </div>
                <div className="modal-body">
                    {success && <div className="modal-success-msg">{success}</div>}
                    {error && <div className="modal-error-msg"><i className="fas fa-exclamation-circle"></i>{error}</div>}
                    <form id="change-email-form" onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Current Email</label>
                                <div className="modal-current-value">{currentUser?.email || '—'}</div>
                                <label className="form-label">New Email Address</label>
                                <input type="email" id="new-email" className="form-input" value={newEmail} onChange={e => { setNewEmail(e.target.value); setError(''); }} placeholder="Enter your new email" required autoFocus />
                            </div>
                        </div>
                    </form>
                </div>
                <div className="modal-footer">
                    <button type="submit" form="change-email-form" className="btn-submit-card" style={{ flex: 1 }}>Save Changes</button>
                </div>
            </div>
        </div>
    );
};
