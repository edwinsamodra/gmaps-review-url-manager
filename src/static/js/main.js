document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const tableRows = document.querySelectorAll('.url-row');
  const emptyRow = document.getElementById('emptyRow');

  // Live Table Filtering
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

      const matchesSearch =
        !query ||
        title.includes(query) ||
        code.includes(query) ||
        placeid.includes(query) ||
        dest.includes(query) ||
        batch.includes(query);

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

  // Toast Notification System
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

    setTimeout(() => {
      toast.remove();
    }, 2800);
  };

  // Copy Short URL to Clipboard
  window.copyShortUrl = function (shortCode) {
    const fullUrl = `${window.location.origin}/r/${shortCode}`;
    navigator.clipboard.writeText(fullUrl).then(() => {
      showToast(`Link /r/${shortCode} copied to clipboard!`);
    }).catch(() => {
      showToast(`Copy manually: ${fullUrl}`);
    });
  };

  // Modal Handling
  window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
    }
  };

  window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  };

  // Close modals on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) {
        closeModal(activeModal.id);
      }
    }
  });

  // Toggle Visibility of Place ID input field
  window.showPlaceIdInput = function (prefix) {
    const container = document.getElementById(prefix + 'PlaceIdContainer');
    const searchBtn = document.getElementById(prefix + 'SearchBtn');
    if (container) container.style.display = 'block';
    if (searchBtn) searchBtn.style.display = 'none';
    const inputEl = document.getElementById(prefix + 'PlaceId');
    if (inputEl) inputEl.focus();
  };

  // Pre-fill Link Modal Data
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

  // AJAX Form Submissions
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
        showToast(`Successfully generated ${data.data.length} Short URLs!`);
        const actualBatchName = data.data[0]?.batchName || '';
        if (confirm(`Berhasil membuat ${data.data.length} Short URL!\n\nApakah Anda ingin membuka layout cetak QR Code (A4) untuk batch ini sekarang?`)) {
          window.open(`/admin/print?batch=${encodeURIComponent(actualBatchName)}`, '_blank');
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
      window.open(`/admin/print?batch=${encodeURIComponent(batch)}`, '_blank');
    }
    closeModal('printModal');
  };
});
