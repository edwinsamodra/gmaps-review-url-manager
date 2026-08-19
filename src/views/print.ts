import { ShortURL } from '../types';

export function renderPrintLayout(urls: ShortURL[], batchName?: string, mode?: string): string {
  const isFull = mode === 'full';
  let pagesHtml = '';

  if (isFull) {
    pagesHtml = urls.map((url) => {
      const shortLink = `r/${url.shortCode}`;
      return `
        <div class="print-page full-page">
          <div class="qr-card">
            <div class="card-header">
              <svg class="google-g" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
                <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
                <path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"/>
                <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/>
              </svg>
              <div class="header-text">
                <div class="header-title">Review Us on Google</div>
                <div class="stars">★★★★★</div>
              </div>
            </div>

            <div class="card-body">
              <div class="qr-wrapper">
                <canvas class="qr-code-canvas" data-url="${shortLink}"></canvas>
              </div>

              <p class="tagline">Scan this QR code to leave a review</p>
            </div>

            <div class="card-footer">
              <span>Thank you for your visit</span>
              <span class="short-code-label">${url.shortCode}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } else {
    // Group URLs into chunks of 4 (since each A4 page holds 4 A6 cards)
    const pages: ShortURL[][] = [];
    for (let i = 0; i < urls.length; i += 4) {
      pages.push(urls.slice(i, i + 4));
    }

    pagesHtml = pages.map((pageUrls) => {
      const cardsHtml = pageUrls.map((url) => {
        const shortLink = `r/${url.shortCode}`;
        return `
          <div class="qr-card">
          
            <div class="card-header">
              <svg class="google-g" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
                <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
                <path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"/>
                <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/>
              </svg>
              <div class="header-text">
                <div class="header-title">Review Us on Google</div>
                <div class="stars">★★★★★</div>
              </div>
            </div>

            <div class="card-body">
              <div class="qr-wrapper">
                <canvas class="qr-code-canvas" data-url="${shortLink}"></canvas>
              </div>

              <p class="tagline">Scan this QR code to leave a review</p>
              
              <div class="write-in-line" aria-hidden="true"></div>
              </div>
              
              <div class="card-footer">
                <span>Thank you for your visit</span>
                <span class="short-code-label">${url.shortCode}</span>
              </div>
          </div>
        `;
      }).join('');

      // If a page has fewer than 4 cards, add empty placeholders to keep the grid layout intact
      const placeholdersCount = 4 - pageUrls.length;
      let placeholdersHtml = '';
      for (let i = 0; i < placeholdersCount; i++) {
        placeholdersHtml += `<div class="qr-card placeholder-card"></div>`;
      }

      return `
        <div class="print-page">
          ${cardsHtml}
          ${placeholdersHtml}
        </div>
      `;
    }).join('');
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Print QR Codes - ${batchName || 'Batch'}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-page: #eef1f5;
      --bg-card: #ffffff;
      --text-main: #1c1f26;
      --text-muted: #6b7280;
      --border-subtle: #e2e5ea;
      --border-cut: #b9bfc9;
      --accent: #1a73e8; /* single Google-blue accent, no rainbow */
      --accent-tint: #e8f0fe;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', sans-serif;
      background-color: var(--bg-page);
      color: var(--text-main);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 0 60px;
    }

    /* Action bar */
    .action-bar {
      width: 210mm;
      background: white;
      padding: 16px 20px;
      margin-bottom: 24px;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .action-bar h2 {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
    }

    .btn {
      padding: 9px 18px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      text-decoration: none;
      transition: background 0.15s, border-color 0.15s;
      border: 1px solid transparent;
      display: inline-flex;
      align-items: center;
    }

    .btn-secondary {
      background: #ffffff;
      color: #374151;
      border-color: #d1d5db;
    }

    .btn-secondary:hover {
      background: #f9fafb;
    }

    .btn-primary {
      background: var(--accent);
      color: white;
    }

    .btn-primary:hover {
      background: #1765cc;
    }

    .info-text {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    /* Print pages container */
    .print-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* Page container setup for A4 */
    .print-page {
      width: 210mm;
      height: 297mm;
      background: white;
      padding: 10mm;
      border: 1px solid var(--border-subtle);
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      gap: 0;
      page-break-after: always;
      break-after: page;
      box-sizing: border-box;
    }

    /* A6 Card Design - each cell gets a dashed cut border on inner edges */
    .qr-card {
      border: 1px dashed var(--border-cut);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: white;
      position: relative;
      padding: 8mm 6mm;
    }

    .placeholder-card {
      border: 1px dashed var(--border-subtle);
      background: #fbfbfc;
    }

    /* Header: small Google logo + title, no gradient banner */
    .card-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 14px;
    }

    .google-g {
      width: 26px;
      height: 26px;
      flex-shrink: 0;
    }

    .header-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .header-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: 0.1px;
    }

    .stars {
      font-size: 11px;
      color: #f0b400;
      letter-spacing: 1px;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex-grow: 1;
      text-align: center;
      gap: 10px;
    }

    .qr-wrapper {
      background: #ffffff;
      padding: 6px;
      border: 1px solid var(--border-subtle);
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qr-code-canvas {
      display: block;
      width: 132px;
      height: 132px;
    }

    .tagline {
      font-size: 11px;
      color: var(--text-muted);
      font-weight: 500;
      line-height: 1.4;
      max-width: 85%;
    }

    .write-in-line {
      width: 85%;
      height: 18px;
      border-bottom: 1px solid #9ca3af;
      margin: 10px 0 10px;
    }

    .short-code-label {
      font-size: 9px;
      color: var(--text-muted);
      font-weight: 500;
      letter-spacing: 0.3px;
      opacity: 0.2;
      margin-top: 2px;
    }

    .card-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding-top: 10px;
      margin-top: 10px;
      border-top: 1px solid var(--border-subtle);
      font-size: 9.5px;
      color: var(--text-muted);
    }

    /* Full Page A4 Design */
    .print-page.full-page {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr;
      padding: 20mm;
      height: 297mm;
    }
    
    .full-page .qr-card {
      border: none;
      padding: 20mm 10mm;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
    }
    
    .full-page .card-header {
      width: 100%;
      justify-content: flex-start;
      gap: 20px;
      padding-bottom: 25px;
      margin-bottom: 0;
      border-bottom: 2px solid var(--border-subtle);
    }
    
    .full-page .google-g {
      width: 60px;
      height: 60px;
    }
    
    .full-page .header-title {
      font-size: 32px;
      font-weight: 800;
    }
    
    .full-page .stars {
      font-size: 24px;
      letter-spacing: 2px;
      margin-top: 4px;
    }
    
    .full-page .card-body {
      flex-grow: 1;
      width: 100%;
      padding: 40px 0;
      gap: 30px;
    }
    
    .full-page .qr-wrapper {
      padding: 15px;
      border-width: 2px;
      border-radius: 8px;
    }
    
    .full-page .qr-code-canvas {
      width: 320px;
      height: 320px;
    }
    
    .full-page .tagline {
      font-size: 22px;
      font-weight: 600;
      line-height: 1.5;
      max-width: 80%;
    }
    
    .full-page .write-in-line {
      display: none;
    }
    
    .full-page .card-footer {
      width: 100%;
      padding-top: 25px;
      margin-top: 0;
      border-top: 2px solid var(--border-subtle);
      font-size: 18px;
      font-weight: 500;
      gap: 8px;
    }
    
    .full-page .short-code-label {
      font-size: 16px;
      opacity: 0.3;
      margin-top: 4px;
    }

    /* Print Specific Overrides */
    @media print {
      @page {
        size: A4;
        margin: 0;
      }

      body {
        background: none;
        padding: 0;
      }

      .action-bar {
        display: none;
      }

      .print-container {
        gap: 0;
      }

      .print-page {
        border: none;
        margin: 0;
        page-break-after: always;
        break-after: page;
      }

      .qr-card {
        border: 1px dashed #b0b6c0;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      .full-page .qr-card {
        border: none;
      }

      .placeholder-card {
        border: none;
      }

      .placeholder-card,
      .placeholder-card * {
        visibility: hidden;
      }
    }
  </style>
</head>
<body>

  <!-- Top Action Bar -->
  <div class="action-bar no-print">
    <div>
      <h2>Print QR Code Sheet</h2>
      <div class="info-text">
        Batch: <strong>${batchName || (isFull ? 'Specific (Full A4)' : 'Specific')}</strong> &bull; Total: <strong>${urls.length} items</strong> (${isFull ? urls.length : Math.ceil(urls.length / 4)} A4 sheets)
      </div>
    </div>
    <div style="display: flex; gap: 8px;">
      <a href="/admin" class="btn btn-secondary">Back</a>
      <button onclick="window.print()" class="btn btn-primary">Print Now (A4)</button>
    </div>
  </div>

  <!-- Pages Container -->
  <div class="print-container">
    ${pagesHtml}
  </div>

  <!-- Dynamically Render QR Codes using CDN qrcode library -->
  <script src="https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js"></script>
  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const origin = window.location.origin;
      const canvases = document.querySelectorAll('.qr-code-canvas');

      canvases.forEach(canvas => {
        const path = canvas.getAttribute('data-url');
        const fullUrl = origin + '/' + path;
        const isFullPage = canvas.closest('.full-page') !== null;

        QRCode.toCanvas(canvas, fullUrl, {
          width: isFullPage ? 320 : 132,
          margin: 1,
          color: {
            dark: '#1c1f26',
            light: '#ffffff'
          }
        }, function (error) {
          if (error) console.error('Failed to generate QR Code:', error);
        });
      });
    });
  </script>
</body>
</html>`;
}