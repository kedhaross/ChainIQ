import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
    Routes,
  Route,
  Link,
  Navigate,
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { getOffices, getTeams, getLeads, getStaffUsers, getCardData, getTransactionData, updateLead as updateLeadApi, updateStaffUser, bulkImportLeads, createOfficeApi, createTeamApi, createStaffUser, getLead } from '../api';

import Dashboard from './components/Dashboard/Dashboard.jsx';
import './index.css';
import './styles.css';
import Balances from './components/Balances/Balances.jsx';
import Transactions from './components/Transactions/Transactions.jsx';
import CardManagement from './components/CardManagement/CardManagement.jsx';
import CryptoAddresses from './components/CryptoAddresses/CryptoAddresses.jsx';
import Settings from './components/Settings/Settings.jsx';
import AuditLog from './components/AuditLog/AuditLog.jsx';
import Notifications from './components/Notifications/Notifications.jsx';
import NotificationToast from './components/NotificationToast/NotificationToast.jsx';
import Modal from './components/Modal/Modal.jsx';
import StaffLogin from './components/Login/StaffLogin.jsx';
import { adminNavItems } from './navigation';
import './components/SuperAdminPanel/SuperAdminPanel.css';
import './components/SuperAdminPanel/SuperAdminPanel-Advanced.css';
import './components/AdminComponents.css';

import {
  transactionData as initialCryptoTransactionData,
  activityLog as initialCryptoActivityLog,
  auditLog as initialCryptoAuditLog,
  cryptoData as initialCryptoData,
  cardData as initialCryptoCardData,
  cardRequestsData as initialCryptoCardRequestsData,
  withdrawalData as initialCryptoWithdrawalData,
  userFees as initialCryptoUserFees,
  clientSpecificFees as initialCryptoClientSpecificFees,
  platformSettings as initialCryptoPlatformSettings,
  displaySettings as initialCryptoDisplaySettings,
  globalAddressData as initialCryptoGlobalAddressData,
  clientAddressData as initialCryptoClientAddressData,
  createLogAdminAction,
  createLogActivity,
} from './data/data';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBuilding, 
  faTachometerAlt, 
  faUsers, 
  faUser,
  faBalanceScale, 
  faExchangeAlt, 
  faCreditCard, 
  faCoins, 
  faCog, 
  faHistory, 
  faBell,
  faTrash
} from '@fortawesome/free-solid-svg-icons';

const ROLE = {
  SUPER_ADMIN: 'Super Admin',
  OFFICE_MANAGER: 'Office Manager',
  TEAM_LEADER: 'Team Leader',
  AGENT: 'Agent',
};

export const LEAD_STATUSES = ['New','In Line','No Answer','Deposit','Failed Deposit','Didn\'t Register','Not Interested','Low Potential','NA1','NA2','NA3','Never Answer','No Potential','Wrong Person','Wrong Number','Call Back'];

const normalizeStage = (stage) => {
  if (!stage || typeof stage !== 'string') return 'Unknown';
  const normalized = stage.trim();
  if (normalized.toLowerCase() === 'contacted') {
    // 'Contacted' is intentionally removed as a visible status in Agent Portfolio.
    return 'In Line';
  }
  return normalized;
};

export const NotificationContext = React.createContext(null);
export const DataContext = React.createContext(null);

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 30, color: '#fff', background: '#000', minHeight: '100vh' }}>
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message || 'Unexpected error.'}</p>
          <p>Check console for details.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

const makeLoginLink = (userId, role) => {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  if (!role || role === ROLE.SUPER_ADMIN) return `${origin}/admin/super-admin/${userId}`;
  if (role === ROLE.OFFICE_MANAGER) return `${origin}/admin/office-manager/${userId}`;
  if (role === ROLE.TEAM_LEADER) return `${origin}/admin/team-leader/${userId}`;
  if (role === ROLE.AGENT) return `${origin}/admin/agent/${userId}`;
  return `${origin}/admin/staff-login`;
};

// --- Realistic placeholder name pools (used to seed offices, teams, agents, and leads) ---
const OFFICE_CITY_NAMES = ['New York', 'London', 'Singapore', 'Dubai'];
const TEAM_NAMES = ['Apex', 'Vanguard', 'Horizon', 'Summit', 'Pioneer'];

const OFFICE_MANAGER_NAMES = [
  'Daniel Whitmore', 'Sophia Reyes', 'Marcus Holloway', 'Isabella Chen',
];

const TEAM_LEADER_NAMES = [
  'Olivia Bennett', 'Ethan Caldwell', 'Mia Thompson', 'Noah Patterson',
  'Ava Robinson', 'Liam Foster', 'Charlotte Hayes', 'James Carter',
  'Amelia Brooks', 'Benjamin Reed', 'Harper Mitchell', 'Lucas Brennan',
  'Ella Sutton', 'Henry Walsh', 'Grace Donovan', 'Jack Sullivan',
  'Lily Hartman', 'Owen Fletcher', 'Zoe Whitaker', 'Mason Crawford',
];

const AGENT_FIRST_NAMES = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery',
  'Hayden', 'Reese', 'Skyler', 'Emerson', 'Finley', 'Harlow', 'Jamie', 'Kendall',
  'Logan', 'Parker', 'Rowan', 'Sawyer', 'Drew', 'Blair', 'Cameron', 'Devon',
];
const AGENT_LAST_NAMES = [
  'Anderson', 'Bennett', 'Carter', 'Davis', 'Evans', 'Fisher', 'Garcia', 'Hill',
  'Irwin', 'Johnson', 'King', 'Lopez', 'Morgan', 'Nelson', 'Owens', 'Parker',
  'Quinn', 'Rivera', 'Stewart', 'Turner', 'Underwood', 'Vargas', 'Walker', 'Young',
];

const LEAD_FIRST_NAMES = [
  'James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Margaret', 'Anthony', 'Betty', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Dorothy', 'Paul', 'Kimberly', 'Andrew', 'Emily', 'Joshua', 'Donna',
  'Kenneth', 'Michelle', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa',
  'Edward', 'Deborah', 'Ronald', 'Stephanie', 'Timothy', 'Rebecca', 'Jason', 'Sharon',
  'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy',
  'Nicholas', 'Shirley', 'Eric', 'Angela', 'Jonathan', 'Helen', 'Stephen', 'Anna',
  'Larry', 'Brenda', 'Justin', 'Pamela', 'Scott', 'Nicole', 'Brandon', 'Samantha',
];

const LEAD_LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
  'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
  'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
];

const pickName = (pool, idx) => pool[idx % pool.length];

const buildAgentName = (idx) =>
  `${pickName(AGENT_FIRST_NAMES, idx)} ${pickName(AGENT_LAST_NAMES, Math.floor(idx / AGENT_FIRST_NAMES.length) + idx)}`;

const buildLeadName = (idx) => ({
  first: pickName(LEAD_FIRST_NAMES, idx),
  last: pickName(LEAD_LAST_NAMES, Math.floor(idx / LEAD_FIRST_NAMES.length) + idx),
});

const slugifyEmail = (firstName, lastName, idx) =>
  `${firstName}.${lastName}${idx}`.toLowerCase().replace(/[^a-z0-9.]/g, '');

const initialData = (() => {
  const offices = [];
  const teams = [];
  const users = [];
  const leads = [];

  const superAdmin = {
    id: 'super1',
    name: 'Alexander Reid',
    role: ROLE.SUPER_ADMIN,
    email: 'alexander.reid@company.com',
    password: 'super123',
    loginLink: makeLoginLink('super1', ROLE.SUPER_ADMIN),
    isLoggedIn: true,
  };
  users.push(superAdmin);

  const countries = [
    { name: 'United States', code: 'US', phone: '+1' },
    { name: 'India', code: 'IN', phone: '+91' },
    { name: 'Canada', code: 'CA', phone: '+1' },
    { name: 'United Kingdom', code: 'GB', phone: '+44' },
    { name: 'Australia', code: 'AU', phone: '+61' },
  ];

  let agentCounter = 0;

  // Helper to build a fully-fleshed lead record with realistic name + credentials.
  const buildLead = ({
    id, idx, country, registeredAt, stage,
    assignedToOffice = null, assignedToTeam = null, assignedToAgent = null,
    assignedBy = '', comment = '',
    funnel = 'Inbound', affiliate = 'Affiliate A',
    extra = {},
  }) => {
    const { first, last } = buildLeadName(idx);
    const emailSlug = slugifyEmail(first, last, idx);
    const fullName = `${first} ${last}`;
    return {
      id,
      name: fullName,
      firstName: first,
      lastName: last,
      phone: `${country.phone} 555 ${1000 + (idx % 8999)}`,
      email: `${emailSlug}@example.com`,
      country: country.name,
      countryCode: country.code,
      stage,
      comment,
      assignedToOffice,
      assignedToTeam,
      assignedToAgent,
      assignedBy,
      funnel,
      affiliate,
      lastCommentDate: registeredAt.toISOString().split('T')[0],
      registeredDate: registeredAt.toISOString().split('T')[0],
      commentHistory: [],
      isOnline: false,
      // Default password every lead can use (admins can change via the CRM Edit Lead modal).
      clientPassword: 'lead123',
      chatMessages: [],
      kycStatus: 'Not Submitted',
      kycDocuments: [],
      kycNotes: '',
      depositRecord: null,
      withdrawalRecord: null,
      activityRecord: { lastLogin: registeredAt.toISOString().split('T')[0], pageViews: 0, sessions: 0 },
      ...extra,
    };
  };

  let leaderCounter = 0;
  for (let o = 1; o <= 4; o += 1) {
    const officeId = `office-${o}`;
    const officeName = `${OFFICE_CITY_NAMES[(o - 1) % OFFICE_CITY_NAMES.length]} Office`;
    const managerId = `office-${o}-manager`;
    const managerName = OFFICE_MANAGER_NAMES[(o - 1) % OFFICE_MANAGER_NAMES.length];

    offices.push({ id: officeId, name: officeName, managerId });

    users.push({
      id: managerId,
      name: managerName,
      role: ROLE.OFFICE_MANAGER,
      officeId,
      email: `${managerName.toLowerCase().replace(/\s+/g, '.')}@company.com`,
      password: `office${o}123`,
      loginLink: makeLoginLink(managerId, ROLE.OFFICE_MANAGER),
      isLoggedIn: false,
    });

    for (let t = 0; t < 5; t += 1) {
      const teamBaseName = TEAM_NAMES[t % TEAM_NAMES.length];
      const teamId = `${officeId}-team-${teamBaseName.toLowerCase()}`;
      const leaderId = `${officeId}-leader-${teamBaseName.toLowerCase()}`;
      const teamLeaderName = TEAM_LEADER_NAMES[leaderCounter % TEAM_LEADER_NAMES.length];
      leaderCounter += 1;

      teams.push({ id: teamId, name: `Team ${teamBaseName}`, officeId, leaderId, maxSize: 8 });

      users.push({
        id: leaderId,
        name: teamLeaderName,
        role: ROLE.TEAM_LEADER,
        officeId,
        teamId,
        email: `${teamLeaderName.toLowerCase().replace(/\s+/g, '.')}@company.com`,
        password: `leader${o}${t}pass`,
        loginLink: makeLoginLink(leaderId, ROLE.TEAM_LEADER),
        isLoggedIn: false,
      });

      for (let a = 1; a <= 8; a += 1) {
        const agentId = `${teamId}-agent-${a}`;
        const agentName = buildAgentName(agentCounter);
        agentCounter += 1;

        users.push({
          id: agentId,
          name: agentName,
          role: ROLE.AGENT,
          officeId,
          teamId,
          email: `${agentName.toLowerCase().replace(/\s+/g, '.')}@company.com`,
          password: `agent${o}${t}${a}pass`,
          loginLink: makeLoginLink(agentId, ROLE.AGENT),
          isLoggedIn: false,
        });

        // Each agent gets 20 leads assigned directly to them
        for (let l = 1; l <= 20; l += 1) {
          const leadIndex = (o - 1) * 5 * 8 * 20 + t * 8 * 20 + (a - 1) * 20 + l;
          const status = LEAD_STATUSES[leadIndex % LEAD_STATUSES.length];
          const country = countries[leadIndex % countries.length];
          const registeredAt = new Date(Date.now() - ((leadIndex % 60) + 1) * 86400000);
          const lastContactedAt = new Date(registeredAt.getTime() + (((leadIndex * 3) % 15) + 1) * 86400000);

          leads.push(buildLead({
            id: `lead-agent-${leadIndex}`,
            idx: leadIndex,
            country,
            registeredAt,
            stage: status,
            assignedToOffice: officeId,
            assignedToTeam: teamId,
            assignedToAgent: agentId,
            assignedBy: `Super Admin → ${officeName} → Team ${teamBaseName} → ${agentName}`,
            comment: `Lead assigned to ${agentName}`,
            funnel: ['Inbound', 'Outbound', 'Referral', 'Cold Call'][leadIndex % 4],
            affiliate: ['Affiliate A', 'Affiliate B', 'Affiliate C', 'Affiliate D'][leadIndex % 4],
            extra: {
              lastCommentDate: lastContactedAt.toISOString().split('T')[0],
              commentHistory: [{ text: `Assigned to ${agentName}`, by: teamLeaderName, date: registeredAt.toISOString().split('T')[0] }],
              depositRecord: leadIndex % 5 === 0 ? { status: 'Deposit', amount: Math.floor((leadIndex * 17) % 2000) + 500, date: lastContactedAt.toISOString().split('T')[0] } : null,
              withdrawalRecord: leadIndex % 7 === 0 ? { amount: Math.floor((leadIndex * 11) % 500) + 100, date: lastContactedAt.toISOString().split('T')[0] } : null,
              activityRecord: { lastLogin: registeredAt.toISOString().split('T')[0], pageViews: Math.floor((leadIndex * 7) % 100) + 10, sessions: Math.floor((leadIndex * 3) % 20) + 1 },
            },
          }));
        }
      }

      // Each team also has 25 leads assigned at team level only (pending agent assignment)
      for (let l = 1; l <= 25; l += 1) {
        const teamLeadIdx = 10000 + (o - 1) * 5 * 25 + t * 25 + l;
        const status = LEAD_STATUSES[teamLeadIdx % LEAD_STATUSES.length];
        const country = countries[teamLeadIdx % countries.length];
        const registeredAt = new Date(Date.now() - ((teamLeadIdx % 30) + 1) * 86400000);

        leads.push(buildLead({
          id: `lead-team-${teamLeadIdx}`,
          idx: teamLeadIdx,
          country,
          registeredAt,
          stage: status,
          assignedToOffice: officeId,
          assignedToTeam: teamId,
          assignedBy: `Super Admin → ${officeName} → Team ${teamBaseName}`,
          comment: `Pending agent assignment — Team ${teamBaseName}, ${officeName}`,
          funnel: ['Inbound', 'Outbound'][teamLeadIdx % 2],
          affiliate: ['Affiliate A', 'Affiliate B'][teamLeadIdx % 2],
        }));
      }
    }

    // Each office also has 100 leads assigned at office level only (pending team assignment)
    for (let l = 1; l <= 100; l += 1) {
      const officeLeadIdx = 20000 + (o - 1) * 100 + l;
      const status = LEAD_STATUSES[officeLeadIdx % LEAD_STATUSES.length];
      const country = countries[officeLeadIdx % countries.length];
      const registeredAt = new Date(Date.now() - ((officeLeadIdx % 45) + 1) * 86400000);

      leads.push(buildLead({
        id: `lead-office-${officeLeadIdx}`,
        idx: officeLeadIdx,
        country,
        registeredAt,
        stage: status,
        assignedToOffice: officeId,
        assignedBy: `Super Admin → ${officeName}`,
        comment: `Pending team assignment — ${officeName}`,
        funnel: ['Inbound', 'Referral'][officeLeadIdx % 2],
        affiliate: ['Affiliate C', 'Affiliate D'][officeLeadIdx % 2],
      }));
    }
  }

  // Unassigned leads — visible only to Super Admin (the central lead pool)
  for (let l = 1; l <= 200; l += 1) {
    const poolIdx = 30000 + l;
    const country = countries[poolIdx % countries.length];
    const registeredAt = new Date(Date.now() - ((poolIdx % 20) + 1) * 86400000);

    leads.push(buildLead({
      id: `lead-pool-${poolIdx}`,
      idx: poolIdx,
      country,
      registeredAt,
      stage: 'New',
      assignedBy: 'Super Admin Pool',
      comment: 'Unassigned — awaiting Super Admin allocation',
      funnel: ['Cold Call', 'Inbound'][poolIdx % 2],
      affiliate: ['Affiliate A', 'Affiliate B'][poolIdx % 2],
    }));
  }

  return { users, offices, teams, leads, deletedLeads: [], sysNotifications: [] };
})();

const getOfficeName = (officeId, offices) => offices.find((o) => o.id === officeId)?.name || '-';
const getTeamName = (teamId, teams) => teams.find((t) => t.id === teamId)?.name || '-';
const getUserName = (userId, users) => users.find((u) => u.id === userId)?.name || '-';

const normalizeLeadAssignment = (lead, users, teams) => {
  if (!lead) return lead;
  const normalized = { ...lead };
  const agent = normalized.assignedToAgent ? users.find((u) => u.id === normalized.assignedToAgent) : null;
  const team = normalized.assignedToTeam ? teams.find((t) => t.id === normalized.assignedToTeam) : null;

  if (agent) {
    normalized.assignedToTeam = agent.teamId || null;
    normalized.assignedToOffice = agent.officeId || null;
  } else if (team) {
    normalized.assignedToOffice = team.officeId || null;
  }

  if (normalized.assignedToTeam) {
    const teamFromLead = teams.find((t) => t.id === normalized.assignedToTeam);
    if (teamFromLead) {
      normalized.assignedToOffice = teamFromLead.officeId || normalized.assignedToOffice;
    }
  }

  return normalized;
};

const getCountryFlag = (code, countryName) => {
  if (!code || typeof code !== 'string') {
    return <span className="flag-fallback" title={countryName || 'Unknown'}>🏳️</span>;
  }
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) {
    return <span className="flag-fallback" title={countryName || code}>{code}</span>;
  }
  const emoji = normalized
    .split('')
    .map((char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65))
    .join('');
  const url = `https://flagcdn.com/24x18/${normalized.toLowerCase()}.png`;
  return (
    <span className="country-flag-wrapper" title={countryName || normalized}>
      <span className="flag-emoji" aria-label={`Flag of ${countryName || normalized}`} role="img">{emoji}</span>
      <img
        className="flag-image"
        src={url}
        alt={countryName || normalized}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    </span>
  );
};
const getTeamAgentCount = (teamId, users) => users.filter((u) => u.role === ROLE.AGENT && u.teamId === teamId).length;
const countByRole = (users, role) => users.filter((u) => u.role === role).length;
const countOnlineByRole = (users, role) => users.filter((u) => u.role === role && u.isLoggedIn).length;

const formatLeadId = (id) => {
  if (!id || typeof id !== 'string') return '#00000';
  const match = id.match(/(\d+)/);
  const num = match ? Number(match[1]) : NaN;
  if (Number.isNaN(num)) return '#00000';
  return `#${String(num).padStart(5, '0')}`;
};

const statusClass = (stage) => {
  const key = stage
    ?.toLowerCase()
    ?.replace(/[^a-z0-9]+/g, '-')
    ?.replace(/^-+|-+$/g, '') || 'unknown';
  return `status-${key}`;
};

function AllLeadsTable({ data, setData, setLeadAssignment, showNotification }) {
  const [search, setSearch] = useState('');
  const [filterOffice, setFilterOffice] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterAgent, setFilterAgent] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [binPage, setBinPage] = useState(1);
  const pageSize = 20;
  const [view, setView] = useState('active'); // 'active' | 'bin'

  // Bulk selection & assignment state
  const [selected, setSelected] = useState([]);
  const [bulkMode, setBulkMode] = useState(null); // null | 'assign' | 'shuffle'
  const [bulkOfficeId, setBulkOfficeId] = useState('');
  const [bulkTeamId, setBulkTeamId] = useState('');
  const [bulkAgentId, setBulkAgentId] = useState('');
  const [shuffleScope, setShuffleScope] = useState('agents'); // 'offices' | 'teams' | 'agents'
  const [shuffleTargets, setShuffleTargets] = useState([]); // array of ids
  const [shuffleStatus, setShuffleStatus] = useState(''); // optional pre-filter

  // Lead profile modal state
  const [profileLead, setProfileLead] = useState(null);
  const [profileStage, setProfileStage] = useState('');
  const [profileComment, setProfileComment] = useState('');
  const [reassignOfficeId, setReassignOfficeId] = useState('');
  const [reassignTeamId, setReassignTeamId] = useState('');
  const [reassignAgentId, setReassignAgentId] = useState('');

  // Edit + KYC review modal state for inline row buttons
  const [editingLead, setEditingLead] = useState(null);
  const [kycReviewLead, setKycReviewLead] = useState(null);

  // Enter lead's own account (admin impersonation — no password required)
  const enterLeadAccount = async (lead) => {
    try {
      if (!lead || !lead.id) {
        showNotification('Invalid lead.');
        return;
      }
      try {
        sessionStorage.setItem('chainiq_impersonate_lead', JSON.stringify(lead));
      } catch (storageErr) {
        console.warn('Could not stash lead for impersonation:', storageErr);
      }
      window.location.href = `${window.location.origin}/login?impersonateLeadId=${encodeURIComponent(lead.id)}`;
    } catch (err) {
      console.error('Failed to enter lead account:', err);
      showNotification('Could not enter lead account.');
    }
  };

  // Bulk assign all selected leads to one specific office/team/agent
  const handleBulkAssign = () => {
    if (selected.length === 0) { showNotification('Select at least one lead first.'); return; }
    if (!bulkOfficeId && !bulkTeamId && !bulkAgentId) {
      showNotification('Pick a destination (office, team, or agent).');
      return;
    }
    let officeId = bulkOfficeId || null;
    let teamId = bulkTeamId || null;
    let agentId = bulkAgentId || null;
    // Derive parent ids if a child is chosen
    if (agentId) {
      const agent = data.users.find(u => u.id === agentId);
      if (agent) { teamId = teamId || agent.teamId; officeId = officeId || agent.officeId; }
    }
    if (teamId) {
      const team = data.teams.find(t => t.id === teamId);
      if (team) { officeId = officeId || team.officeId; }
    }
    selected.forEach(lid => setLeadAssignment({ leadId: lid, officeId, teamId, agentId }));
    showNotification(`${selected.length} lead(s) reassigned.`);
    setSelected([]);
    setBulkOfficeId(''); setBulkTeamId(''); setBulkAgentId('');
    setBulkMode(null);
  };

  // Shuffle (round-robin) selected leads among chosen targets
  const handleShuffle = () => {
    if (shuffleTargets.length === 0) { showNotification('Pick at least one target to shuffle into.'); return; }
    let pool = selected.length > 0 ? data.leads.filter(l => selected.includes(l.id)) : data.leads.filter(l => !l.assignedToAgent);
    if (shuffleStatus) pool = pool.filter(l => normalizeStage(l.stage) === shuffleStatus);
    if (pool.length === 0) { showNotification('No leads match the shuffle pool.'); return; }
    pool.forEach((lead, idx) => {
      const targetId = shuffleTargets[idx % shuffleTargets.length];
      let officeId = null, teamId = null, agentId = null;
      if (shuffleScope === 'offices') {
        officeId = targetId;
      } else if (shuffleScope === 'teams') {
        const team = data.teams.find(t => t.id === targetId);
        teamId = targetId;
        officeId = team ? team.officeId : null;
      } else if (shuffleScope === 'agents') {
        const agent = data.users.find(u => u.id === targetId);
        agentId = targetId;
        teamId = agent ? agent.teamId : null;
        officeId = agent ? agent.officeId : null;
      }
      setLeadAssignment({ leadId: lead.id, officeId, teamId, agentId });
    });
    showNotification(`Shuffled ${pool.length} lead(s) across ${shuffleTargets.length} ${shuffleScope}.`);
    setSelected([]);
    setShuffleTargets([]);
    setShuffleStatus('');
    setBulkMode(null);
  };

  const toggleShuffleTarget = (id) => {
    setShuffleTargets(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const openProfile = (lead) => {
    setProfileLead(lead);
    setProfileStage(lead.stage || '');
    setProfileComment(lead.comment || '');
    setReassignOfficeId(lead.assignedToOffice || '');
    setReassignTeamId(lead.assignedToTeam || '');
    setReassignAgentId(lead.assignedToAgent || '');
  };

  const closeProfile = () => setProfileLead(null);

  const saveProfile = () => {
    if (!profileLead) return;
    setLeadAssignment({ leadId: profileLead.id, officeId: reassignOfficeId || null, teamId: reassignTeamId || null, agentId: reassignAgentId || null });
    setData(prev => ({ ...prev, leads: prev.leads.map(l => l.id === profileLead.id ? { ...l, stage: profileStage, comment: profileComment } : l) }));
    showNotification(`${profileLead.firstName} ${profileLead.lastName} updated.`);
    closeProfile();
  };

  const unassignLead = () => {
    if (!profileLead) return;
    setLeadAssignment({ leadId: profileLead.id, officeId: null, teamId: null, agentId: null });
    showNotification(`${profileLead.firstName} ${profileLead.lastName} returned to pool.`);
    closeProfile();
  };

  const deleteLead = (lead) => {
    if (!window.confirm(`Move "${lead.firstName} ${lead.lastName}" to bin?`)) return;
    const now = new Date().toISOString();
    setData(prev => ({
      ...prev,
      leads: prev.leads.filter(l => l.id !== lead.id),
      deletedLeads: [...(prev.deletedLeads || []), { ...lead, deletedAt: now }],
    }));
    showNotification(`${lead.firstName} ${lead.lastName} moved to bin.`);
    if (profileLead?.id === lead.id) closeProfile();
  };

  const restoreLead = (lead) => {
    const { deletedAt, ...restoredLead } = lead;
    setData(prev => ({
      ...prev,
      deletedLeads: (prev.deletedLeads || []).filter(l => l.id !== lead.id),
      leads: [...prev.leads, restoredLead],
    }));
    showNotification(`${lead.firstName} ${lead.lastName} restored.`);
  };

  const permanentDelete = (lead) => {
    if (!window.confirm(`Permanently delete "${lead.firstName} ${lead.lastName}"? This cannot be undone.`)) return;
    setData(prev => ({ ...prev, deletedLeads: (prev.deletedLeads || []).filter(l => l.id !== lead.id) }));
    showNotification(`${lead.firstName} ${lead.lastName} permanently deleted.`);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data.leads.filter(lead => {
      if (showUnassignedOnly && lead.assignedToAgent) return false;
      if (filterOffice && lead.assignedToOffice !== filterOffice) return false;
      if (filterTeam && lead.assignedToTeam !== filterTeam) return false;
      if (filterAgent && lead.assignedToAgent !== filterAgent) return false;
      if (filterStatus && normalizeStage(lead.stage) !== filterStatus) return false;
      if (q && !(
        (lead.firstName || '').toLowerCase().includes(q) ||
        (lead.lastName || '').toLowerCase().includes(q) ||
        (lead.email || '').toLowerCase().includes(q) ||
        (lead.phone || '').toLowerCase().includes(q) ||
        (lead.country || '').toLowerCase().includes(q)
      )) return false;
      return true;
    });
  }, [data.leads, search, filterOffice, filterTeam, filterAgent, filterStatus, showUnassignedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const deletedLeads = data.deletedLeads || [];
  const binTotalPages = Math.max(1, Math.ceil(deletedLeads.length / pageSize));
  const pagedBin = deletedLeads.slice((binPage - 1) * pageSize, binPage * pageSize);

  const teamsForFilter = filterOffice ? data.teams.filter(t => t.officeId === filterOffice) : data.teams;
  const agentsForFilter = filterTeam ? data.users.filter(u => u.role === ROLE.AGENT && u.teamId === filterTeam) : data.users.filter(u => u.role === ROLE.AGENT);

  const unassignedCount = data.leads.filter(l => !l.assignedToOffice).length;
  const poolCount = data.leads.filter(l => l.assignedToOffice && !l.assignedToTeam).length;
  const pendingAgentCount = data.leads.filter(l => l.assignedToTeam && !l.assignedToAgent).length;
  const assignedCount = data.leads.filter(l => l.assignedToAgent).length;

  const profileOffice = profileLead ? data.offices.find(o => o.id === profileLead.assignedToOffice) : null;
  const profileTeam = profileLead ? data.teams.find(t => t.id === profileLead.assignedToTeam) : null;
  const profileAgent = profileLead ? data.users.find(u => u.id === profileLead.assignedToAgent) : null;

  return (
    <div>
      {/* View toggle: Active | Bin */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={`super-admin-btn super-admin-btn-small${view === 'active' ? '' : ' super-admin-btn-secondary'}`}
          onClick={() => setView('active')}
        >
          📋 Active Leads ({data.leads.length})
        </button>
        <button
          className={`super-admin-btn super-admin-btn-small${view === 'bin' ? '' : ' super-admin-btn-secondary'}`}
          onClick={() => setView('bin')}
        >
          🗑️ Bin ({deletedLeads.length})
        </button>
      </div>

      {view === 'bin' ? (
        /* ── BIN VIEW ── */
        <div>
          <div style={{ fontSize: 13, color: '#848E9C', marginBottom: 12 }}>
            Deleted leads can be restored or permanently removed.
          </div>
          {pagedBin.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#848E9C' }}>The bin is empty.</div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Country</th>
                    <th>Last Assignment</th>
                    <th>Deleted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedBin.map(lead => (
                    <tr key={lead.id}>
                      <td style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</td>
                      <td style={{ fontSize: 12, color: '#848E9C' }}>{lead.email}</td>
                      <td>{getCountryFlag(lead.countryCode, lead.country)} {lead.country}</td>
                      <td style={{ fontSize: 12, color: '#848E9C' }}>
                        {lead.assignedToAgent ? getUserName(lead.assignedToAgent, data.users) :
                          lead.assignedToTeam ? getTeamName(lead.assignedToTeam, data.teams) :
                          lead.assignedToOffice ? getOfficeName(lead.assignedToOffice, data.offices) : 'Pool'}
                      </td>
                      <td style={{ fontSize: 11, color: '#848E9C' }}>{lead.deletedAt ? new Date(lead.deletedAt).toLocaleDateString() : '—'}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button className="super-admin-btn super-admin-btn-small" onClick={() => restoreLead(lead)}>↩ Restore</button>
                        <button className="super-admin-btn super-admin-btn-small" style={{ background: '#c0392b', color: '#fff' }} onClick={() => permanentDelete(lead)}>✕ Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {binTotalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
              <button className="super-admin-btn super-admin-btn-small" disabled={binPage === 1} onClick={() => setBinPage(1)}>«</button>
              <button className="super-admin-btn super-admin-btn-small" disabled={binPage === 1} onClick={() => setBinPage(p => p - 1)}>‹ Prev</button>
              <span style={{ color: '#848E9C', fontSize: 12 }}>Page {binPage} of {binTotalPages}</span>
              <button className="super-admin-btn super-admin-btn-small" disabled={binPage >= binTotalPages} onClick={() => setBinPage(p => p + 1)}>Next ›</button>
              <button className="super-admin-btn super-admin-btn-small" disabled={binPage >= binTotalPages} onClick={() => setBinPage(binTotalPages)}>»</button>
            </div>
          )}
        </div>
      ) : (
        /* ── ACTIVE LEADS VIEW ── */
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 16 }}>
            {[
              { label: 'Unassigned Pool', value: unassignedCount, color: '#F0B90B' },
              { label: 'Pending Team', value: poolCount, color: '#848E9C' },
              { label: 'Pending Agent', value: pendingAgentCount, color: '#5da8ff' },
              { label: 'With Agents', value: assignedCount, color: '#0ECB81' },
              { label: 'Total', value: data.leads.length, color: '#EAECEF' },
            ].map(s => (
              <div key={s.label} style={{ background: '#1E2026', border: '1px solid #2B3139', borderRadius: 6, padding: '10px 14px' }}>
                <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <input className="super-admin-input" placeholder="Search name, email, phone, country..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ flex: 2, minWidth: 180 }} />
            <select className="super-admin-select" value={filterOffice} onChange={e => { setFilterOffice(e.target.value); setFilterTeam(''); setFilterAgent(''); setPage(1); }} style={{ flex: 1, minWidth: 120 }}>
              <option value="">All Offices</option>
              {data.offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
            <select className="super-admin-select" value={filterTeam} onChange={e => { setFilterTeam(e.target.value); setFilterAgent(''); setPage(1); }} style={{ flex: 1, minWidth: 120 }}>
              <option value="">All Teams</option>
              {teamsForFilter.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select className="super-admin-select" value={filterAgent} onChange={e => { setFilterAgent(e.target.value); setPage(1); }} style={{ flex: 1, minWidth: 120 }}>
              <option value="">All Agents</option>
              {agentsForFilter.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <select className="super-admin-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} style={{ flex: 1, minWidth: 120 }}>
              <option value="">All Statuses</option>
              {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {(search || filterOffice || filterTeam || filterAgent || filterStatus) && (
              <button className="super-admin-btn super-admin-btn-small" onClick={() => { setSearch(''); setFilterOffice(''); setFilterTeam(''); setFilterAgent(''); setFilterStatus(''); setPage(1); }}>Clear</button>
            )}
          </div>

          {/* Quick action toolbar: Unassigned filter + bulk / shuffle entry */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10, alignItems: 'center' }}>
            <button
              className={`super-admin-btn super-admin-btn-small${showUnassignedOnly ? '' : ' super-admin-btn-secondary'}`}
              onClick={() => { setShowUnassignedOnly(v => !v); setPage(1); }}
              style={showUnassignedOnly ? { background: '#F0B90B', color: '#0B0E11' } : {}}
            >
              {showUnassignedOnly ? '✓ Showing Unassigned' : '👤 Show Unassigned Only'}
            </button>
            <button
              className={`super-admin-btn super-admin-btn-small${bulkMode === 'assign' ? '' : ' super-admin-btn-secondary'}`}
              onClick={() => setBulkMode(bulkMode === 'assign' ? null : 'assign')}
            >
              📌 Bulk Assign / Reassign
            </button>
            <button
              className={`super-admin-btn super-admin-btn-small${bulkMode === 'shuffle' ? '' : ' super-admin-btn-secondary'}`}
              onClick={() => setBulkMode(bulkMode === 'shuffle' ? null : 'shuffle')}
            >
              🔀 Shuffle / Distribute
            </button>
            {selected.length > 0 && (
              <span style={{ color: '#F0B90B', fontSize: 12, fontWeight: 600 }}>
                {selected.length} selected
                <button onClick={() => setSelected([])} style={{ marginLeft: 8, background: 'transparent', border: '1px solid #2B3139', color: '#848E9C', fontSize: 11, padding: '3px 8px', borderRadius: 4, cursor: 'pointer' }}>clear</button>
              </span>
            )}
          </div>

          {/* Bulk Assign / Reassign panel */}
          {bulkMode === 'assign' && (
            <div style={{ background: '#1E2026', border: '1px solid #F0B90B', borderRadius: 8, padding: 14, marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: '#F0B90B', fontWeight: 600, marginBottom: 10 }}>
                Bulk Assign / Reassign — {selected.length} lead(s) selected
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: '1 1 160px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Office</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={bulkOfficeId} onChange={e => { setBulkOfficeId(e.target.value); setBulkTeamId(''); setBulkAgentId(''); }}>
                    <option value="">— None (Pool) —</option>
                    {data.offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: '1 1 160px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Team</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={bulkTeamId} onChange={e => { setBulkTeamId(e.target.value); setBulkAgentId(''); }} disabled={!bulkOfficeId}>
                    <option value="">— None —</option>
                    {data.teams.filter(t => t.officeId === bulkOfficeId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: '1 1 160px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Agent</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={bulkAgentId} onChange={e => setBulkAgentId(e.target.value)} disabled={!bulkTeamId}>
                    <option value="">— None —</option>
                    {data.users.filter(u => u.role === ROLE.AGENT && u.teamId === bulkTeamId).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <button className="super-admin-btn" onClick={handleBulkAssign} disabled={selected.length === 0}>Apply</button>
              </div>
              <div style={{ fontSize: 11, color: '#848E9C', marginTop: 8 }}>
                Tip: leaving fields empty assigns to the highest level you picked. Reassigning works the same way — already-assigned leads will move.
              </div>
            </div>
          )}

          {/* Shuffle / Distribute panel */}
          {bulkMode === 'shuffle' && (
            <div style={{ background: '#1E2026', border: '1px solid #5da8ff', borderRadius: 8, padding: 14, marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: '#5da8ff', fontWeight: 600, marginBottom: 10 }}>
                Shuffle / Distribute — {selected.length > 0 ? `${selected.length} selected lead(s)` : 'all leads with no agent'}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Distribute among</div>
                  <select className="super-admin-select" value={shuffleScope} onChange={e => { setShuffleScope(e.target.value); setShuffleTargets([]); }}>
                    <option value="offices">Offices</option>
                    <option value="teams">Teams</option>
                    <option value="agents">Agents</option>
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Filter by status (optional)</div>
                  <select className="super-admin-select" value={shuffleStatus} onChange={e => setShuffleStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 6 }}>
                Pick targets ({shuffleTargets.length} selected):
              </div>
              <div style={{ maxHeight: 140, overflowY: 'auto', background: '#0B0E11', border: '1px solid #2B3139', borderRadius: 6, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {(shuffleScope === 'offices' ? data.offices.map(o => ({ id: o.id, label: o.name })) :
                  shuffleScope === 'teams' ? data.teams.map(t => ({ id: t.id, label: `${t.name} (${getOfficeName(t.officeId, data.offices)})` })) :
                  data.users.filter(u => u.role === ROLE.AGENT).map(u => ({ id: u.id, label: `${u.name} · ${getTeamName(u.teamId, data.teams)}` }))
                ).map(t => (
                  <button
                    key={t.id}
                    onClick={() => toggleShuffleTarget(t.id)}
                    style={{
                      padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer',
                      background: shuffleTargets.includes(t.id) ? '#5da8ff' : '#1E2026',
                      color: shuffleTargets.includes(t.id) ? '#0B0E11' : '#EAECEF',
                      border: '1px solid #2B3139', fontWeight: shuffleTargets.includes(t.id) ? 600 : 400,
                    }}
                  >{t.label}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="super-admin-btn" style={{ background: '#5da8ff', color: '#0B0E11' }} onClick={handleShuffle} disabled={shuffleTargets.length === 0}>🔀 Shuffle Now</button>
                <button className="super-admin-btn super-admin-btn-small super-admin-btn-secondary" onClick={() => setShuffleTargets([])}>Clear targets</button>
              </div>
            </div>
          )}

          <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 8 }}>
            Click any row to open the lead profile. Showing {paged.length} of {filtered.length} leads (page {page}/{totalPages})
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: 28 }}>
                    <input
                      type="checkbox"
                      checked={paged.length > 0 && paged.every(l => selected.includes(l.id))}
                      onChange={e => {
                        if (e.target.checked) setSelected([...new Set([...selected, ...paged.map(l => l.id)])]);
                        else setSelected(selected.filter(id => !paged.find(l => l.id === id)));
                      }}
                    />
                  </th>
                  <th>Name</th>
                  <th>Country</th>
                  <th>Status</th>
                  <th>Office</th>
                  <th>Team</th>
                  <th>Agent</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 20, color: '#848E9C' }}>No leads match your filters.</td></tr>
                ) : paged.map(lead => (
                  <tr key={lead.id} style={{ cursor: 'pointer', background: selected.includes(lead.id) ? '#1E2026' : undefined }} onClick={() => openProfile(lead)}>
                    <td onClick={e => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(lead.id)}
                        onChange={e => setSelected(e.target.checked ? [...selected, lead.id] : selected.filter(id => id !== lead.id))}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</div>
                      <div style={{ fontSize: 11, color: '#848E9C' }}>{lead.email}</div>
                    </td>
                    <td>{getCountryFlag(lead.countryCode, lead.country)} {lead.country}</td>
                    <td><span className={`status-badge ${statusClass(lead.stage)}`}>{normalizeStage(lead.stage)}</span></td>
                    <td style={{ color: lead.assignedToOffice ? '#EAECEF' : '#F0B90B', fontSize: 12 }}>
                      {lead.assignedToOffice ? getOfficeName(lead.assignedToOffice, data.offices) : 'Pool'}
                    </td>
                    <td style={{ color: lead.assignedToTeam ? '#EAECEF' : '#848E9C', fontSize: 12 }}>
                      {lead.assignedToTeam ? getTeamName(lead.assignedToTeam, data.teams) : '—'}
                    </td>
                    <td style={{ color: lead.assignedToAgent ? '#0ECB81' : '#848E9C', fontSize: 12 }}>
                      {lead.assignedToAgent ? getUserName(lead.assignedToAgent, data.users) : '—'}
                    </td>
                    <td style={{ fontSize: 11, color: '#848E9C' }}>{lead.registeredDate || '—'}</td>
                    <td onClick={e => e.stopPropagation()} style={{ whiteSpace: 'nowrap' }}>
                      <button className="super-admin-btn super-admin-btn-small" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => openProfile(lead)}>Open</button>
                      <button
                        className="super-admin-btn super-admin-btn-small"
                        style={{ fontSize: 11, padding: '4px 10px', marginLeft: 4, background: '#3a7bd5', color: '#fff', fontWeight: 600 }}
                        onClick={() => { setEditingLead(lead); }}
                        title="Edit lead profile fields"
                      >✏ Edit</button>
                      <button
                        className="super-admin-btn super-admin-btn-small"
                        style={{ fontSize: 11, padding: '4px 10px', marginLeft: 4, background: '#9b59b6', color: '#fff', fontWeight: 600 }}
                        onClick={() => { setKycReviewLead(lead); }}
                        title="Review KYC documents"
                      >🪪 KYC</button>
                      <button
                        className="super-admin-btn super-admin-btn-small"
                        style={{ fontSize: 11, padding: '4px 10px', marginLeft: 4, background: '#0ECB81', color: '#0B0E11', fontWeight: 600 }}
                        onClick={() => enterLeadAccount(lead)}
                        title="Log in to this lead's own account"
                      >Enter</button>
                      <button className="super-admin-btn super-admin-btn-small" style={{ fontSize: 11, padding: '4px 10px', marginLeft: 4, background: '#c0392b', color: '#fff' }} onClick={() => deleteLead(lead)} title="Move to Recycle Bin">🗑 Bin</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
              <button className="super-admin-btn super-admin-btn-small" disabled={page === 1} onClick={() => setPage(1)}>«</button>
              <button className="super-admin-btn super-admin-btn-small" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
              <span style={{ color: '#848E9C', fontSize: 12 }}>Page {page} of {totalPages}</span>
              <button className="super-admin-btn super-admin-btn-small" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
              <button className="super-admin-btn super-admin-btn-small" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>»</button>
            </div>
          )}
        </div>
      )}

      {/* ── LEAD PROFILE MODAL ── */}
      {profileLead && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 2000, overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 16px' }} onClick={closeProfile}>
          <div style={{ background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, width: '100%', maxWidth: 860, padding: 28, position: 'relative' }} onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, color: '#EAECEF', fontSize: 20 }}>{profileLead.firstName} {profileLead.lastName}</h2>
                <div style={{ fontSize: 12, color: '#848E9C', marginTop: 4 }}>{profileLead.email} · {profileLead.phone}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={`online-dot ${profileLead.isOnline ? 'online' : 'offline'}`} />
                <span style={{ color: profileLead.isOnline ? '#0ECB81' : '#848E9C', fontSize: 13 }}>{profileLead.isOnline ? 'Online' : 'Offline'}</span>
                <button onClick={closeProfile} style={{ background: 'none', border: '1px solid #2B3139', color: '#848E9C', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>✕</button>
              </div>
            </div>

            {/* Lead Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div style={{ background: '#1E2026', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 12 }}>Lead Details</div>
                {[
                  ['Country', `${getCountryFlag(profileLead.countryCode, profileLead.country)} ${profileLead.country || '—'}`],
                  ['Funnel', profileLead.funnel || '—'],
                  ['Affiliate', profileLead.affiliate || '—'],
                  ['Registered', profileLead.registeredDate || '—'],
                  ['Last Comment', profileLead.lastCommentDate || '—'],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                    <span style={{ color: '#848E9C' }}>{label}</span>
                    <span style={{ color: '#EAECEF' }}>{val}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: '#1E2026', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 12 }}>Assignment Chain</div>
                {[
                  ['Office', profileOffice?.name || 'Unassigned (Pool)', !!profileLead.assignedToOffice],
                  ['Team', profileTeam?.name || '—', !!profileLead.assignedToTeam],
                  ['Agent', profileAgent?.name || '—', !!profileLead.assignedToAgent],
                  ['Assigned By', profileLead.assignedBy || '—', false],
                ].map(([label, val, active]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                    <span style={{ color: '#848E9C' }}>{label}</span>
                    <span style={{ color: active ? '#F0B90B' : '#EAECEF' }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage & Comment */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 11, color: '#848E9C', display: 'block', marginBottom: 6 }}>Stage / Status</label>
                <select className="super-admin-select" style={{ width: '100%' }} value={profileStage} onChange={e => setProfileStage(e.target.value)}>
                  {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#848E9C', display: 'block', marginBottom: 6 }}>Comment</label>
                <textarea
                  value={profileComment}
                  onChange={e => setProfileComment(e.target.value)}
                  rows={3}
                  style={{ width: '100%', background: '#1E2026', border: '1px solid #2B3139', borderRadius: 6, color: '#EAECEF', padding: '8px 10px', resize: 'vertical', fontSize: 13, boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Reassign Controls */}
            <div style={{ background: '#1E2026', borderRadius: 8, padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 12 }}>Reassign</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 140px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Office</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={reassignOfficeId} onChange={e => { setReassignOfficeId(e.target.value); setReassignTeamId(''); setReassignAgentId(''); }}>
                    <option value="">None (Pool)</option>
                    {data.offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: '1 1 140px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Team</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={reassignTeamId} onChange={e => { setReassignTeamId(e.target.value); setReassignAgentId(''); }} disabled={!reassignOfficeId}>
                    <option value="">None</option>
                    {data.teams.filter(t => t.officeId === reassignOfficeId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: '1 1 140px' }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>Agent</div>
                  <select className="super-admin-select" style={{ width: '100%' }} value={reassignAgentId} onChange={e => setReassignAgentId(e.target.value)} disabled={!reassignTeamId}>
                    <option value="">None</option>
                    {data.users.filter(u => u.role === ROLE.AGENT && u.teamId === reassignTeamId).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Comment History */}
            {profileLead.commentHistory && profileLead.commentHistory.length > 0 && (
              <div style={{ background: '#1E2026', borderRadius: 8, padding: 16, marginBottom: 20, maxHeight: 180, overflowY: 'auto' }}>
                <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 10 }}>Comment History</div>
                {[...profileLead.commentHistory].reverse().map((entry, i) => (
                  <div key={i} style={{ borderBottom: '1px solid #2B3139', paddingBottom: 8, marginBottom: 8, fontSize: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ color: '#F0B90B', fontWeight: 600 }}>{entry.by}</span>
                      <span style={{ color: '#848E9C' }}>{entry.date}</span>
                    </div>
                    <div style={{ color: '#EAECEF' }}>{entry.text}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="super-admin-btn super-admin-btn-small" onClick={saveProfile}>💾 Save Changes</button>
                <button className="super-admin-btn super-admin-btn-small super-admin-btn-secondary" onClick={unassignLead}>↩ Return to Pool</button>
              </div>
              <button className="super-admin-btn super-admin-btn-small" style={{ background: '#c0392b', color: '#fff' }} onClick={() => deleteLead(profileLead)}>🗑️ Move to Bin</button>
            </div>
          </div>
        </div>
      )}

      {editingLead && (
        <EditLeadModal
          lead={editingLead}
          onClose={() => setEditingLead(null)}
          onSave={(updates) => {
            setData(prev => ({
              ...prev,
              leads: prev.leads.map(l => l.id === editingLead.id ? { ...l, ...updates } : l),
            }));
            showNotification(`Profile updated for ${updates.firstName} ${updates.lastName}.`);
            setEditingLead(null);
          }}
        />
      )}

      {kycReviewLead && (
        <KycReviewModal
          lead={kycReviewLead}
          onClose={() => setKycReviewLead(null)}
          onUpdate={(updates) => {
            setData(prev => ({
              ...prev,
              leads: prev.leads.map(l => l.id === kycReviewLead.id ? { ...l, ...updates } : l),
            }));
            setKycReviewLead(prev => prev ? { ...prev, ...updates } : prev);
          }}
          showNotification={showNotification}
        />
      )}
    </div>
  );
}

function RecycleBin({ data, setData, showNotification }) {
  const deletedLeads = data.deletedLeads || [];
  const recycleBin = data.recycleBin || [];

  const restoreLead = (lead) => {
    setData(prev => ({
      ...prev,
      leads: [...(prev.leads || []), lead],
      deletedLeads: (prev.deletedLeads || []).filter(l => l.id !== lead.id),
    }));
    showNotification(`Restored lead "${lead.firstName} ${lead.lastName}".`);
  };
  const purgeLead = (lead) => {
    if (!window.confirm(`Permanently delete "${lead.firstName} ${lead.lastName}"? This cannot be undone.`)) return;
    setData(prev => ({ ...prev, deletedLeads: (prev.deletedLeads || []).filter(l => l.id !== lead.id) }));
    showNotification('Lead permanently removed.');
  };
  const restoreItem = (entry) => {
    setData(prev => {
      const next = { ...prev, recycleBin: (prev.recycleBin || []).filter(e => e.id !== entry.id) };
      if (entry.type === 'office') next.offices = [...(prev.offices || []), entry.item];
      else if (entry.type === 'team') next.teams = [...(prev.teams || []), entry.item];
      else if (entry.type === 'agent' || entry.type === 'user') next.users = [...(prev.users || []), entry.item];
      return next;
    });
    showNotification(`Restored ${entry.type}.`);
  };
  const purgeItem = (entry) => {
    if (!window.confirm(`Permanently delete this ${entry.type}? This cannot be undone.`)) return;
    setData(prev => ({ ...prev, recycleBin: (prev.recycleBin || []).filter(e => e.id !== entry.id) }));
    showNotification(`${entry.type} permanently removed.`);
  };
  const emptyAll = () => {
    if (!window.confirm('Permanently delete ALL items in the bin? This cannot be undone.')) return;
    setData(prev => ({ ...prev, deletedLeads: [], recycleBin: [] }));
    showNotification('Recycle bin emptied.');
  };
  const totalCount = deletedLeads.length + recycleBin.length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#EAECEF' }}>🗑 Recycle Bin</h2>
          <div style={{ fontSize: 12, color: '#848E9C', marginTop: 4 }}>{totalCount} item{totalCount !== 1 ? 's' : ''} pending permanent deletion.</div>
        </div>
        {totalCount > 0 && (
          <button className="super-admin-btn" style={{ background: '#c0392b', color: '#fff' }} onClick={emptyAll}>Empty Bin</button>
        )}
      </div>

      <div className="super-admin-card" style={{ marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#848E9C', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deleted Leads ({deletedLeads.length})</h3>
        {deletedLeads.length === 0 ? (
          <div style={{ color: '#848E9C', fontSize: 13, padding: 12, textAlign: 'center' }}>No deleted leads.</div>
        ) : (
          <div className="super-admin-table-wrapper">
            <table className="super-admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Country</th><th>Status</th><th>Deleted</th><th>Actions</th></tr></thead>
              <tbody>
                {deletedLeads.map(lead => (
                  <tr key={lead.id}>
                    <td style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</td>
                    <td style={{ fontSize: 12, color: '#848E9C' }}>{lead.email}</td>
                    <td>{lead.country}</td>
                    <td><span className={`status-badge ${statusClass(lead.stage)}`}>{normalizeStage(lead.stage)}</span></td>
                    <td style={{ fontSize: 11, color: '#848E9C' }}>{lead.deletedAt ? new Date(lead.deletedAt).toLocaleString() : '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="super-admin-btn super-admin-btn-small" style={{ background: '#0ECB81', color: '#0B0E11' }} onClick={() => restoreLead(lead)}>↻ Restore</button>
                      <button className="super-admin-btn super-admin-btn-small" style={{ marginLeft: 4, background: '#c0392b', color: '#fff' }} onClick={() => purgeLead(lead)}>✕ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="super-admin-card">
        <h3 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#848E9C', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deleted Offices · Teams · Agents ({recycleBin.length})</h3>
        {recycleBin.length === 0 ? (
          <div style={{ color: '#848E9C', fontSize: 13, padding: 12, textAlign: 'center' }}>No deleted offices, teams, or agents.</div>
        ) : (
          <div className="super-admin-table-wrapper">
            <table className="super-admin-table">
              <thead><tr><th>Type</th><th>Name</th><th>Deleted</th><th>Actions</th></tr></thead>
              <tbody>
                {recycleBin.map(entry => (
                  <tr key={entry.id}>
                    <td><span style={{ padding: '2px 8px', borderRadius: 4, background: '#1E2026', color: '#F0B90B', fontSize: 11, textTransform: 'uppercase' }}>{entry.type}</span></td>
                    <td style={{ fontWeight: 600 }}>{entry.item?.name || entry.item?.firstName || entry.id}</td>
                    <td style={{ fontSize: 11, color: '#848E9C' }}>{entry.deletedAt ? new Date(entry.deletedAt).toLocaleString() : '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="super-admin-btn super-admin-btn-small" style={{ background: '#0ECB81', color: '#0B0E11' }} onClick={() => restoreItem(entry)}>↻ Restore</button>
                      <button className="super-admin-btn super-admin-btn-small" style={{ marginLeft: 4, background: '#c0392b', color: '#fff' }} onClick={() => purgeItem(entry)}>✕ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SuperAdminPanel({ data, setData, assignOfficeManager, createOfficeWithManager, createTeamLeader, createAgent, setLeadAssignment, setUserLoginState, showNotification }) {
  const navigate = useNavigate();
  const [officeId, setOfficeId] = useState('');
  const [officeName, setOfficeName] = useState('');
  const [managerId, setManagerId] = useState('');
  const [managerName, setManagerName] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [leadId, setLeadId] = useState('');
  const [newManager, setNewManager] = useState(null);
  // Team Leader creation states
  const [tlOfficeId, setTlOfficeId] = useState('');
  const [tlTeamName, setTlTeamName] = useState('');
  const [tlLeaderName, setTlLeaderName] = useState('');
  const [tlLeaderPassword, setTlLeaderPassword] = useState('');
  const [tlTeamSize, setTlTeamSize] = useState('');
  const [newTeamLeader, setNewTeamLeader] = useState(null);
  // Agent creation states
  const [agTeamId, setAgTeamId] = useState('');
  const [agAgentName, setAgAgentName] = useState('');
  const [agAgentPassword, setAgAgentPassword] = useState('');
  const [newAgent, setNewAgent] = useState(null);
  // Hierarchy expansion states
  const [expandedOffices, setExpandedOffices] = useState(new Set());
  const [expandedTeams, setExpandedTeams] = useState(new Set());
  
  // Staff management states
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editingField, setEditingField] = useState(null); // 'name', 'password'
  const [editingValue, setEditingValue] = useState('');
  const [staffBlockedStatus, setStaffBlockedStatus] = useState({}); // Track blocked users
  
  // Modal states for editing
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editModalTitle, setEditModalTitle] = useState('');
  const [editModalType, setEditModalType] = useState(null); // 'name' or 'password'
  // Info modal: { type: 'office' | 'team', id }
  const [infoModal, setInfoModal] = useState(null);
  const [staffMemberName, setStaffMemberName] = useState('');

  // Toggle functions for hierarchy
  const toggleOffice = (officeId) => {
    const newExpanded = new Set(expandedOffices);
    if (newExpanded.has(officeId)) {
      newExpanded.delete(officeId);
    } else {
      newExpanded.add(officeId);
    }
    setExpandedOffices(newExpanded);
  };

  const toggleTeam = (teamId) => {
    const newExpanded = new Set(expandedTeams);
    if (newExpanded.has(teamId)) {
      newExpanded.delete(teamId);
    } else {
      newExpanded.add(teamId);
    }
    setExpandedTeams(newExpanded);
  };

  // Staff Management Functions
  const blockUnblockStaff = (staffId, role) => {
    const staffMember = data.users.find(u => u.id === staffId);
    if (!staffMember) return;
    
    const newBlockedStatus = !staffBlockedStatus[staffId];
    setStaffBlockedStatus(prev => ({ ...prev, [staffId]: newBlockedStatus }));
    
    const action = newBlockedStatus ? 'blocked' : 'unblocked';
    showNotification(`${staffMember.name} has been ${action}`);
  };

  const changeStaffPassword = (staffId, newPassword) => {
    const staffMember = data.users.find(u => u.id === staffId);
    if (!staffMember) return;
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === staffId ? { ...u, password: newPassword } : u),
    }));
    try {
      const stored = JSON.parse(localStorage.getItem('chainiq_staff_passwords') || '{}');
      stored[staffId] = newPassword;
      localStorage.setItem('chainiq_staff_passwords', JSON.stringify(stored));
    } catch (err) {
      console.warn('Failed to persist staff password:', err);
    }
    logAdminAction('Admin', 'Change Staff Password', `Changed password for ${staffMember.name}`);
    showNotification(`Password changed for ${staffMember.name}`);
    setEditingStaffId(null);
    setEditingField(null);
    setEditingValue('');
  };

  const changeStaffName = (staffId, newName) => {
    const staffMember = data.users.find(u => u.id === staffId);
    if (!staffMember) return;
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === staffId ? { ...u, name: newName } : u),
    }));
    logAdminAction('Admin', 'Change Staff Name', `Renamed ${staffMember.name} to ${newName}`);
    showNotification(`Name changed to ${newName}`);
    setEditingStaffId(null);
    setEditingField(null);
    setEditingValue('');
  };

  const deleteStaffPortfolio = (staffId, role) => {
    const staffMember = data.users.find(u => u.id === staffId);
    if (!staffMember) return;
    if (!window.confirm(`Are you sure you want to delete ${staffMember.name}'s portfolio? This action cannot be undone.`)) {
      return;
    }
    setData(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== staffId),
      teams: prev.teams.filter(t => t.leaderId !== staffId),
    }));
    logAdminAction('Admin', 'Delete Staff Portfolio', `Deleted portfolio for ${staffMember.name} (${role})`);
    showNotification(`Portfolio deleted for ${staffMember.name}`);
  };

  // CRM lead account activation states
  const [leadConvertSearch, setLeadConvertSearch] = useState('');
  const [leadConvertPage, setLeadConvertPage] = useState(1);
  const leadsPerPage = 10;

  const filteredCRMLeads = data.leads.filter(lead => {
    if (!leadConvertSearch.trim()) return true;
    const q = leadConvertSearch.toLowerCase();
    return (
      lead.name?.toLowerCase().includes(q) ||
      lead.email?.toLowerCase().includes(q) ||
      lead.phone?.toLowerCase().includes(q) ||
      lead.country?.toLowerCase().includes(q)
    );
  });

  const activateLeadAccount = (lead) => {
    if (lead.accountStatus === 'active') {
      showNotification(`${lead.name} already has a crypto account.`);
      return;
    }
    setData(prev => ({
      ...prev,
      leads: prev.leads.map(l =>
        l.id === lead.id
          ? { ...l, accountStatus: 'active', balances: l.balances || { btc: 0, eth: 0, usd: 0 }, kycStatus: l.kycStatus || 'Not Submitted' }
          : l
      ),
    }));
    logAdminAction('Admin', 'Create Crypto Account', `Created crypto account for lead ${lead.name} (${lead.email})`);
    showNotification(`Crypto account created for ${lead.name}. They now appear in Balances, Transactions, and Cards.`);
  };

  // Crypto admin data uses leads as the single account source for dashboard finance views.
  const [cryptoTransactionData, setCryptoTransactionData] = useState(initialCryptoTransactionData);
  const [cryptoActivityLog, setCryptoActivityLog] = useState(initialCryptoActivityLog);
  const [cryptoAuditLog, setCryptoAuditLog] = useState(initialCryptoAuditLog);
  const [cryptoCryptoData, setCryptoCryptoData] = useState(initialCryptoData);
  const [cryptoCardData, setCryptoCardData] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_cards_global');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return initialCryptoCardData;
  });
  const [cryptoCardRequestsData, setCryptoCardRequestsData] = useState(initialCryptoCardRequestsData);
  const [cryptoWithdrawalData, setCryptoWithdrawalData] = useState(initialCryptoWithdrawalData);
  const [cryptoUserFees, setCryptoUserFees] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_user_fees');
      return saved ? { ...initialCryptoUserFees, ...JSON.parse(saved) } : initialCryptoUserFees;
    } catch {
      return initialCryptoUserFees;
    }
  });
  const [cryptoClientSpecificFees, setCryptoClientSpecificFees] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_client_fees');
      return saved ? { ...initialCryptoClientSpecificFees, ...JSON.parse(saved) } : initialCryptoClientSpecificFees;
    } catch {
      return initialCryptoClientSpecificFees;
    }
  });
  const [cryptoPlatformSettings, setCryptoPlatformSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_platform_settings');
      return saved ? { ...initialCryptoPlatformSettings, ...JSON.parse(saved) } : initialCryptoPlatformSettings;
    } catch {
      return initialCryptoPlatformSettings;
    }
  });
  const [cryptoDisplaySettings, setCryptoDisplaySettings] = useState(initialCryptoDisplaySettings);
  const [cryptoGlobalAddressData, setCryptoGlobalAddressData] = useState(initialCryptoGlobalAddressData);
  const [cryptoClientAddressData, setCryptoClientAddressData] = useState(initialCryptoClientAddressData);

  const onlineManagers = data.users.filter((u) => u.role === ROLE.OFFICE_MANAGER && u.isLoggedIn).length;
  const notificationRef = useRef(null);
  const showCryptoNotification = (message, type) => {
    notificationRef.current.show(message, type);
  };
  const logAdminAction = createLogAdminAction(setCryptoAuditLog);
  const logActivity = createLogActivity(setCryptoActivityLog);
  const leadAccounts = data.leads.map(lead => ({
    ...lead,
    name: lead.name || `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Unknown',
    officeId: lead.assignedToOffice,
    teamId: lead.assignedToTeam,
    agentId: lead.assignedToAgent,
    leadStatus: lead.stage,
    password: lead.clientPassword || '',
    balances: lead.balances || {},
    balanceHistory: lead.balanceHistory || [],
    accountStatus: lead.accountStatus || 'active',
    kycStatus: lead.kycStatus || 'not submitted',
  }));

  const setLeadAccounts = (updater) => {
    setData(prev => {
      const mapped = prev.leads.map(l => ({
        ...l,
        name: l.name || `${l.firstName || ''} ${l.lastName || ''}`.trim() || 'Unknown',
        officeId: l.assignedToOffice,
        teamId: l.assignedToTeam,
        agentId: l.assignedToAgent,
        leadStatus: l.stage,
        password: l.clientPassword || '',
        balances: l.balances || {},
        balanceHistory: l.balanceHistory || [],
        accountStatus: l.accountStatus || 'active',
        kycStatus: l.kycStatus || 'not submitted',
      }));
      const updated = typeof updater === 'function' ? updater(mapped) : updater;
      const changedLeadUpdates = [];
      const updatedById = Object.fromEntries(updated.map(u => [u.id, u]));
      const nextState = {
        ...prev,
        leads: prev.leads.map(l => {
          const u = updatedById[l.id];
          if (!u) return l;
          const nextLead = {
            ...l,
            name: u.name ?? l.name,
            email: u.email ?? l.email,
            phone: u.phone ?? l.phone,
            country: u.country ?? l.country,
            funnel: u.funnel ?? l.funnel,
            affiliate: u.affiliate ?? l.affiliate,
            registeredDate: u.registeredDate ?? l.registeredDate,
            lastCommentDate: u.lastContactedAt ?? u.lastCommentDate ?? l.lastCommentDate,
            assignedToOffice: u.assignedToOffice ?? u.officeId ?? null,
            assignedToTeam: u.assignedToTeam ?? u.teamId ?? null,
            assignedToAgent: u.assignedToAgent ?? u.agentId ?? null,
            stage: u.stage ?? u.leadStatus ?? l.stage,
            status: u.status ?? l.status,
            kycStatus: u.kycStatus || 'not submitted',
            kycNotes: u.kycNotes ?? l.kycNotes,
            clientPassword: u.clientPassword ?? u.password ?? l.clientPassword,
            balances: u.balances || {},
            balanceHistory: u.balanceHistory || [],
            accountStatus: u.accountStatus || 'active',
          };
          if (
            l.name !== nextLead.name ||
            l.email !== nextLead.email ||
            l.phone !== nextLead.phone ||
            l.country !== nextLead.country ||
            l.funnel !== nextLead.funnel ||
            l.affiliate !== nextLead.affiliate ||
            l.registeredDate !== nextLead.registeredDate ||
            l.lastCommentDate !== nextLead.lastCommentDate ||
            l.assignedToOffice !== nextLead.assignedToOffice ||
            l.assignedToTeam !== nextLead.assignedToTeam ||
            l.assignedToAgent !== nextLead.assignedToAgent ||
            l.stage !== nextLead.stage ||
            l.status !== nextLead.status ||
            l.kycNotes !== nextLead.kycNotes ||
            l.clientPassword !== nextLead.clientPassword ||
            JSON.stringify(l.balances || {}) !== JSON.stringify(nextLead.balances || {}) ||
            JSON.stringify(l.balanceHistory || []) !== JSON.stringify(nextLead.balanceHistory || []) ||
            (l.accountStatus || 'active') !== nextLead.accountStatus ||
            (l.kycStatus || 'not submitted') !== nextLead.kycStatus
          ) {
            changedLeadUpdates.push({
              id: l.id,
              updates: {
                name: nextLead.name,
                email: nextLead.email,
                phone: nextLead.phone,
                country: nextLead.country,
                funnel: nextLead.funnel,
                affiliate: nextLead.affiliate,
                registeredDate: nextLead.registeredDate,
                lastCommentDate: nextLead.lastCommentDate,
                assignedToOffice: nextLead.assignedToOffice,
                assignedToTeam: nextLead.assignedToTeam,
                assignedToAgent: nextLead.assignedToAgent,
                stage: nextLead.stage,
                status: nextLead.status,
                kycNotes: nextLead.kycNotes,
                clientPassword: nextLead.clientPassword,
                balances: nextLead.balances,
                balanceHistory: nextLead.balanceHistory,
                accountStatus: nextLead.accountStatus,
                kycStatus: nextLead.kycStatus,
              },
            });
          }
          return nextLead;
        }),
      };
      changedLeadUpdates.forEach(({ id, updates }) => {
        updateLeadApi(id, updates).catch((error) => {
          console.error('[SuperAdminPanel] failed to persist lead account fields', error);
          showNotification('Could not persist lead account update.');
        });
      });
      return nextState;
    });
  };

  useEffect(() => {
    let cancelled = false;
    const loadFinancialData = async () => {
      try {
        const [cards, transactions] = await Promise.all([
          getCardData(),
          getTransactionData(),
        ]);
        if (!cancelled) {
          setCryptoCardData(Array.isArray(cards) ? cards : []);
          setCryptoTransactionData(Array.isArray(transactions) ? transactions : []);
        }
      } catch (error) {
        console.error('[SuperAdminPanel] failed to load financial data', error);
      }
    };
    loadFinancialData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (cryptoPlatformSettings && Object.keys(cryptoPlatformSettings).length > 0) {
      try {
        localStorage.setItem('chainiq_platform_settings', JSON.stringify(cryptoPlatformSettings));
      } catch (err) {
        console.warn('[Admin] Failed to persist platform settings to localStorage', err);
      }
    }
  }, [cryptoPlatformSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('chainiq_user_fees', JSON.stringify(cryptoUserFees));
    } catch (err) {
      console.warn('[Admin] Failed to persist user fees to localStorage', err);
    }
  }, [cryptoUserFees]);

  useEffect(() => {
    try {
      localStorage.setItem('chainiq_client_fees', JSON.stringify(cryptoClientSpecificFees));
    } catch (err) {
      console.warn('[Admin] Failed to persist client-specific fees to localStorage', err);
    }
  }, [cryptoClientSpecificFees]);

  // Persist admin's full card list so leads can see cards admins issued to them,
  // even after a page reload (the lead UI reads this via api.js -> getCardData).
  useEffect(() => {
    try {
      localStorage.setItem('chainiq_cards_global', JSON.stringify(cryptoCardData));
    } catch (err) {
      console.warn('[Admin] Failed to persist cards to localStorage', err);
    }
  }, [cryptoCardData]);

  // Persist the admin's working data set (leads, offices, teams, agents, etc.)
  // so credential/contact edits survive a page reload and the impersonated lead
  // reflects the admin's most recent changes.
  useEffect(() => {
    try {
      localStorage.setItem('chainiq_admin_data', JSON.stringify(data));
    } catch (err) {
      console.warn('[Admin] Failed to persist admin data to localStorage', err);
    }
  }, [data]);

  const dataContextValue = {
    leads: leadAccounts, setLeads: setLeadAccounts,
    users: leadAccounts, setUsers: setLeadAccounts,
    transactionData: cryptoTransactionData, setTransactionData: setCryptoTransactionData,
    activityLog: cryptoActivityLog, setActivityLog: setCryptoActivityLog,
    auditLog: cryptoAuditLog, setAuditLog: setCryptoAuditLog,
    cryptoData: cryptoCryptoData, setCryptoData: setCryptoCryptoData,
    cardData: cryptoCardData, setCardData: setCryptoCardData,
    cardRequestsData: cryptoCardRequestsData, setCardRequestsData: setCryptoCardRequestsData,
    withdrawalData: cryptoWithdrawalData, setWithdrawalData: setCryptoWithdrawalData,
    userFees: cryptoUserFees, setUserFees: setCryptoUserFees,
    clientSpecificFees: cryptoClientSpecificFees, setClientSpecificFees: setCryptoClientSpecificFees,
    platformSettingsState: cryptoPlatformSettings, setPlatformSettingsState: setCryptoPlatformSettings,
    displaySettings: cryptoDisplaySettings, setDisplaySettings: setCryptoDisplaySettings,
    globalAddressData: cryptoGlobalAddressData, setGlobalAddressData: setCryptoGlobalAddressData,
    clientAddressData: cryptoClientAddressData, setClientAddressData: setCryptoClientAddressData,
    logAdminAction,
    logActivity,
  };
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [activeSubTab, setActiveSubTab] = useState('Lead Management');
  const tabs = [
    { name: 'Dashboard', icon: faTachometerAlt },
    { name: 'Leads', icon: faUsers },
    { name: 'Offices', icon: faBuilding },
    { name: 'Teams', icon: faUsers },
    { name: 'Agents', icon: faUser },
    { name: 'Recycle Bin', icon: faTrash },
    { name: 'Settings', icon: faCog },
    { name: 'Audit Log', icon: faHistory },
    { name: 'Notifications', icon: faBell },
  ];

  const [leadUploadMode, setLeadUploadMode] = useState('manual');
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadOfficeId, setUploadOfficeId] = useState('');
  const [uploadTeamId, setUploadTeamId] = useState('');
  const [uploadAgentId, setUploadAgentId] = useState('');
  const [manualLead, setManualLead] = useState({ firstName: '', lastName: '', email: '', phone: '', country: '', funnel: '', affiliate: '' });
  const [csvPreview, setCsvPreview] = useState([]);
  const [uploadDragOver, setUploadDragOver] = useState(false);
  const [importResults, setImportResults] = useState(null);

  const copyToClipboard = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      showNotification('Login link copied to clipboard');
    } catch {
      showNotification('Copy failed, please copy manually');
    }
  };

  return (
    <NotificationContext.Provider value={showCryptoNotification}>
      <DataContext.Provider value={dataContextValue}>
        <div className="super-admin-container">
          <div className="super-admin-header">
            <h3 className="super-admin-title">⚙️ Super Admin Panel</h3>
            <div className="super-admin-tabs">
              {tabs.map(tab => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`super-admin-tab-btn ${activeTab === tab.name ? 'active' : ''}`}
                >
                  <FontAwesomeIcon icon={tab.icon} />
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
          <div className="super-admin-content">
            {activeTab === 'Leads' ? (
              <div className="leads-content">
                <div className="tab-row">
                  <button className={"tab-btn " + (activeSubTab === 'Lead Management' ? 'active' : '')} onClick={() => setActiveSubTab('Lead Management')}>
                    Lead Management
                  </button>
                  <button className={"tab-btn " + (activeSubTab === 'Lead Upload' ? 'active' : '')} onClick={() => setActiveSubTab('Lead Upload')}>
                    Lead Upload
                  </button>
                  <button className={"tab-btn " + (activeSubTab === 'Balances' ? 'active' : '')} onClick={() => setActiveSubTab('Balances')}>
                    Balances
                  </button>
                  <button className={"tab-btn " + (activeSubTab === 'Transactions' ? 'active' : '')} onClick={() => setActiveSubTab('Transactions')}>
                    Transactions
                  </button>
                  <button className={"tab-btn " + (activeSubTab === 'Card Management' ? 'active' : '')} onClick={() => setActiveSubTab('Card Management')}>
                    Card Management
                  </button>
                  <button className={"tab-btn " + (activeSubTab === 'Crypto Addresses' ? 'active' : '')} onClick={() => setActiveSubTab('Crypto Addresses')}>
                    Crypto Addresses
                  </button>
                </div>
                {activeSubTab === 'Lead Management' ? (
                  <div>
                    <div className="super-admin-card">
                      <h2 style={{ marginBottom: 6 }}>👥 Lead Management</h2>
                      <p style={{ color: '#848E9C', fontSize: 13, marginBottom: 20 }}>
                        Leads are the single account source visible to agents, teams, and offices — filtered by their scope. Here you see every record system-wide.
                      </p>
                      <AllLeadsTable data={data} setData={setData} setLeadAssignment={setLeadAssignment} showNotification={showNotification} />
                    </div>
                  </div>
                ) : activeSubTab === 'Lead Upload' ? (
                  <div style={{ padding: 24 }}>
                    <div className="super-admin-card" style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <div>
                          <h2 style={{ margin: '0 0 4px 0' }}>📤 Lead Import</h2>
                          <p style={{ margin: 0, color: '#848E9C', fontSize: 13 }}>Import leads via CSV or add them one at a time. Optionally assign to an office, team, or agent on import.</p>
                        </div>
                        <a href="data:text/csv;charset=utf-8,firstName,lastName,email,phone,country,funnel,affiliate" download="leads-template.csv" style={{ padding: '8px 16px', background: '#2B3139', color: '#EAECEF', borderRadius: 8, fontSize: 13, textDecoration: 'none', border: '1px solid #3C4754', whiteSpace: 'nowrap' }}>⬇ Template</a>
                      </div>
                      <div className="super-admin-form-row" style={{ marginBottom: 0 }}>
                        <div className="super-admin-form-group">
                          <label>Assign to Office</label>
                          <select className="super-admin-select" value={uploadOfficeId} onChange={e => { setUploadOfficeId(e.target.value); setUploadTeamId(''); setUploadAgentId(''); }}>
                            <option value="">— Any Office —</option>
                            {data.offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                          </select>
                        </div>
                        <div className="super-admin-form-group">
                          <label>Assign to Team</label>
                          <select className="super-admin-select" value={uploadTeamId} onChange={e => { setUploadTeamId(e.target.value); setUploadAgentId(''); }}>
                            <option value="">— Any Team —</option>
                            {data.teams.filter(t => !uploadOfficeId || t.officeId === uploadOfficeId).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                          </select>
                        </div>
                        <div className="super-admin-form-group">
                          <label>Assign to Agent</label>
                          <select className="super-admin-select" value={uploadAgentId} onChange={e => setUploadAgentId(e.target.value)}>
                            <option value="">— Any Agent —</option>
                            {data.users.filter(u => u.role === ROLE.AGENT && (!uploadTeamId || u.teamId === uploadTeamId)).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                      <div className="super-admin-card">
                        <h3 style={{ margin: '0 0 16px 0', fontSize: 14, fontWeight: 600 }}>CSV File Import</h3>
                        <div
                          onDragOver={e => { e.preventDefault(); setUploadDragOver(true); }}
                          onDragLeave={() => setUploadDragOver(false)}
                          onDrop={e => {
                            e.preventDefault(); setUploadDragOver(false);
                            const file = e.dataTransfer.files[0];
                            if (file && file.name.endsWith('.csv')) {
                              const reader = new FileReader();
                              reader.onload = ev => {
                                const rows = ev.target.result.split('\n').filter(l => l.trim());
                                const headers = rows[0].split(',').map(h => h.trim());
                                setCsvPreview(rows.slice(1).map(line => { const v = line.split(','); return headers.reduce((o,h,i) => { o[h] = (v[i]||'').trim(); return o; }, {}); }));
                                setImportResults(null);
                              };
                              reader.readAsText(file);
                            } else { showNotification('Please drop a valid .csv file'); }
                          }}
                          onClick={() => document.getElementById('csvUploadInput').click()}
                          style={{ border: '2px dashed ' + (uploadDragOver ? '#F0B90B' : '#2B3139'), borderRadius: 10, padding: '28px 20px', textAlign: 'center', marginBottom: 16, cursor: 'pointer', transition: 'all 0.2s', background: uploadDragOver ? 'rgba(240,185,11,0.04)' : 'transparent' }}
                        >
                          <div style={{ fontSize: 28, marginBottom: 8 }}>📂</div>
                          <div style={{ color: '#EAECEF', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Drag &amp; drop a CSV file</div>
                          <div style={{ color: '#848E9C', fontSize: 12 }}>or click to browse &nbsp;&middot;&nbsp; columns: firstName, lastName, email, phone, country, funnel, affiliate</div>
                          <input id="csvUploadInput" type="file" accept=".csv" style={{ display: 'none' }} onChange={e => {
                            const file = e.target.files[0]; if (!file) return;
                            const reader = new FileReader();
                            reader.onload = ev => {
                              const rows = ev.target.result.split('\n').filter(l => l.trim());
                              const headers = rows[0].split(',').map(h => h.trim());
                              setCsvPreview(rows.slice(1).map(line => { const v = line.split(','); return headers.reduce((o,h,i) => { o[h] = (v[i]||'').trim(); return o; }, {}); }));
                              setImportResults(null);
                            };
                            reader.readAsText(file); e.target.value = '';
                          }} />
                        </div>
                        {csvPreview.length > 0 && (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                              <span style={{ color: '#848E9C', fontSize: 13 }}>{csvPreview.length} rows detected</span>
                              <button onClick={() => { setCsvPreview([]); setImportResults(null); }} style={{ padding: '3px 10px', background: 'transparent', border: '1px solid #3C4754', borderRadius: 6, color: '#848E9C', fontSize: 12, cursor: 'pointer' }}>✕ Clear</button>
                            </div>
                            <div className="super-admin-table-wrapper" style={{ maxHeight: 220, overflowY: 'auto', marginBottom: 12 }}>
                              <table className="super-admin-table">
                                <thead><tr>{csvPreview[0] && Object.keys(csvPreview[0]).map(h => <th key={h}>{h}</th>)}</tr></thead>
                                <tbody>{csvPreview.slice(0,10).map((row,i) => <tr key={i}>{Object.values(row).map((v,j) => <td key={j}>{v||'—'}</td>)}</tr>)}</tbody>
                              </table>
                            </div>
                            {csvPreview.length > 10 && <p style={{ color: '#848E9C', fontSize: 11, marginBottom: 10, margin: '0 0 10px 0' }}>Showing first 10 of {csvPreview.length} rows</p>}
                            <button className="super-admin-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => {
                              const newLeads = csvPreview.map((row, idx) => ({
                                id: 'import-' + Date.now() + '-' + idx,
                                firstName: row.firstName || row.first_name || '',
                                lastName: row.lastName || row.last_name || '',
                                email: row.email || '',
                                phone: row.phone || '',
                                country: row.country || '',
                                funnel: row.funnel || '',
                                affiliate: row.affiliate || '',
                                stage: 'New',
                                registeredDate: new Date().toISOString().split('T')[0],
                                assignedToOffice: uploadOfficeId || null,
                                assignedToTeam: uploadTeamId || null,
                                assignedToAgent: uploadAgentId || null,
                                commentHistory: [],
                              }));
                              setData(prev => ({ ...prev, leads: [...prev.leads, ...newLeads] }));
                              setImportResults({ count: newLeads.length });
                              setCsvPreview([]);
                              showNotification(newLeads.length + ' leads imported successfully');
                            }}>✓ Import {csvPreview.length} Leads</button>
                          </>
                        )}
                        {importResults && (
                          <div style={{ background: 'rgba(69,210,160,0.08)', border: '1px solid #45d2a030', borderRadius: 8, padding: 14, marginTop: 12, textAlign: 'center' }}>
                            <div style={{ color: '#45d2a0', fontWeight: 700 }}>✅ {importResults.count} leads imported</div>
                            <div style={{ color: '#848E9C', fontSize: 12, marginTop: 4 }}>They now appear in Lead Management</div>
                          </div>
                        )}
                      </div>
                      <div className="super-admin-card">
                        <h3 style={{ margin: '0 0 16px 0', fontSize: 14, fontWeight: 600 }}>Manual Entry</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>First Name *</div><input className="super-admin-input" placeholder="First name..." value={manualLead.firstName} onChange={e => setManualLead(p => ({ ...p, firstName: e.target.value }))} autoComplete="off" /></div>
                            <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Last Name</div><input className="super-admin-input" placeholder="Last name..." value={manualLead.lastName} onChange={e => setManualLead(p => ({ ...p, lastName: e.target.value }))} autoComplete="off" /></div>
                          </div>
                          <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Email *</div><input className="super-admin-input" placeholder="email@example.com" type="email" value={manualLead.email} onChange={e => setManualLead(p => ({ ...p, email: e.target.value }))} autoComplete="off" /></div>
                          <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Phone</div><input className="super-admin-input" placeholder="+1 234 567 8900" value={manualLead.phone} onChange={e => setManualLead(p => ({ ...p, phone: e.target.value }))} autoComplete="off" /></div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Country</div><input className="super-admin-input" placeholder="Country..." value={manualLead.country} onChange={e => setManualLead(p => ({ ...p, country: e.target.value }))} autoComplete="off" /></div>
                            <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Funnel</div><input className="super-admin-input" placeholder="Funnel name..." value={manualLead.funnel} onChange={e => setManualLead(p => ({ ...p, funnel: e.target.value }))} autoComplete="off" /></div>
                          </div>
                          <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Affiliate</div><input className="super-admin-input" placeholder="Affiliate code..." value={manualLead.affiliate} onChange={e => setManualLead(p => ({ ...p, affiliate: e.target.value }))} autoComplete="off" /></div>
                          <button className="super-admin-btn" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={!manualLead.firstName || !manualLead.email} onClick={() => {
                            const newLead = { id: 'manual-' + Date.now(), ...manualLead, stage: 'New', registeredDate: new Date().toISOString().split('T')[0], assignedToOffice: uploadOfficeId || null, assignedToTeam: uploadTeamId || null, assignedToAgent: uploadAgentId || null, commentHistory: [] };
                            setData(prev => ({ ...prev, leads: [...prev.leads, newLead] }));
                            setManualLead({ firstName: '', lastName: '', email: '', phone: '', country: '', funnel: '', affiliate: '' });
                            showNotification('Lead added successfully');
                          }}>✓ Add Lead</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : activeSubTab === 'Balances' ? (
                  <Balances />
                ) : activeSubTab === 'Transactions' ? (
                  <Transactions />
                ) : activeSubTab === 'Card Management' ? (
                  <CardManagement />
                ) : activeSubTab === 'Crypto Addresses' ? (
                  <CryptoAddresses />
                ) : null}
              </div>
            ) : activeTab === 'Offices' ? (
              <div style={{ padding: 24 }}>
                <div className="super-admin-card" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h2 style={{ margin: '0 0 4px 0' }}>🏢 Offices</h2>
                      <p style={{ margin: 0, color: '#848E9C', fontSize: 13 }}>{data.offices.length} offices &mdash; manage offices and their managers</p>
                    </div>
                    <button className="super-admin-btn" onClick={() => setExpandedOffices(prev => { const s = new Set(prev); s.has('__create') ? s.delete('__create') : s.add('__create'); return s; })}>
                      {expandedOffices.has('__create') ? '✕ Cancel' : '➕ New Office'}
                    </button>
                  </div>
                </div>
                {expandedOffices.has('__create') && (
                  <div className="super-admin-card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, rgba(243,186,47,0.04), rgba(69,210,160,0.04))', borderColor: '#F0B90B30' }}>
                    <h3 style={{ margin: '0 0 14px 0', fontSize: 14, fontWeight: 600 }}>New Office &amp; Manager</h3>
                    <div className="super-admin-form-row">
                      <div className="super-admin-form-group">
                        <label>Office Name</label>
                        <input className="super-admin-input" autoComplete="off" placeholder="Office name..." value={officeName} onChange={e => setOfficeName(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Manager Name</label>
                        <input className="super-admin-input" autoComplete="off" placeholder="Manager name..." value={managerName} onChange={e => setManagerName(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Password</label>
                        <input className="super-admin-input" autoComplete="new-password" placeholder="Password..." type="password" value={managerPassword} onChange={e => setManagerPassword(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group" style={{ justifyContent: 'flex-end' }}>
                        <label style={{ visibility: 'hidden' }}>_</label>
                        <button className="super-admin-btn" disabled={!officeName || !managerName || !managerPassword} onClick={() => {
                          const newMgr = createOfficeWithManager(officeName, managerName, managerPassword);
                          if (newMgr) setNewManager(newMgr);
                          setOfficeName(''); setManagerName(''); setManagerPassword('');
                          showNotification('Office and Manager created successfully!');
                        }}>✓ Create</button>
                      </div>
                    </div>
                    {newManager && (
                      <div className="credentials-output-container" style={{ marginTop: 14 }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: 13 }}>Created: {newManager.name}</h4>
                        <div className="credential-item"><span>Login Link</span><code>{newManager.loginLink}</code><button className="link-copy-btn" onClick={() => copyToClipboard(newManager.loginLink)}>📋 Copy</button></div>
                        <div className="credential-item"><span>Password</span><code>{newManager.password}</code><button className="link-copy-btn" onClick={() => copyToClipboard(newManager.password)}>📋 Copy</button></div>
                      </div>
                    )}
                  </div>
                )}
                <div className="super-admin-card">
                  <div className="super-admin-table-wrapper">
                    <table className="super-admin-table">
                      <thead>
                        <tr>
                          <th>Office</th>
                          <th>Manager</th>
                          <th style={{ textAlign: 'center' }}>Teams</th>
                          <th style={{ textAlign: 'center' }}>Agents</th>
                          <th style={{ textAlign: 'center' }}>Leads</th>
                          <th style={{ textAlign: 'center' }}>Deposits</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.offices.map(office => {
                          const officeManager = data.users.find(u => u.role === ROLE.OFFICE_MANAGER && u.officeId === office.id);
                          const officeTeams = data.teams.filter(t => t.officeId === office.id);
                          const officeLeads = data.leads.filter(l => l.assignedToOffice === office.id);
                          const officeAgents = data.users.filter(u => u.role === ROLE.AGENT && u.officeId === office.id);
                          const officeDeposits = officeLeads.filter(l => l.stage === 'Deposit').length;
                          return (
                            <tr key={office.id} style={{ cursor: 'pointer' }} onClick={() => setInfoModal({ type: 'office', id: office.id })}>
                              <td style={{ fontWeight: 600 }}>{office.name}</td>
                              <td>
                                {officeManager ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span className={'status-indicator ' + (officeManager.isLoggedIn ? 'online' : 'offline')}></span>
                                    {officeManager.name}
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <select className="super-admin-select" style={{ fontSize: 12, padding: '3px 6px', flex: 1 }} value={officeId} onChange={e => setOfficeId(e.target.value)}>
                                      <option value="">Assign manager...</option>
                                      {data.users.filter(u => u.role === ROLE.OFFICE_MANAGER && !u.officeId).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                    </select>
                                    <button className="super-admin-btn super-admin-btn-small" disabled={!officeId} onClick={() => { assignOfficeManager(office.id, officeId); showNotification('Manager assigned!'); setOfficeId(''); }}>✓</button>
                                  </div>
                                )}
                              </td>
                              <td style={{ textAlign: 'center' }}>{officeTeams.length}</td>
                              <td style={{ textAlign: 'center' }}>{officeAgents.length}</td>
                              <td style={{ textAlign: 'center' }}>{officeLeads.length}</td>
                              <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{officeDeposits}</td>
                              <td>
                                {officeManager ? (
                                  <span className={'badge ' + (staffBlockedStatus[officeManager.id] ? 'badge-danger' : 'badge-success')}>{staffBlockedStatus[officeManager.id] ? 'Blocked' : 'Active'}</span>
                                ) : <span className="badge badge-warning">No Manager</span>}
                              </td>
                              <td>
                                {officeManager && (
                                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                                    <button className={'staff-action-btn ' + (staffBlockedStatus[officeManager.id] ? 'btn-unblock' : 'btn-block')} onClick={() => blockUnblockStaff(officeManager.id, ROLE.OFFICE_MANAGER)} title={staffBlockedStatus[officeManager.id] ? 'Unblock' : 'Block'}>{staffBlockedStatus[officeManager.id] ? '🔓 Unblock' : '🔒 Block'}</button>
                                    <button className="staff-action-btn btn-edit-name" onClick={() => { setEditingStaffId(officeManager.id); setEditModalType('name'); setEditingValue(officeManager.name); setStaffMemberName(officeManager.name); setEditModalTitle('Edit Name — ' + officeManager.name); setIsEditModalOpen(true); }} title="Edit name">✏️ Rename</button>
                                    <button className="staff-action-btn btn-edit-password" onClick={() => { setEditingStaffId(officeManager.id); setEditModalType('password'); setEditingValue(''); setStaffMemberName(officeManager.name); setEditModalTitle('Change Password — ' + officeManager.name); setIsEditModalOpen(true); }} title="Change password">🔐 Password</button>
                                    <button className="staff-action-btn btn-impersonate" onClick={() => navigate('/admin/office-manager/' + officeManager.id)} title="View panel">👁️ View Panel</button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : activeTab === 'Teams' ? (
              <div style={{ padding: 24 }}>
                <div className="super-admin-card" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h2 style={{ margin: '0 0 4px 0' }}>👥 Teams</h2>
                      <p style={{ margin: 0, color: '#848E9C', fontSize: 13 }}>{data.teams.length} teams &mdash; manage teams and their leaders</p>
                    </div>
                    <button className="super-admin-btn" onClick={() => setExpandedTeams(prev => { const s = new Set(prev); s.has('__create') ? s.delete('__create') : s.add('__create'); return s; })}>
                      {expandedTeams.has('__create') ? '✕ Cancel' : '➕ New Team'}
                    </button>
                  </div>
                </div>
                {expandedTeams.has('__create') && (
                  <div className="super-admin-card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, rgba(69,210,160,0.04), rgba(52,152,219,0.04))', borderColor: '#45d2a030' }}>
                    <h3 style={{ margin: '0 0 14px 0', fontSize: 14, fontWeight: 600 }}>New Team &amp; Leader</h3>
                    <div className="super-admin-form-row">
                      <div className="super-admin-form-group">
                        <label>Office</label>
                        <select className="super-admin-select" value={tlOfficeId} onChange={e => setTlOfficeId(e.target.value)}>
                          <option value="">Choose office...</option>
                          {data.offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                        </select>
                      </div>
                      <div className="super-admin-form-group">
                        <label>Team Name</label>
                        <input className="super-admin-input" autoComplete="off" placeholder="Team name..." value={tlTeamName} onChange={e => setTlTeamName(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Max Size</label>
                        <input className="super-admin-input" autoComplete="off" placeholder="e.g. 10" type="number" value={tlTeamSize} onChange={e => setTlTeamSize(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Leader Name</label>
                        <input className="super-admin-input" autoComplete="off" placeholder="Leader name..." value={tlLeaderName} onChange={e => setTlLeaderName(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Password</label>
                        <input className="super-admin-input" autoComplete="new-password" placeholder="Password..." type="password" value={tlLeaderPassword} onChange={e => setTlLeaderPassword(e.target.value)} />
                      </div>
                      <div className="super-admin-form-group" style={{ justifyContent: 'flex-end' }}>
                        <label style={{ visibility: 'hidden' }}>_</label>
                        <button className="super-admin-btn" disabled={!tlOfficeId || !tlTeamName || !tlLeaderName || !tlLeaderPassword || !tlTeamSize} onClick={() => {
                          const newTl = createTeamLeader(tlOfficeId, tlTeamName, tlLeaderName, tlLeaderPassword, tlTeamSize);
                          if (newTl) setNewTeamLeader(newTl);
                          setTlOfficeId(''); setTlTeamName(''); setTlLeaderName(''); setTlLeaderPassword(''); setTlTeamSize('');
                          showNotification('Team and Leader created successfully!');
                        }}>✓ Create</button>
                      </div>
                    </div>
                    {newTeamLeader && (
                      <div className="credentials-output-container" style={{ marginTop: 14 }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: 13 }}>Created: {newTeamLeader.name}</h4>
                        <div className="credential-item"><span>Login Link</span><code>{newTeamLeader.loginLink}</code><button className="link-copy-btn" onClick={() => copyToClipboard(newTeamLeader.loginLink)}>📋 Copy</button></div>
                        <div className="credential-item"><span>Password</span><code>{newTeamLeader.password}</code><button className="link-copy-btn" onClick={() => copyToClipboard(newTeamLeader.password)}>📋 Copy</button></div>
                      </div>
                    )}
                  </div>
                )}
                <div className="super-admin-card">
                  <div className="super-admin-table-wrapper">
                    <table className="super-admin-table">
                      <thead>
                        <tr>
                          <th>Team</th>
                          <th>Office</th>
                          <th>Leader</th>
                          <th style={{ textAlign: 'center' }}>Agents</th>
                          <th style={{ textAlign: 'center' }}>Leads</th>
                          <th style={{ textAlign: 'center' }}>Deposits</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.teams.map(team => {
                          const teamLeader = data.users.find(u => u.role === ROLE.TEAM_LEADER && u.teamId === team.id);
                          const teamAgents = data.users.filter(u => u.role === ROLE.AGENT && u.teamId === team.id);
                          const teamLeads = data.leads.filter(l => l.assignedToTeam === team.id);
                          const teamDeposits = teamLeads.filter(l => l.stage === 'Deposit').length;
                          const office = data.offices.find(o => o.id === team.officeId);
                          return (
                            <tr key={team.id} style={{ cursor: 'pointer' }} onClick={() => setInfoModal({ type: 'team', id: team.id })}>
                              <td style={{ fontWeight: 600 }}>{team.name}</td>
                              <td style={{ color: '#848E9C' }}>{office ? office.name : '—'}</td>
                              <td>
                                {teamLeader ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span className={'status-indicator ' + (teamLeader.isLoggedIn ? 'online' : 'offline')}></span>
                                    {teamLeader.name}
                                  </div>
                                ) : <span style={{ color: '#848E9C', fontSize: 12 }}>Unassigned</span>}
                              </td>
                              <td style={{ textAlign: 'center' }}>{teamAgents.length}</td>
                              <td style={{ textAlign: 'center' }}>{teamLeads.length}</td>
                              <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{teamDeposits}</td>
                              <td>
                                {teamLeader ? (
                                  <span className={'badge ' + (staffBlockedStatus[teamLeader.id] ? 'badge-danger' : 'badge-success')}>{staffBlockedStatus[teamLeader.id] ? 'Blocked' : 'Active'}</span>
                                ) : <span className="badge badge-warning">No Leader</span>}
                              </td>
                              <td>
                                {teamLeader && (
                                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                                    <button className={'staff-action-btn ' + (staffBlockedStatus[teamLeader.id] ? 'btn-unblock' : 'btn-block')} onClick={() => blockUnblockStaff(teamLeader.id, ROLE.TEAM_LEADER)} title={staffBlockedStatus[teamLeader.id] ? 'Unblock' : 'Block'}>{staffBlockedStatus[teamLeader.id] ? '🔓 Unblock' : '🔒 Block'}</button>
                                    <button className="staff-action-btn btn-edit-name" onClick={() => { setEditingStaffId(teamLeader.id); setEditModalType('name'); setEditingValue(teamLeader.name); setStaffMemberName(teamLeader.name); setEditModalTitle('Edit Name — ' + teamLeader.name); setIsEditModalOpen(true); }} title="Edit name">✏️ Rename</button>
                                    <button className="staff-action-btn btn-edit-password" onClick={() => { setEditingStaffId(teamLeader.id); setEditModalType('password'); setEditingValue(''); setStaffMemberName(teamLeader.name); setEditModalTitle('Change Password — ' + teamLeader.name); setIsEditModalOpen(true); }} title="Change password">🔐 Password</button>
                                    <button className="staff-action-btn btn-impersonate" onClick={() => navigate('/admin/team-leader/' + teamLeader.id)} title="View panel">👁️ View Panel</button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : activeTab === 'Agents' ? (
              <div style={{ padding: 24 }}>
                <div className="super-admin-card">
                  <h2>👤 Agents Management</h2>
                  <p style={{ color: '#848E9C', fontSize: 13, marginBottom: 20 }}>
                    Manage agents, assign to teams, and oversee agent performance.
                  </p>
                  
                  {/* Create Agent Form */}
                  <div className="super-admin-card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(52,152,219,0.1), rgba(155,89,182,0.1))' }}>
                    <h3>👤 Create Agent</h3>
                    <div className="super-admin-form-row">
                      <div className="super-admin-form-group">
                        <label>Select Team</label>
                        <select 
                          className="super-admin-select" 
                          value={agTeamId} 
                          onChange={(e) => setAgTeamId(e.target.value)}
                        >
                          <option value="">Choose a team...</option>
                          {data.teams.map((team) => <option key={team.id} value={team.id}>{team.name} ({getOfficeName(team.officeId, data.offices)})</option>)}
                        </select>
                      </div>
                      <div className="super-admin-form-group">
                        <label>Agent Name</label>
                        <input 
                          className="super-admin-input" 
                          autoComplete="off" 
                          placeholder="Enter agent name..." 
                          value={agAgentName} 
                          onChange={(e) => setAgAgentName(e.target.value)} 
                        />
                      </div>
                      <div className="super-admin-form-group">
                        <label>Agent Password</label>
                        <input 
                          className="super-admin-input"
                          autoComplete="new-password" 
                          placeholder="Enter password..." 
                          value={agAgentPassword} 
                          onChange={(e) => setAgAgentPassword(e.target.value)} 
                          type="password" 
                        />
                      </div>
                      <div className="super-admin-form-group">
                        <button 
                          className="super-admin-btn super-admin-btn-small" 
                          disabled={!agTeamId || !agAgentName || !agAgentPassword} 
                          onClick={() => {
                            const newAg = createAgent(agTeamId, agAgentName, agAgentPassword);
                            if (newAg) setNewAgent(newAg);
                            setAgTeamId(''); setAgAgentName(''); setAgAgentPassword('');
                            showNotification('Agent created successfully!');
                          }}
                        >
                          ✓ Create
                        </button>
                      </div>
                    </div>
                    {newAgent && (
                      <div className="credentials-output-container">
                        <h4>New Agent Created</h4>
                        <div className="credential-item">
                          <span>Name:</span>
                          <code>{newAgent.name}</code>
                        </div>
                        <div className="credential-item">
                          <span>Login Link:</span>
                          <code>{newAgent.loginLink}</code>
                          <button 
                            className="link-copy-btn" 
                            onClick={() => copyToClipboard(newAgent.loginLink)} 
                            title="Copy login link"
                          >
                            📋 Copy Link
                          </button>
                        </div>
                        <div className="credential-item">
                          <span>Password:</span>
                          <code>{newAgent.password}</code>
                          <button 
                            className="link-copy-btn" 
                            onClick={() => copyToClipboard(newAgent.password)} 
                            title="Copy password"
                          >
                            📋 Copy Password
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Agents Table */}
                  <div className="super-admin-table-wrapper">
                    <table className="super-admin-table">
                      <thead>
                        <tr>
                          <th>Agent Name</th>
                          <th>Team</th>
                          <th>Office</th>
                          <th>Leads</th>
                          <th>Deposits</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.users.filter(u => u.role === ROLE.AGENT).map((agent) => {
                          const agentTeam = data.teams.find(t => t.id === agent.teamId);
                          const agentOffice = data.offices.find(o => o.id === agent.officeId);
                          const agentLeads = data.leads.filter(l => l.assignedToAgent === agent.id);
                          const agentDeposits = agentLeads.filter(l => l.stage === 'Deposit').length;
                          
                          return (
                            <tr key={agent.id}>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span className={`status-indicator ${agent.isLoggedIn ? 'online' : 'offline'}`}></span>
                                  {agent.name}
                                </div>
                              </td>
                              <td>{agentTeam?.name || 'Unassigned'}</td>
                              <td>{agentOffice?.name || 'Unknown'}</td>
                              <td>{agentLeads.length}</td>
                              <td>{agentDeposits}</td>
                              <td>
                                <span className={`badge ${staffBlockedStatus[agent.id] ? 'badge-danger' : 'badge-success'}`}>
                                  {staffBlockedStatus[agent.id] ? 'Blocked' : 'Active'}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                  <button 
                                    className={`staff-action-btn ${staffBlockedStatus[agent.id] ? 'btn-unblock' : 'btn-block'}`}
                                    onClick={() => blockUnblockStaff(agent.id, ROLE.AGENT)}
                                    title={staffBlockedStatus[agent.id] ? 'Unblock this agent' : 'Block this agent'}
                                  >
                                    {staffBlockedStatus[agent.id] ? '🔓 Unblock' : '🔒 Block'}
                                  </button>
                                  <button 
                                    className="staff-action-btn btn-edit-name"
                                    onClick={() => { setEditingStaffId(agent.id); setEditModalType('name'); setEditingValue(agent.name); setStaffMemberName(agent.name); setEditModalTitle(`Edit Name - ${agent.name}`); setIsEditModalOpen(true); }}
                                    title="Edit agent name"
                                  >
                                    ✏️ Name
                                  </button>
                                  <button 
                                    className="staff-action-btn btn-edit-password"
                                    onClick={() => { setEditingStaffId(agent.id); setEditModalType('password'); setEditingValue(''); setStaffMemberName(agent.name); setEditModalTitle(`Change Password - ${agent.name}`); setIsEditModalOpen(true); }}
                                    title="Change agent password"
                                  >
                                    🔐 Password
                                  </button>
                                  <button 
                                    className="staff-action-btn btn-impersonate" 
                                    onClick={() => navigate(`/admin/agent/${agent.id}`)}
                                    title="Impersonate this agent"
                                  >
                                    👁️ View
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : activeTab === 'Dashboard' ? (
              <Dashboard />
            ) : activeTab === 'Settings' ? (
              <Settings />
            ) : activeTab === 'Audit Log' ? (
              <AuditLog />
            ) : activeTab === 'Notifications' ? (
              <Notifications data={data} setData={setData} currentUserId={data.users.find(u => u.role === ROLE.SUPER_ADMIN)?.id} />
            ) : activeTab === 'Recycle Bin' ? (
              <RecycleBin data={data} setData={setData} showNotification={showNotification} />
            ) : null}
            <NotificationToast ref={notificationRef} />
          </div>
        </div>

        {/* Office / Team info modal */}
        {infoModal && (() => {
          const isOffice = infoModal.type === 'office';
          const office = isOffice ? data.offices.find(o => o.id === infoModal.id) : null;
          const team = !isOffice ? data.teams.find(t => t.id === infoModal.id) : null;
          if (!office && !team) return null;
          const officeForTeam = team ? data.offices.find(o => o.id === team.officeId) : null;
          const manager = isOffice ? data.users.find(u => u.role === ROLE.OFFICE_MANAGER && u.officeId === office.id) : null;
          const leader = team ? data.users.find(u => u.role === ROLE.TEAM_LEADER && u.teamId === team.id) : null;
          const teamsList = isOffice ? data.teams.filter(t => t.officeId === office.id) : [];
          const agentsList = isOffice
            ? data.users.filter(u => u.role === ROLE.AGENT && u.officeId === office.id)
            : data.users.filter(u => u.role === ROLE.AGENT && u.teamId === team.id);
          const leadsList = isOffice
            ? data.leads.filter(l => l.assignedToOffice === office.id)
            : data.leads.filter(l => l.assignedToTeam === team.id);
          const deposits = leadsList.filter(l => l.stage === 'Deposit').length;
          const title = isOffice ? `🏢 ${office.name}` : `👥 ${team.name}`;
          const head = isOffice ? 'Office Details' : `Team Details — ${officeForTeam?.name || ''}`;
          return (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 2000, overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 16px' }} onClick={() => setInfoModal(null)}>
              <div style={{ background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, width: '100%', maxWidth: 760, padding: 24 }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <h2 style={{ margin: 0, color: '#EAECEF', fontSize: 20 }}>{title}</h2>
                    <div style={{ fontSize: 12, color: '#848E9C', marginTop: 4 }}>{head}</div>
                  </div>
                  <button onClick={() => setInfoModal(null)} style={{ background: 'none', border: '1px solid #2B3139', color: '#848E9C', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 18 }}>
                  {[
                    isOffice && { label: 'Teams', value: teamsList.length, color: '#5da8ff' },
                    { label: 'Agents', value: agentsList.length, color: '#F0B90B' },
                    { label: 'Leads', value: leadsList.length, color: '#EAECEF' },
                    { label: 'Deposits', value: deposits, color: '#0ECB81' },
                  ].filter(Boolean).map(s => (
                    <div key={s.label} style={{ background: '#1E2026', border: '1px solid #2B3139', borderRadius: 6, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 4 }}>{s.label}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ background: '#1E2026', borderRadius: 8, padding: 14, marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 10 }}>{isOffice ? 'Office Manager' : 'Team Leader'}</div>
                  {(manager || leader) ? (
                    <div style={{ fontSize: 13, color: '#EAECEF', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div><strong>Name:</strong> {(manager || leader).name}</div>
                      <div><strong>Status:</strong> {staffBlockedStatus[(manager || leader).id] ? 'Blocked' : 'Active'} · {(manager || leader).isLoggedIn ? 'Online' : 'Offline'}</div>
                      <div style={{ fontSize: 12, color: '#848E9C' }}><strong>ID:</strong> {(manager || leader).id}</div>
                    </div>
                  ) : <div style={{ color: '#848E9C', fontSize: 13 }}>No {isOffice ? 'manager' : 'leader'} assigned.</div>}
                </div>

                {isOffice && teamsList.length > 0 && (
                  <div style={{ background: '#1E2026', borderRadius: 8, padding: 14, marginBottom: 14 }}>
                    <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 10 }}>Teams ({teamsList.length})</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
                      {teamsList.map(t => {
                        const tl = data.users.find(u => u.role === ROLE.TEAM_LEADER && u.teamId === t.id);
                        const tAgents = data.users.filter(u => u.role === ROLE.AGENT && u.teamId === t.id).length;
                        const tLeads = data.leads.filter(l => l.assignedToTeam === t.id).length;
                        return (
                          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#EAECEF', padding: '6px 8px', background: '#0B0E11', borderRadius: 4 }}>
                            <span>{t.name} {tl && <span style={{ color: '#848E9C' }}>· {tl.name}</span>}</span>
                            <span style={{ color: '#848E9C' }}>{tAgents} agents · {tLeads} leads</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {agentsList.length > 0 && (
                  <div style={{ background: '#1E2026', borderRadius: 8, padding: 14, marginBottom: 14 }}>
                    <div style={{ fontSize: 11, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', marginBottom: 10 }}>Agents ({agentsList.length})</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
                      {agentsList.map(a => {
                        const aLeads = data.leads.filter(l => l.assignedToAgent === a.id).length;
                        return (
                          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#EAECEF', padding: '6px 8px', background: '#0B0E11', borderRadius: 4 }}>
                            <span>{a.name} <span style={{ color: '#848E9C' }}>· {getTeamName(a.teamId, data.teams)}</span></span>
                            <span style={{ color: a.isLoggedIn ? '#0ECB81' : '#848E9C' }}>{a.isLoggedIn ? 'Online' : 'Offline'} · {aLeads} leads</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  {isOffice && manager && (
                    <button className="super-admin-btn super-admin-btn-small" onClick={() => { navigate('/admin/office-manager/' + manager.id); setInfoModal(null); }}>👁️ Open Manager Panel</button>
                  )}
                  {!isOffice && leader && (
                    <button className="super-admin-btn super-admin-btn-small" onClick={() => { navigate('/admin/team-leader/' + leader.id); setInfoModal(null); }}>👁️ Open Team Leader Panel</button>
                  )}
                  <button className="super-admin-btn super-admin-btn-small super-admin-btn-secondary" onClick={() => setInfoModal(null)}>Close</button>
                </div>
              </div>
            </div>
          );
        })()}
      </DataContext.Provider>
    </NotificationContext.Provider>
  );
}

function OfficeManagerPanel({ data, currentUser, assignTeamLeader, createTeamLeader, createAgent, setLeadAssignment, setUserLoginState, showNotification }) {
  const navigate = useNavigate();
  const [teamId, setTeamId] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [leadId, setLeadId] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newLeaderName, setNewLeaderName] = useState('');
  const [newLeaderPassword, setNewLeaderPassword] = useState('');
  const [newTeamSize, setNewTeamSize] = useState('');
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentPassword, setNewAgentPassword] = useState('');
  const [newLeaderLink, setNewLeaderLink] = useState('');
  const [newAgentLink, setNewAgentLink] = useState('');
  // Collapsible sections state
  const [showLeadStatus, setShowLeadStatus] = useState(false);
  const [showTopTeams, setShowTopTeams] = useState(false);
  const [showAgentWorkload, setShowAgentWorkload] = useState(false);
  const [showTeamsOverview, setShowTeamsOverview] = useState(false);
  const [showTeamLeaders, setShowTeamLeaders] = useState(false);
  const [showAgents, setShowAgents] = useState(false);
  const [showLeadsManagement, setShowLeadsManagement] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState('');
  const teamsForOffice = data.teams.filter((t) => t.officeId === currentUser.officeId);
  const onlineTeamLeaders = data.users.filter((u) => u.role === ROLE.TEAM_LEADER && u.isLoggedIn && u.officeId === currentUser.officeId).length;

  const copyToClipboard = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      showNotification('Login link copied to clipboard');
    } catch {
      showNotification('Copy failed, please copy manually');
    }
  };

  // Calculate useful metrics and analytics
  const officeLeads = data.leads.filter((lead) => lead.assignedToOffice === currentUser.officeId);
  const teamLeaders = data.users.filter((u) => u.role === ROLE.TEAM_LEADER && u.officeId === currentUser.officeId);
  const agents = data.users.filter((u) => u.role === ROLE.AGENT && u.officeId === currentUser.officeId);
  
  // Lead status distribution
  const leadsByStatus = {};
  LEAD_STATUSES.forEach(status => {
    leadsByStatus[status] = officeLeads.filter((lead) => lead.stage === status).length;
  });
  
  // Team performance metrics
  const teamMetrics = teamsForOffice.map((team) => {
    const teamLeads = officeLeads.filter((lead) => lead.assignedToTeam === team.id);
    const teamAgents = agents.filter((u) => u.teamId === team.id);
    const leaderInfo = teamLeaders.find((l) => l.teamId === team.id);
    const depositsCount = teamLeads.filter((l) => l.stage === 'Deposit').length;
    return {
      id: team.id,
      name: team.name,
      leadCount: teamLeads.length,
      agentCount: teamAgents.length,
      leaderName: leaderInfo?.name || 'Unassigned',
      leaderOnline: leaderInfo?.isLoggedIn || false,
      capacity: (teamAgents.length / team.maxSize) * 100,
      depositsCount: depositsCount,
      conversionRate: teamLeads.length > 0 ? ((depositsCount / teamLeads.length) * 100).toFixed(1) : 0
    };
  });

  // Agent activity metrics
  const agentMetrics = agents.map((agent) => {
    const agentLeads = officeLeads.filter((lead) => lead.assignedToAgent === agent.id);
    return {
      id: agent.id,
      name: agent.name,
      leadCount: agentLeads.length,
      isOnline: agent.isLoggedIn,
      team: getTeamName(agent.teamId, data.teams)
    };
  });

  // Overall office metrics
  const totalLeads = officeLeads.length;
  const totalDeposits = officeLeads.filter((l) => l.stage === 'Deposit').length;
  const officeConversionRate = totalLeads > 0 ? ((totalDeposits / totalLeads) * 100).toFixed(1) : 0;
  const avgLeadsPerTeam = teamsForOffice.length > 0 ? (totalLeads / teamsForOffice.length).toFixed(0) : 0;
  const avgLeadsPerAgent = agents.length > 0 ? (totalLeads / agents.length).toFixed(0) : 0;
  
  // Identify teams needing attention
  const teamsNeedingAttention = teamMetrics.filter((t) => t.agentCount === 0 || !t.leaderOnline).sort((a, b) => b.leadCount - a.leadCount);

  const [omTab, setOmTab] = useState('overview');

  return (
    <div style={{ background: '#0B0E11', minHeight: '100%', padding: 24 }}>
      <div className="super-admin-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, marginBottom: 4, color: '#EAECEF' }}>{getOfficeName(currentUser.officeId, data.offices)}</h2>
            <p style={{ margin: 0, color: '#848E9C', fontSize: 13 }}>Office Manager Dashboard</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          {[
            { label: 'Teams', value: teamsForOffice.length },
            { label: 'Leaders', value: teamLeaders.length, sub: onlineTeamLeaders + ' online', subColor: '#45d2a0' },
            { label: 'Agents', value: agents.length },
            { label: 'Total Leads', value: totalLeads },
            { label: 'Deposits', value: totalDeposits, valColor: '#45d2a0' },
            { label: 'Conversion', value: officeConversionRate + '%', valColor: '#45d2a0' },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#1E2026', padding: '12px 16px', borderRadius: 8, border: '1px solid #2B3139' }}>
              <div style={{ color: '#848E9C', fontSize: 12, marginBottom: 6 }}>{stat.label}</div>
              <div style={{ color: stat.valColor || '#F0B90B', fontSize: '1.4rem', fontWeight: 700 }}>{stat.value}</div>
              {stat.sub && <div style={{ color: stat.subColor || '#848E9C', fontSize: 11, marginTop: 2 }}>{stat.sub}</div>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#1E2026', borderRadius: 10, padding: 4, border: '1px solid #2B3139' }}>
        {[['overview', 'Dashboard'], ['teams', 'Teams'], ['agents', 'Agents'], ['leads', 'Lead Distribution']].map(([key, label]) => (
          <button key={key} onClick={() => setOmTab(key)} style={{ padding: '7px 14px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: omTab === key ? 600 : 400, background: omTab === key ? '#F0B90B' : 'transparent', color: omTab === key ? '#1E2026' : '#848E9C', cursor: 'pointer', transition: 'all 0.2s' }}>{label}</button>
        ))}
      </div>

      {omTab === 'overview' && (
        <>
          {teamsNeedingAttention.length > 0 && (
            <div className="super-admin-card" style={{ marginBottom: 20, borderColor: '#ff646440', background: 'rgba(255,100,100,0.03)' }}>
              <h3 style={{ margin: '0 0 12px 0', color: '#ff6464', fontSize: 13, fontWeight: 600 }}>⚠ Teams Needing Attention</h3>
              <div className="super-admin-table-wrapper">
                <table className="super-admin-table">
                  <thead><tr><th>Team</th><th>Leader</th><th style={{ textAlign: 'center' }}>Agents</th><th style={{ textAlign: 'center' }}>Leads</th><th>Issue</th></tr></thead>
                  <tbody>
                    {teamsNeedingAttention.map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 600 }}>{t.name}</td>
                        <td>{t.leaderName}</td>
                        <td style={{ textAlign: 'center' }}>{t.agentCount}</td>
                        <td style={{ textAlign: 'center' }}>{t.leadCount}</td>
                        <td style={{ color: '#ff6464', fontSize: 12 }}>{!t.leaderOnline && 'Leader offline'}{!t.leaderOnline && t.agentCount === 0 && ' · '}{t.agentCount === 0 && 'No agents'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="super-admin-card" style={{ marginBottom: 20 }}>
            <h3 style={{ margin: '0 0 14px 0', fontSize: 13, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Lead Status Distribution</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
              {Object.entries(leadsByStatus).filter(([, count]) => count > 0).map(([status, count]) => {
                const colors = { Deposit: '#45d2a0', 'In Line': '#5da8ff', New: '#67ce8f', 'No Answer': '#f59e0b', 'Failed Deposit': '#ff6464', 'Not Interested': '#f7a0a8' };
                const color = colors[status] || '#848E9C';
                return (
                  <div key={status} style={{ background: '#1E2026', border: '1px solid #2B3139', borderTop: '2px solid ' + color, borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ color: '#848E9C', fontSize: 11, marginBottom: 6 }}>{status}</div>
                    <div style={{ color, fontSize: '1.3rem', fontWeight: 700 }}>{count}</div>
                    <div style={{ color: '#848E9C', fontSize: 11, marginTop: 2 }}>{totalLeads > 0 ? ((count / totalLeads) * 100).toFixed(0) : 0}%</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 14px 0', fontSize: 13, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Team Performance</h3>
            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead><tr><th>#</th><th>Team</th><th>Leader</th><th style={{ textAlign: 'center' }}>Leads</th><th style={{ textAlign: 'center' }}>Deposits</th><th style={{ textAlign: 'center' }}>Conversion</th><th style={{ textAlign: 'center' }}>Agents</th></tr></thead>
                <tbody>
                  {teamMetrics.sort((a, b) => parseFloat(b.conversionRate) - parseFloat(a.conversionRate)).map((team, idx) => (
                    <tr key={team.id}>
                      <td style={{ color: ['#ffd700','#c0c0c0','#cd7f32'][idx] || '#848E9C', fontWeight: 700, width: 32 }}>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{team.name}</td>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: team.leaderOnline ? '#45d2a0' : '#6b7280', display: 'inline-block', flexShrink: 0 }}></span>{team.leaderName}</div></td>
                      <td style={{ textAlign: 'center' }}>{team.leadCount}</td>
                      <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{team.depositsCount}</td>
                      <td style={{ textAlign: 'center', color: '#F0B90B', fontWeight: 700 }}>{team.conversionRate}%</td>
                      <td style={{ textAlign: 'center' }}>{team.agentCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {omTab === 'teams' && (
        <div className="super-admin-card">
          <div className="super-admin-table-wrapper">
            <table className="super-admin-table">
              <thead><tr><th>Team</th><th>Leader</th><th style={{ textAlign: 'center' }}>Agents</th><th style={{ textAlign: 'center' }}>Cap.</th><th style={{ textAlign: 'center' }}>Leads</th><th style={{ textAlign: 'center' }}>Deposits</th><th style={{ textAlign: 'center' }}>Conv.</th><th>Actions</th></tr></thead>
              <tbody>
                {teamsForOffice.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: '#848E9C', padding: 24 }}>No teams yet — create one in the Create tab.</td></tr>
                ) : teamsForOffice.map(team => {
                  const used = getTeamAgentCount(team.id, data.users);
                  const pct = Math.round((used / (team.maxSize || 1)) * 100);
                  const metric = teamMetrics.find(m => m.id === team.id);
                  const leader = data.users.find(u => u.id === team.leaderId);
                  return (
                    <tr key={team.id}>
                      <td style={{ fontWeight: 600 }}>{team.name}</td>
                      <td>{leader ? (<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: leader.isLoggedIn ? '#45d2a0' : '#6b7280', display: 'inline-block', flexShrink: 0 }}></span>{leader.name}</div>) : <span style={{ color: '#848E9C', fontSize: 12 }}>Unassigned</span>}</td>
                      <td style={{ textAlign: 'center' }}>{used}</td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ flex: 1, background: '#0B0E11', height: 4, borderRadius: 2, overflow: 'hidden' }}>
                            <div style={{ width: pct + '%', height: '100%', background: pct >= 90 ? '#ff6464' : pct >= 70 ? '#F0B90B' : '#45d2a0' }} />
                          </div>
                          <span style={{ fontSize: 11, color: '#848E9C', minWidth: 28 }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>{metric?.leadCount || 0}</td>
                      <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{metric?.depositsCount || 0}</td>
                      <td style={{ textAlign: 'center', color: '#F0B90B', fontWeight: 600 }}>{metric?.conversionRate || 0}%</td>
                      <td>{leader && <button onClick={() => navigate('/admin/team-leader/' + leader.id)} style={{ padding: '4px 10px', background: '#2B3139', border: '1px solid #3C4754', borderRadius: 6, color: '#EAECEF', fontSize: 12, cursor: 'pointer' }}>👁️ View</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {omTab === 'agents' && (
        <div className="super-admin-card">
          <div className="super-admin-table-wrapper">
            <table className="super-admin-table">
              <thead><tr><th>Agent</th><th>Team</th><th style={{ textAlign: 'center' }}>Leads</th><th>Status</th><th>Last Login</th></tr></thead>
              <tbody>
                {agentMetrics.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#848E9C', padding: 24 }}>No agents yet.</td></tr>
                ) : agentMetrics.sort((a, b) => b.leadCount - a.leadCount).map(agent => {
                  const fullAgent = data.users.find(u => u.id === agent.id);
                  return (
                    <tr key={agent.id}>
                      <td style={{ fontWeight: 600 }}>{agent.name}</td>
                      <td style={{ color: '#848E9C' }}>{agent.team}</td>
                      <td style={{ textAlign: 'center', color: '#F0B90B', fontWeight: 700 }}>{agent.leadCount}</td>
                      <td><span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, background: agent.isOnline ? 'rgba(69,210,160,0.12)' : '#1E2026', color: agent.isOnline ? '#45d2a0' : '#6b7280', border: '1px solid ' + (agent.isOnline ? '#45d2a030' : '#2B3139') }}>{agent.isOnline ? '● Online' : '○ Offline'}</span></td>
                      <td style={{ color: '#848E9C', fontSize: 12 }}>{fullAgent?.lastLoginAt ? new Date(fullAgent.lastLoginAt).toLocaleString() : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {omTab === 'leads' && (
        <OfficeLeadsTable data={data} currentUser={currentUser} teamsForOffice={teamsForOffice} agents={agents} setLeadAssignment={setLeadAssignment} showNotification={showNotification} />
      )}

      {false && omTab === 'create' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: 14, color: '#EAECEF' }}>New Team &amp; Leader</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Team Name</div><input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="Team name..." autoComplete="off" className="super-admin-input" /></div>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Max Size</div><input value={newTeamSize} onChange={e => setNewTeamSize(e.target.value)} placeholder="e.g. 10" type="number" autoComplete="off" className="super-admin-input" /></div>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Leader Name</div><input value={newLeaderName} onChange={e => setNewLeaderName(e.target.value)} placeholder="Leader name..." autoComplete="off" className="super-admin-input" /></div>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Leader Password</div><input value={newLeaderPassword} onChange={e => setNewLeaderPassword(e.target.value)} placeholder="Password..." type="password" autoComplete="new-password" className="super-admin-input" /></div>
              <button className="super-admin-btn" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={!newTeamName || !newTeamSize || !newLeaderName || !newLeaderPassword} onClick={() => {
                const r = createTeamLeader(currentUser.officeId, newTeamName, newLeaderName, newLeaderPassword, newTeamSize);
                if (r && r.loginLink) setNewLeaderLink(r.loginLink);
                setNewTeamName(''); setNewTeamSize(''); setNewLeaderName(''); setNewLeaderPassword('');
                showNotification('Team and Leader created!');
              }}>✓ Create Team &amp; Leader</button>
              {newLeaderLink && (
                <div style={{ background: 'rgba(69,210,160,0.06)', border: '1px solid #45d2a030', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 6 }}>Leader Login Link</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input value={newLeaderLink} readOnly className="super-admin-input" style={{ flex: 1, fontSize: 11 }} /><button className="link-copy-btn" onClick={() => copyToClipboard(newLeaderLink)}>📋</button></div>
                </div>
              )}
            </div>
          </div>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 16px 0', fontSize: 14, color: '#EAECEF' }}>New Agent</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Assign to Team</div>
                <select value={teamId} onChange={e => setTeamId(e.target.value)} className="super-admin-select">
                  <option value="">Select team...</option>
                  {teamsForOffice.map(t => <option key={t.id} value={t.id}>{t.name} ({getTeamAgentCount(t.id, data.users)}/{t.maxSize})</option>)}
                </select>
              </div>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Agent Name</div><input value={newAgentName} onChange={e => setNewAgentName(e.target.value)} placeholder="Agent name..." autoComplete="off" className="super-admin-input" /></div>
              <div><div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Agent Password</div><input value={newAgentPassword} onChange={e => setNewAgentPassword(e.target.value)} placeholder="Password..." type="password" autoComplete="new-password" className="super-admin-input" /></div>
              <button className="super-admin-btn" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={!teamId || !newAgentName || !newAgentPassword} onClick={() => {
                const r = createAgent(teamId, newAgentName, newAgentPassword);
                if (r && r.loginLink) setNewAgentLink(r.loginLink);
                setNewAgentName(''); setNewAgentPassword('');
                showNotification('Agent created!');
              }}>✓ Create Agent</button>
              {newAgentLink && (
                <div style={{ background: 'rgba(69,210,160,0.06)', border: '1px solid #45d2a030', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: '#848E9C', marginBottom: 6 }}>Agent Login Link</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input value={newAgentLink} readOnly className="super-admin-input" style={{ flex: 1, fontSize: 11 }} /><button className="link-copy-btn" onClick={() => copyToClipboard(newAgentLink)}>📋</button></div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OfficeLeadsTable({ data, currentUser, teamsForOffice, agents, setLeadAssignment, showNotification }) {
  const [search, setSearch] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterAgent, setFilterAgent] = useState('__unassigned__');
  const [page, setPage] = useState(1);
  const [bulkTeamId, setBulkTeamId] = useState('');
  const [bulkAgentId, setBulkAgentId] = useState('');
  const [selected, setSelected] = useState([]);
  const [showShuffle, setShowShuffle] = useState(false);
  const [shuffleScope, setShuffleScope] = useState('teams'); // 'teams' | 'agents'
  const [shuffleTargets, setShuffleTargets] = useState([]);
  const pageSize = 25;

  const officeLeads = useMemo(() => data.leads.filter(l => l.assignedToOffice === currentUser.officeId), [data.leads, currentUser.officeId]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return officeLeads.filter(lead => {
      if (filterTeam && lead.assignedToTeam !== filterTeam) return false;
      if (filterAgent === '__unassigned__' && lead.assignedToAgent) return false;
      if (filterAgent && filterAgent !== '__unassigned__' && lead.assignedToAgent !== filterAgent) return false;
      if (q && !(
        (lead.firstName || '').toLowerCase().includes(q) ||
        (lead.lastName || '').toLowerCase().includes(q) ||
        (lead.email || '').toLowerCase().includes(q) ||
        (lead.phone || '').toLowerCase().includes(q) ||
        (lead.country || '').toLowerCase().includes(q)
      )) return false;
      return true;
    });
  }, [officeLeads, search, filterTeam, filterAgent]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const unassigned = officeLeads.filter(l => !l.assignedToTeam).length;
  const pendingAgent = officeLeads.filter(l => l.assignedToTeam && !l.assignedToAgent).length;
  const fullyAssigned = officeLeads.filter(l => l.assignedToAgent).length;

  const allPageSelected = paged.length > 0 && paged.every(l => selected.includes(l.id));
  const toggleAll = () => setSelected(allPageSelected ? selected.filter(id => !paged.find(l => l.id === id)) : [...new Set([...selected, ...paged.map(l => l.id)])]);

  const handleBulkAssignTeam = () => {
    if (!bulkTeamId || selected.length === 0) { showNotification('Select leads and a team first.'); return; }
    selected.forEach(lid => setLeadAssignment({ leadId: lid, officeId: currentUser.officeId, teamId: bulkTeamId, agentId: null }));
    showNotification(`${selected.length} leads assigned to team.`);
    setSelected([]); setBulkTeamId('');
  };

  const handleBulkAssignAgent = () => {
    if (!bulkAgentId || selected.length === 0) { showNotification('Select leads and an agent first.'); return; }
    const agent = agents.find(a => a.id === bulkAgentId);
    if (!agent) return;
    selected.forEach(lid => setLeadAssignment({ leadId: lid, officeId: currentUser.officeId, teamId: agent.teamId, agentId: bulkAgentId }));
    showNotification(`${selected.length} leads assigned to agent.`);
    setSelected([]); setBulkAgentId('');
  };

  const toggleShuffleTarget = (id) => setShuffleTargets(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const handleShuffleOffice = () => {
    if (shuffleTargets.length === 0) { showNotification('Pick at least one target.'); return; }
    // Pool = selected leads or all unassigned-to-agent leads in the office
    const pool = selected.length > 0
      ? officeLeads.filter(l => selected.includes(l.id))
      : officeLeads.filter(l => !l.assignedToAgent);
    if (pool.length === 0) { showNotification('No leads to distribute.'); return; }
    pool.forEach((lead, idx) => {
      const targetId = shuffleTargets[idx % shuffleTargets.length];
      if (shuffleScope === 'teams') {
        setLeadAssignment({ leadId: lead.id, officeId: currentUser.officeId, teamId: targetId, agentId: null });
      } else {
        const agent = agents.find(a => a.id === targetId);
        if (agent) setLeadAssignment({ leadId: lead.id, officeId: currentUser.officeId, teamId: agent.teamId, agentId: agent.id });
      }
    });
    showNotification(`Shuffled ${pool.length} leads across ${shuffleTargets.length} ${shuffleScope}.`);
    setSelected([]); setShuffleTargets([]); setShowShuffle(false);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 14 }}>
        {[
          { label: 'Pending Team', value: unassigned, color: '#F0B90B' },
          { label: 'Pending Agent', value: pendingAgent, color: '#5da8ff' },
          { label: 'Fully Assigned', value: fullyAssigned, color: '#0ECB81' },
          { label: 'Total Office', value: officeLeads.length, color: '#EAECEF' },
        ].map(s => (
          <div key={s.label} style={{ background: '#131d33', border: '1px solid #1b2a45', borderRadius: 6, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, color: '#a3adc0', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <input
          style={{ flex: 2, minWidth: 160, padding: '8px 10px', background: '#131d33', border: '1px solid #1b2a45', borderRadius: 6, color: '#f5f6fb', fontSize: 13 }}
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select style={{ flex: 1, minWidth: 130, padding: '8px', background: '#131d33', border: '1px solid #1b2a45', borderRadius: 6, color: '#f5f6fb', fontSize: 13 }} value={filterTeam} onChange={e => { setFilterTeam(e.target.value); setPage(1); }}>
          <option value="">All Teams</option>
          {teamsForOffice.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select style={{ flex: 1, minWidth: 130, padding: '8px', background: '#131d33', border: '1px solid #1b2a45', borderRadius: 6, color: '#f5f6fb', fontSize: 13 }} value={filterAgent} onChange={e => { setFilterAgent(e.target.value); setPage(1); }}>
          <option value="">All (incl. assigned)</option>
          <option value="__unassigned__">Unassigned to Agent</option>
          {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        {(search || filterTeam || filterAgent !== '__unassigned__') && (
          <button onClick={() => { setSearch(''); setFilterTeam(''); setFilterAgent('__unassigned__'); setPage(1); }} style={{ padding: '8px 12px', background: '#1b2a45', color: '#a3adc0', border: '1px solid #1b2a45', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Clear</button>
        )}
        <button
          onClick={() => setShowShuffle(v => !v)}
          style={{ padding: '8px 12px', background: showShuffle ? '#5da8ff' : '#1b2a45', color: showShuffle ? '#0B0E11' : '#5da8ff', border: '1px solid #5da8ff', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
        >
          🔀 Shuffle / Distribute
        </button>
      </div>

      {showShuffle && (
        <div style={{ background: '#131d33', border: '1px solid #5da8ff', borderRadius: 6, padding: 14, marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: '#5da8ff', fontWeight: 600, marginBottom: 8 }}>
            Shuffle / Distribute — {selected.length > 0 ? `${selected.length} selected lead(s)` : `all leads with no agent (${officeLeads.filter(l => !l.assignedToAgent).length})`}
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: '#a3adc0', marginBottom: 4 }}>Distribute among</div>
              <select value={shuffleScope} onChange={e => { setShuffleScope(e.target.value); setShuffleTargets([]); }} style={{ padding: '6px 8px', background: '#1b2a45', border: '1px solid #1b2a45', borderRadius: 4, color: '#f5f6fb', fontSize: 13 }}>
                <option value="teams">Teams in this office</option>
                <option value="agents">Agents in this office</option>
              </select>
            </div>
          </div>
          <div style={{ fontSize: 11, color: '#a3adc0', marginBottom: 6 }}>Pick targets ({shuffleTargets.length} selected):</div>
          <div style={{ maxHeight: 130, overflowY: 'auto', background: '#0f1628', border: '1px solid #1b2a45', borderRadius: 6, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {(shuffleScope === 'teams' ? teamsForOffice.map(t => ({ id: t.id, label: t.name })) : agents.map(a => ({ id: a.id, label: `${a.name} · ${getTeamName(a.teamId, data.teams)}` }))).map(t => (
              <button
                key={t.id}
                onClick={() => toggleShuffleTarget(t.id)}
                style={{
                  padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer',
                  background: shuffleTargets.includes(t.id) ? '#5da8ff' : '#1b2a45',
                  color: shuffleTargets.includes(t.id) ? '#0B0E11' : '#f5f6fb',
                  border: 'none', fontWeight: shuffleTargets.includes(t.id) ? 600 : 400,
                }}
              >{t.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleShuffleOffice} disabled={shuffleTargets.length === 0} style={{ padding: '6px 14px', background: '#5da8ff', color: '#0B0E11', border: 'none', borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: 'pointer', opacity: shuffleTargets.length === 0 ? 0.5 : 1 }}>🔀 Shuffle Now</button>
            <button onClick={() => setShuffleTargets([])} style={{ padding: '6px 12px', background: '#1b2a45', color: '#a3adc0', border: '1px solid #1b2a45', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>Clear</button>
          </div>
        </div>
      )}

      {selected.length > 0 && (
        <div style={{ background: '#1E2026', border: '1px solid #F0B90B', borderRadius: 6, padding: '10px 14px', marginBottom: 10, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ color: '#F0B90B', fontSize: 13, fontWeight: 600 }}>{selected.length} selected</span>
          <select style={{ padding: '6px 8px', background: '#2B3139', border: '1px solid #474D57', borderRadius: 4, color: '#EAECEF', fontSize: 13 }} value={bulkTeamId} onChange={e => setBulkTeamId(e.target.value)}>
            <option value="">Assign to Team...</option>
            {teamsForOffice.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button onClick={handleBulkAssignTeam} style={{ padding: '6px 12px', background: '#F0B90B', color: '#0B0E11', border: 'none', borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Assign Team</button>
          <select style={{ padding: '6px 8px', background: '#2B3139', border: '1px solid #474D57', borderRadius: 4, color: '#EAECEF', fontSize: 13 }} value={bulkAgentId} onChange={e => setBulkAgentId(e.target.value)}>
            <option value="">Assign to Agent...</option>
            {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({getTeamName(a.teamId, data.teams)})</option>)}
          </select>
          <button onClick={handleBulkAssignAgent} style={{ padding: '6px 12px', background: '#0ECB81', color: '#0B0E11', border: 'none', borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Assign Agent</button>
          <button onClick={() => setSelected([])} style={{ padding: '6px 10px', background: 'transparent', color: '#848E9C', border: '1px solid #2B3139', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>Clear selection</button>
        </div>
      )}

      <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 8 }}>
        {filtered.length} leads · page {page}/{totalPages}
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th><input type="checkbox" checked={allPageSelected} onChange={toggleAll} /></th>
              <th>Name</th>
              <th>Country</th>
              <th>Status</th>
              <th>Team</th>
              <th>Agent</th>
              <th>Registered</th>
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 20, color: '#848E9C' }}>No leads match your filters.</td></tr>
            ) : paged.map(lead => (
              <tr key={lead.id} style={{ background: selected.includes(lead.id) ? '#1E2026' : undefined }}>
                <td><input type="checkbox" checked={selected.includes(lead.id)} onChange={e => setSelected(e.target.checked ? [...selected, lead.id] : selected.filter(id => id !== lead.id))} /></td>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{lead.firstName} {lead.lastName}</div>
                  <div style={{ fontSize: 11, color: '#848E9C' }}>{lead.phone}</div>
                </td>
                <td style={{ fontSize: 12 }}>{getCountryFlag(lead.countryCode, lead.country)} {lead.country}</td>
                <td><span className={`status-badge ${statusClass(lead.stage)}`}>{normalizeStage(lead.stage)}</span></td>
                <td style={{ color: lead.assignedToTeam ? '#EAECEF' : '#F0B90B', fontSize: 12 }}>
                  {lead.assignedToTeam ? getTeamName(lead.assignedToTeam, data.teams) : 'Unassigned'}
                </td>
                <td style={{ color: lead.assignedToAgent ? '#0ECB81' : '#848E9C', fontSize: 12 }}>
                  {lead.assignedToAgent ? getUserName(lead.assignedToAgent, data.users) : '—'}
                </td>
                <td style={{ fontSize: 11, color: '#848E9C' }}>{lead.registeredDate || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
          <button onClick={() => setPage(1)} disabled={page === 1} style={{ padding: '5px 10px', background: '#1b2a45', color: '#f3ba2f', border: '1px solid #1b2a45', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>«</button>
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} style={{ padding: '5px 10px', background: '#1b2a45', color: '#f3ba2f', border: '1px solid #1b2a45', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>‹</button>
          <span style={{ color: '#a3adc0', fontSize: 12 }}>Page {page} / {totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages} style={{ padding: '5px 10px', background: '#1b2a45', color: '#f3ba2f', border: '1px solid #1b2a45', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>›</button>
          <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} style={{ padding: '5px 10px', background: '#1b2a45', color: '#f3ba2f', border: '1px solid #1b2a45', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>»</button>
        </div>
      )}
    </div>
  );
}

function TeamLeaderPanel({ data, currentUser, setLeadAssignment, setUserLoginState, showNotification }) {
  const navigate = useNavigate();
  const [agentId, setAgentId] = useState('');
  const [leadId, setLeadId] = useState('');
  const [bulkAgentId, setBulkAgentId] = useState('');
  const [bulkSelectedLeads, setBulkSelectedLeads] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterFunnel, setFilterFunnel] = useState('');
  const [filterAffiliate, setFilterAffiliate] = useState('');
  const [filterLastComment, setFilterLastComment] = useState('');
  const [filterRegistered, setFilterRegistered] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [activeTab, setActiveTab] = useState('agents');
  // Agent activity analysis filters
  const [activityDateFrom, setActivityDateFrom] = useState('');
  const [activityDateTo, setActivityDateTo] = useState('');
  const [minComments, setMinComments] = useState('');
  const [maxComments, setMaxComments] = useState('');
  const [contactStatusFilter, setContactStatusFilter] = useState('all'); // all, contacted, not-contacted
  const [compactTable, setCompactTable] = useState(false);
  // Enhanced agent management state
  const [agentSearchQuery, setAgentSearchQuery] = useState('');
  const [agentSortBy, setAgentSortBy] = useState('name');
  const [agentSortDirection, setAgentSortDirection] = useState('asc');
  const [agentFilterStatus, setAgentFilterStatus] = useState('all'); // all, online, offline
  const [agentFilterWorkload, setAgentFilterWorkload] = useState('all'); // all, low, medium, high
  const [agentFilterPerformance, setAgentFilterPerformance] = useState('all'); // all, high, medium, low
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [showAgentDetails, setShowAgentDetails] = useState(null);
  const [agentGoals, setAgentGoals] = useState({});
  const [agentNotes, setAgentNotes] = useState({});
  const [reassignModal, setReassignModal] = useState({ show: false, agentId: null, leads: [] });
  const [reassignSelectedLeadIds, setReassignSelectedLeadIds] = useState([]);
  const [reassignFromAgent, setReassignFromAgent] = useState('');
  const [reassignToAgent, setReassignToAgent] = useState('');
  const [communicationModal, setCommunicationModal] = useState({ show: false, agentId: null, type: 'message' });
  const [performanceReviewModal, setPerformanceReviewModal] = useState({ show: false, agentId: null });
  const [scheduleModal, setScheduleModal] = useState({ show: false, agentId: null });
  // View mode and UI state
  const [agentViewMode, setAgentViewMode] = useState('compact'); // compact, detailed, list
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [openActionMenu, setOpenActionMenu] = useState(null);
  // Global search functionality
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [globalSearchResults, setGlobalSearchResults] = useState([]);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const teamAgents = useMemo(
    () => data.users.filter((u) => u.role === ROLE.AGENT && u.teamId === currentUser.teamId),
    [data.users, currentUser.teamId]
  );

  // Enhanced modal effects
  useEffect(() => {
    if (communicationModal.show) {
      // Character counter and preview for communication modal
      const handleMessageInput = () => {
        const textarea = document.getElementById('messageContent');
        const charCount = document.getElementById('charCount');
        const preview = document.getElementById('messagePreview');
        const messageType = document.getElementById('messageType');

        if (textarea && charCount) {
          const count = textarea.value.length;
          charCount.textContent = count;
          charCount.style.color = count > 900 ? '#ef4444' : count > 800 ? '#f59e0b' : 'var(--muted)';
        }

        if (textarea && preview && messageType) {
          const typeIcons = {
            'message': '💬',
            'announcement': '📢',
            'reminder': '⏰',
            'performance': '📊',
            'training': '🎓'
          };

          const typeText = messageType.options[messageType.selectedIndex]?.text || 'Message';
          const content = textarea.value.trim();

          if (content) {
            preview.innerHTML = `
              <div style="font-weight: 600; color: var(--accent); margin-bottom: 8px;">
                ${typeIcons[messageType.value] || '💬'} ${typeText}
              </div>
              <div style="color: var(--text); line-height: 1.5;">
                ${content.replace(/\n/g, '<br>')}
              </div>
            `;
            preview.style.fontStyle = 'normal';
          } else {
            preview.textContent = 'Preview will appear here as you type...';
            preview.style.fontStyle = 'italic';
          }
        }
      };

      // Add event listeners with a small delay to ensure DOM is ready
      setTimeout(() => {
        document.getElementById('messageContent')?.addEventListener('input', handleMessageInput);
        document.getElementById('messageType')?.addEventListener('change', handleMessageInput);
        handleMessageInput(); // Initial call
      }, 100);

      // Cleanup
      return () => {
        document.getElementById('messageContent')?.removeEventListener('input', handleMessageInput);
        document.getElementById('messageType')?.removeEventListener('change', handleMessageInput);
      };
    }
  }, [communicationModal.show]);
  const onlineAgents = teamAgents.filter((a) => a.isLoggedIn).length;
  const teamLeads = useMemo(
    () => data.leads.filter((lead) => lead.assignedToTeam === currentUser.teamId),
    [data.leads, currentUser.teamId]
  );

  // Global search function
  const performGlobalSearch = (query) => {
    if (!query.trim()) {
      setGlobalSearchResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase().trim();
    const results = teamLeads.filter((lead) => {
      return (
        lead.id.toString().toLowerCase().includes(lowerQuery) ||
        lead.firstName.toLowerCase().includes(lowerQuery) ||
        lead.lastName.toLowerCase().includes(lowerQuery) ||
        `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(lowerQuery) ||
        lead.email.toLowerCase().includes(lowerQuery) ||
        lead.phone.toLowerCase().includes(lowerQuery)
      );
    }).map((lead) => ({
      ...lead,
      agentName: getUserName(lead.assignedToAgent, data.users),
      fullName: `${lead.firstName} ${lead.lastName}`
    }));

    setGlobalSearchResults(results);
  };

  // Effect to perform search when query changes
  useEffect(() => {
    performGlobalSearch(globalSearchQuery);
  }, [globalSearchQuery, teamLeads]);

  // Compute agent stats with enhanced analytics
  const agentStats = teamAgents.map((agent) => {
    const agentLeads = teamLeads.filter((lead) => lead.assignedToAgent === agent.id);
    const deposits = agentLeads.filter((lead) => lead.depositRecord && ['Deposit', 'Failed Deposit'].includes(lead.depositRecord.status));
    const successfulDeposits = deposits.filter((lead) => lead.depositRecord.status === 'Deposit');
    const contactedLeads = agentLeads.filter((lead) => lead.commentHistory && lead.commentHistory.length > 0);
    const allComments = agentLeads.flatMap((lead) => lead.commentHistory || []);
    const agentComments = allComments.filter((comment) => comment.by === agent.name);

    // Calculate activity metrics
    const today = new Date().toISOString().split('T')[0];
    const todaysComments = agentComments.filter((comment) => comment.date === today);
    const recentComments = agentComments.filter((comment) => {
      const commentDate = new Date(comment.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return commentDate >= weekAgo;
    });

    // Lead stage distribution
    const stageStats = {
      new: agentLeads.filter(l => normalizeStage(l.stage) === 'New').length,
      contacted: agentLeads.filter(l => normalizeStage(l.stage) === 'In Line').length,
      qualified: agentLeads.filter(l => ['Qualified', 'Deposit', 'Failed Deposit'].includes(l.stage)).length,
      closed: agentLeads.filter(l => ['Deposit', 'Failed Deposit'].includes(l.stage)).length,
    };

    // Performance trends (mock data for now)
    const performanceTrend = Math.random() > 0.5 ? 'up' : Math.random() > 0.3 ? 'down' : 'stable';

    return {
      ...agent,
      totalLeads: agentLeads.length,
      deposits: deposits.length,
      successfulDeposits: successfulDeposits.length,
      conversionRate: agentLeads.length > 0 ? ((successfulDeposits.length / agentLeads.length) * 100).toFixed(1) : 0,
      contactedLeads: contactedLeads.length,
      contactRate: agentLeads.length > 0 ? ((contactedLeads.length / agentLeads.length) * 100).toFixed(1) : 0,
      totalComments: agentComments.length,
      todaysComments: todaysComments.length,
      recentComments: recentComments.length,
      avgCommentsPerLead: contactedLeads.length > 0 ? (agentComments.length / contactedLeads.length).toFixed(1) : 0,
      stageStats,
      performanceTrend,
      lastActivity: agentComments.length > 0 ? agentComments[agentComments.length - 1].date : 'Never',
      workloadLevel: agentLeads.length > 20 ? 'high' : agentLeads.length > 10 ? 'medium' : 'low',
    };
  });

  // Compute agent activity analysis
  const agentActivityStats = teamAgents.map((agent) => {
    const agentLeads = teamLeads.filter((lead) => lead.assignedToAgent === agent.id);
    const contactedLeads = agentLeads.filter((lead) => lead.commentHistory && lead.commentHistory.length > 0);
    const allComments = agentLeads.flatMap((lead) => lead.commentHistory || []);
    const agentComments = allComments.filter((comment) => comment.by === agent.name);

    // Comments by date range
    const commentsInRange = agentComments.filter((comment) => {
      if (!activityDateFrom && !activityDateTo) return true;
      const commentDate = new Date(comment.date);
      const fromDate = activityDateFrom ? new Date(activityDateFrom) : new Date('1900-01-01');
      const toDate = activityDateTo ? new Date(activityDateTo) : new Date('2100-01-01');
      return commentDate >= fromDate && commentDate <= toDate;
    });

    // Today's comments
    const today = new Date().toISOString().split('T')[0];
    const todaysComments = agentComments.filter((comment) => comment.date === today);

    return {
      ...agent,
      totalLeads: agentLeads.length,
      contactedLeads: contactedLeads.length,
      contactRate: agentLeads.length > 0 ? ((contactedLeads.length / agentLeads.length) * 100).toFixed(1) : 0,
      totalComments: agentComments.length,
      commentsInRange: commentsInRange.length,
      todaysComments: todaysComments.length,
      avgCommentsPerLead: contactedLeads.length > 0 ? (agentComments.length / contactedLeads.length).toFixed(1) : 0,
    };
  });
  const filteredTeamLeads = teamLeads.filter((lead) => {
    const stage = normalizeStage(lead.stage);
    const lowerQuery = searchQuery.toLowerCase();
    if (filterStatus && stage !== filterStatus) return false;
    if (filterCountry && lead.country !== filterCountry) return false;
    if (filterFunnel && (lead.funnel || '') !== filterFunnel) return false;
    if (filterAffiliate && (lead.affiliate || '') !== filterAffiliate) return false;
    if (filterLastComment && (lead.lastCommentDate || '') !== filterLastComment) return false;
    if (filterRegistered && (lead.registeredDate || '') !== filterRegistered) return false;
    if (searchQuery && !(
      lead.firstName.toLowerCase().includes(lowerQuery) ||
      lead.lastName.toLowerCase().includes(lowerQuery) ||
      lead.phone.toLowerCase().includes(lowerQuery) ||
      lead.email.toLowerCase().includes(lowerQuery)
    )) return false;

    // Agent activity filters
    const leadComments = lead.commentHistory || [];
    const commentCount = leadComments.length;
    if (contactStatusFilter === 'contacted' && commentCount === 0) return false;
    if (contactStatusFilter === 'not-contacted' && commentCount > 0) return false;
    if (minComments && commentCount < parseInt(minComments)) return false;
    if (maxComments && commentCount > parseInt(maxComments)) return false;

    // Date range filter for comments
    if (activityDateFrom || activityDateTo) {
      const hasCommentsInRange = leadComments.some((comment) => {
        const commentDate = new Date(comment.date);
        const fromDate = activityDateFrom ? new Date(activityDateFrom) : new Date('1900-01-01');
        const toDate = activityDateTo ? new Date(activityDateTo) : new Date('2100-01-01');
        return commentDate >= fromDate && commentDate <= toDate;
      });
      if (!hasCommentsInRange) return false;
    }

    return true;
  }).sort((a, b) => {
    let aVal, bVal;
    switch (sortColumn) {
      case 'name': aVal = `${a.firstName} ${a.lastName}`; bVal = `${b.firstName} ${b.lastName}`; break;
      case 'agent': aVal = getUserName(a.assignedToAgent, data.users) || ''; bVal = getUserName(b.assignedToAgent, data.users) || ''; break;
      case 'stage': aVal = normalizeStage(a.stage); bVal = normalizeStage(b.stage); break;
      case 'country': aVal = a.country; bVal = b.country; break;
      case 'funnel': aVal = a.funnel || ''; bVal = b.funnel || ''; break;
      case 'lastComment': aVal = a.lastCommentDate || ''; bVal = b.lastCommentDate || ''; break;
      case 'registered': aVal = a.registeredDate || ''; bVal = b.registeredDate || ''; break;
      case 'comments': aVal = a.commentHistory ? a.commentHistory.length : 0; bVal = b.commentHistory ? b.commentHistory.length : 0; break;
      default: return 0;
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
  const totalFiltered = filteredTeamLeads.length;
  const paginatedLeads = filteredTeamLeads.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(totalFiltered / pageSize);
  const filteredLeadIds = filteredTeamLeads.map((lead) => lead.id);

  const toggleLeadSelection = (leadIdToToggle) => {
    setBulkSelectedLeads((prev) =>
      prev.includes(leadIdToToggle)
        ? prev.filter((id) => id !== leadIdToToggle)
        : [...prev, leadIdToToggle]
    );
  };

  const handleSelectAllLeads = (checked) => {
    setBulkSelectedLeads(checked ? filteredLeadIds : []);
  };

  const handleBulkAssign = () => {
    if (!bulkAgentId) {
      showNotification('Please choose an agent for bulk assignment.');
      return;
    }
    if (bulkSelectedLeads.length === 0) {
      showNotification('Please select at least one lead to assign.');
      return;
    }
    bulkSelectedLeads.forEach((selectedLeadId) => {
      setLeadAssignment({ leadId: selectedLeadId, officeId: currentUser.officeId, teamId: currentUser.teamId, agentId: bulkAgentId });
    });
    showNotification(`Assigned ${bulkSelectedLeads.length} leads to agent.`);
    setBulkSelectedLeads([]);
    setBulkAgentId('');
  };

  const handleShuffleLeads = () => {
    if (teamAgents.length === 0) {
      showNotification('No team agents available to shuffle leads.');
      return;
    }
    const agentIds = teamAgents.map((agent) => agent.id);
    teamLeads.forEach((lead, index) => {
      const assignedAgentId = agentIds[index % agentIds.length];
      setLeadAssignment({ leadId: lead.id, officeId: currentUser.officeId, teamId: currentUser.teamId, agentId: assignedAgentId });
    });
    showNotification('Leads shuffled across team agents.');
  };

  const handleBulkSetAgentsOnline = (_online) => {
    showNotification('Login status is now automatic — agents log in themselves.');
  };

  // Enhanced Agent Management Functions
  const handleAgentSearch = (query) => {
    setAgentSearchQuery(query);
  };

  const handleAgentSort = (column) => {
    if (agentSortBy === column) {
      setAgentSortDirection(agentSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setAgentSortBy(column);
      setAgentSortDirection('asc');
    }
  };

  const handleAgentFilter = (type, value) => {
    switch (type) {
      case 'status':
        setAgentFilterStatus(value);
        break;
      case 'workload':
        setAgentFilterWorkload(value);
        break;
      case 'performance':
        setAgentFilterPerformance(value);
        break;
    }
  };

  const handleAgentSelection = (agentId, selected) => {
    if (selected) {
      setSelectedAgents([...selectedAgents, agentId]);
    } else {
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    }
  };

  const handleBulkAgentAction = (action) => {
    if (selectedAgents.length === 0) {
      showNotification('Please select at least one agent.');
      return;
    }

    switch (action) {
      case 'sendMessage':
        setCommunicationModal({ show: true, agentId: null, type: 'bulk' });
        break;
    }
    setSelectedAgents([]);
  };

  const handleReassignLeads = (fromAgentId, toAgentId, leadIds) => {
    if (!fromAgentId || !toAgentId) {
      showNotification('Choose source and target agents.');
      return;
    }
    if (fromAgentId === toAgentId) {
      showNotification('Source and target cannot be the same agent.');
      return;
    }
    const uniqueIds = [...new Set(leadIds)];
    const validatedLeadIds = uniqueIds.filter((id) => {
      const lead = teamLeads.find((l) => l.id === id);
      return lead && lead.assignedToAgent === fromAgentId;
    });

    if (validatedLeadIds.length === 0) {
      showNotification('No leads selected from the source agent to reassign.');
      return;
    }

    validatedLeadIds.forEach((leadId) => {
      setLeadAssignment({ leadId, officeId: currentUser.officeId, teamId: currentUser.teamId, agentId: toAgentId });
    });

    setReassignModal({ show: false, agentId: null, leads: [] });
    setReassignSelectedLeadIds([]);
    setReassignFromAgent('');
    setReassignToAgent('');

    showNotification(`${validatedLeadIds.length} leads reassigned to ${getUserName(toAgentId, data.users)}.`);
  };

  const handleSetAgentGoal = (agentId, goalType, target) => {
    setAgentGoals({
      ...agentGoals,
      [agentId]: {
        ...agentGoals[agentId],
        [goalType]: target
      }
    });
    showNotification(`Goal set for agent.`);
  };

  const handleAddAgentNote = (agentId, note) => {
    const currentNotes = agentNotes[agentId] || [];
    setAgentNotes({
      ...agentNotes,
      [agentId]: [...currentNotes, { text: note, date: new Date().toISOString().split('T')[0], by: currentUser.name }]
    });
    showNotification('Note added to agent profile.');
  };

  const handleSendMessage = (agentId, message, type = 'message') => {
    showNotification(`${type === 'message' ? 'Message' : 'Announcement'} sent to agent.`);
    setCommunicationModal({ show: false, agentId: null, type: 'message' });
  };

  const handleScheduleReview = (agentId, reviewDate, reviewType) => {
    showNotification(`Performance review scheduled for ${reviewDate}.`);
    setPerformanceReviewModal({ show: false, agentId: null });
  };

  const handleUpdateSchedule = (agentId, schedule) => {
    showNotification('Agent schedule updated.');
    setScheduleModal({ show: false, agentId: null });
  };

  const getFilteredAgents = () => {
    let filtered = agentStats.filter(agent => {
      // Search filter
      if (agentSearchQuery) {
        const query = agentSearchQuery.toLowerCase();
        if (!agent.name.toLowerCase().includes(query) && !agent.email.toLowerCase().includes(query)) {
          return false;
        }
      }

      // Status filter
      if (agentFilterStatus !== 'all') {
        if (agentFilterStatus === 'online' && !agent.isLoggedIn) return false;
        if (agentFilterStatus === 'offline' && agent.isLoggedIn) return false;
      }

      // Workload filter
      if (agentFilterWorkload !== 'all' && agent.workloadLevel !== agentFilterWorkload) {
        return false;
      }

      // Performance filter
      if (agentFilterPerformance !== 'all') {
        const rate = parseFloat(agent.conversionRate);
        if (agentFilterPerformance === 'high' && rate < 20) return false;
        if (agentFilterPerformance === 'medium' && (rate < 10 || rate >= 20)) return false;
        if (agentFilterPerformance === 'low' && rate >= 10) return false;
      }

      return true;
    });

    // Sort agents
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (agentSortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'leads':
          aVal = a.totalLeads;
          bVal = b.totalLeads;
          break;
        case 'conversion':
          aVal = parseFloat(a.conversionRate);
          bVal = parseFloat(b.conversionRate);
          break;
        case 'activity':
          aVal = a.recentComments;
          bVal = b.recentComments;
          break;
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
      }

      if (agentSortDirection === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });

    return filtered;
  };

  const handleSingleAssign = (leadId, agentId) => {
    if (!leadId || !agentId) return;
    setLeadAssignment({ leadId, officeId: currentUser.officeId, teamId: currentUser.teamId, agentId });
    showNotification('Lead assigned to agent.');
    setLeadId('');
    setAgentId('');
  };

  const viewAgentAsTeamLeader = (targetAgentId) => {
    navigate(`/admin/agent/${targetAgentId}`, {
      state: {
        returnTo: `/admin/team-leader/${currentUser.id}`,
        returnLabel: `Back to ${getTeamName(currentUser.teamId, data.teams)}`,
        impersonatedFrom: currentUser.id,
      },
    });
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setPage(1); // Reset to first page on sort
  };

  return (
    <div style={{ minHeight: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#EAECEF' }}>Team Portfolio</h2>
          <div style={{ fontSize: 12, color: '#848E9C', marginTop: 2 }}>{getTeamName(currentUser.teamId, data.teams)}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="badge" style={{ background: 'rgba(69,210,160,0.1)', color: '#45d2a0', border: '1px solid #45d2a040', padding: '3px 10px', borderRadius: 4, fontSize: 12 }}>{onlineAgents} Online</span>
          <span className="badge" style={{ background: 'rgba(240,185,11,0.08)', color: '#F0B90B', border: '1px solid #F0B90B30', padding: '3px 10px', borderRadius: 4, fontSize: 12 }}>{teamAgents.length} Agents</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#1E2026', borderRadius: 10, padding: 4, border: '1px solid #2B3139' }}>
        {[['overview', 'Overview'], ['agents', 'Agents'], ['leads', 'Leads'], ['assign', 'Assign']].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '7px 14px', borderRadius: 6, border: 'none', fontSize: 13, fontWeight: activeTab === key ? 600 : 400, background: activeTab === key ? '#F0B90B' : 'transparent', color: activeTab === key ? '#1E2026' : '#848E9C', cursor: 'pointer', transition: 'all 0.2s' }}>{label}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Total Leads', value: teamLeads.length, color: '#EAECEF' },
              { label: 'Deposits', value: agentStats.reduce((s, a) => s + a.successfulDeposits, 0), color: '#45d2a0' },
              { label: 'Conversion', value: teamLeads.length > 0 ? ((agentStats.reduce((s, a) => s + a.successfulDeposits, 0) / teamLeads.length) * 100).toFixed(1) + '%' : '0%', color: '#F0B90B' },
              { label: 'Unassigned', value: teamLeads.filter(l => !l.assignedToAgent).length, color: '#5da8ff' },
              { label: 'Online / Total', value: onlineAgents + ' / ' + teamAgents.length, color: '#45d2a0' },
            ].map(s => (
              <div key={s.label} style={{ background: '#1E2026', border: '1px solid #2B3139', borderTop: '2px solid ' + s.color, borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ color: '#848E9C', fontSize: 11, marginBottom: 6 }}>{s.label}</div>
                <div style={{ color: s.color, fontSize: '1.3rem', fontWeight: 700 }}>{s.value}</div>
              </div>
            ))}
          </div>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 14px 0', fontSize: 13, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Agent Performance</h3>
            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead>
                  <tr><th>#</th><th>Agent</th><th style={{ textAlign: 'center' }}>Leads</th><th style={{ textAlign: 'center' }}>Deposits</th><th style={{ textAlign: 'center' }}>Conv.</th><th style={{ textAlign: 'center' }}>Comments</th><th style={{ textAlign: 'center' }}>Status</th></tr>
                </thead>
                <tbody>
                  {agentStats.sort((a, b) => parseFloat(b.conversionRate) - parseFloat(a.conversionRate)).map((agent, idx) => (
                    <tr key={agent.id}>
                      <td style={{ color: ['#ffd700', '#c0c0c0', '#cd7f32'][idx] || '#848E9C', fontWeight: 700, width: 32 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{agent.name}</div>
                        <div style={{ fontSize: 11, color: '#848E9C' }}>{agent.email || ''}</div>
                      </td>
                      <td style={{ textAlign: 'center' }}>{agent.totalLeads}</td>
                      <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{agent.successfulDeposits}</td>
                      <td style={{ textAlign: 'center', color: '#F0B90B', fontWeight: 700 }}>{agent.conversionRate}%</td>
                      <td style={{ textAlign: 'center' }}>{agent.totalComments}</td>
                      <td style={{ textAlign: 'center' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: agent.isLoggedIn ? '#45d2a0' : '#6b7280', display: 'inline-block' }}></span></td>
                    </tr>
                  ))}
                  {agentStats.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#848E9C', padding: 20 }}>No agents in this team.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'agents' && (
        <div className="super-admin-card">
          <div className="super-admin-table-wrapper">
            <table className="super-admin-table">
              <thead>
                <tr><th>Agent</th><th style={{ textAlign: 'center' }}>Status</th><th>Last Login</th><th style={{ textAlign: 'center' }}>Leads</th><th style={{ textAlign: 'center' }}>Deposits</th><th style={{ textAlign: 'center' }}>Conv.</th><th style={{ textAlign: 'center' }}>Today</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {agentStats.map(agent => {
                  const fullAgent = data.users.find(u => u.id === agent.id);
                  return (
                  <tr key={agent.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{agent.name}</div>
                      <div style={{ fontSize: 11, color: '#848E9C' }}>{agent.email || agent.id}</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ background: agent.isLoggedIn ? 'rgba(69,210,160,0.1)' : 'rgba(107,114,128,0.1)', color: agent.isLoggedIn ? '#45d2a0' : '#6b7280', border: '1px solid ' + (agent.isLoggedIn ? '#45d2a040' : '#6b728040'), padding: '2px 8px', borderRadius: 4, fontSize: 11 }}>{agent.isLoggedIn ? 'Online' : 'Offline'}</span>
                    </td>
                    <td style={{ color: '#848E9C', fontSize: 11 }}>{fullAgent?.lastLoginAt ? new Date(fullAgent.lastLoginAt).toLocaleString() : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{agent.totalLeads}</td>
                    <td style={{ textAlign: 'center', color: '#45d2a0', fontWeight: 600 }}>{agent.successfulDeposits}</td>
                    <td style={{ textAlign: 'center', color: '#F0B90B', fontWeight: 700 }}>{agent.conversionRate}%</td>
                    <td style={{ textAlign: 'center', color: '#5da8ff' }}>{agent.todaysComments}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="staff-action-btn" title="View as Agent" onClick={() => viewAgentAsTeamLeader(agent.id)}>👁️ View</button>
                        <button className="staff-action-btn" title="Toggle Login" onClick={() => { setUserLoginState({ userId: agent.id, isLoggedIn: !agent.isLoggedIn }); showNotification(agent.isLoggedIn ? agent.name + ' logged out.' : agent.name + ' logged in.'); }}>{agent.isLoggedIn ? '🔓 Logout' : '🔒 Login'}</button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
                {agentStats.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#848E9C', padding: 20 }}>No agents in this team.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'leads' && (
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <input placeholder="Search name, email, phone..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setPage(1); }} className="super-admin-input" style={{ flex: 1, minWidth: 200 }} />
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="super-admin-select" style={{ minWidth: 130 }}>
              <option value="">All Statuses</option>
              {['New', 'In Line', 'Deposit', 'Failed Deposit', 'No Answer', 'Not Interested'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterCountry} onChange={e => { setFilterCountry(e.target.value); setPage(1); }} className="super-admin-select" style={{ minWidth: 130 }}>
              <option value="">All Countries</option>
              {[...new Set(teamLeads.map(l => l.country))].sort().map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {(searchQuery || filterStatus || filterCountry) && (
              <button className="super-admin-btn" style={{ background: 'transparent', border: '1px solid #ff646440', color: '#ff6464' }} onClick={() => { setSearchQuery(''); setFilterStatus(''); setFilterCountry(''); setPage(1); }}>&#x2715; Clear</button>
            )}
          </div>
          {bulkSelectedLeads.length > 0 && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center', background: 'rgba(240,185,11,0.06)', border: '1px solid #F0B90B30', borderRadius: 8, padding: '8px 12px' }}>
              <span style={{ fontSize: 12, color: '#F0B90B', fontWeight: 600 }}>{bulkSelectedLeads.length} selected</span>
              <select value={bulkAgentId} onChange={e => setBulkAgentId(e.target.value)} className="super-admin-select" style={{ minWidth: 160 }}>
                <option value="">Assign to agent...</option>
                {teamAgents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <button className="super-admin-btn" style={{ background: '#45d2a0', color: '#0B0E11' }} onClick={handleBulkAssign}>Assign</button>
              <button className="super-admin-btn" style={{ background: 'transparent', border: '1px solid #2B3139', color: '#848E9C' }} onClick={() => setBulkSelectedLeads([])}>Clear</button>
            </div>
          )}
          <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 8 }}>Showing {paginatedLeads.length} of {totalFiltered} leads (page {page}/{Math.max(1, totalPages)})</div>
          <div className="super-admin-card" style={{ padding: 0 }}>
            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 32 }}><input type="checkbox" checked={bulkSelectedLeads.length === filteredLeadIds.length && filteredLeadIds.length > 0} onChange={e => handleSelectAllLeads(e.target.checked)} /></th>
                    <th>Name</th><th>Country</th><th>Status</th><th>Agent</th><th style={{ textAlign: 'center' }}>Comments</th><th>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeads.map(lead => {
                    const stageColors = { Deposit: '#45d2a0', 'In Line': '#5da8ff', New: '#67ce8f', 'No Answer': '#f59e0b', 'Failed Deposit': '#ff6464', 'Not Interested': '#f7a0a8' };
                    const stage = normalizeStage(lead.stage);
                    const stageColor = stageColors[stage] || '#848E9C';
                    return (
                      <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/agent/${lead.assignedToAgent || currentUser.id}/lead/${lead.id}`, { state: { returnTo: `/admin/team-leader/${currentUser.id}`, returnLabel: 'Back to Team', impersonatedFrom: currentUser.id } })}>
                        <td onClick={e => e.stopPropagation()}><input type="checkbox" checked={bulkSelectedLeads.includes(lead.id)} onChange={() => toggleLeadSelection(lead.id)} /></td>
                        <td><div style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</div><div style={{ fontSize: 11, color: '#848E9C' }}>{lead.email}</div></td>
                        <td>{lead.country}</td>
                        <td><span style={{ background: stageColor + '18', color: stageColor, border: '1px solid ' + stageColor + '40', padding: '2px 8px', borderRadius: 4, fontSize: 11 }}>{stage}</span></td>
                        <td style={{ fontSize: 12 }}>{getUserName(lead.assignedToAgent, data.users) || <span style={{ color: '#848E9C' }}>Unassigned</span>}</td>
                        <td style={{ textAlign: 'center', fontSize: 12 }}>{(lead.commentHistory || []).length}</td>
                        <td style={{ fontSize: 11, color: '#848E9C' }}>{lead.registeredDate || '—'}</td>
                      </tr>
                    );
                  })}
                  {paginatedLeads.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#848E9C', padding: 24 }}>No leads match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          {totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
              <button onClick={() => setPage(1)} disabled={page === 1} className="super-admin-btn" style={{ padding: '5px 10px' }}>«</button>
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="super-admin-btn" style={{ padding: '5px 10px' }}>‹</button>
              <span style={{ color: '#848E9C', fontSize: 12 }}>Page {page} / {totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages} className="super-admin-btn" style={{ padding: '5px 10px' }}>›</button>
              <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} className="super-admin-btn" style={{ padding: '5px 10px' }}>»</button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'assign' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 14px 0', fontSize: 13, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Single Lead Assignment</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Lead ID</div>
                <input value={leadId} onChange={e => setLeadId(e.target.value)} placeholder="Enter lead ID..." className="super-admin-input" />
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#848E9C', marginBottom: 4 }}>Agent</div>
                <select value={agentId} onChange={e => setAgentId(e.target.value)} className="super-admin-select">
                  <option value="">Select agent...</option>
                  {teamAgents.map(a => <option key={a.id} value={a.id}>{a.name} ({(agentStats.find(s => s.id === a.id) || {}).totalLeads || 0} leads)</option>)}
                </select>
              </div>
              <button className="super-admin-btn" style={{ background: '#F0B90B', color: '#1E2026', fontWeight: 600 }} onClick={() => handleSingleAssign(leadId, agentId)}>Assign Lead</button>
            </div>
          </div>
          <div className="super-admin-card">
            <h3 style={{ margin: '0 0 14px 0', fontSize: 13, color: '#848E9C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Agent Workload</h3>
            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead><tr><th>Agent</th><th style={{ textAlign: 'center' }}>Leads</th><th style={{ textAlign: 'center' }}>Load</th></tr></thead>
                <tbody>
                  {agentStats.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.name}</td>
                      <td style={{ textAlign: 'center' }}>{a.totalLeads}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ background: a.workloadLevel === 'high' ? 'rgba(255,100,100,0.1)' : a.workloadLevel === 'medium' ? 'rgba(240,185,11,0.1)' : 'rgba(69,210,160,0.1)', color: a.workloadLevel === 'high' ? '#ff6464' : a.workloadLevel === 'medium' ? '#F0B90B' : '#45d2a0', border: '1px solid ' + (a.workloadLevel === 'high' ? '#ff646440' : a.workloadLevel === 'medium' ? '#F0B90B40' : '#45d2a040'), padding: '2px 8px', borderRadius: 4, fontSize: 11 }}>{a.workloadLevel}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AgentPanel({ data, currentUser, setData, setUserLoginState, showNotification }) {
  const navigate = useNavigate();
  const location = useLocation();
  const myLeads = data.leads.filter((lead) => lead.assignedToAgent === currentUser.id);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [filterCountry, setFilterCountry] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterFunnel, setFilterFunnel] = useState('');
  const [filterAffiliate, setFilterAffiliate] = useState('');
  const [filterLastComment, setFilterLastComment] = useState('');
  const [filterRegistered, setFilterRegistered] = useState('');
  const [activeFilterDropdown, setActiveFilterDropdown] = useState('');
  const [sortColumn, setSortColumn] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [activeTab, setActiveTab] = useState('leads');
  const firstLead = myLeads[0];
  const returnTo = location.state?.returnTo || sessionStorage.getItem(`agentReturnTo:${currentUser.id}`);
  const returnLabel = location.state?.returnLabel || 'Back to Team Leader';

  useEffect(() => {
    if (location.state?.returnTo) {
      sessionStorage.setItem(`agentReturnTo:${currentUser.id}`, location.state.returnTo);
      sessionStorage.setItem(`agentReturnLabel:${currentUser.id}`, location.state.returnLabel || 'Back to Team Leader');
    }
  }, [location.state?.returnTo, location.state?.returnLabel, currentUser.id]);

  // Load filters from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('agentFilters');
    if (saved) {
      const filters = JSON.parse(saved);
      setFilterCountry(filters.country || '');
      setFilterStatus(filters.status || '');
      setFilterFunnel(filters.funnel || '');
      setFilterAffiliate(filters.affiliate || '');
      setFilterLastComment(filters.lastComment || '');
      setFilterRegistered(filters.registered || '');
      setSortColumn(filters.sortColumn || '');
      setSortDirection(filters.sortDirection || 'asc');
    }
  }, []);

  // Keyboard navigation for dropdowns
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeFilterDropdown) return;
      const dropdown = document.querySelector('.column-filter-menu');
      if (!dropdown) return;
      const options = dropdown.querySelectorAll('option');
      let currentIndex = Array.from(options).findIndex(opt => opt.selected);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        currentIndex = Math.min(currentIndex + 1, options.length - 1);
        options[currentIndex].selected = true;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        currentIndex = Math.max(currentIndex - 1, 0);
        options[currentIndex].selected = true;
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const select = dropdown.querySelector('select');
        if (select) handleFilterChange(activeFilterDropdown, select.value);
      } else if (e.key === 'Escape') {
        setActiveFilterDropdown('');
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeFilterDropdown]);

  const handleFilterChange = (column, value) => {
    if (column === 'country') setFilterCountry(value);
    if (column === 'status') setFilterStatus(value);
    if (column === 'funnel') setFilterFunnel(value);
    if (column === 'affiliate') setFilterAffiliate(value);
    if (column === 'lastComment') setFilterLastComment(value);
    if (column === 'registered') setFilterRegistered(value);
    setActiveFilterDropdown('');
  };

  const handleClearAll = () => {
    setFilterCountry('');
    setFilterStatus('');
    setFilterFunnel('');
    setFilterAffiliate('');
    setFilterLastComment('');
    setFilterRegistered('');
    setSortColumn('');
    setSortDirection('asc');
    setSearch('');
    setPage(1);
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const countries = Array.from(new Set(myLeads.map((lead) => lead.country || '').filter(Boolean))).sort();
  const statuses = Array.from(new Set(myLeads.map((lead) => normalizeStage(lead.stage || '')).filter(Boolean))).sort();
  const funnels = Array.from(new Set(myLeads.map((lead) => lead.funnel || '').filter(Boolean))).sort();
  const affiliates = Array.from(new Set(myLeads.map((lead) => lead.affiliate || '').filter(Boolean))).sort();
  const lastComments = Array.from(new Set(myLeads.map((lead) => lead.lastCommentDate || '').filter(Boolean))).sort();
  const registeredDates = Array.from(new Set(myLeads.map((lead) => lead.registeredDate || '').filter(Boolean))).sort();

  const filteredLeads = myLeads.filter((lead) => {
    const lower = search.toLowerCase();
    const stage = normalizeStage(lead.stage || '');

    if (filterCountry && lead.country !== filterCountry) return false;
    if (filterStatus && stage !== filterStatus) return false;
    if (filterFunnel && (lead.funnel || '') !== filterFunnel) return false;
    if (filterAffiliate && (lead.affiliate || '') !== filterAffiliate) return false;
    if (filterLastComment && (lead.lastCommentDate || '') !== filterLastComment) return false;
    if (filterRegistered && (lead.registeredDate || '') !== filterRegistered) return false;

    return (
      lead.id.toLowerCase().includes(lower) ||
      lead.firstName.toLowerCase().includes(lower) ||
      lead.lastName.toLowerCase().includes(lower) ||
      lead.phone.toLowerCase().includes(lower) ||
      lead.email.toLowerCase().includes(lower) ||
      lead.country.toLowerCase().includes(lower) ||
      (lead.funnel || '').toLowerCase().includes(lower) ||
      (lead.affiliate || '').toLowerCase().includes(lower) ||
      stage.toLowerCase().includes(lower)
    );
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    if (!sortColumn) return 0;
    let aVal, bVal;
    switch (sortColumn) {
      case 'firstName': aVal = a.firstName; bVal = b.firstName; break;
      case 'lastName': aVal = a.lastName; bVal = b.lastName; break;
      case 'country': aVal = a.country; bVal = b.country; break;
      case 'status': aVal = normalizeStage(a.stage); bVal = normalizeStage(b.stage); break;
      case 'funnel': aVal = a.funnel || ''; bVal = b.funnel || ''; break;
      case 'affiliate': aVal = a.affiliate || ''; bVal = b.affiliate || ''; break;
      case 'lastComment': aVal = a.lastCommentDate || ''; bVal = b.lastCommentDate || ''; break;
      case 'registered': aVal = a.registeredDate || ''; bVal = b.registeredDate || ''; break;
      default: return 0;
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const pendingAppointments = myLeads
    .flatMap((lead) => (lead.appointments || []).map((appt) => ({
      ...appt,
      leadName: `${lead.firstName} ${lead.lastName}`,
      leadId: lead.id,
    })))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const totalPages = Math.max(1, Math.ceil(sortedLeads.length / pageSize));
  useEffect(() => {
    setPage(1);
  }, [search, pageSize, myLeads.length]);

  const pagedLeads = sortedLeads.slice((page - 1) * pageSize, page * pageSize);

  if (!currentUser) {
    return (
      <div className="card">
        <h2>Agent Portfolio</h2>
        <p>No agent data found. Please select or login as an Agent.</p>
      </div>
    );
  }

  return (
    <div className="card agent-portfolio">
      <div className="agent-hero">
        <div>
          <h2>Agent Portfolio</h2>
          <p>{currentUser.name} - {getTeamName(currentUser.teamId, data.teams)} / {getOfficeName(currentUser.officeId, data.offices)}</p>
        </div>
        <div className="agent-hero-actions">
          {returnTo && (
            <button className="small-btn" onClick={() => navigate(returnTo)}>
              ← {sessionStorage.getItem(`agentReturnLabel:${currentUser.id}`) || returnLabel}
            </button>
          )}
          <div className="agent-status-chip">{currentUser.isLoggedIn ? 'Online' : 'Offline'}</div>
        </div>
      </div>

      <div className="agent-tab-row" style={{ marginBottom: 14 }}>
        {['leads', 'notifications', 'deposits'].map((tab) => (
          <button
            key={tab}
            className={`small-btn ${activeTab === tab ? 'active-tab' : ''}`}
            onClick={() => setActiveTab(tab)}
            aria-label={`Switch to ${tab}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {pendingAppointments.length > 0 && (
        <div className="card" style={{ background: '#101f38', marginBottom: 12 }}>
          <h3>Pending Appointments</h3>
          <ul className="pending-appointments-list">
            {pendingAppointments.slice(0, 8).map((appt) => (
              <li key={`${appt.id}-${appt.leadId}`}>
                <strong>{appt.date} {appt.time}</strong> - {appt.title || 'Untitled'} for {appt.leadName}
              </li>
            ))}
          </ul>
          {pendingAppointments.length > 8 && <small>{pendingAppointments.length} upcoming appointments total</small>}
        </div>
      )}

      {activeTab === 'leads' && (
        <>
          <div className="agent-tools-row" style={{ marginBottom: 12 }}>
            <input type="text" className="input" placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <label>
              Page size:
              <select className="small-select" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                {[25, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <button className="small-btn" onClick={handleClearAll}>Clear All Filters</button>
          </div>

          <div className="lead-table-wrapper">
            <table className="table lead-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th onClick={() => handleSort('firstName')} className="sortable">
                    First {sortColumn === 'firstName' ? (sortDirection === 'asc' ? '▲' : '▼') : '↕'}
                  </th>
                  <th onClick={() => handleSort('lastName')} className="sortable">
                    Last {sortColumn === 'lastName' ? (sortDirection === 'asc' ? '▲' : '▼') : '↕'}
                  </th>
                  <th>Online</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th className={`filter-column ${filterCountry ? 'filtered' : ''}`}>
                    Country
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'country' ? '' : 'country')} aria-label="Filter Country">v</button>
                    {activeFilterDropdown === 'country' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search countries..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterCountry} onChange={(e) => handleFilterChange('country', e.target.value)}>
                            <option value="">All</option>
                            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterCountry(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                  <th className={`filter-column ${filterStatus ? 'filtered' : ''}`}>
                    Status
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'status' ? '' : 'status')} aria-label="Filter Status">v</button>
                    {activeFilterDropdown === 'status' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search statuses..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterStatus} onChange={(e) => handleFilterChange('status', e.target.value)}>
                            <option value="">All</option>
                            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterStatus(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                  <th className={`filter-column ${filterFunnel ? 'filtered' : ''}`}>
                    Funnel
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'funnel' ? '' : 'funnel')} aria-label="Filter Funnel">v</button>
                    {activeFilterDropdown === 'funnel' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search funnels..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterFunnel} onChange={(e) => handleFilterChange('funnel', e.target.value)}>
                            <option value="">All</option>
                            {funnels.map((f) => <option key={f} value={f}>{f}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterFunnel(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                  <th className={`filter-column ${filterAffiliate ? 'filtered' : ''}`}>
                    Affiliate
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'affiliate' ? '' : 'affiliate')} aria-label="Filter Affiliate">v</button>
                    {activeFilterDropdown === 'affiliate' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search affiliates..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterAffiliate} onChange={(e) => handleFilterChange('affiliate', e.target.value)}>
                            <option value="">All</option>
                            {affiliates.map((a) => <option key={a} value={a}>{a}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterAffiliate(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                  <th className={`filter-column ${filterLastComment ? 'filtered' : ''}`}>
                    Last Comment
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'lastComment' ? '' : 'lastComment')} aria-label="Filter Last Comment">v</button>
                    {activeFilterDropdown === 'lastComment' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search dates..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterLastComment} onChange={(e) => handleFilterChange('lastComment', e.target.value)}>
                            <option value="">All</option>
                            {lastComments.map((l) => <option key={l} value={l}>{l}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterLastComment(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                  <th className={`filter-column ${filterRegistered ? 'filtered' : ''}`}>
                    Registered
                    <button className="column-filter-btn" onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'registered' ? '' : 'registered')} aria-label="Filter Registered">v</button>
                    {activeFilterDropdown === 'registered' && (
                      <>
                        <input type="text" className="column-filter-search" placeholder="Search dates..." onChange={(e) => {}} />
                        <div className="column-filter-menu">
                          <select value={filterRegistered} onChange={(e) => handleFilterChange('registered', e.target.value)}>
                            <option value="">All</option>
                            {registeredDates.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                          <div className="column-filter-actions">
                            <button className="small-btn" onClick={() => { setFilterRegistered(''); setActiveFilterDropdown(''); }}>Clear</button>
                          </div>
                        </div>
                      </>
                    )}
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedLeads.map((lead) => (
                  <tr key={lead.id} onClick={() => navigate(`/admin/agent/${currentUser.id}/lead/${lead.id}`, { state: { returnTo, returnLabel: sessionStorage.getItem(`agentReturnLabel:${currentUser.id}`) || returnLabel } })}>
                    <td>{formatLeadId(lead.id)}</td>
                    <td>{lead.firstName}</td>
                    <td>{lead.lastName}</td>
                    <td>
                      <span className={`online-dot ${lead.isOnline ? 'online' : 'offline'}`} title={lead.isOnline ? 'Online' : 'Offline'}></span>
                    </td>
                    <td>{lead.phone}</td>
                    <td>{lead.email}</td>
                    <td>{getCountryFlag(lead.countryCode, lead.country)}</td>
                    <td><span className={`status-chip ${statusClass(normalizeStage(lead.stage))}`}>{normalizeStage(lead.stage)}</span></td>
                    <td>{lead.funnel || '-'}</td>
                    <td>{lead.affiliate || '-'}</td>
                    <td>{lead.lastCommentDate || '-'}</td>
                    <td>{lead.registeredDate || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredLeads.length === 0 && <div className="empty-state">No assigned leads</div>}
          </div>

          <div className="table-controls" style={{ marginTop: 12 }}>
            <span>Showing {pagedLeads.length} of {sortedLeads.length} leads</span>
            <button className="small-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page}/{totalPages}</span>
            <button className="small-btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </>
      )}

      {activeTab === 'notifications' && (
        <div className="card">
          <h3>Notifications</h3>
          <ul>
            {myLeads.length > 0 ? myLeads.map((lead) => (
              <li key={lead.id}>{`Lead ${lead.name} status is ${normalizeStage(lead.stage)}, last comment ${lead.lastCommentDate}`}</li>
            )) : <li>No notifications yet.</li>}
          </ul>
        </div>
      )}

      {activeTab === 'deposits' && (() => {
        const depositLeads = myLeads.filter((lead) => lead.depositRecord && ['Deposit', 'Failed Deposit'].includes(lead.depositRecord.status));
        return (
          <div className="card">
            <h3>Deposits</h3>
            {depositLeads.length === 0 ? (
              <p>There are no deposit records yet. This panel is reserved for CRM deposit tracking.</p>
            ) : (
              <div className="deposit-list">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Lead</th>
                      <th>Stage</th>
                      <th>Amount</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {depositLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td>{lead.firstName} {lead.lastName}</td>
                        <td>{lead.depositRecord.status}</td>
                        <td>{Number(lead.depositRecord.amount).toFixed(2)}</td>
                        <td>{lead.depositRecord.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

    </div>
  );
}

function AgentLeadDetail({ data, updateLead, showNotification }) {
  const { userId, leadId } = useParams();
  const currentUser = data.users.find(u => u.id === userId);
  const navigate = useNavigate();
  const location = useLocation();
  const agentLeads = data.leads.filter((l) => l.assignedToAgent === userId);
  const lead = agentLeads.find((l) => l.id === leadId);
  const [status, setStatus] = useState(normalizeStage(lead?.stage || 'New'));
  const [comment, setComment] = useState(lead?.comment || '');
  const [passwordInput, setPasswordInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const chatKey = 'support_chat_lead-agent-1';
  const [clientChat, setClientChat] = useState(() => {
    const saved = localStorage.getItem(chatKey);
    const msgs = saved ? JSON.parse(saved) : (lead?.chatMessages || []);
    return msgs.map(msg => ({
      ...msg,
      name: msg.name || (msg.sender === 'agent' ? currentUser.name : `${lead.firstName} ${lead.lastName}`)
    }));
  });
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentTitle, setAppointmentTitle] = useState('');
  const [appointmentNotes, setAppointmentNotes] = useState('');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositStatus, setDepositStatus] = useState('');
  const [prevStatus, setPrevStatus] = useState('');
  const [showClientPassword, setShowClientPassword] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showEditLeadModal, setShowEditLeadModal] = useState(false);
  const [showKycReviewModal, setShowKycReviewModal] = useState(false);
  const chatEndRef = useRef(null);
  const agentReturnTo = location.state?.returnTo || sessionStorage.getItem(`agentReturnTo:${userId}`);
  const agentReturnLabel = location.state?.returnLabel || sessionStorage.getItem(`agentReturnLabel:${userId}`) || 'Back to Team Leader';

  useEffect(() => {
    if (location.state?.returnTo) {
      sessionStorage.setItem(`agentReturnTo:${userId}`, location.state.returnTo);
      sessionStorage.setItem(`agentReturnLabel:${userId}`, location.state.returnLabel || 'Back to Team Leader');
    }
  }, [location.state?.returnTo, location.state?.returnLabel, userId]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [clientChat, showChatModal]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === chatKey && e.newValue) {
        try {
          const newMessages = JSON.parse(e.newValue).map(msg => ({
            ...msg,
            name: msg.name || (msg.sender === 'agent' ? currentUser.name : `${lead.firstName} ${lead.lastName}`)
          }));
          setClientChat(newMessages);
        } catch (err) {
          console.error('Failed to parse storage chat:', err);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [chatKey, currentUser.name, lead.firstName, lead.lastName]);

  const handleSetLeadPassword = () => {
    if (!lead || !passwordInput.trim()) return;
    updateLead(lead.id, { clientPassword: passwordInput.trim() });
    setPasswordInput('');
    showNotification(`Lead password updated for ${lead.firstName} ${lead.lastName}`);
  };

  useEffect(() => {
    if (lead) {
      setStatus(normalizeStage(lead.stage || 'New'));
      setComment(lead.comment || '');
    }
  }, [lead?.id, lead?.stage, lead?.comment]);

  const handleSendClientMessage = () => {
    if (!lead || !chatInput.trim()) return;
    const message = { id: `${Date.now()}`, sender: 'agent', text: chatInput.trim(), timestamp: new Date().toISOString(), name: currentUser.name };
    const nextChat = [...clientChat, message];
    setClientChat(nextChat);
    localStorage.setItem(chatKey, JSON.stringify(nextChat));
    updateLead(lead.id, { chatMessages: nextChat });
    setChatInput('');
  };

  if (!lead) {
    return (
      <div className="card">
        <h2>Lead Not Found</h2>
        <p>This lead either does not exist or is not assigned to this agent.</p>
        <button className="small-btn" onClick={() => navigate(`/admin/agent/${userId}`, { state: { returnTo: agentReturnTo, returnLabel: agentReturnLabel } })}>Back to leads</button>
      </div>
    );
  }

  const currentIndex = agentLeads.findIndex((l) => l.id === lead.id);
  const prevLead = agentLeads[currentIndex - 1] || null;
  const nextLead = agentLeads[currentIndex + 1] || null;

  const handleStatusChange = (newStatus) => {
    if (newStatus === status) return;
    setPrevStatus(status);
    setStatus(newStatus);
    if (newStatus === 'Deposit' || newStatus === 'Failed Deposit') {
      setDepositStatus(newStatus);
      setDepositAmount('');
      setShowDepositModal(true);
    }
  };

  const handleConfirmDeposit = () => {
    const amount = Number(depositAmount);
    if (!lead || isNaN(amount) || amount <= 0) {
      showNotification('Please enter a valid deposit amount.');
      return;
    }

    const depositEntry = {
      status: depositStatus,
      amount,
      date: new Date().toISOString().slice(0, 10),
    };

    updateLead(lead.id, {
      stage: depositStatus,
      depositRecord: depositEntry,
      lastCommentDate: new Date().toISOString().slice(0, 10),
    });

    setShowDepositModal(false);
    setDepositAmount('');
    setPrevStatus('');

    showNotification(`Deposit ${depositStatus === 'Deposit' ? 'confirmed' : 'marked as failed'}: ${amount}`);
  };

  const actorName = currentUser?.name || 'Unknown';
  const isSuperAdmin = currentUser?.role === ROLE.SUPER_ADMIN;

  const handleSave = () => {
    const needsDeposit = (status === 'Deposit' || status === 'Failed Deposit') && (!lead.depositRecord || lead.depositRecord.status !== status);
    if (needsDeposit) {
      setDepositStatus(status);
      setShowDepositModal(true);
      showNotification('Please enter deposit amount before saving.');
      return;
    }

    updateLead(lead.id, { stage: status, comment, lastCommentDate: new Date().toISOString().slice(0, 10), _actorName: actorName, _actorId: currentUser?.id });
    showNotification('Lead updated successfully.');
    navigate(`/admin/agent/${userId}`, { state: { returnTo: agentReturnTo, returnLabel: agentReturnLabel } });
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    const newEntry = { text: comment.trim(), by: actorName, date: new Date().toISOString().slice(0, 10) };
    const nextHistory = [...(lead.commentHistory || []), newEntry].slice(-100);
    updateLead(lead.id, { commentHistory: nextHistory, lastCommentDate: new Date().toISOString().slice(0, 10), _actorName: actorName, _actorId: currentUser?.id });
    showNotification('Comment posted successfully.');
    setComment('');
  };

  const handleDeleteComment = (idx) => {
    if (!isSuperAdmin) return;
    if (!window.confirm('Delete this comment?')) return;
    const next = [...(lead.commentHistory || [])];
    // commentHistory rendered reversed; convert displayed idx to source idx
    const sourceIdx = next.length - 1 - idx;
    next.splice(sourceIdx, 1);
    updateLead(lead.id, { commentHistory: next, _actorName: actorName, _actorId: currentUser?.id });
    showNotification('Comment removed.');
  };

  const handleDeleteStatusEntry = (idx) => {
    if (!isSuperAdmin) return;
    if (!window.confirm('Delete this status-change entry?')) return;
    const src = (lead.statusHistory || []).slice();
    const sourceIdx = src.length - 1 - idx;
    src.splice(sourceIdx, 1);
    updateLead(lead.id, { statusHistory: src, _actorName: actorName, _actorId: currentUser?.id });
    showNotification('Status entry removed.');
  };

  const handleAddAppointment = () => {
    if (!appointmentDate || !appointmentTime || !appointmentTitle.trim()) {
      showNotification('Date, time, and title are required to create appointment.');
      return;
    }
    const newAppointment = {
      id: `${Date.now()}`,
      date: appointmentDate,
      time: appointmentTime,
      title: appointmentTitle.trim(),
      notes: appointmentNotes.trim() || 'No additional notes',
      createdBy: `Agent ${userId === 'agent1' ? '1' : userId === 'agent2' ? '2' : '1'}`,
    };
    const nextAppointments = [...(lead.appointments || []), newAppointment].slice(-50);
    updateLead(lead.id, { appointments: nextAppointments });
    showNotification('Appointment scheduled successfully.');
    setAppointmentDate('');
    setAppointmentTime('');
    setAppointmentTitle('');
    setAppointmentNotes('');
    setShowAppointmentModal(false);
  };

  const commentHistory = lead.commentHistory && lead.commentHistory.length > 0 ? lead.commentHistory : [];
  const statusHistory = lead.statusHistory || [];
  const stageColorMap = { Deposit: '#45d2a0', 'In Line': '#5da8ff', New: '#67ce8f', 'No Answer': '#f59e0b', 'Failed Deposit': '#ff6464', 'Not Interested': '#f7a0a8' };
  const stageColor = (s) => stageColorMap[s] || '#848E9C';

  return (
    <div className="card agent-profile-full">
      <div className="panel-header">
        <div className="nav-left">
          <button className="small-btn" onClick={() => navigate(`/admin/agent/${userId}`, { state: { returnTo: agentReturnTo, returnLabel: agentReturnLabel } })}>← Back to leads</button>
          {agentReturnTo && (
            <button className="small-btn" onClick={() => navigate(agentReturnTo)}>
              ← {agentReturnLabel}
            </button>
          )}
        </div>
        <div className="nav-right">
          <button className="small-btn" onClick={() => prevLead && navigate(`/admin/agent/${userId}/lead/${prevLead.id}`, { state: { returnTo: agentReturnTo, returnLabel: agentReturnLabel } })} disabled={!prevLead}>◀ Prev</button>
          <button className="small-btn" onClick={() => nextLead && navigate(`/admin/agent/${userId}/lead/${nextLead.id}`, { state: { returnTo: agentReturnTo, returnLabel: agentReturnLabel } })} disabled={!nextLead}>Next ▶</button>
        </div>
      </div>
      <div className="section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2>Lead Profile: {lead.firstName} {lead.lastName}</h2>
          <span className={`online-dot ${lead.isOnline ? 'online' : 'offline'}`} title={lead.isOnline ? 'Online' : 'Offline'} />
          <span style={{ color: lead.isOnline ? '#45d2a0' : '#9ca3af', fontWeight: 600 }}>{lead.isOnline ? 'Online' : 'Offline'}</span>
        </div>
        <div className="profile-action-buttons" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="small-btn action-btn deposit-btn" onClick={() => setShowDepositModal(true)} title="View deposit history">💰 Deposits</button>
          <button className="small-btn action-btn withdraw-btn" onClick={() => setShowWithdrawModal(true)} title="View withdrawal history">💸 Withdrawals</button>
          <button className="small-btn action-btn activity-btn" onClick={() => setShowActivityModal(true)} title="View client activity">📊 Activity</button>
          <button className="small-btn action-btn appointment-btn" onClick={() => setShowAppointmentModal(true)} title="Schedule appointment">⏰</button>
          <button className="small-btn action-btn security-btn" onClick={() => setShowSecurityModal(true)}>Lead Security</button>
          <button className="small-btn action-btn support-btn" onClick={() => setShowChatModal(true)}>Lead Support Chat</button>
          <button className="small-btn action-btn edit-btn" onClick={() => setShowEditLeadModal(true)} title="Edit lead profile fields">✏️ Edit Lead</button>
          <button className="small-btn action-btn kyc-btn" onClick={() => setShowKycReviewModal(true)} title="Review submitted KYC documents">🪪 KYC Review</button>
          <button
            className="small-btn action-btn login-btn"
            onClick={() => {
              if (!lead || !lead.id) return;
              try { sessionStorage.setItem('chainiq_impersonate_lead', JSON.stringify(lead)); } catch (_) {}
              window.location.href = `${window.location.origin}/login?impersonateLeadId=${encodeURIComponent(lead.id)}`;
            }}
          >
            Enter Lead Account
          </button>
        </div>
      </div>

      <div className="detail-grid detail-grid-three">
        <div className="detail-column">
          <div className="detail-row"><span className="label">ID</span><span className="value">{formatLeadId(lead.id)}</span></div>
          <div className="detail-row"><span className="label">Name</span><span className="value">{lead.firstName} {lead.lastName}</span></div>
          <div className="detail-row"><span className="label">Phone</span><span className="value">{lead.phone} <button type="button" className="copy-icon" onClick={() => { navigator.clipboard.writeText(lead.phone); showNotification('Phone copied to clipboard'); }} aria-label="Copy phone"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z"/></svg></button></span></div>
          <div className="detail-row"><span className="label">Email</span><span className="value">{lead.email} <button type="button" className="copy-icon" onClick={() => { navigator.clipboard.writeText(lead.email); showNotification('Email copied to clipboard'); }} aria-label="Copy email"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z"/></svg></button></span></div>
          <div className="detail-row"><span className="label">Country</span><span className="value">{getCountryFlag(lead.countryCode, lead.country)}</span></div>
        </div>
        <div className="detail-column">
          <div className="detail-row"><span className="label">Office</span><span className="value">{getOfficeName(lead.assignedToOffice, data.offices)}</span></div>
          <div className="detail-row"><span className="label">Team</span><span className="value">{getTeamName(lead.assignedToTeam, data.teams)}</span></div>
          <div className="detail-row"><span className="label">Assigned To</span><span className="value">{getUserName(lead.assignedToAgent, data.users)}</span></div>
          <div className="detail-row"><span className="label">Assigned By</span><span className="value">{lead.assignedBy || '-'}</span></div>
          <div className="detail-row"><span className="label">Funnel</span><span className="value">{lead.funnel || '-'}</span></div>
          <div className="detail-row"><span className="label">Affiliate</span><span className="value">{lead.affiliate || '-'}</span></div>
        </div>
        <div className="detail-column">
          <div className="detail-row"><span className="label">Stage</span><span className={`status-chip ${statusClass(status)}`}>{status}</span></div>
          <div className="field-group status-dropdown-right">
            <label>Status</label>
            <select value={status} onChange={(e) => handleStatusChange(e.target.value)}>
              {LEAD_STATUSES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="detail-row"><span className="label">Last Comment</span><span className="value">{lead.lastCommentDate || '-'}</span></div>
          <div className="detail-row"><span className="label">Registered</span><span className="value">{lead.registeredDate || '-'}</span></div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-column comment-column">
          <div className="field-group">
            <label>Comment</label>
            <div className="comment-input-area">
              <textarea rows={14} value={comment} onChange={(e) => setComment(e.target.value)} />
              <div className="comment-input-actions">
                <button className="post-comment-btn" onClick={handleAddComment} disabled={!comment.trim()}>Save</button>
              </div>
            </div>
          </div>

          <div className="card" style={{ background: '#111f33', marginTop: 12 }}>
            <h3>Comment History</h3>
            {commentHistory.length === 0 ? (
              <p>No comments yet. Please add client interaction notes.</p>
            ) : (
              <div className="comment-history-container">
                <ul className="comment-history-list">
                  {[...commentHistory].reverse().map((entry, idx) => (
                    <li key={idx} className="comment-history-item">
                      <div className="comment-meta">
                        <span className="comment-author">{entry.by || 'Unknown'}</span>
                        <span className="comment-date">
                          {entry.date}
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(idx)}
                              style={{ marginLeft: 8, background: 'transparent', border: '1px solid #ff646440', color: '#ff6464', fontSize: 10, padding: '2px 6px', borderRadius: 4, cursor: 'pointer' }}
                              title="Delete comment (super admin)"
                            >✕</button>
                          )}
                        </span>
                      </div>
                      <div className="comment-text">{entry.text}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="status-workflow-column">
          <div className="status-workflow-card">
            <h3>Status Workflow</h3>
            <div className="status-timeline">
              {statusHistory.length === 0 ? (
                <div className="status-timeline-empty">No status changes recorded yet. Update the status to start tracking the workflow.</div>
              ) : (
                [...statusHistory].reverse().map((entry, idx) => (
                  <div key={idx} className="status-timeline-row">
                    <div className="status-timeline-arrow">
                      <span className="status-pill" style={{ color: stageColor(entry.from) }}>{entry.from}</span>
                      <span className="status-pill-arrow">→</span>
                      <span className="status-pill" style={{ color: stageColor(entry.to) }}>{entry.to}</span>
                    </div>
                    <div className="status-timeline-meta">
                      <span>By <span className="by">{entry.byName || 'Unknown'}</span></span>
                      <span>{entry.at ? new Date(entry.at).toLocaleString() : ''}</span>
                    </div>
                    {isSuperAdmin && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="button" className="delete-entry-btn" onClick={() => handleDeleteStatusEntry(idx)}>✕ Delete entry</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {showAppointmentModal && (
        <div className="modal-overlay" onClick={() => setShowAppointmentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Schedule Appointment for {lead.firstName} {lead.lastName}</h3>
              <button className="small-btn" onClick={() => setShowAppointmentModal(false)}>Close</button>
            </div>
            <div className="field-group">
              <label>Title</label>
              <input className="input" type="text" value={appointmentTitle} placeholder="e.g., Proposal meeting" onChange={(e) => setAppointmentTitle(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Date</label>
              <input className="input" type="date" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Time</label>
              <input className="input" type="time" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} />
            </div>
            <div className="field-group">
              <label>Notes</label>
              <textarea className="input" rows={4} value={appointmentNotes} placeholder="Optional notes" onChange={(e) => setAppointmentNotes(e.target.value)} />
            </div>
            <div className="comment-input-actions" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="post-comment-btn" onClick={handleAddAppointment} disabled={!appointmentDate || !appointmentTime || !appointmentTitle.trim()}>Save Appointment</button>
            </div>
          </div>
        </div>
      )}

      {showSecurityModal && (
        <div className="modal-overlay" onClick={() => setShowSecurityModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Lead Security — {lead.firstName} {lead.lastName}</h3>
              <button className="small-btn" onClick={() => setShowSecurityModal(false)}>Close</button>
            </div>
            <div className="field-group" style={{ marginBottom: 12 }}>
              <label>Current Password</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  className="input"
                  type={showClientPassword ? 'text' : 'password'}
                  value={lead.clientPassword || ''}
                  readOnly
                  placeholder="Not set"
                  style={{ flex: 1 }}
                />
                <button
                  className="small-btn"
                  type="button"
                  onClick={() => setShowClientPassword((prev) => !prev)}
                >
                  {showClientPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="field-group" style={{ marginBottom: 12 }}>
              <label>New Password</label>
              <input className="input" type="password" value={passwordInput} placeholder="Enter new password" onChange={(e) => setPasswordInput(e.target.value)} autoComplete="new-password" />
            </div>
            <div className="row" style={{ gap: 8, marginBottom: 12 }}>
              <button className="small-btn" onClick={handleSetLeadPassword} disabled={!passwordInput.trim()}>Save Password</button>
            </div>
          </div>
        </div>
      )}

      {showChatModal && (
        <div className="modal-overlay" onClick={() => setShowChatModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Support Chat with {lead.firstName}</h3>
              <button className="small-btn" onClick={() => setShowChatModal(false)}>Close</button>
            </div>
            <div className="chat-window">
              <div className="chat-header">
                <span>{lead.firstName} {lead.lastName}</span>
                <span className={`online-dot ${lead.isOnline ? 'online' : 'offline'}`} />
              </div>
              <div className="chat-box">
                {clientChat.length === 0 && <div className="chat-empty">No messages yet. Start the chat below.</div>}
                {clientChat.map((msg) => (
                  <div key={msg.id} className={`chat-message ${msg.sender === 'agent' ? 'chat-agent' : 'chat-client'}`}>
                    <div className="chat-bubble">
                      <div className="chat-sender">{msg.name || (msg.sender === 'agent' ? currentUser.name : `${lead.firstName} ${lead.lastName}`)}</div>
                      <span>{msg.text}</span>
                      <small>{msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : msg.date}</small>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="chat-input-row">
                <input type="text" className="input" placeholder="Type a message" value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
                <button className="small-btn" onClick={handleSendClientMessage} disabled={!chatInput.trim()}>Send</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDepositModal && (
        <div className="modal-overlay" onClick={() => { setShowDepositModal(false); setStatus(prevStatus || status); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{depositStatus === 'Failed Deposit' ? 'Failed Deposit Amount' : 'Deposit Amount'} for {lead.firstName} {lead.lastName}</h3>
              <button className="small-btn" onClick={() => { setShowDepositModal(false); setStatus(prevStatus || status); }}>Close</button>
            </div>
            <div className="field-group">
              <label>Amount</label>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={depositAmount}
                placeholder="e.g. 1200.00"
                onChange={(e) => setDepositAmount(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button className="small-btn" onClick={() => { setShowDepositModal(false); setStatus(prevStatus || status); }}>Cancel</button>
              <button className="small-btn" onClick={handleConfirmDeposit} disabled={!depositAmount || Number(depositAmount) <= 0}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Deposit History Modal */}
      {showDepositModal && !depositStatus && (
        <div className="modal-overlay" onClick={() => setShowDepositModal(false)}>
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3>💰 Deposit History - {lead.firstName} {lead.lastName}</h3>
              <button className="close-btn" onClick={() => setShowDepositModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="history-container">
                <div className="history-header">
                  <div className="history-stats">
                    <div className="history-stat-card">
                      <div className="history-stat-value">{lead.depositRecord ? 1 : 0}</div>
                      <div className="history-stat-label">Total Deposits</div>
                    </div>
                    <div className="history-stat-card">
                      <div className="history-stat-value">${lead.depositRecord ? Number(lead.depositRecord.amount).toFixed(0) : '0'}</div>
                      <div className="history-stat-label">Total Amount</div>
                    </div>
                    <div className="history-stat-card">
                      <div className="history-stat-value">{lead.depositRecord ? '100%' : '0%'}</div>
                      <div className="history-stat-label">Success Rate</div>
                    </div>
                  </div>
                  <div className="export-section">
                    <button className="export-btn" onClick={() => {
                      const data = lead.depositRecord ? [lead.depositRecord] : [];
                      const csv = 'Date,Amount,Status\n' + data.map(d => `${d.date},${d.amount},${d.status}`).join('\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `deposit-history-${lead.firstName}-${lead.lastName}.csv`;
                      a.click();
                      showNotification('Deposit history exported successfully');
                    }}>
                      📊 Export CSV
                    </button>
                  </div>
                </div>

                {lead.depositRecord ? (
                  <div className="history-item">
                    <div className="history-item-header">
                      <div>
                        <div className="history-amount positive">+${Number(lead.depositRecord.amount).toFixed(2)}</div>
                        <div className="history-date">Deposited on {new Date(lead.depositRecord.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}</div>
                        <div className="history-status">{lead.depositRecord.status}</div>
                      </div>
                    </div>
                    <div className="history-details">
                      <div className="history-detail">
                        <div className="history-detail-label">Transaction ID</div>
                        <div className="history-detail-value">DEP-{lead.id.split('-')[1]}-{Date.now().toString().slice(-6)}</div>
                      </div>
                      <div className="history-detail">
                        <div className="history-detail-label">Payment Method</div>
                        <div className="history-detail-value">Bank Transfer</div>
                      </div>
                      <div className="history-detail">
                        <div className="history-detail-label">Processing Time</div>
                        <div className="history-detail-value">2-3 business days</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">💰</div>
                    <div className="empty-state-title">No Deposit History</div>
                    <div className="empty-state-description">This client hasn't made any deposits yet. Deposits will appear here once completed.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal History Modal */}
      {showWithdrawModal && (
        <div className="modal-overlay" onClick={() => setShowWithdrawModal(false)}>
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3>💸 Withdrawal History - {lead.firstName} {lead.lastName}</h3>
              <button className="close-btn" onClick={() => setShowWithdrawModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="history-container">
                <div className="history-header">
                  <div className="history-stats">
                    <div className="history-stat-card">
                      <div className="history-stat-value">{lead.withdrawalRecord ? 1 : 0}</div>
                      <div className="history-stat-label">Total Withdrawals</div>
                    </div>
                    <div className="history-stat-card">
                      <div className="history-stat-value">${lead.withdrawalRecord ? Number(lead.withdrawalRecord.amount).toFixed(0) : '0'}</div>
                      <div className="history-stat-label">Total Amount</div>
                    </div>
                    <div className="history-stat-card">
                      <div className="history-stat-value">{lead.withdrawalRecord ? '1.2 days' : 'N/A'}</div>
                      <div className="history-stat-label">Avg Processing</div>
                    </div>
                  </div>
                  <div className="export-section">
                    <button className="export-btn" onClick={() => {
                      const data = lead.withdrawalRecord ? [lead.withdrawalRecord] : [];
                      const csv = 'Date,Amount,Status\n' + data.map(d => `${d.date},${d.amount},Completed`).join('\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `withdrawal-history-${lead.firstName}-${lead.lastName}.csv`;
                      a.click();
                      showNotification('Withdrawal history exported successfully');
                    }}>
                      📊 Export CSV
                    </button>
                  </div>
                </div>

                {lead.withdrawalRecord ? (
                  <div className="history-item">
                    <div className="history-item-header">
                      <div>
                        <div className="history-amount negative">-${Number(lead.withdrawalRecord.amount).toFixed(2)}</div>
                        <div className="history-date">Withdrawn on {new Date(lead.withdrawalRecord.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}</div>
                        <div className="history-status">Completed</div>
                      </div>
                    </div>
                    <div className="history-details">
                      <div className="history-detail">
                        <div className="history-detail-label">Transaction ID</div>
                        <div className="history-detail-value">WD-{lead.id.split('-')[1]}-{Date.now().toString().slice(-6)}</div>
                      </div>
                      <div className="history-detail">
                        <div className="history-detail-label">Withdrawal Method</div>
                        <div className="history-detail-value">Bank Transfer</div>
                      </div>
                      <div className="history-detail">
                        <div className="history-detail-label">Processing Time</div>
                        <div className="history-detail-value">1-2 business days</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">💸</div>
                    <div className="empty-state-title">No Withdrawal History</div>
                    <div className="empty-state-description">This client hasn't made any withdrawals yet. Withdrawal requests will appear here once processed.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="modal-overlay" onClick={() => setShowActivityModal(false)}>
          <div className="modal-content extra-large-modal">
            <div className="modal-header">
              <h3>📊 Lead Activity - {lead.firstName} {lead.lastName}</h3>
              <button className="close-btn" onClick={() => setShowActivityModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="activity-container">
                <div className="activity-overview">
                  <div className="activity-card">
                    <div className="activity-icon">👁️</div>
                    <div className="activity-value">{lead.activityRecord?.pageViews || 0}</div>
                    <div className="activity-label">Page Views</div>
                  </div>
                  <div className="activity-card">
                    <div className="activity-icon">🔄</div>
                    <div className="activity-value">{lead.activityRecord?.sessions || 0}</div>
                    <div className="activity-label">Sessions</div>
                  </div>
                  <div className="activity-card">
                    <div className="activity-icon">📅</div>
                    <div className="activity-value">
                      {lead.activityRecord?.lastLogin ?
                        Math.floor((new Date() - new Date(lead.activityRecord.lastLogin)) / (1000 * 60 * 60 * 24)) : 0
                      }
                    </div>
                    <div className="activity-label">Days Since Login</div>
                  </div>
                  <div className="activity-card">
                    <div className="activity-icon">⚡</div>
                    <div className="activity-value">
                      {lead.activityRecord?.pageViews && lead.activityRecord?.sessions ?
                        Math.round(lead.activityRecord.pageViews / lead.activityRecord.sessions) : 0
                      }
                    </div>
                    <div className="activity-label">Avg Pages/Session</div>
                  </div>
                </div>

                <div className="activity-chart">
                  <h4>Activity Timeline</h4>
                  <div className="activity-timeline">
                    {lead.activityRecord ? (
                      <>
                        <div className="timeline-item">
                          <div className="timeline-icon">🔑</div>
                          <div className="timeline-content">
                            <div className="timeline-title">Last Login</div>
                            <div className="timeline-description">Lead last accessed their account</div>
                            <div className="timeline-time">{new Date(lead.activityRecord.lastLogin).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</div>
                          </div>
                        </div>
                        <div className="timeline-item">
                          <div className="timeline-icon">📊</div>
                          <div className="timeline-content">
                            <div className="timeline-title">Session Activity</div>
                            <div className="timeline-description">{lead.activityRecord.sessions} sessions recorded</div>
                            <div className="timeline-time">Total page views: {lead.activityRecord.pageViews}</div>
                          </div>
                        </div>
                        <div className="timeline-item">
                          <div className="timeline-icon">🎯</div>
                          <div className="timeline-content">
                            <div className="timeline-title">Engagement Metrics</div>
                            <div className="timeline-description">Lead engagement and platform usage</div>
                            <div className="timeline-time">Average {Math.round(lead.activityRecord.pageViews / lead.activityRecord.sessions) || 0} pages per session</div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="timeline-item">
                        <div className="timeline-icon">📝</div>
                        <div className="timeline-content">
                          <div className="timeline-title">No Activity Recorded</div>
                          <div className="timeline-description">Activity data will appear here once the client starts using the platform</div>
                          <div className="timeline-time">Monitoring started: {new Date().toLocaleDateString()}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="export-section">
                  <button className="export-btn" onClick={() => {
                    const data = lead.activityRecord ? [{
                      lastLogin: lead.activityRecord.lastLogin,
                      pageViews: lead.activityRecord.pageViews,
                      sessions: lead.activityRecord.sessions
                    }] : [];
                    const csv = 'Last Login,Page Views,Sessions\n' + data.map(d => `${d.lastLogin},${d.pageViews},${d.sessions}`).join('\n');
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `activity-report-${lead.firstName}-${lead.lastName}.csv`;
                    a.click();
                    showNotification('Activity report exported successfully');
                  }}>
                    📊 Export Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditLeadModal && (
        <EditLeadModal
          lead={lead}
          onClose={() => setShowEditLeadModal(false)}
          onSave={(updates) => {
            updateLead(lead.id, { ...updates, _actorName: actorName, _actorId: currentUser?.id });
            setShowEditLeadModal(false);
            showNotification(`Profile updated for ${updates.firstName || lead.firstName} ${updates.lastName || lead.lastName}`);
          }}
        />
      )}

      {showKycReviewModal && (
        <KycReviewModal
          lead={lead}
          onClose={() => setShowKycReviewModal(false)}
          onUpdate={(updates) => {
            updateLead(lead.id, { ...updates, _actorName: actorName, _actorId: currentUser?.id });
          }}
          showNotification={showNotification}
        />
      )}
    </div>
  );
}

// --- Edit Lead modal: lets super admin / staff edit core lead fields. ---
function EditLeadModal({ lead, onClose, onSave }) {
  const [firstName, setFirstName] = React.useState(lead?.firstName || '');
  const [lastName, setLastName] = React.useState(lead?.lastName || '');
  const [email, setEmail] = React.useState(lead?.email || '');
  const [phone, setPhone] = React.useState(lead?.phone || '');
  const [country, setCountry] = React.useState(lead?.country || '');
  const [countryCode, setCountryCode] = React.useState(lead?.countryCode || '');
  const [clientPassword, setClientPassword] = React.useState(lead?.clientPassword || '');
  const [showPwd, setShowPwd] = React.useState(false);

  if (!lead) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedFirst || !trimmedLast || !trimmedEmail) {
      window.alert('First name, last name and email are required.');
      return;
    }
    onSave({
      firstName: trimmedFirst,
      lastName: trimmedLast,
      name: `${trimmedFirst} ${trimmedLast}`,
      email: trimmedEmail,
      phone: phone.trim(),
      country: country.trim(),
      countryCode: countryCode.trim().toUpperCase(),
      clientPassword: clientPassword,
    });
  };

  const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 };
  const card = { background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, padding: 28, width: '100%', maxWidth: 520, color: '#EAECEF', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' };
  const labelStyle = { display: 'block', fontSize: 12, color: '#848E9C', marginBottom: 6, marginTop: 12 };
  const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #2B3139', background: '#1E2329', color: '#EAECEF', fontSize: 14, boxSizing: 'border-box' };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={card} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Edit Lead Profile</h2>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#848E9C', fontSize: 22, cursor: 'pointer' }}>×</button>
        </div>
        <p style={{ margin: '0 0 8px 0', color: '#848E9C', fontSize: 13 }}>Changes here propagate everywhere this lead is shown.</p>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>First Name</label>
              <input style={inputStyle} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label style={labelStyle}>Last Name</label>
              <input style={inputStyle} value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <label style={labelStyle}>Email</label>
          <input type="email" style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label style={labelStyle}>Phone</label>
          <input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 1234567" />
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Country</label>
              <input style={inputStyle} value={country} onChange={(e) => setCountry(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Code</label>
              <input style={inputStyle} value={countryCode} onChange={(e) => setCountryCode(e.target.value)} placeholder="US" maxLength={3} />
            </div>
          </div>
          <label style={labelStyle}>Account Password</label>
          <div style={{ position: 'relative' }}>
            <input type={showPwd ? 'text' : 'password'} style={{ ...inputStyle, paddingRight: 60 }} value={clientPassword} onChange={(e) => setClientPassword(e.target.value)} placeholder="Set / change account password" />
            <button type="button" onClick={() => setShowPwd(s => !s)} style={{ position: 'absolute', right: 8, top: 8, background: 'transparent', border: 'none', color: '#848E9C', cursor: 'pointer', fontSize: 12 }}>{showPwd ? 'Hide' : 'Show'}</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 22 }}>
            <button type="button" onClick={onClose} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #2B3139', background: 'transparent', color: '#EAECEF', cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 22px', borderRadius: 8, border: 'none', background: '#F0B90B', color: '#0B0E11', fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- KYC Review modal: review documents the lead has uploaded, approve/reject. ---
function KycReviewModal({ lead, onClose, onUpdate, showNotification }) {
  const [status, setStatus] = React.useState(lead?.kycStatus || 'Not Submitted');
  const [notes, setNotes] = React.useState(lead?.kycNotes || '');

  const documents = React.useMemo(() => {
    const fromLead = Array.isArray(lead?.kycDocuments) ? lead.kycDocuments : [];
    try {
      const raw = lead?.id ? localStorage.getItem(`chainiq_kyc_${lead.id}`) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.kycDocuments)) {
          const merged = [...fromLead];
          parsed.kycDocuments.forEach(d => { if (!merged.find(x => x.id === d.id)) merged.push(d); });
          return merged;
        }
      }
    } catch (_) {}
    return fromLead;
  }, [lead?.id, lead?.kycDocuments]);

  React.useEffect(() => {
    try {
      const raw = lead?.id ? localStorage.getItem(`chainiq_kyc_${lead.id}`) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.kycStatus && parsed.kycStatus !== lead.kycStatus) {
          setStatus(parsed.kycStatus);
        }
      }
    } catch (_) {}
  }, [lead?.id]);

  if (!lead) return null;

  const handleSave = () => {
    onUpdate({ kycStatus: status, kycNotes: notes });
    showNotification(`KYC status for ${lead.firstName} ${lead.lastName} set to ${status}.`);
    onClose();
  };

  const handleDownload = (doc) => {
    try {
      const a = document.createElement('a');
      a.href = doc.dataUrl;
      a.download = doc.name || `kyc-document-${Date.now()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to download document:', err);
      showNotification('Could not download document.');
    }
  };

  const handleRemoveDoc = (docId) => {
    if (!window.confirm('Remove this document from the lead?')) return;
    const next = documents.filter(d => d.id !== docId);
    onUpdate({ kycDocuments: next });
  };

  const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16 };
  const card = { background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, padding: 28, width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto', color: '#EAECEF' };
  const docRow = { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: '#1E2329', border: '1px solid #2B3139', borderRadius: 8, marginBottom: 8 };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={card} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>KYC Review · {lead.firstName} {lead.lastName}</h2>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#848E9C', fontSize: 22, cursor: 'pointer' }}>×</button>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 13, color: '#848E9C', marginBottom: 6 }}>Submitted documents ({documents.length})</div>
          {documents.length === 0 ? (
            <div style={{ padding: 18, background: '#0B0E11', border: '1px dashed #2B3139', borderRadius: 8, color: '#848E9C', textAlign: 'center', fontSize: 13 }}>
              No documents uploaded by this lead yet.
            </div>
          ) : (
            documents.map(doc => {
              const isImage = (doc.type || '').startsWith('image/');
              return (
                <div key={doc.id} style={docRow}>
                  <div style={{ width: 56, height: 56, borderRadius: 6, background: '#0B0E11', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                    {isImage
                      ? <img src={doc.dataUrl} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ fontSize: 22 }}>📄</span>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</div>
                    <div style={{ fontSize: 12, color: '#848E9C' }}>{doc.docType || 'Document'} · {doc.type || 'unknown'} · uploaded {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : ''}</div>
                  </div>
                  <button type="button" onClick={() => handleDownload(doc)} style={{ padding: '6px 12px', borderRadius: 6, background: '#F0B90B', color: '#0B0E11', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>Download</button>
                  <button type="button" onClick={() => handleRemoveDoc(doc.id)} style={{ padding: '6px 10px', borderRadius: 6, background: 'transparent', color: '#f6465d', border: '1px solid #f6465d', cursor: 'pointer', fontSize: 12 }}>Remove</button>
                </div>
              );
            })
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#848E9C', marginBottom: 6 }}>KYC Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #2B3139', background: '#1E2329', color: '#EAECEF' }}>
            <option value="Not Submitted">Not Submitted</option>
            <option value="Pending">Pending Review</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#848E9C', marginBottom: 6 }}>Admin notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #2B3139', background: '#1E2329', color: '#EAECEF', resize: 'vertical' }} placeholder="Notes about KYC decision (optional)" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
          <button type="button" onClick={onClose} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #2B3139', background: 'transparent', color: '#EAECEF', cursor: 'pointer' }}>Close</button>
          <button type="button" onClick={handleSave} style={{ padding: '10px 22px', borderRadius: 8, border: 'none', background: '#F0B90B', color: '#0B0E11', fontWeight: 700, cursor: 'pointer' }}>Save Decision</button>
        </div>
      </div>
    </div>
  );
}

function RolePage({ data, role, setLeadAssignment, assignOfficeManager, createOfficeWithManager, assignTeamLeader, createTeamLeader, createAgent, assignAgent, setData, setUserLoginState, updateLead, showNotification }) {
  const { userId } = useParams();
  const user = data.users.find((u) => u.id === userId);

  if (!user) {
    return <Navigate to="/admin" replace />;
  }
  if (user.role !== role) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <div className="brand">Chain-IQ CRM</div>
          <div className="top-actions">Role mismatch</div>
        </header>
        <div className="body-grid">
          <aside className="sidebar">
            <h2>Dashboard</h2>
            <Link className="nav-link" to="">Home</Link>
          </aside>
          <main className="main-content">
            <div className="card"><h3>Access Denied</h3><p>Client role mismatch for this route.</p><Link className="link-item" to="">Back Home</Link></div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Chain-IQ CRM</div>
        <div className="top-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span>{user.name} ({user.role})</span>
          {role !== ROLE.SUPER_ADMIN && (
            <Link
              to="/admin/staff-login"
              style={{
                background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
                color: '#f87171', borderRadius: '6px', padding: '5px 12px',
                fontSize: '0.8rem', fontWeight: '600', textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              🚪 Logout
            </Link>
          )}
        </div>
      </header>

      <div className={`body-grid ${user.role === ROLE.AGENT ? 'agent-view' : ''} ${user.role === ROLE.TEAM_LEADER ? 'no-sidebar' : ''} ${user.role === ROLE.OFFICE_MANAGER ? 'no-sidebar' : ''} ${user.role === ROLE.SUPER_ADMIN ? 'no-sidebar' : ''}`}>
        {user.role === ROLE.SUPER_ADMIN && (
          <aside className="sidebar">
            <h2>Menu</h2>
            <Link className="nav-link" to="">Home</Link>
            <Link className="nav-link" to={`super-admin/${user.id}`}>Workspace</Link>

            <div className="sidebar-subhead">Office Managers</div>
            {data.users.filter((u) => u.role === ROLE.OFFICE_MANAGER).map((mgr) => (
              <Link key={mgr.id} className="nav-link" to={`office-manager/${mgr.id}`}>{mgr.name}</Link>
            ))}

            <div className="sidebar-note">
              <strong>Current</strong>
              <div>{user.name}</div>
              <div>Office: {getOfficeName(user.officeId, data.offices)}</div>
              <div>Team: {getTeamName(user.teamId, data.teams)}</div>
            </div>
          </aside>
        )}

        <main className="main-content">
          {role === ROLE.SUPER_ADMIN && <SuperAdminPanel data={data} setData={setData} assignOfficeManager={assignOfficeManager} createOfficeWithManager={createOfficeWithManager} createTeamLeader={createTeamLeader} createAgent={createAgent} setLeadAssignment={setLeadAssignment} setUserLoginState={setUserLoginState} showNotification={showNotification} />}
          {role === ROLE.OFFICE_MANAGER && <OfficeManagerPanel data={data} currentUser={user} assignTeamLeader={assignTeamLeader} createTeamLeader={createTeamLeader} createAgent={createAgent} setLeadAssignment={setLeadAssignment} setUserLoginState={setUserLoginState} showNotification={showNotification} />}
          {role === ROLE.TEAM_LEADER && <TeamLeaderPanel data={data} currentUser={user} setLeadAssignment={setLeadAssignment} setUserLoginState={setUserLoginState} showNotification={showNotification} />}
          {role === ROLE.AGENT && (
            <Routes>
              <Route path="" element={<AgentPanel data={data} currentUser={user} setData={setData} setUserLoginState={setUserLoginState} showNotification={showNotification} />} />
              <Route path="lead/:leadId" element={<AgentLeadDetail data={data} updateLead={updateLead} showNotification={showNotification} />} />
            </Routes>
          )}
        </main>
      </div>
    </div>
  );
}

function BackofficeLanding() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: '#0B0E11', color: '#EAECEF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ fontSize: 36, fontWeight: 800, color: '#F0B90B', marginBottom: 8 }}>Chain-IQ</div>
        <div style={{ fontSize: 16, color: '#848E9C' }}>Backoffice Administration Portal</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, width: '100%', maxWidth: 700 }}>
        <div
          onClick={() => navigate('/admin/super-admin/super1')}
          style={{ background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, padding: '28px 24px', cursor: 'pointer', transition: 'border-color 0.2s', textAlign: 'center' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#F0B90B'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#2B3139'}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🏆</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Super Admin</div>
          <div style={{ color: '#848E9C', fontSize: 13 }}>Full system control — offices, teams, leads</div>
        </div>
        <div
          onClick={() => navigate('/admin/staff-login')}
          style={{ background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, padding: '28px 24px', cursor: 'pointer', transition: 'border-color 0.2s', textAlign: 'center' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#F0B90B'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#2B3139'}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>👤</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Staff Login</div>
          <div style={{ color: '#848E9C', fontSize: 13 }}>For Office Managers, Team Leaders & Agents</div>
        </div>
        <div
          onClick={() => { window.location.href = '/login'; }}
          style={{ background: '#161A1E', border: '1px solid #2B3139', borderRadius: 12, padding: '28px 24px', cursor: 'pointer', transition: 'border-color 0.2s', textAlign: 'center' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#F0B90B'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#2B3139'}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>🌐</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Client Portal</div>
          <div style={{ color: '#848E9C', fontSize: 13 }}>Go to the trading platform for clients</div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_admin_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...initialData, ...parsed };
        }
      }
    } catch (_) {}
    return initialData;
  });
  const [notification, setNotification] = useState('');
  const [appLoaded, setAppLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    console.log('[App] loaded', window.location.href);
    setAppLoaded(true);

    window.onerror = (message, source, lineno, colno, error) => {
      console.error('[App] Error:', message, source, lineno, colno, error);
      // don't force fatal UI; show message but allow app to continue via error boundary
      return true;
    };

    const loadBackendAdminData = async () => {
      try {
          const [offices, teams, leads, users] = await Promise.all([
            getOffices(),
            getTeams(),
            getLeads(),
            getStaffUsers(),
          ]);

          setData((prev) => {
            if (offices.length === 0) {
              return prev;
            }
            const superAdminRecord = prev.users.find((u) => u.id === 'super1');
            const dbHasSuper = users.some((u) => u.id === 'super1');
            const mergedUsers = dbHasSuper
              ? users
              : [superAdminRecord, ...users].filter(Boolean);

            const normalizedLeads = leads.map((lead) =>
              normalizeLeadAssignment(lead, mergedUsers, teams)
            );

            return {
              ...prev,
              offices,
              teams,
              leads: normalizedLeads,
              users: mergedUsers,
            };
          });
      } catch (error) {
          console.error('[App] failed to load admin backend data', error);
      }
    };
    loadBackendAdminData();

    window.onunhandledrejection = (event) => {
      console.error('[App] Unhandled promise rejection:', event.reason);
      return true;
    };
  }, []);

  if (hasError) {
    return (
      <div style={{ padding: 30, color: '#fff', background: '#000', minHeight: '100vh' }}>
        <h1>Application error</h1>
        <p>Check console for details.</p>
      </div>
    );
  }

  if (!appLoaded) {
    return (
      <div style={{ padding: 30, color: '#fff', background: '#000', minHeight: '100vh' }}>
        <h1>Loading application...</h1>
      </div>
    );
  }

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  const setLeadAssignment = ({ leadId, officeId, teamId, agentId }) => {
    const lead = data.leads.find((item) => item.id === leadId);
    if (!lead) {
      showNotification(`Lead ${leadId} not found`);
      return;
    }

    const agent = agentId ? data.users.find((u) => u.id === agentId) : null;
    if (agentId && !agent) {
      showNotification(`Agent ${agentId} not found`);
      return;
    }

    // When an agent is explicitly specified, derive office/team from the agent record
    // to maintain hierarchy integrity. Otherwise use the explicit values provided.
    // Use explicit null to clear a level; use undefined to keep existing value.
    let targetAgent = agent ? agent.id : (agentId !== undefined ? (agentId || null) : lead.assignedToAgent);
    let targetTeam = agent ? agent.teamId : (teamId !== undefined ? (teamId || null) : lead.assignedToTeam);
    let targetOffice = agent ? agent.officeId : (officeId !== undefined ? (officeId || null) : lead.assignedToOffice);

    // If team changed but agent not explicitly changed, clear agent
    if (!agent && teamId !== undefined && teamId !== lead.assignedToTeam && agentId === undefined) {
      targetAgent = null;
    }
    // If office changed but team not explicitly changed, clear team and agent
    if (!agent && officeId !== undefined && officeId !== lead.assignedToOffice && teamId === undefined) {
      targetTeam = null;
      targetAgent = null;
    }
    // Derive office from team when team is explicitly set but office is not
    if (targetTeam && !targetOffice) {
      const teamObj = data.teams.find(t => t.id === targetTeam);
      if (teamObj) targetOffice = teamObj.officeId;
    }

    const payload = {
      ...lead,
      assignedToOffice: targetOffice,
      assignedToTeam: targetTeam,
      assignedToAgent: targetAgent,
    };

    setData((prev) => ({
      ...prev,
      leads: prev.leads.map((item) =>
        item.id === leadId
          ? {
              ...item,
              assignedToOffice: payload.assignedToOffice,
              assignedToTeam: payload.assignedToTeam,
              assignedToAgent: payload.assignedToAgent,
            }
          : item
      ),
    }));

    updateLeadApi(leadId, payload).catch((error) => {
      console.error('[App] failed to persist lead assignment', error);
      showNotification('Could not persist lead assignment to backend.');
    });
  };

  const createOfficeWithManager = async (newOfficeName, newManagerName, newManagerPassword) => {
    const id = Date.now().toString();
    const newOfficeId = `office-${id}`;
    const newManagerId = `office-${id}-mgr`;
    const newManager = {
      id: newManagerId,
      name: newManagerName,
      role: ROLE.OFFICE_MANAGER,
      officeId: newOfficeId,
      password: newManagerPassword,
      email: `${newManagerName.replace(/\s/g, '').toLowerCase()}@company.com`,
      loginLink: makeLoginLink(newManagerId, ROLE.OFFICE_MANAGER),
      isLoggedIn: false,
    };

    setData((prev) => ({
      ...prev,
      offices: [...prev.offices, { id: newOfficeId, name: newOfficeName, managerId: newManagerId }],
      users: [...prev.users, newManager],
    }));

    createStaffUser({ name: newManagerName, email: newManager.email, password: newManagerPassword, role: 'Office Manager', officeId: newOfficeId, loginLink: newManager.loginLink }).catch(console.error);
    createOfficeApi(newOfficeName, newManagerId).catch(console.error);

    return newManager;
  };

  const assignOfficeManager = (officeId, managerId) => {
    setData((prev) => ({
      ...prev,
      offices: prev.offices.map((office) => (office.id === officeId ? { ...office, managerId } : office)),
      users: prev.users.map((u) => (u.id === managerId ? { ...u, officeId } : u)),
    }));
  };

  const assignTeamLeader = (teamId, leaderId) => {
    setData((prev) => ({
      ...prev,
      teams: prev.teams.map((team) => (team.id === teamId ? { ...team, leaderId } : team)),
      users: prev.users.map((u) =>
        u.id === leaderId
          ? { ...u, teamId, officeId: prev.teams.find((t) => t.id === teamId)?.officeId || u.officeId }
          : u
      ),
    }));
  };

  const createTeamLeader = async (officeId, teamName, leaderName, leaderPassword, teamSize) => {
    const id = Date.now().toString();
    const newTeamId = `team-${id}`;
    const newLeaderId = `leader-${id}`;
    const newLeader = {
      id: newLeaderId,
      name: leaderName,
      role: ROLE.TEAM_LEADER,
      officeId,
      teamId: newTeamId,
      password: leaderPassword,
      email: `${leaderName.replace(/\s/g, '').toLowerCase()}@company.com`,
      loginLink: makeLoginLink(newLeaderId, ROLE.TEAM_LEADER),
      isLoggedIn: false,
    };
    setData((prev) => ({
      ...prev,
      teams: [...prev.teams, { id: newTeamId, name: teamName, officeId, leaderId: newLeaderId, maxSize: Number(teamSize) || 8 }],
      users: [...prev.users, newLeader],
    }));
    createStaffUser({ name: leaderName, email: newLeader.email, password: leaderPassword, role: 'Team Leader', officeId, teamId: newTeamId, loginLink: newLeader.loginLink }).catch(console.error);
    createTeamApi(officeId, newLeaderId, teamName, Number(teamSize) || 8).catch(console.error);
    return newLeader;
  };

  const createAgent = async (teamId, agentName, agentPassword) => {
    const team = data.teams.find((t) => t.id === teamId);
    if (!team) return null;
    const currentCount = getTeamAgentCount(teamId, data.users);
    if (currentCount >= (team.maxSize || 0)) return null;
    const newAgentId = `agent-${Date.now()}`;
    const newAgent = {
      id: newAgentId,
      name: agentName,
      role: ROLE.AGENT,
      officeId: team.officeId,
      teamId,
      password: agentPassword,
      email: `${agentName.replace(/\s/g, '').toLowerCase()}@company.com`,
      loginLink: makeLoginLink(newAgentId, ROLE.AGENT),
      isLoggedIn: false,
    };
    setData((prev) => ({
      ...prev,
      users: [...prev.users, newAgent],
    }));
    createStaffUser({ name: agentName, email: newAgent.email, password: agentPassword, role: 'Agent', officeId: team.officeId, teamId, loginLink: newAgent.loginLink }).catch(console.error);
    return newAgent;
  };

  const assignAgent = (agentId, teamId) => {
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === agentId
          ? { ...u, teamId, officeId: prev.teams.find((t) => t.id === teamId)?.officeId || u.officeId }
          : u
      ),
    }));
  };

  const setUserLoginState = (userId, isLoggedIn) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const targetUser = prev.users.find(u => u.id === userId);
      const lastLoginAt = isLoggedIn ? now : (targetUser?.lastLoginAt || null);
      const updatedUsers = prev.users.map((u) => {
        if (u.id !== userId) return u;
        const sessions = Array.isArray(u.loginSessions) ? [...u.loginSessions] : [];
        if (isLoggedIn) {
          sessions.push({ loginAt: now, logoutAt: null, durationMs: 0 });
        } else {
          for (let i = sessions.length - 1; i >= 0; i -= 1) {
            if (!sessions[i].logoutAt) {
              const loginAt = new Date(sessions[i].loginAt).getTime();
              const logoutAt = new Date(now).getTime();
              sessions[i] = { ...sessions[i], logoutAt: now, durationMs: Math.max(0, logoutAt - loginAt) };
              break;
            }
          }
        }
        return { ...u, isLoggedIn, lastLoginAt, loginSessions: sessions.slice(-50) };
      });

      let newNotifications = [...(prev.sysNotifications || [])];
      if (isLoggedIn && targetUser) {
        const ts = new Date().toLocaleString();
        const makeNote = (recipientId, msg) => ({ id: `notif-${Date.now()}-${Math.random()}`, recipientId, message: msg, timestamp: ts, read: false });
        const superAdminId = prev.users.find(u => u.role === ROLE.SUPER_ADMIN)?.id;

        if (targetUser.role === ROLE.AGENT) {
          const team = prev.teams.find(t => t.id === targetUser.teamId);
          const officeManager = team ? prev.users.find(u => u.role === ROLE.OFFICE_MANAGER && u.officeId === team.officeId) : null;
          const teamLeader = team ? prev.users.find(u => u.role === ROLE.TEAM_LEADER && u.teamId === team.id) : null;
          const msg = `🟢 Agent ${targetUser.name} is now online`;
          if (teamLeader) newNotifications.push(makeNote(teamLeader.id, msg));
          if (officeManager) newNotifications.push(makeNote(officeManager.id, msg));
          if (superAdminId) newNotifications.push(makeNote(superAdminId, msg));
        } else if (targetUser.role === ROLE.TEAM_LEADER) {
          const officeManager = prev.users.find(u => u.role === ROLE.OFFICE_MANAGER && u.officeId === targetUser.officeId);
          const msg = `🟢 Team Leader ${targetUser.name} is now online`;
          if (officeManager) newNotifications.push(makeNote(officeManager.id, msg));
          if (superAdminId) newNotifications.push(makeNote(superAdminId, msg));
        } else if (targetUser.role === ROLE.OFFICE_MANAGER) {
          const msg = `🟢 Office Manager ${targetUser.name} is now online`;
          if (superAdminId) newNotifications.push(makeNote(superAdminId, msg));
        }
      }

      return { ...prev, users: updatedUsers, sysNotifications: newNotifications };
    });

    updateStaffUser(userId, { isLoggedIn })
      .catch((error) => {
        console.error('[App] setUserLoginState failed:', error);
        showNotification('Could not persist user online status.');
      });
  };

  const updateLead = (leadId, updates) => {
    const { _actorName, _actorId, ...rest } = updates;
    setData((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) => {
        if (lead.id !== leadId) return lead;
        const actorName = _actorName
          || getUserName(_actorId || lead.assignedToAgent, prev.users)
          || 'Unknown';
        // Append comment to history when comment text supplied (not commentHistory directly)
        const nextHistory = Array.isArray(rest.commentHistory)
          ? rest.commentHistory
          : (lead.commentHistory || []).slice();
        if (rest.comment && !Array.isArray(rest.commentHistory)) {
          nextHistory.push({
            text: rest.comment,
            by: actorName,
            date: rest.lastCommentDate || new Date().toISOString().slice(0, 10),
          });
        }
        // Track status changes in statusHistory
        const prevStatusHistory = Array.isArray(lead.statusHistory) ? lead.statusHistory : [];
        let nextStatusHistory = prevStatusHistory;
        if (rest.stage && rest.stage !== lead.stage) {
          nextStatusHistory = [...prevStatusHistory, {
            from: lead.stage || 'New',
            to: rest.stage,
            by: _actorId || lead.assignedToAgent || null,
            byName: actorName,
            at: new Date().toISOString(),
          }].slice(-100);
        }
        return { ...lead, ...rest, commentHistory: nextHistory, statusHistory: nextStatusHistory };
      }),
    }));

    updateLeadApi(leadId, rest).catch((error) => {
      console.error('[App] updateLead failed', error);
      showNotification('Failed to save lead update to backend.');
    });
  };

  return (
    <>
      {notification && (
        <div className="toast-notification" style={{ position: 'fixed', top: 16, right: 16, padding: 10, background: '#2d3748', color: '#fff', borderRadius: 4, zIndex: 1000 }}>
          {notification}
        </div>
      )}
      <ErrorBoundary>
        <Routes>
          <Route path="" element={<BackofficeLanding />} />
          <Route path="super-admin" element={<Navigate to="super-admin/super1" replace />} />
          <Route path="office-manager" element={<Navigate to="/admin/staff-login" replace />} />
          <Route path="team-leader" element={<Navigate to="/admin/staff-login" replace />} />
          <Route path="agent" element={<Navigate to="/admin/staff-login" replace />} />
          <Route path="staff-login" element={<StaffLogin data={data} />} />

          <Route path="super-admin/:userId" element={<RolePage role={ROLE.SUPER_ADMIN} data={data} setData={setData} setLeadAssignment={setLeadAssignment} assignOfficeManager={assignOfficeManager} createOfficeWithManager={createOfficeWithManager} setUserLoginState={setUserLoginState} showNotification={showNotification} />} />
          <Route path="office-manager/:userId" element={<RolePage role={ROLE.OFFICE_MANAGER} data={data} setData={setData} setLeadAssignment={setLeadAssignment} assignTeamLeader={assignTeamLeader} createTeamLeader={createTeamLeader} createAgent={createAgent} setUserLoginState={setUserLoginState} showNotification={showNotification} />} />
          <Route path="team-leader/:userId" element={<RolePage role={ROLE.TEAM_LEADER} data={data} setData={setData} setLeadAssignment={setLeadAssignment} assignAgent={assignAgent} setUserLoginState={setUserLoginState} showNotification={showNotification} />} />
          <Route path="agent/:userId/*" element={<RolePage role={ROLE.AGENT} data={data} setData={setData} setUserLoginState={setUserLoginState} updateLead={updateLead} showNotification={showNotification} />} />

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </ErrorBoundary>
    </>
  );
}

export default App;
