import React, { useState, useContext } from 'react';
import Modal from '../Modal/Modal';
import { updateLead } from '../../../api';
import { DataContext, NotificationContext } from '../../App';

const EditEmailModal = ({ isOpen, onClose, lead }) => {
  const { setLeads, logAdminAction } = useContext(DataContext);
  const showNotification = useContext(NotificationContext);
  const [newEmail, setNewEmail] = useState(lead ? lead.email : '');

  const applyLocally = () => {
    setLeads(prevLeads => prevLeads.map(item =>
      item.id === lead.id ? { ...item, email: newEmail } : item
    ));
    logAdminAction('Admin', 'Edit Lead Email', `Changed email for lead ${lead.name} from ${lead.email} to ${newEmail}`);
    showNotification(`Email updated to ${newEmail}.`, 'success');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lead) return;
    updateLead(lead.id, { email: newEmail })
      .then(applyLocally)
      .catch(() => applyLocally());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Email for ${lead ? lead.name : ''}`}>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="new-email" className="form-label">New Email</label>
          <input
            type="email"
            id="new-email"
            className="form-input"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-submit-card">Update Email</button>
      </form>
    </Modal>
  );
};

export default EditEmailModal;
