export function renderUnlinkedPage(code: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Link Unassigned - Go URL Manager</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      background-color: #f8fafc;
      color: #0f172a;
      font-family: 'Inter', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      margin: 0;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 40px;
      max-width: 440px;
      width: 100%;
      text-align: center;
      box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.06);
    }
    .badge-icon {
      width: 56px;
      height: 56px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
      color: #b45309;
      font-size: 24px;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 8px;
    }
    p {
      font-size: 14px;
      color: #475569;
      line-height: 1.5;
      margin-bottom: 24px;
    }
    .code-box {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      padding: 8px 14px;
      border-radius: 8px;
      font-family: monospace;
      font-weight: 700;
      color: #4f46e5;
      display: inline-block;
      margin-bottom: 20px;
    }
    .admin-link {
      font-size: 12px;
      color: #94a3b8;
      text-decoration: none;
    }
    .admin-link:hover {
      text-decoration: underline;
      color: #4f46e5;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge-icon">📍</div>
    <h1>Google Review Link Not Registered</h1>
    <div class="code-box">/r/${code}</div>
    <p>This short code is active but has not been linked to a Google Maps Review location. Please contact your administrator to assign a Place ID.</p>
    <div>
      <a href="/admin" class="admin-link">Go to Admin Management Dashboard &rarr;</a>
    </div>
  </div>
</body>
</html>`;
}
