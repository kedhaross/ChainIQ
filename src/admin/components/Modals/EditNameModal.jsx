import React, { useState, useContext } from 'react';
import Modal from '../Modal/Modal';
import { updateLead } from '../../../api';
import { DataContext, NotificationContext } from '../../App';

const EditNameModal = ({ isOpen, onClose, lead }) => {
  const { setLeads, logAdminAction } = useContext(DataContext);
  const showNotification = useContext(NotificationContext);
  const [newName, setNewName] = useState(lead ? lead.name : '');

  const applyLocally = () => {
    setLeads(prevLeads => prevLeads.map(item =>
      item.id === lead.id ? { ...item, name: newName } : item
    ));
    logAdminAction('Admin', 'Edit Lead Name', `Changed name for lead ${lead.name} to ${newName}`);
    showNotification(`Name updated to ${newName}.`, 'success');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lead) return;
    updateLead(lead.id, { name: newName })
      .then(applyLocally)
      .catch(() => applyLocally());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Name for ${lead ? lead.name : ''}`}>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="new-name" className="form-label">New Name</label>
          <input
            type="text"
            id="new-name"
            className="form-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-submit-card">Update Name</button>
      </form>
    </Modal>
  );
};

export default EditNameModal;
