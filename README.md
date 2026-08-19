# GMaps Review URL Manager

A URL shortener and redirect manager built for managing Google Maps review links, powered by [Hono](https://hono.dev/) and deployed on [Cloudflare Workers](https://workers.cloudflare.com/) with [D1 Database](https://developers.cloudflare.com/d1/).

![Dashboard](dashboard.png)


## Features

- **Short Link Generation**: Create shortened URLs that redirect to Google Maps reviews.
- **Admin Dashboard**: Manage links, view statistics, and add new redirection targets.
- **Print Layout**: Easily print generated QR codes or short links.
- **D1 Database Backend**: Fully serverless relational database storage on Cloudflare.

## Tech Stack

- **Framework**: Hono
- **Runtime**: Cloudflare Workers
- **Database**: Cloudflare D1
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js (v18+)
- Wrangler CLI (`npm install -g wrangler`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Build the project:
   ```bash
   npm run build
   ```

4. Deploy to Cloudflare Workers:
   ```bash
   npm run deploy
   ```
