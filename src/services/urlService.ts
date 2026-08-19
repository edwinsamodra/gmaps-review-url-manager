import { ShortURL, KPIStats, AddRequest, LinkRequest } from '../types';
import { formatGoogleReviewUrl } from '../utils/placeid';

async function initTable(db: D1Database) {
  // Create the database table if it doesn't exist
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS urls (
      id TEXT PRIMARY KEY,
      shortCode TEXT UNIQUE,
      title TEXT,
      destinationUrl TEXT,
      placeId TEXT,
      status TEXT,
      batchName TEXT,
      clicks INTEGER,
      createdAt TEXT,
      updatedAt TEXT
    )
  `).run();
}

export const urlService = {
  /**
   * Get all URL mappings
   */
  async getAll(db: D1Database): Promise<ShortURL[]> {
    await initTable(db);
    const { results } = await db.prepare("SELECT * FROM urls ORDER BY createdAt DESC").all<ShortURL>();
    return results || [];
  },

  /**
   * Get URL by ID
   */
  async getById(db: D1Database, id: string): Promise<ShortURL | undefined> {
    await initTable(db);
    const result = await db.prepare("SELECT * FROM urls WHERE id = ?").bind(id).first<ShortURL>();
    return result || undefined;
  },

  /**
   * Get URL mapping by Short Code
   */
  async getByShortCode(db: D1Database, code: string): Promise<ShortURL | undefined> {
    await initTable(db);
    const cleanCode = code.trim().toLowerCase();
    const result = await db.prepare("SELECT * FROM urls WHERE LOWER(shortCode) = ?").bind(cleanCode).first<ShortURL>();
    return result || undefined;
  },

  /**
   * Calculate executive dashboard KPI metrics
   */
  async getKPIs(db: D1Database): Promise<KPIStats> {
    await initTable(db);
    const totalShortUrls = await db.prepare("SELECT COUNT(*) as count FROM urls").first<number>("count") || 0;
    const linkedUrls = await db.prepare("SELECT COUNT(*) as count FROM urls WHERE status = 'linked'").first<number>("count") || 0;
    const unlinkedStock = await db.prepare("SELECT COUNT(*) as count FROM urls WHERE status = 'unlinked'").first<number>("count") || 0;
    const totalClicks = await db.prepare("SELECT SUM(clicks) as sum FROM urls").first<number>("sum") || 0;

    return {
      totalShortUrls,
      linkedUrls,
      unlinkedStock,
      totalClicks,
    };
  },

  /**
   * Add a new Short URL slot
   */
  async addShortUrl(db: D1Database, req: AddRequest): Promise<ShortURL> {
    await initTable(db);
    const cleanCode = req.shortCode.trim().toLowerCase().replace(/\s+/g, '-');
    const existing = await this.getByShortCode(db, cleanCode);
    if (existing) {
      throw new Error(`Short code '${cleanCode}' already exists.`);
    }

    let status: 'linked' | 'unlinked' = 'unlinked';
    let dest = '';
    let pid = '';

    if (req.placeId) {
      const parsed = formatGoogleReviewUrl(req.placeId);
      if (parsed.isValid) {
        dest = parsed.destinationUrl;
        pid = parsed.placeId;
        status = 'linked';
      }
    }

    const now = new Date().toISOString();
    const newEntry: ShortURL = {
      id: `url_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      shortCode: cleanCode,
      title: req.title || `Short Code ${cleanCode}`,
      destinationUrl: dest,
      placeId: pid,
      status,
      batchName: req.batchName || 'Manual Register',
      clicks: 0,
      createdAt: now,
      updatedAt: now,
    };

    await db.prepare(`
      INSERT INTO urls 
      (id, shortCode, title, destinationUrl, placeId, status, batchName, clicks, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      newEntry.id,
      newEntry.shortCode,
      newEntry.title,
      newEntry.destinationUrl,
      newEntry.placeId,
      newEntry.status,
      newEntry.batchName,
      newEntry.clicks,
      newEntry.createdAt,
      newEntry.updatedAt
    ).run();

    return newEntry;
  },

  /**
   * Batch add new unlinked Short URL slots
   */
  async batchAddShortUrls(db: D1Database, count: number, prefix: string, batchName?: string): Promise<ShortURL[]> {
    await initTable(db);
    const cleanPrefix = (prefix || 'qr-').trim().toLowerCase().replace(/\s+/g, '-');

    let maxNum = 0;
    let maxDigitsLength = 3;

    const { results } = await db.prepare(`SELECT shortCode FROM urls WHERE shortCode LIKE ?`).bind(`${cleanPrefix}%`).all<{ shortCode: string }>();
    
    const escapedPrefix = cleanPrefix.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`^${escapedPrefix}(\\d+)$`, 'i');

    if (results) {
      for (const row of results) {
        const match = row.shortCode.match(regex);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) {
            maxNum = num;
          }
          if (match[1].length > maxDigitsLength) {
            maxDigitsLength = match[1].length;
          }
        }
      }
    }

    const created: ShortURL[] = [];
    const now = new Date().toISOString();
    const finalBatchName = batchName?.trim() || `Physical Batch ${now.split('T')[0]}`;
    
    const stmt = db.prepare(`
      INSERT INTO urls 
      (id, shortCode, title, destinationUrl, placeId, status, batchName, clicks, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const statements: D1PreparedStatement[] = [];

    for (let i = 0; i < count; i++) {
      const nextNum = maxNum + 1 + i;
      const codeSuffix = String(nextNum).padStart(maxDigitsLength, '0');
      const shortCode = `${cleanPrefix}${codeSuffix}`;
      const title = `Physical QR Tag #${codeSuffix} (Unassigned)`;

      const newEntry: ShortURL = {
        id: `url_${Date.now()}_${Math.random().toString(36).substring(2, 7)}_${i}`,
        shortCode,
        title,
        destinationUrl: '',
        placeId: '',
        status: 'unlinked',
        batchName: finalBatchName,
        clicks: 0,
        createdAt: now,
        updatedAt: now,
      };

      statements.push(
        stmt.bind(
          newEntry.id,
          newEntry.shortCode,
          newEntry.title,
          newEntry.destinationUrl,
          newEntry.placeId,
          newEntry.status,
          newEntry.batchName,
          newEntry.clicks,
          newEntry.createdAt,
          newEntry.updatedAt
        )
      );
      created.push(newEntry);
    }

    if (statements.length > 0) {
      await db.batch(statements);
    }

    return created;
  },

  /**
   * Register / Link a destination URL & Place ID to an existing short URL code
   */
  async linkDestinationUrl(db: D1Database, req: LinkRequest): Promise<ShortURL> {
    const item = await this.getById(db, req.id);
    if (!item) {
      throw new Error(`Short URL entry not found.`);
    }

    const rawInput = req.placeId || req.destinationUrl || '';
    const parsed = formatGoogleReviewUrl(rawInput);
    if (!parsed.isValid || !parsed.destinationUrl) {
      throw new Error(`Invalid Place ID or destination URL provided.`);
    }

    item.destinationUrl = parsed.destinationUrl;
    item.placeId = parsed.placeId;
    if (req.title) {
      item.title = req.title;
    }
    item.status = 'linked';
    item.updatedAt = new Date().toISOString();

    await db.prepare(`
      UPDATE urls 
      SET destinationUrl = ?, placeId = ?, title = ?, status = ?, updatedAt = ?
      WHERE id = ?
    `).bind(
      item.destinationUrl,
      item.placeId,
      item.title,
      item.status,
      item.updatedAt,
      item.id
    ).run();

    return item;
  },

  /**
   * Unlink / Unregister destination URL from a short URL code
   */
  async unlinkDestinationUrl(db: D1Database, id: string): Promise<ShortURL> {
    const item = await this.getById(db, id);
    if (!item) {
      throw new Error(`Short URL entry not found.`);
    }

    item.destinationUrl = '';
    item.placeId = '';
    item.status = 'unlinked';
    item.updatedAt = new Date().toISOString();

    await db.prepare(`
      UPDATE urls 
      SET destinationUrl = ?, placeId = ?, status = ?, updatedAt = ?
      WHERE id = ?
    `).bind(
      item.destinationUrl,
      item.placeId,
      item.status,
      item.updatedAt,
      item.id
    ).run();

    return item;
  },

  /**
   * Delete short URL slot completely
   */
  async deleteShortUrl(db: D1Database, id: string): Promise<boolean> {
    await initTable(db);
    const result = await db.prepare("DELETE FROM urls WHERE id = ?").bind(id).run();
    return (result.meta?.changes ?? 0) > 0;
  },

  /**
   * Record scan / click hit
   */
  async recordClick(db: D1Database, code: string): Promise<ShortURL | undefined> {
    const item = await this.getByShortCode(db, code);
    if (item) {
      item.clicks = (item.clicks || 0) + 1;
      item.updatedAt = new Date().toISOString();

      await db.prepare(`
        UPDATE urls 
        SET clicks = ?, updatedAt = ?
        WHERE id = ?
      `).bind(item.clicks, item.updatedAt, item.id).run();
    }
    return item;
  },
};
