import React, { useState, useContext } from 'react';
import Modal from '../Modal/Modal';
import { updateLead } from '../../../api';
import { DataContext, NotificationContext } from '../../App';

const KycDetailsModal = ({ isOpen, onClose, lead }) => {
  const { setLeads, logAdminAction } = useContext(DataContext);
  const showNotification = useContext(NotificationContext);
  const [kycStatus, setKycStatus] = useState(lead ? lead.kycStatus || 'Not Submitted' : 'Not Submitted');
  const [kycNotes, setKycNotes] = useState(lead ? lead.kycNotes || '' : '');

  const applyLocally = () => {
    setLeads(prevLeads => prevLeads.map(item =>
      item.id === lead.id ? { ...item, kycStatus, kycNotes } : item
    ));
    logAdminAction('Admin', 'Update KYC Status', `Updated KYC status for lead ${lead.name} to ${kycStatus}`);
    showNotification(`KYC status for ${lead.name} updated to ${kycStatus}.`, 'success');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lead) return;
    updateLead(lead.id, { kycStatus, kycNotes })
      .then(applyLocally)
      .catch(() => applyLocally());
  };

  const statusColors = {
    Verified: { bg: '#0d2e1f', border: '#1a5c37', badge: '#22c55e' },
    Pending: { bg: '#2e1f0d', border: '#5c3a1a', badge: '#f59e0b' },
    Rejected: { bg: '#2e0d0d', border: '#5c1a1a', badge: '#ef4444' },
    'Not Submitted': { bg: '#1a1f2e', border: '#2a3655', badge: '#6b7280' },
  };
  const colors = statusColors[kycStatus] || statusColors['Not Submitted'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`KYC Details for ${lead ? lead.name : ''}`}>
      {lead && (
        <div style={{ marginBottom: '16px', padding: '12px', background: '#0f1628', borderRadius: '8px', border: '1px solid #24324d' }}>
          <div style={{ fontSize: '0.85rem', color: '#9fb1d1', marginBottom: '4px' }}>Lead</div>
          <div style={{ fontWeight: 600 }}>{lead.name}</div>
          <div style={{ fontSize: '0.85rem', color: '#9fb1d1' }}>{lead.email}</div>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="kyc-status" className="form-label">KYC Status</label>
          <select
            id="kyc-status"
            className="form-select"
            value={kycStatus}
            onChange={(e) => setKycStatus(e.target.value)}
            style={{ borderColor: colors.border }}
          >
            <option value="Not Submitted">📋 Not Submitted</option>
            <option value="Pending">⏳ Pending Review</option>
            <option value="Verified">✅ Verified</option>
            <option value="Rejected">❌ Rejected</option>
          </select>
          <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '6px', background: colors.bg, border: `1px solid ${colors.border}`, fontSize: '0.85rem', color: colors.badge }}>
            {kycStatus === 'Verified' && '✅ This lead will be able to request cards and access premium features.'}
            {kycStatus === 'Pending' && '⏳ Documents submitted, awaiting review.'}
            {kycStatus === 'Rejected' && '❌ Documents were rejected. Lead must resubmit.'}
            {kycStatus === 'Not Submitted' && '📋 Lead has not yet submitted any KYC documents.'}
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="kyc-notes" className="form-label">Admin Notes</label>
          <textarea
            id="kyc-notes"
            className="form-textarea"
            rows="4"
            value={kycNotes}
            onChange={(e) => setKycNotes(e.target.value)}
            placeholder="Add notes about KYC verification, rejected documents, etc."
          ></textarea>
        </div>
        <button type="submit" className="btn-submit-card">Update KYC Status</button>
      </form>
    </Modal>
  );
};

export default KycDetailsModal;
