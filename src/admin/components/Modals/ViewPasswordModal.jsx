import React, { useState, useContext } from 'react';
import Modal from '../Modal/Modal';
import { DataContext, NotificationContext } from '../../App';

const ViewPasswordModal = ({ isOpen, onClose, lead }) => {
  const { logAdminAction } = useContext(DataContext);
  const showNotification = useContext(NotificationContext);
  const [reason, setReason] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [showText, setShowText] = useState(false);

  const handleReveal = () => {
    if (!reason.trim()) {
      showNotification('You must provide a reason before viewing the password.', 'error');
      return;
    }
    setRevealed(true);
    logAdminAction(
      'Admin',
      'View Lead Password',
      `Admin viewed password for lead ${lead?.name} (${lead?.email}). Reason: ${reason.trim()}`
    );
    showNotification(`Password access logged for ${lead?.name}.`, 'success');
  };

  const handleClose = () => {
    setReason('');
    setRevealed(false);
    setShowText(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={`View Password — ${lead ? lead.name : ''}`}>
      {!revealed ? (
        <div>
          <div style={{ background: '#1a2332', border: '1px solid #f3ba2f55', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px' }}>
            <p style={{ color: '#f3ba2f', fontSize: '0.85rem', margin: 0 }}>
              ⚠️ <strong>Security Notice:</strong> Viewing a lead password is a sensitive action and will be permanently recorded in the audit log including your name, the reason provided, and a timestamp.
            </p>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reveal-reason">Reason for Viewing Password <span style={{ color: '#ef4444' }}>*</span></label>
            <textarea
              id="reveal-reason"
              className="form-input"
              rows={3}
              placeholder="e.g., Lead requested login assistance, cannot access email..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={{ resize: 'vertical' }}
            />
            <small style={{ color: '#a3adc0', fontSize: '0.8rem' }}>This reason will be saved in the audit log.</small>
          </div>
          <button
            type="button"
            className="btn-submit-card"
            style={{ background: '#ef4444' }}
            onClick={handleReveal}
            disabled={!reason.trim()}
          >
            🔓 Reveal Password
          </button>
        </div>
      ) : (
        <div>
          <div style={{ background: '#1a2332', border: '1px solid #4ade8055', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px' }}>
            <p style={{ color: '#4ade80', fontSize: '0.85rem', margin: 0 }}>
              ✅ Access logged. This view has been recorded in the audit log.
            </p>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type={showText ? 'text' : 'password'}
                className="form-input"
                value={lead ? lead.password : ''}
                readOnly
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn-small btn-secondary"
                onClick={() => setShowText(v => !v)}
              >
                {showText ? '🙈 Hide' : '👁️ Show'}
              </button>
              <button
                type="button"
                className="btn-small btn-info"
                onClick={() => {
                  navigator.clipboard.writeText(lead?.password || '');
                  showNotification('Password copied to clipboard.', 'success');
                }}
              >
                📋 Copy
              </button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason Logged</label>
            <input type="text" className="form-input" value={reason} readOnly style={{ color: '#a3adc0' }} />
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ViewPasswordModal;
