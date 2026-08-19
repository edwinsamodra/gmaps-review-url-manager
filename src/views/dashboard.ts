import { KPIStats, ShortURL } from '../types';
import { renderLayout } from './layout';

export function renderDashboard(urls: ShortURL[], stats: KPIStats): string {
  const uniqueBatches = Array.from(new Set(urls.map((u) => u.batchName).filter(Boolean)));
  const batchOptionsHtml = uniqueBatches
    .map((b) => `<option value="${b}">${b}</option>`)
    .join('');

  const tableRowsHtml = urls
    .map((item) => {
      const isLinked = item.status === 'linked';
      const statusChip = isLinked
        ? `<span class="chip chip-linked"><span class="chip-dot"></span>Linked</span>`
        : `<span class="chip chip-unlinked"><span class="chip-dot"></span>Unlinked</span>`;

      const placeIdDisplay = item.placeId
        ? `<code style="font-size: 11px; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #475569;">${item.placeId}</code>`
        : `<span style="color: #94a3b8;">-</span>`;

      return `
      <tr class="url-row" 
          data-id="${item.id}"
          data-title="${(item.title || '').toLowerCase()}"
          data-code="${(item.shortCode || '').toLowerCase()}"
          data-placeid="${(item.placeId || '').toLowerCase()}"
          data-dest="${(item.destinationUrl || '').toLowerCase()}"
          data-batch="${(item.batchName || '').toLowerCase()}"
          data-status="${item.status}"
          data-clicks="${item.clicks}">
        <td>
          <a href="/r/${item.shortCode}" target="_blank" class="code-pill" style="text-decoration: none; display: inline-flex; align-items: center; gap: 4px;" title="Open Short Link">
            ${item.shortCode}
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="opacity: 0.6; flex-shrink: 0;">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </td>
        <td>
          <div style="font-weight: 600; color: #0f172a; font-size: 13px;">${item.title}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">Batch: ${item.batchName || 'Default'}</div>
        </td>
        <td>${placeIdDisplay}</td>
        <td>${statusChip}</td>
        <td style="font-weight: 700; color: #0f172a;">${item.clicks.toLocaleString()}</td>
        <td>
          <div class="action-group">
            <button class="btn btn-secondary btn-sm" onclick="copyShortUrl('${item.shortCode}')" title="Copy Short URL">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Copy
            </button>
            
            <button class="btn btn-secondary btn-sm" onclick="openSpecificPrintModal('${item.id}', '${item.shortCode}')" title="Print QR Code" style="display: inline-flex; align-items: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              Print
            </button>
            
            ${
              isLinked
                ? `<button class="btn btn-secondary btn-sm" onclick="openLinkModal('${item.id}', '${item.shortCode}', '${item.title.replace(/'/g, "\\'")}', '${item.placeId}')">Edit</button>
                   <button class="btn btn-danger btn-sm" onclick="openUnlinkModal('${item.id}', '${item.shortCode}')">Unlink</button>`
                : `<button class="btn btn-primary btn-sm" onclick="openLinkModal('${item.id}', '${item.shortCode}', '${item.title.replace(/'/g, "\\'")}', '')">Link URL</button>`
            }
            
            <button class="btn btn-secondary btn-sm" style="color: #be123c; border-color: #fecdd3;" onclick="openDeleteModal('${item.id}', '${item.shortCode}')" title="Delete Short Code">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </td>
      </tr>`;
    })
    .join('');

  const dashboardContent = `
  <!-- Executive Layer: KPI Cards -->
  <section class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-label">Total Short URLs</div>
      <div class="kpi-value-row">
        <span class="kpi-value">${stats.totalShortUrls}</span>
        <span class="chip" style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;">Slots</span>
      </div>
    </div>
    
    <div class="kpi-card">
      <div class="kpi-label">Linked URLs</div>
      <div class="kpi-value-row">
        <span class="kpi-value" style="color: #047857;">${stats.linkedUrls}</span>
        <span class="chip chip-linked"><span class="chip-dot"></span>Active</span>
      </div>
    </div>

    <div class="kpi-card">
      <div class="kpi-label">Unlinked Stock</div>
      <div class="kpi-value-row">
        <span class="kpi-value" style="color: #b45309;">${stats.unlinkedStock}</span>
        <span class="chip chip-unlinked"><span class="chip-dot"></span>Ready</span>
      </div>
    </div>

    <div class="kpi-card">
      <div class="kpi-label">Total Scans</div>
      <div class="kpi-value-row">
        <span class="kpi-value" style="color: #4f46e5;">${stats.totalClicks.toLocaleString()}</span>
        <span class="chip" style="background: #eeeffe; color: #4f46e5; border: 1px solid rgba(79,70,229,0.2);">Hits</span>
      </div>
    </div>
  </section>

  <!-- Analytical Layer: Toolbar & Filters -->
  <section class="toolbar-card">
    <div class="toolbar-left">
      <div class="search-input-wrapper">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text" id="searchInput" class="search-input" placeholder="Search short code, title, place ID...">
      </div>
      
      <select id="statusFilter" class="filter-select">
        <option value="all">All Statuses</option>
        <option value="linked">Status: Linked</option>
        <option value="unlinked">Status: Unlinked</option>
      </select>
    </div>

    <div style="display: flex; gap: 8px;">
      <button class="btn btn-secondary" onclick="openModal('printModal')" style="display: inline-flex; align-items: center; gap: 6px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 6 2 18 2 18 9"></polyline>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
          <rect x="6" y="14" width="12" height="8"></rect>
        </svg>
        Print QR Codes
      </button>
      <button class="btn btn-primary" onclick="openModal('addModal')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Add Batch
      </button>
      <button class="btn btn-secondary" onclick="location.reload()" title="Refresh Data">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="23 4 23 10 17 10"></polyline>
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
        </svg>
        Refresh
      </button>
    </div>
  </section>

  <!-- Operational Layer: Data Table -->
  <section class="table-card">
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th data-col="code" style="cursor: pointer; user-select: none;" onclick="sortTable('code')">Short Code <span id="sort-icon-code" style="font-size: 10px; margin-left: 4px; color: #94a3b8;">↕</span></th>
            <th data-col="title" style="cursor: pointer; user-select: none;" onclick="sortTable('title')">Title & Batch <span id="sort-icon-title" style="font-size: 10px; margin-left: 4px; color: #94a3b8;">↕</span></th>
            <th data-col="placeid" style="cursor: pointer; user-select: none;" onclick="sortTable('placeid')">Google Place ID <span id="sort-icon-placeid" style="font-size: 10px; margin-left: 4px; color: #94a3b8;">↕</span></th>
            <th data-col="status" style="cursor: pointer; user-select: none;" onclick="sortTable('status')">Status <span id="sort-icon-status" style="font-size: 10px; margin-left: 4px; color: #94a3b8;">↕</span></th>
            <th data-col="clicks" style="cursor: pointer; user-select: none;" onclick="sortTable('clicks')">Scans <span id="sort-icon-clicks" style="font-size: 10px; margin-left: 4px; color: #94a3b8;">↕</span></th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml}
          <tr id="emptyRow" style="display: none;">
            <td colspan="6">
              <div class="empty-state">
                <p style="font-weight: 600; color: #0f172a;">No matching URL data found.</p>
                <p style="font-size: 12px; color: #94a3b8; margin-top: 4px;">Try changing search keywords or status filters.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- MODAL 1: Add Batch -->
  <div id="addModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Batch Generate Short URLs</h3>
        <button class="modal-close" onclick="closeModal('addModal')">&times;</button>
      </div>

      <form onsubmit="submitAddModalForm(event)">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Number of URLs to Generate *</label>
            <input type="number" id="batchCount" class="form-input" min="1" max="100" value="10" required />
            <div class="form-hint">Maximum of 100 URLs per batch generation.</div>
          </div>
          


          <div class="form-group">
            <label class="form-label">Stock Batch Name</label>
            <input type="text" id="batchName" class="form-input" placeholder="example: Physical Batch 2026-B" />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('addModal')">Cancel</button>
          <button type="submit" id="addSubmitBtn" class="btn btn-primary">Generate Batch</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL 2: Register / Link Destination URL -->
  <div id="linkModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Link Destination URL (/r/<span id="linkShortCodeSpan"></span>)</h3>
        <button class="modal-close" onclick="closeModal('linkModal')">&times;</button>
      </div>
      <form onsubmit="submitLinkForm(event)">
        <input type="hidden" id="linkId" />
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Title *</label>
            <input type="text" id="linkTitle" class="form-input" placeholder="example: Sudirman Branch" required />
          </div>

          <div class="form-group">
            <label class="form-label">Place ID *</label>
            <div id="linkPlaceIdContainer" style="display: none; width: 100%;">
              <input type="text" id="linkPlaceId" class="form-input" placeholder="Enter Google Maps link or Place ID..." required />
            </div>
            <a href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" id="linkSearchBtn" class="btn btn-secondary btn-sm" style="display: inline-flex; text-decoration: none;" onclick="showPlaceIdInput('link')">Find Place ID</a>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('linkModal')">Cancel</button>
          <button type="submit" id="linkSubmitBtn" class="btn btn-primary">Link Destination URL</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL 3: Unlink Destination URL -->
  <div id="unlinkModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Unlink Destination URL</h3>
        <button class="modal-close" onclick="closeModal('unlinkModal')">&times;</button>
      </div>
      <form onsubmit="submitUnlinkForm(event)">
        <input type="hidden" id="unlinkId" />
        <div class="modal-body">
          <p style="color: #0f172a; font-weight: 500; font-size: 14px;">
            Are you sure you want to unlink the destination URL from short code <strong>/r/<span id="unlinkShortCodeSpan"></span></strong>?
          </p>
          <p style="color: #475569; font-size: 12px; margin-top: 8px; line-height: 1.4;">
            This short code will revert to <strong>Unlinked</strong> status (empty stock). Visitors opening this short URL will see the unassigned information page.
          </p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('unlinkModal')">Cancel</button>
          <button type="submit" class="btn btn-danger">Yes, Unlink URL</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL 4: Delete Short Code -->
  <div id="deleteModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Delete Short Code</h3>
        <button class="modal-close" onclick="closeModal('deleteModal')">&times;</button>
      </div>
      <form onsubmit="submitDeleteForm(event)">
        <input type="hidden" id="deleteId" />
        <div class="modal-body">
          <p style="color: #be123c; font-weight: 600; font-size: 14px;">
            Permanently delete short code /r/<span id="deleteShortCodeSpan"></span> and all its redirection data?
          </p>
          <p style="color: #475569; font-size: 12px; margin-top: 8px;">
            This action cannot be undone.
          </p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('deleteModal')">Cancel</button>
          <button type="submit" class="btn btn-danger">Delete Permanently</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL 5: Print QR Codes -->
  <div id="printModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Cetak QR Codes (A4)</h3>
        <button class="modal-close" onclick="closeModal('printModal')">&times;</button>
      </div>
      <form onsubmit="submitPrintModalForm(event)">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Pilih Batch QR Code *</label>
            <select id="printBatchSelect" class="form-input" style="width: 100%;" required>
              <option value="all">-- Semua Batch --</option>
              ${batchOptionsHtml}
            </select>
            <div class="form-hint" style="margin-top: 6px;">Setiap lembar A4 berisi 4 kartu QR Code berukuran A6 (2x2 grid). Design colorful.</div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('printModal')">Batal</button>
          <button type="submit" class="btn btn-primary">Buka Layout Cetak</button>
        </div>
      </form>
    </div>
  </div>
  
  <!-- MODAL 6: Print Specific QR Code -->
  <div id="printSpecificModal" class="modal-overlay">
    <div class="modal-card">
      <div class="modal-header">
        <h3>Cetak QR Code Spesifik</h3>
        <button class="modal-close" onclick="closeModal('printSpecificModal')">&times;</button>
      </div>
      <form onsubmit="submitSpecificPrintModalForm(event)">
        <input type="hidden" id="specificPrintId" />
        <div class="modal-body">
          <div style="margin-bottom: 16px; font-size: 14px;">
            Shortcode: <strong id="specificPrintShortCode" style="color: #1a73e8; font-family: monospace;"></strong>
          </div>
          <div class="form-group" style="margin-bottom: 16px;">
            <label class="form-label" style="display: block; margin-bottom: 8px; font-weight: 600;">Tipe Layout</label>
            <div style="display: flex; gap: 20px;">
              <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 13px;">
                <input type="radio" name="layoutMode" value="full" checked onclick="toggleSpecificPrintCopies()" />
                Full A4 (1 QR code besar)
              </label>
              <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 13px;">
                <input type="radio" name="layoutMode" value="grid" onclick="toggleSpecificPrintCopies()" />
                Multiple (2x2 Grid A6)
              </label>
            </div>
          </div>
          <div class="form-group" id="specificCopiesGroup" style="display: none;">
            <label class="form-label" style="font-weight: 600;">Jumlah Card *</label>
            <input type="number" id="specificCopies" class="form-input" min="1" max="100" value="4" required />
            <div class="form-hint" style="margin-top: 6px;">Masukkan jumlah card yang ingin dicetak pada layout grid.</div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeModal('printSpecificModal')">Batal</button>
          <button type="submit" class="btn btn-primary">Buka Layout Cetak</button>
        </div>
      </form>
    </div>
  </div>
  `;

  return renderLayout('Executive Dashboard', dashboardContent);
}
