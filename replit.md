# Chain-IQ Frontend

## Overview
Chain-IQ is a comprehensive web-based platform for cryptocurrency management. It features:
- A user-facing wallet/dashboard for managing crypto assets (BTC, ETH, USDT, etc.), virtual/physical crypto cards, trades, and withdrawals.
- A multi-layered administrative CRM ("Super Admin Panel") for managing leads, agents, team leaders, office managers, audit logs, and performance tracking.

## Tech Stack
- **Framework:** React 19 (Create React App)
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v3 + custom CSS modules
- **State:** React Context API (DataContext, NotificationContext)
- **Icons:** FontAwesome v6
- **Other:** Firebase, qrcode.react, react-datepicker, react-paginate
- **Package Manager:** npm

## Project Structure
- `src/` — Main source
  - `App.js` — Root router (Landing, Login, Dashboard, Admin)
  - `pages/` — User dashboard pages
  - `components/` — Shared UI components
  - `contexts/` — Global state providers
  - `api.js` — API service layer (connects to `/api.php`)
  - `admin/` — Full admin CRM app
    - `App.jsx` — Admin routing & layout
    - `components/` — Admin-specific components
    - `data/` — Local data mocks

## Key Routes
- `/` — Landing page
- `/login` — User login
- `/dashboard/*` — User wallet/dashboard
- `/admin/*` — Admin CRM panel

## Development
```bash
npm start   # Starts dev server on port 5000
npm build   # Builds for production
```

## Deployment
- Type: Static site
- Build command: `npm run build`
- Output directory: `build/`

## Admin Panel Architecture (src/admin/App.jsx — ~4786 lines)

### Panel Roles & Components
| Role | Component | Route |
|------|-----------|-------|
| Super Admin | `SuperAdminPanel` | `/admin/super-admin/:id` |
| Office Manager | `OfficeManagerPanel` | `/admin/office-manager/:id` |
| Team Leader | `TeamLeaderPanel` | `/admin/team-leader/:id` |
| Agent | `AgentPanel` | `/admin/agent/:id` |

### Design System (SuperAdminPanel.css)
- Classes: `super-admin-card`, `super-admin-table`, `super-admin-table-wrapper`, `super-admin-btn`, `super-admin-input`, `super-admin-select`, `staff-action-btn`, `badge`, `status-indicator`
- Colors: `#F0B90B` (gold), `#45d2a0` (success), `#ff6464` (danger), `#0B0E11` (bg), `#1E2026` (card), `#2B3139` (border), `#EAECEF` (text), `#848E9C` (muted)

### Completed Redesigns
- **SuperAdminPanel — Offices tab**: Collapsible "New Office" form, super-admin-table with inline manager assignment, icon-only action buttons (🔒✏️🔐👁️) with tooltips
- **SuperAdminPanel — Teams tab**: Same pattern — collapsible create form + clean table with icon actions
- **SuperAdminPanel — Lead Upload tab**: CSV drag-drop zone, template download, 10-row preview table, manual entry form, office/team/agent assignment dropdowns, import results display
- **OfficeManagerPanel**: 5-tab layout (Overview/Teams/Agents/Leads/Create) with `omTab` state; always-visible super-admin-card tables, team performance ranking, lead status distribution
- **TeamLeaderPanel**: 4-tab layout (Overview/Agents/Leads/Assign) with `activeTab` state; agent performance table, lead table with search/filter/pagination/bulk-assign, agent workload view

## Notes
- The backend API is a PHP service at `/api.php` (not included in this repo)
- Fallback/mock data is included for offline/development use
- The proxy in package.json points to `http://127.0.0.1:8000` for API requests

## Recent Updates (2026-04-21)
- CRM enhancements pass: status workflow timeline + 60/40 lead profile redesign, Transaction History removed from lead detail
- New Recycle Bin tab in Super Admin (deleted leads + offices/teams/agents)
- Tab reorder: Dashboard first across panels; removed create UI from Office Manager (super-admin-only)
- Comment author tagging now uses currentUser.name; status changes recorded in lead.statusHistory
- Login session tracking (loginSessions array) added to setUserLoginState
- Team Leader: agent table buttons labeled (View / Login·Logout) + Last Login column
- Super Admin row delete button labeled "🗑 Bin"
- Super Admin only: delete buttons for individual comments and status timeline entries on lead profile
