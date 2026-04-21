import React, { useState, useContext } from 'react';
import Modal from '../Modal/Modal';
import { updateLead } from '../../../api';
import { DataContext, NotificationContext } from '../../App';

const SetPasswordModal = ({ isOpen, onClose, lead }) => {
  const { setLeads, logAdminAction } = useContext(DataContext);
  const showNotification = useContext(NotificationContext);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const applyLocally = () => {
    setLeads(prevLeads => prevLeads.map(item =>
      item.id === lead.id ? { ...item, password: newPassword, clientPassword: newPassword } : item
    ));
    logAdminAction('Admin', 'Set Lead Password', `Set new password for lead ${lead.name}`);
    showNotification(`Password for ${lead.name} has been reset.`, 'success');
    setNewPassword('');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lead) return;
    updateLead(lead.id, { clientPassword: newPassword })
      .then(applyLocally)
      .catch(() => applyLocally());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Set Password for ${lead ? lead.name : ''}`}>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="new-password" className="form-label">New Password</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              id="new-password"
              className="form-input"
              style={{ paddingRight: '40px' }}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength="6"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9fb1d1' }}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-submit-card">Set Password</button>
      </form>
    </Modal>
  );
};

export default SetPasswordModal;
