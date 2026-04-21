# SuperAdminPanel - Developer Quick Reference

## CSS Classes Reference

### Main Container Classes

```css
.super-admin-container       /* Main wrapper */
.super-admin-header          /* Top navigation header */
.super-admin-content         /* Main content area */
.super-admin-card            /* Content card */
```

### Navigation

```css
.super-admin-title           /* Panel title "⚙️ Super Admin Panel" */
.super-admin-tabs            /* Tab navigation container */
.super-admin-tab-btn         /* Individual tab button */
.super-admin-tab-btn.active  /* Active tab state */
```

### Forms

```css
.super-admin-form-row        /* Form inputs row (grid) */
.super-admin-form-group      /* Individual form group */
.super-admin-input           /* Text input field */
.super-admin-select          /* Dropdown select */
```

### Buttons

```css
.super-admin-btn                /* Primary button */
.super-admin-btn:hover          /* Hover state */
.super-admin-btn:disabled       /* Disabled state */
.super-admin-btn-secondary      /* Outlined variant */
.super-admin-btn-small          /* Compact size */
.super-admin-btn-danger         /* Delete/warning style */
.super-admin-btn-success        /* Confirm style */
```

### Tables

```css
.super-admin-table-wrapper   /* Table container */
.super-admin-table           /* Table element */
.super-admin-table th        /* Header cell */
.super-admin-table td        /* Data cell */
.super-admin-table tbody tr  /* Table row */
```

### Status & Badges

```css
.status-badge                /* Badge container */
.status-new                  /* New lead status */
.status-in-line              /* In line status */
.status-deposit              /* Deposit status */
.status-no-answer            /* No answer status */
.badge-success               /* Success badge */
.badge-warning               /* Warning badge */
.badge-danger                /* Danger badge */
.badge-info                  /* Info badge */
```

### Manager Items

```css
.manager-list                /* Manager list container */
.manager-item                /* Individual manager item */
.manager-item-header         /* Manager header section */
.manager-item-name           /* Manager name */
.manager-item-info           /* Manager info */
.manager-item-actions        /* Action buttons container */
.manager-status              /* Status indicator */
.manager-status.online       /* Online status */
.manager-status.offline      /* Offline status */
```

### Stats & Cards

```css
.stats-grid                  /* Stats container grid */
.stat-card                   /* Individual stat card */
.stat-label                  /* Stat label text */
.stat-value                  /* Stat value (large number) */
.stat-subtitle               /* Stat subtitle */
```

### Links & Output

```css
.link-output-container       /* Link display container */
.link-copy-btn               /* Copy button */
.copy-btn-icon               /* Copy icon */
```

### Modal

```css
.modal-overlay               /* Modal background */
.modal-content               /* Modal box */
.modal-header                /* Modal header */
.modal-title                 /* Modal title */
.modal-close-btn             /* Close button */
.modal-body                  /* Modal content area */
.modal-footer                /* Modal actions footer */
```

### Special Sections

```css
.warning-section             /* Warning/alert container */
.warning-card                /* Individual warning card */
.empty-state                 /* Empty state message */
.empty-state-icon            /* Empty state icon */
.empty-state-title           /* Empty state title */
.empty-state-description     /* Empty state description */
.skeleton                    /* Loading skeleton */
.tooltip                     /* Tooltip element */
.breadcrumb                  /* Breadcrumb navigation */
```

---

## Component Usage Examples

### Complete Manager List

```jsx
<ul className="manager-list">
  {managers.map((manager) => (
    <li key={manager.id} className="manager-item">
      <div className="manager-item-header">
        <div>
          <div className="manager-item-name">{manager.name}</div>
          <div className="manager-item-info">{manager.office}</div>
        </div>
        <span className={`manager-status ${manager.isLoggedIn ? 'online' : 'offline'}`}>
          {manager.isLoggedIn ? '🟢 Online' : '🔴 Offline'}
        </span>
      </div>
      <div className="manager-item-actions">
        <button className="super-admin-btn super-admin-btn-small">📋 Copy</button>
        <button className="super-admin-btn super-admin-btn-small">👁️ View</button>
      </div>
    </li>
  ))}
</ul>
```

### Complete Form

```jsx
<div className="super-admin-form-row">
  <div className="super-admin-form-group">
    <label>Office Name</label>
    <input 
      className="super-admin-input" 
      placeholder="Enter office name..."
    />
  </div>
  <div className="super-admin-form-group">
    <label>Manager Name</label>
    <input 
      className="super-admin-input" 
      placeholder="Enter manager name..."
    />
  </div>
  <div className="super-admin-form-group">
    <button className="super-admin-btn">✓ Create</button>
  </div>
</div>
```

### Complete Table

```jsx
<div className="super-admin-table-wrapper">
  <table className="super-admin-table">
    <thead>
      <tr>
        <th>Lead Name</th>
        <th>Stage</th>
        <th>Office</th>
      </tr>
    </thead>
    <tbody>
      {leads.map((lead) => (
        <tr key={lead.id}>
          <td>{lead.name}</td>
          <td>
            <span className={`status-badge status-${lead.stage.toLowerCase()}`}>
              {lead.stage}
            </span>
          </td>
          <td>{lead.office}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

### Stats Grid

```jsx
<div className="stats-grid">
  <div className="stat-card">
    <span className="stat-label">Online Managers</span>
    <span className="stat-value">12</span>
    <span className="stat-subtitle">Out of 24 total</span>
  </div>
  <div className="stat-card">
    <span className="stat-label">Total Leads</span>
    <span className="stat-value">1,250</span>
  </div>
</div>
```

### Button Group

```jsx
<div className="button-group">
  <button className="super-admin-btn">✓ Save</button>
  <button className="super-admin-btn super-admin-btn-secondary">Cancel</button>
  <button className="super-admin-btn super-admin-btn-danger">Delete</button>
</div>
```

### Modal

```jsx
<div className="modal-overlay">
  <div className="modal-content">
    <div className="modal-header">
      <h3 className="modal-title">Create Manager</h3>
      <button className="modal-close-btn">×</button>
    </div>
    <div className="modal-body">
      {/* Form content */}
    </div>
    <div className="modal-footer">
      <button className="super-admin-btn super-admin-btn-secondary">Cancel</button>
      <button className="super-admin-btn">✓ Confirm</button>
    </div>
  </div>
</div>
```

---

## Color Reference

### Status Colors

| Status | Color | Usage |
|--------|-------|-------|
| New | #45d2a0 | New leads |
| In Line | #5da8ff | Queued leads |
| Deposit | #4bc5f5 | Deposited |
| No Answer | #ff6464 | No response |
| Success | #45d2a0 | Success actions |
| Warning | #f3ba2f | Warning/attention |
| Danger | #ff6464 | Error/delete |
| Info | #5da8ff | Information |

### Background Colors

```
Primary Dark: #0f1628
Secondary Dark: #131f35
Card Background: #131d33
Border Color: #2a3a55
Hover Background: #1a2a45
```

---

## Responsive Breakpoints

```css
/* Desktop (1200px and up) */
@media (min-width: 1200px) {
  /* Full layout */
}

/* Tablet (768px to 1200px) */
@media (max-width: 1200px) {
  /* Adjusted spacing */
  /* 2-column layouts */
}

/* Mobile (below 768px) */
@media (max-width: 768px) {
  /* Single column */
  /* Larger buttons */
  /* Stacked navigation */
}
```

---

## Animation Classes & Effects

### Built-in Animations

1. **fadeIn** - Card appearance
2. **slideUp** - Modal entrance
3. **slideInLeft** - Modal content stagger
4. **ripple** - Button press effect
5. **pulse** - Status badge pulse
6. **spin** - Loading spinner
7. **slideDown** - Tab transitions
8. **loading** - Skeleton loader shimmer

### Hover Effects

- Buttons: Lift + shadow change
- Cards: Glow + shine effect
- Table rows: Border + background change
- Inputs: Border color + glow
- Tabs: Background + glow

---

## Important Notes

### CSS Architecture
- All classes use `.super-admin-` prefix for consistency
- BEM-like naming for clarity
- No external dependencies
- Pure CSS (no SCSS/LESS)

### Performance
- GPU-accelerated animations
- Minimal repaints/reflows
- Efficient selectors
- Optimized hover states

### Accessibility
- ARIA labels supported
- High contrast ratios
- Keyboard navigation ready
- Screen reader compatible

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## Troubleshooting

### Buttons not styling
- Ensure you're using `.super-admin-btn` class
- Check for conflicting CSS
- Verify CSS files are imported

### Tables appearing cut off
- Wrap table in `.super-admin-table-wrapper`
- Check overflow settings
- Verify responsive breakpoints

### Forms not responsive
- Use `.super-admin-form-row` for layout
- Ensure `.super-admin-form-group` wraps inputs
- Check grid breakpoints

### Colors not applying
- Check for inline style conflicts
- Clear browser cache
- Verify CSS file imports
- Check specificity issues

---

## Integration Checklist

- [ ] CSS files imported in App.jsx
- [ ] All components use proper class names
- [ ] Colors match the palette
- [ ] Buttons have proper accessibility labels
- [ ] Tables have sticky headers
- [ ] Forms are responsive
- [ ] Modals have close buttons
- [ ] Cards have proper hover effects
- [ ] Manager list displays correctly
- [ ] Status badges show proper colors

---

**Last Updated**: April 2024  
**Status**: ✅ Production Ready  
**Maintainer**: Design System Team
