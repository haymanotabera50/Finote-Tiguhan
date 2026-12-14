import { Request } from 'express';
import { isConnectedToMongoDB } from './db.js';
import { AccessLog, AccessAction } from './models/AccessLog.js';
import { readLocalStore, writeLocalStore } from './localStore.js';

const MAX_LOCAL_LOGS = 1000;

export interface RecordAccessInput {
  req: Request;
  action: AccessAction;
  path?: string;
  sessionId?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  departmentId?: string;
  language?: string;
  referrer?: string;
}

export function extractClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  let ip = '';
  if (typeof fwd === 'string' && fwd.trim()) {
    ip = fwd.split(',')[0].trim();
  } else if (Array.isArray(fwd) && fwd.length > 0) {
    ip = String(fwd[0]).trim();
  } else {
    ip = req.ip || req.socket?.remoteAddress || 'unknown';
  }
  return ip.replace(/^::ffff:/, '');
}

export function parseUserAgent(uaRaw: string): {
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  browser: string;
  os: string;
} {
  const ua = uaRaw || '';
  const lower = ua.toLowerCase();

  let deviceType: 'Mobile' | 'Tablet' | 'Desktop' = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    deviceType = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua)) {
    deviceType = 'Mobile';
  }

  let browser = 'Other';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';
  else if (lower.includes('curl')) browser = 'cURL';

  let os = 'Other';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('ios')) os = 'iOS';
  else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('linux')) os = 'Linux';

  return { deviceType, browser, os };
}

export async function recordAccessEvent(input: RecordAccessInput): Promise<Record<string, unknown> | null> {
  try {
    const ua = String(input.req.headers['user-agent'] || '');
    const { deviceType, browser, os } = parseUserAgent(ua);
    const ipAddress = extractClientIp(input.req);
    const sessionId =
      input.sessionId ||
      String(input.req.headers['x-visitor-id'] || '') ||
      `ip-${ipAddress}`;

    const entry = {
      sessionId,
      action: input.action,
      path: input.path || '/',
      userId: input.userId || undefined,
      userName: input.userName || undefined,
      userEmail: input.userEmail ? input.userEmail.toLowerCase().trim() : undefined,
      userRole: input.userRole || 'guest',
      departmentId: input.departmentId || undefined,
      ipAddress,
      deviceType,
      browser,
      os,
      userAgent: ua.slice(0, 300),
      language: input.language || 'am',
      referrer: input.referrer ? String(input.referrer).slice(0, 200) : '',
      createdAt: new Date().toISOString()
    };

    if (isConnectedToMongoDB) {
      const created = await AccessLog.create({
        ...entry,
        createdAt: new Date()
      });
      return created.toObject() as unknown as Record<string, unknown>;
    }

    const store = readLocalStore();
    if (!Array.isArray(store.accessLogs)) {
      store.accessLogs = [];
    }
    const localEntry = { id: `acc-${Date.now()}-${Math.floor(Math.random() * 1000)}`, ...entry };
    store.accessLogs.unshift(localEntry);
    if (store.accessLogs.length > MAX_LOCAL_LOGS) {
      store.accessLogs = store.accessLogs.slice(0, MAX_LOCAL_LOGS);
    }
    writeLocalStore(store);
    return localEntry;
  } catch (err) {
    console.error('[AccessTracker] Failed to record access log:', err);
    return null;
  }
}

export function buildAccessSummary(logs: Array<Record<string, unknown>>) {
  const todayStr = new Date().toISOString().split('T')[0];
  const uniqueSessions = new Set<string>();
  const pathCounts: Record<string, number> = {};
  const browserCounts: Record<string, number> = {};

  let todayVisits = 0;
  let signedInEvents = 0;
  let guestEvents = 0;
  let failedLogins = 0;
  let mobileCount = 0;
  let desktopCount = 0;

  for (const log of logs) {
    const sid = String(log.sessionId || '');
    if (sid) uniqueSessions.add(sid);

    const created = String(log.createdAt || '');
    if (created.startsWith(todayStr)) todayVisits++;

    const role = String(log.userRole || 'guest');
    if (role === 'guest') guestEvents++;
    else signedInEvents++;

    if (log.action === 'login_failed') failedLogins++;

    if (log.deviceType === 'Mobile' || log.deviceType === 'Tablet') mobileCount++;
    else desktopCount++;

    const p = String(log.path || '/');
    pathCounts[p] = (pathCounts[p] || 0) + 1;

    const b = String(log.browser || 'Other');
    browserCounts[b] = (browserCounts[b] || 0) + 1;
  }

  const topPaths = Object.entries(pathCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([path, count]) => ({ path, count }));

  const topBrowsers = Object.entries(browserCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([browser, count]) => ({ browser, count }));

  return {
    totalVisits: logs.length,
    todayVisits,
    uniqueVisitors: uniqueSessions.size,
    signedInEvents,
    guestEvents,
    failedLogins,
    mobileCount,
    desktopCount,
    topPaths,
    topBrowsers
  };
}
