import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { urlService } from './services/urlService';
import { renderDashboard } from './views/dashboard';
import { renderPrintLayout } from './views/print';
import { renderUnlinkedPage } from './views/redirect_error';
import { renderLoginPage } from './views/login';
import { AddRequest, LinkRequest, ShortURL } from './types';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

// Auth Middleware for Admin Paths
app.use('/admin', async (c, next) => {
  if (getCookie(c, 'auth_session') !== 'logged_in') {
    return c.redirect('/login');
  }
  await next();
});

app.use('/admin/*', async (c, next) => {
  if (getCookie(c, 'auth_session') !== 'logged_in') {
    return c.redirect('/login');
  }
  await next();
});

// Login Routes
app.get('/login', (c) => {
  if (getCookie(c, 'auth_session') === 'logged_in') {
    return c.redirect('/admin');
  }
  return c.html(renderLoginPage());
});

app.post('/login', async (c) => {
  try {
    const body = await c.req.parseBody();
    const username = body.username;
    const password = body.password;

    if (username === 'r00t' && password === 'Bijikuda') {
      setCookie(c, 'auth_session', 'logged_in', {
        path: '/',
        httpOnly: true,
        secure: true,
        maxAge: 60 * 60 * 24, // 1 day session
        sameSite: 'Lax',
      });
      return c.redirect('/admin');
    }
    return c.html(renderLoginPage('Invalid username or password.'));
  } catch (err) {
    return c.html(renderLoginPage('An error occurred during sign in.'));
  }
});

// Logout Route
app.get('/logout', (c) => {
  deleteCookie(c, 'auth_session', { path: '/' });
  return c.redirect('/login');
});

// Static Assets Handlers (served natively by Worker)
app.get('/static/css/main.css', (c) => {
  c.header('Content-Type', 'text/css; charset=utf-8');
  c.header('Cache-Control', 'public, max-age=3600');
  return c.body(`/* Enterprise UI/UX Design System - Light Theme */
:root {
  --bg-canvas: #f8fafc;
  --bg-card: #ffffff;
  --border-subtle: #e2e8f0;
  --border-strong: #cbd5e1;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --color-primary: #4f46e5;
  --color-primary-hover: #4338ca;
  --color-primary-light: #eeeffe;
  --emerald-bg: #ecfdf5;
  --emerald-text: #047857;
  --emerald-border: #a7f3d0;
  --amber-bg: #fffbeb;
  --amber-text: #b45309;
  --amber-border: #fde68a;
  --rose-bg: #fff1f2;
  --rose-text: #be123c;
  --rose-border: #fecdd3;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
  --shadow-xs: 0 1px 2px 0 rgba(15, 23, 42, 0.04);
  --shadow-sm: 0 1px 3px 0 rgba(15, 23, 42, 0.06);
  --shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.08);
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background-color: var(--bg-canvas); color: var(--text-primary); font-family: var(--font-family); font-size: 14px; line-height: 1.5; min-height: 100vh; }
.app-container { display: flex; flex-direction: column; min-height: 100vh; }
.app-header { background: var(--bg-card); border-bottom: 1px solid var(--border-subtle); padding: 16px 0; position: sticky; top: 0; z-index: 40; }
.header-content { max-width: 1320px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; }
.brand { display: flex; align-items: center; gap: 12px; text-decoration: none; }
.brand-icon { width: 38px; height: 38px; background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: #ffffff; font-weight: 700; font-size: 18px; box-shadow: var(--shadow-sm); }
.brand-info h1 { font-size: 16px; font-weight: 700; color: var(--text-primary); }
.brand-info p { font-size: 12px; color: var(--text-muted); }
.header-actions { display: flex; align-items: center; gap: 12px; }
.badge-tag { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: var(--radius-full); font-size: 12px; font-weight: 500; background-color: var(--color-primary-light); color: var(--color-primary); border: 1px solid rgba(79, 70, 229, 0.15); }
.main-content { max-width: 1320px; margin: 0 auto; padding: 32px; width: 100%; flex: 1; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 28px; }
@media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .kpi-grid { grid-template-columns: 1fr; } }
.kpi-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: 20px; box-shadow: var(--shadow-xs); transition: transform 0.15s ease; }
.kpi-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-sm); }
.kpi-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 8px; }
.kpi-value-row { display: flex; align-items: baseline; justify-content: space-between; }
.kpi-value { font-size: 28px; font-weight: 800; color: var(--text-primary); letter-spacing: -0.02em; }
.chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: var(--radius-full); font-size: 12px; font-weight: 600; }
.chip-dot { width: 6px; height: 6px; border-radius: 50%; }
.chip-linked { background-color: var(--emerald-bg); color: var(--emerald-text); border: 1px solid var(--emerald-border); }
.chip-linked .chip-dot { background-color: #10b981; }
.chip-unlinked { background-color: var(--amber-bg); color: var(--amber-text); border: 1px solid var(--amber-border); }
.chip-unlinked .chip-dot { background-color: #f59e0b; }
.toolbar-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: 16px 20px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.toolbar-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 280px; }
.search-input-wrapper { position: relative; width: 100%; max-width: 360px; }
.search-input { width: 100%; padding: 9px 12px 9px 36px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 13px; color: var(--text-primary); outline: none; }
.search-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1); }
.search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
.filter-select { padding: 9px 36px 9px 14px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 13px; color: var(--text-secondary); background: #ffffff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23475569' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E") no-repeat right 12px center; background-size: 12px; -webkit-appearance: none; -moz-appearance: none; appearance: none; outline: none; cursor: pointer; transition: border-color 0.15s ease; }
.filter-select:focus { border-color: var(--color-primary); }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 9px 16px; border-radius: var(--radius-md); font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid transparent; transition: all 0.15s ease; white-space: nowrap; }
.btn-primary { background-color: var(--color-primary); color: #ffffff; }
.btn-primary:hover { background-color: var(--color-primary-hover); }
.btn-secondary { background-color: #ffffff; color: var(--text-primary); border-color: var(--border-subtle); }
.btn-secondary:hover { background-color: var(--bg-canvas); border-color: var(--border-strong); }
.btn-danger { background-color: var(--rose-bg); color: var(--rose-text); border-color: var(--rose-border); }
.btn-danger:hover { background-color: #ffe4e6; }
.btn-sm { padding: 5px 10px; font-size: 12px; border-radius: var(--radius-sm); }
.table-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); overflow: hidden; }
.table-wrapper { max-height: 580px; overflow-y: auto; overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; text-align: left; }
.data-table th { position: sticky; top: 0; background-color: #f8fafc; padding: 12px 18px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-secondary); border-bottom: 1px solid var(--border-subtle); z-index: 2; box-shadow: inset 0 -1px 0 var(--border-subtle); }
.data-table td { padding: 14px 18px; border-bottom: 1px solid var(--border-subtle); vertical-align: middle; }
.data-table tbody tr:hover { background-color: #f8fafc; }
.code-pill { font-family: monospace; font-size: 12px; font-weight: 700; padding: 3px 8px; background-color: #f1f5f9; border-radius: var(--radius-sm); color: var(--color-primary); border: 1px solid #e2e8f0; transition: all 0.15s ease; cursor: pointer; }
.code-pill:hover { background-color: #eeeffe; border-color: var(--color-primary); color: var(--color-primary-hover); }
.url-truncate { max-width: 320px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text-secondary); font-size: 13px; }
.url-link { color: var(--color-primary); text-decoration: none; }
.url-link:hover { text-decoration: underline; }
.action-group { display: flex; align-items: center; gap: 8px; }
.empty-state { padding: 48px 24px; text-align: center; color: var(--text-muted); }
.modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(2px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; opacity: 0; pointer-events: none; transition: opacity 0.2s ease; }
.modal-overlay.active { opacity: 1; pointer-events: auto; }
.modal-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); max-width: 520px; width: 100%; box-shadow: var(--shadow-lg); overflow: hidden; transform: scale(0.95); transition: transform 0.2s ease; }
.modal-overlay.active .modal-card { transform: scale(1); }
.modal-header { padding: 20px 24px; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: space-between; }
.modal-header h3 { font-size: 16px; font-weight: 700; }
.modal-close { background: none; border: none; font-size: 20px; color: var(--text-muted); cursor: pointer; }
.modal-body { padding: 24px; }
.form-group { margin-bottom: 18px; }
.form-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px; }
.form-input { width: 100%; padding: 9px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 13px; outline: none; }
.form-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1); }
.form-hint { font-size: 11px; color: var(--text-muted); margin-top: 4px; }
.modal-footer { padding: 16px 24px; background-color: #f8fafc; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; justify-content: flex-end; gap: 12px; }
.toast-container { position: fixed; bottom: 24px; right: 24px; z-index: 120; display: flex; flex-direction: column; gap: 8px; }
.toast { background: var(--text-primary); color: #ffffff; padding: 10px 18px; border-radius: var(--radius-md); font-size: 13px; font-weight: 500; box-shadow: var(--shadow-md); animation: slideUp 0.2s ease-out; }
@keyframes slideUp { from { transform: translateY(12px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
`);
});

app.get('/static/js/main.js', (c) => {
  c.header('Content-Type', 'application/javascript; charset=utf-8');
  c.header('Cache-Control', 'no-store, no-cache, must-revalidate');
  return c.body(`document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const tableRows = document.querySelectorAll('.url-row');
  const emptyRow = document.getElementById('emptyRow');

  function filterTable() {
    const query = (searchInput?.value || '').toLowerCase().trim();
    const selectedStatus = statusFilter?.value || 'all';
    let visibleCount = 0;

    tableRows.forEach((row) => {
      const title = row.getAttribute('data-title') || '';
      const code = row.getAttribute('data-code') || '';
      const placeid = row.getAttribute('data-placeid') || '';
      const dest = row.getAttribute('data-dest') || '';
      const batch = row.getAttribute('data-batch') || '';
      const status = row.getAttribute('data-status') || '';

      const matchesSearch = !query || title.includes(query) || code.includes(query) || placeid.includes(query) || dest.includes(query) || batch.includes(query);
      const matchesStatus = selectedStatus === 'all' || status === selectedStatus;

      if (matchesSearch && matchesStatus) {
        row.style.display = '';
        visibleCount++;
      } else {
        row.style.display = 'none';
      }
    });

    if (emptyRow) {
      emptyRow.style.display = visibleCount === 0 ? '' : 'none';
    }
  }

  searchInput?.addEventListener('input', filterTable);
  statusFilter?.addEventListener('change', filterTable);

  window.showToast = function (message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 2800);
  };

  window.copyShortUrl = function (shortCode) {
    const fullUrl = \`\${window.location.origin}/r/\${shortCode}\`;
    navigator.clipboard.writeText(fullUrl).then(() => {
      showToast(\`Link /r/\${shortCode} copied to clipboard!\`);
    }).catch(() => {
      showToast(\`Copy manually: \${fullUrl}\`);
    });
  };

  window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  };

  window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) {
        closeModal(activeModal.id);
      }
    }
  });

  window.showPlaceIdInput = function (prefix) {
    const container = document.getElementById(prefix + 'PlaceIdContainer');
    const searchBtn = document.getElementById(prefix + 'SearchBtn');
    if (container) container.style.display = 'block';
    if (searchBtn) searchBtn.style.display = 'none';
    const inputEl = document.getElementById(prefix + 'PlaceId');
    if (inputEl) inputEl.focus();
  };

  window.openLinkModal = function (id, shortCode, currentTitle, currentPlaceId) {
    document.getElementById('linkId').value = id;
    document.getElementById('linkShortCodeSpan').textContent = shortCode;
    document.getElementById('linkTitle').value = currentTitle || '';
    
    const inputEl = document.getElementById('linkPlaceId');
    inputEl.value = currentPlaceId || '';

    const container = document.getElementById('linkPlaceIdContainer');
    const searchBtn = document.getElementById('linkSearchBtn');

    if (currentPlaceId) {
      if (container) container.style.display = 'block';
      if (searchBtn) searchBtn.style.display = 'none';
    } else {
      if (container) container.style.display = 'none';
      if (searchBtn) searchBtn.style.display = 'inline-flex';
    }

    if (window.checkLinkSubmit) {
      window.checkLinkSubmit();
    }

    openModal('linkModal');
  };

  window.openUnlinkModal = function (id, shortCode) {
    document.getElementById('unlinkId').value = id;
    document.getElementById('unlinkShortCodeSpan').textContent = shortCode;
    openModal('unlinkModal');
  };

  window.openDeleteModal = function (id, shortCode) {
    document.getElementById('deleteId').value = id;
    document.getElementById('deleteShortCodeSpan').textContent = shortCode;
    openModal('deleteModal');
  };

  window.submitAddModalForm = async function (e) {
    e.preventDefault();
    const count = parseInt(document.getElementById('batchCount').value, 10);
    const prefix = 'qr-';
    const batchName = document.getElementById('batchName').value;

    try {
      const res = await fetch('/admin/api/batch-add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count, prefix, batchName }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(\`Successfully generated \\\${data.data.length} Short URLs!\`);
        const actualBatchName = data.data[0]?.batchName || '';
        if (confirm(\`Berhasil membuat \\\${data.data.length} Short URL!\\n\\nApakah Anda ingin membuka layout cetak QR Code (A4) untuk batch ini sekarang?\`)) {
          window.open(\`/admin/print?batch=\${encodeURIComponent(actualBatchName)}\`, '_blank');
        }
        setTimeout(() => location.reload(), 600);
      } else {
        alert(data.error || 'Failed to generate batch.');
      }
    } catch (err) {
      alert('Network error occurred.');
    }
  };

  window.submitLinkForm = async function (e) {
    e.preventDefault();
    const id = document.getElementById('linkId').value;
    const title = document.getElementById('linkTitle').value;
    const placeId = document.getElementById('linkPlaceId').value;

    try {
      const res = await fetch('/admin/api/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title, placeId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Destination URL linked successfully!');
        setTimeout(() => location.reload(), 600);
      } else {
        alert(data.error || 'Failed to link URL.');
      }
    } catch (err) {
      alert('Network error occurred.');
    }
  };

  window.submitUnlinkForm = async function (e) {
    e.preventDefault();
    const id = document.getElementById('unlinkId').value;

    try {
      const res = await fetch('/admin/api/unlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Destination URL unlinked successfully.');
        setTimeout(() => location.reload(), 600);
      } else {
        alert(data.error || 'Failed to unlink URL.');
      }
    } catch (err) {
      alert('Network error occurred.');
    }
  };

  window.submitDeleteForm = async function (e) {
    e.preventDefault();
    const id = document.getElementById('deleteId').value;

    try {
      const res = await fetch('/admin/api/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Short URL deleted successfully.');
        setTimeout(() => location.reload(), 600);
      } else {
        alert(data.error || 'Failed to delete Short URL.');
      }
    } catch (err) {
      alert('Network error occurred.');
    }
  };

  let currentSortCol = '';
  let currentSortDir = 'asc';

  window.sortTable = function (columnName) {
    const tbody = document.querySelector('.data-table tbody');
    if (!tbody) return;

    if (currentSortCol === columnName) {
      currentSortDir = currentSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      currentSortCol = columnName;
      currentSortDir = 'asc';
    }

    const columns = ['code', 'title', 'placeid', 'status', 'clicks'];
    columns.forEach((col) => {
      const icon = document.getElementById('sort-icon-' + col);
      if (icon) {
        if (col === currentSortCol) {
          icon.innerHTML = currentSortDir === 'asc' ? '↑' : '↓';
          icon.style.color = 'var(--color-primary)';
        } else {
          icon.innerHTML = '↕';
          icon.style.color = '#94a3b8';
        }
      }
    });

    const rows = Array.from(tbody.querySelectorAll('.url-row'));

    rows.sort((a, b) => {
      const valA = a.getAttribute('data-' + columnName) || '';
      const valB = b.getAttribute('data-' + columnName) || '';

      if (columnName === 'clicks') {
        const numA = parseInt(valA, 10) || 0;
        const numB = parseInt(valB, 10) || 0;
        return currentSortDir === 'asc' ? numA - numB : numB - numA;
      }

      return currentSortDir === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });

    rows.forEach((row) => tbody.appendChild(row));
  };

  const linkPlaceId = document.getElementById('linkPlaceId');
  const linkSubmitBtn = document.getElementById('linkSubmitBtn');

  window.checkLinkSubmit = function () {
    if (!linkPlaceId || !linkSubmitBtn) return;
    const val = linkPlaceId.value.trim();
    if (val === '') {
      linkSubmitBtn.disabled = true;
      linkSubmitBtn.style.opacity = '0.6';
      linkSubmitBtn.style.cursor = 'not-allowed';
    } else {
      linkSubmitBtn.disabled = false;
      linkSubmitBtn.style.opacity = '1';
      linkSubmitBtn.style.cursor = 'pointer';
    }
  };

  linkPlaceId?.addEventListener('input', window.checkLinkSubmit);

  window.submitPrintModalForm = function (e) {
    e.preventDefault();
    const batch = document.getElementById('printBatchSelect').value;
    if (batch === 'all') {
      window.open('/admin/print', '_blank');
    } else {
      window.open(\`/admin/print?batch=\${encodeURIComponent(batch)}\`, '_blank');
    }
    closeModal('printModal');
  };

  window.openSpecificPrintModal = function (id, shortCode) {
    document.getElementById('specificPrintId').value = id;
    document.getElementById('specificPrintShortCode').textContent = shortCode;
    const fullRadio = document.querySelector('input[name="layoutMode"][value="full"]');
    if (fullRadio) fullRadio.checked = true;
    const gridRadio = document.querySelector('input[name="layoutMode"][value="grid"]');
    if (gridRadio) gridRadio.checked = false;
    document.getElementById('specificCopies').value = '4';
    document.getElementById('specificCopiesGroup').style.display = 'none';
    openModal('printSpecificModal');
  };

  window.toggleSpecificPrintCopies = function () {
    const layoutMode = document.querySelector('input[name="layoutMode"]:checked').value;
    const copiesGroup = document.getElementById('specificCopiesGroup');
    if (layoutMode === 'grid') {
      copiesGroup.style.display = 'block';
    } else {
      copiesGroup.style.display = 'none';
    }
  };

  window.submitSpecificPrintModalForm = function (e) {
    e.preventDefault();
    const id = document.getElementById('specificPrintId').value;
    const layoutMode = document.querySelector('input[name="layoutMode"]:checked').value;
    const copies = document.getElementById('specificCopies').value;
    
    let url = \`/admin/print?ids=\${encodeURIComponent(id)}\`;
    if (layoutMode === 'full') {
      url += \`&mode=full\`;
    } else {
      url += \`&mode=grid&copies=\${encodeURIComponent(copies)}\`;
    }
    
    window.open(url, '_blank');
    closeModal('printSpecificModal');
  };
});`);
});

// Root Redirect to Dashboard
app.get('/', (c) => c.redirect('/admin'));

// Executive URL Management Dashboard
app.get('/admin', async (c) => {
  const urls = await urlService.getAll(c.env.DB);
  const kpis = await urlService.getKPIs(c.env.DB);
  const html = renderDashboard(urls, kpis);
  return c.html(html);
});

// Printable QR Sheets View
app.get('/admin/print', async (c) => {
  const batchName = c.req.query('batch');
  const idsParam = c.req.query('ids');
  const mode = c.req.query('mode');
  const copiesParam = c.req.query('copies');
  
  let urls = await urlService.getAll(c.env.DB);
  if (batchName) {
    urls = urls.filter((u) => u.batchName === batchName);
  } else if (idsParam) {
    const ids = idsParam.split(',');
    urls = urls.filter((u) => ids.includes(u.id));
  }
  
  // Sort by shortCode so they print sequentially
  urls.sort((a, b) => a.shortCode.localeCompare(b.shortCode));

  if (copiesParam && !isNaN(parseInt(copiesParam, 10))) {
    const copies = parseInt(copiesParam, 10);
    const repeatedUrls: ShortURL[] = [];
    for (const url of urls) {
      for (let i = 0; i < copies; i++) {
        repeatedUrls.push({ ...url });
      }
    }
    urls = repeatedUrls;
  }
  
  return c.html(renderPrintLayout(urls, batchName, mode));
});

// Management API Actions
app.post('/admin/api/add', async (c) => {
  try {
    const body = await c.req.json<AddRequest>();
    if (!body.shortCode || !body.title) {
      return c.json({ success: false, error: 'Short code and title are required.' }, 400);
    }
    const created = await urlService.addShortUrl(c.env.DB, body);
    return c.json({ success: true, data: created });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || 'Failed to add URL' }, 400);
  }
});

app.post('/admin/api/batch-add', async (c) => {
  try {
    const body = await c.req.json<{ count: number; prefix: string; batchName?: string }>();
    if (!body.count || body.count < 1) {
      return c.json({ success: false, error: 'Number of URLs (count) must be at least 1.' }, 400);
    }
    if (body.count > 100) {
      return c.json({ success: false, error: 'Maximum batch size is 100 URLs.' }, 400);
    }
    const prefix = 'qr-';
    const created = await urlService.batchAddShortUrls(c.env.DB, body.count, prefix, body.batchName);
    return c.json({ success: true, data: created });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || 'Failed to generate URL batch' }, 400);
  }
});

app.post('/admin/api/link', async (c) => {
  try {
    const body = await c.req.json<LinkRequest>();
    if (!body.id || (!body.placeId && !body.destinationUrl)) {
      return c.json({ success: false, error: 'ID and Place ID/URL are required.' }, 400);
    }
    const updated = await urlService.linkDestinationUrl(c.env.DB, body);
    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || 'Failed to link URL' }, 400);
  }
});

app.post('/admin/api/unlink', async (c) => {
  try {
    const body = await c.req.json<{ id: string }>();
    if (!body.id) {
      return c.json({ success: false, error: 'ID is required.' }, 400);
    }
    const updated = await urlService.unlinkDestinationUrl(c.env.DB, body.id);
    return c.json({ success: true, data: updated });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || 'Failed to unlink URL' }, 400);
  }
});

app.post('/admin/api/delete', async (c) => {
  try {
    const body = await c.req.json<{ id: string }>();
    if (!body.id) {
      return c.json({ success: false, error: 'ID is required.' }, 400);
    }
    const ok = await urlService.deleteShortUrl(c.env.DB, body.id);
    return c.json({ success: ok });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || 'Failed to delete URL' }, 400);
  }
});

// Short URL Redirect Engine (/r/:code and /:code)
async function handleRedirect(code: string, c: any) {
  const item = await urlService.getByShortCode(c.env.DB, code);
  if (item && item.status === 'linked' && item.destinationUrl) {
    await urlService.recordClick(c.env.DB, code);
    return c.redirect(item.destinationUrl, 302);
  }
  return c.html(renderUnlinkedPage(code), 200);
}

app.get('/r/:code', async (c) => {
  const code = c.req.param('code');
  return await handleRedirect(code, c);
});

app.get('/:code', async (c) => {
  const code = c.req.param('code');
  // Ignore static assets or admin paths
  if (code === 'admin' || code === 'static' || code === 'favicon.ico') {
    return c.notFound();
  }
  return await handleRedirect(code, c);
});

export default app;
