#!/usr/bin/env node
// Zero-dependency YouTube Data API v3 CLI for Blocky Studio (Node 22+).
// Credentials live OUTSIDE the repo in ~/.config/blockyland-youtube/ (override with YOUTUBE_CONFIG_DIR).
//
// Commands:
//   node scripts/youtube.mjs auth
//   node scripts/youtube.mjs whoami
//   node scripts/youtube.mjs playlist <playlistId>
//   node scripts/youtube.mjs video <videoId>
//   node scripts/youtube.mjs update-video <videoId> [--title "..."] [--description-file path] [--privacy public|unlisted|private]
//   node scripts/youtube.mjs reorder-playlist <playlistId> <videoId1,videoId2,...>
//   node scripts/youtube.mjs upload --file path.mp4 --title "..." [--description-file path] [--privacy unlisted]
//                                   [--category 24] [--tags "a,b"] [--thumbnail path.jpg] [--playlist playlistId]
//                                   [--made-for-kids false]

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const CONFIG_DIR = process.env.YOUTUBE_CONFIG_DIR || path.join(os.homedir(), '.config', 'blockyland-youtube');
const CLIENT_SECRET_PATH = path.join(CONFIG_DIR, 'client_secret.json');
const TOKEN_PATH = path.join(CONFIG_DIR, 'token.json');
const API_BASE = 'https://www.googleapis.com/youtube/v3';
const UPLOAD_BASE = 'https://www.googleapis.com/upload/youtube/v3';
const SCOPES = ['https://www.googleapis.com/auth/youtube'];

function fail(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

function loadClientConfig() {
  if (!fs.existsSync(CLIENT_SECRET_PATH)) {
    fail(`Missing ${CLIENT_SECRET_PATH}. Download your Desktop OAuth client JSON there first.`);
  }
  const raw = JSON.parse(fs.readFileSync(CLIENT_SECRET_PATH, 'utf8'));
  const cfg = raw.installed || raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    fail(`Unexpected OAuth JSON shape in ${CLIENT_SECRET_PATH} (expected "installed" or "web").`);
  }
  return cfg;
}

function saveToken(token) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2), 'utf8');
}

function loadToken() {
  if (!fs.existsSync(TOKEN_PATH)) {
    fail(`Not authenticated yet. Run: node scripts/youtube.mjs auth`);
  }
  return JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
}

function openBrowser(url) {
  if (process.platform === 'win32') {
    // Pass URL via cmd start with empty window title so & in query params is preserved safely.
    spawn('powershell.exe', ['-NoProfile', '-Command', `Start-Process '${url.replace(/'/g, "''")}'`], {
      detached: true,
      stdio: 'ignore',
    }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

async function exchangeToken(params) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  const text = await res.text();
  if (!res.ok) fail(`Token exchange failed (${res.status}): ${text}`);
  return JSON.parse(text);
}

async function getAccessToken() {
  const cfg = loadClientConfig();
  const tok = loadToken();
  if (tok.access_token && tok.expiry_date && Date.now() < tok.expiry_date - 60_000) {
    return tok.access_token;
  }
  if (!tok.refresh_token) {
    fail('Stored token has no refresh_token. Re-run: node scripts/youtube.mjs auth');
  }
  const refreshed = await exchangeToken({
    client_id: cfg.client_id,
    client_secret: cfg.client_secret,
    refresh_token: tok.refresh_token,
    grant_type: 'refresh_token',
  });
  const updated = {
    ...tok,
    access_token: refreshed.access_token,
    expires_in: refreshed.expires_in,
    expiry_date: Date.now() + (refreshed.expires_in ?? 3600) * 1000,
    scope: refreshed.scope ?? tok.scope,
    token_type: refreshed.token_type ?? tok.token_type,
  };
  saveToken(updated);
  return updated.access_token;
}

async function apiFetch(url, options = {}) {
  const token = await getAccessToken();
  const headers = { Authorization: `Bearer ${token}`, ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  if (!res.ok) fail(`YouTube API error (${res.status}) on ${url.split('?')[0]}: ${text}`);
  return text ? JSON.parse(text) : {};
}

function parseFlags(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

async function cmdAuth() {
  const cfg = loadClientConfig();
  const state = crypto.randomBytes(24).toString('hex');

  let port = 0;
  let timer = null;
  let settled = false;
  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (settled) {
        res.writeHead(204);
        res.end();
        return;
      }
      const u = new URL(req.url, `http://127.0.0.1:${port}`);
      if (u.pathname !== '/') {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const err = u.searchParams.get('error');
      const gotState = u.searchParams.get('state');
      const gotCode = u.searchParams.get('code');
      if (err) {
        settled = true;
        clearTimeout(timer);
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<h1>Authorization failed</h1><p>${err}</p>`);
        server.close();
        reject(new Error(`OAuth error: ${err}`));
        return;
      }
      if (gotState !== state || !gotCode) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end('Invalid state or missing code');
        return;
      }
      settled = true;
      clearTimeout(timer);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end('<h1>Blockyland YouTube API authorized</h1><p>You can close this tab and return to the terminal.</p>');
      server.close();
      resolve(gotCode);
    });

    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      const redirectUri = `http://127.0.0.1:${port}`;
      cmdAuth._redirectUri = redirectUri;
      const authUrl = new URL(cfg.auth_uri || 'https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.set('client_id', cfg.client_id);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', SCOPES.join(' '));
      authUrl.searchParams.set('access_type', 'offline');
      authUrl.searchParams.set('prompt', 'consent');
      authUrl.searchParams.set('state', state);

      console.log('Opening browser for YouTube OAuth consent...');
      console.log(`If it does not open automatically, visit:\n${authUrl.toString()}\n`);
      console.log(`Waiting for callback on ${redirectUri} ...`);
      openBrowser(authUrl.toString());
    });

    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      server.close();
      reject(new Error('Timed out after 5 minutes waiting for OAuth callback.'));
    }, 300_000);
    timer.unref();
  });

  const tok = await exchangeToken({
    code,
    client_id: cfg.client_id,
    client_secret: cfg.client_secret,
    redirect_uri: cmdAuth._redirectUri,
    grant_type: 'authorization_code',
  });

  saveToken({
    access_token: tok.access_token,
    refresh_token: tok.refresh_token,
    expires_in: tok.expires_in,
    expiry_date: Date.now() + (tok.expires_in ?? 3600) * 1000,
    scope: tok.scope,
    token_type: tok.token_type,
  });
  console.log(`Saved OAuth token to ${TOKEN_PATH} (has refresh_token: ${Boolean(tok.refresh_token)})\n`);
  await cmdWhoami();
}

async function cmdWhoami() {
  const data = await apiFetch(`${API_BASE}/channels?part=snippet,statistics,contentDetails&mine=true`);
  const items = data.items || [];
  if (!items.length) {
    console.log('Authenticated, but no YouTube channel was returned for this account.');
    return;
  }
  for (const ch of items) {
    console.log(JSON.stringify({
      id: ch.id,
      title: ch.snippet?.title,
      customUrl: ch.snippet?.customUrl,
      subscribers: ch.statistics?.subscriberCount,
      videos: ch.statistics?.videoCount,
      views: ch.statistics?.viewCount,
    }, null, 2));
  }
}

async function listPlaylistItems(playlistId) {
  const items = [];
  let pageToken = '';
  do {
    const u = `${API_BASE}/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const data = await apiFetch(u);
    items.push(...(data.items || []));
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return items;
}

async function cmdPlaylist(playlistId) {
  if (!playlistId) fail('Usage: playlist <playlistId>');
  const items = await listPlaylistItems(playlistId);
  for (const it of items) {
    console.log(`${it.snippet.position}: ${it.contentDetails.videoId} | item=${it.id} | ${it.snippet.title}`);
  }
}

async function cmdVideo(videoId) {
  if (!videoId) fail('Usage: video <videoId>');
  const data = await apiFetch(`${API_BASE}/videos?part=snippet,status,statistics,contentDetails&id=${encodeURIComponent(videoId)}`);
  const v = data.items?.[0];
  if (!v) fail(`Video not found: ${videoId}`);
  console.log(JSON.stringify({
    id: v.id,
    title: v.snippet?.title,
    privacyStatus: v.status?.privacyStatus,
    duration: v.contentDetails?.duration,
    views: v.statistics?.viewCount,
    categoryId: v.snippet?.categoryId,
    description: v.snippet?.description,
  }, null, 2));
}

async function cmdUpdateVideo(videoId, flags) {
  if (!videoId) fail('Usage: update-video <videoId> [--title ...] [--description-file path] [--privacy public|unlisted|private]');
  const data = await apiFetch(`${API_BASE}/videos?part=snippet,status&id=${encodeURIComponent(videoId)}`);
  const v = data.items?.[0];
  if (!v) fail(`Video not found: ${videoId}`);

  const parts = [];
  const body = { id: videoId };
  if (flags.title !== undefined || flags['description-file']) {
    const snippet = {
      title: flags.title !== undefined ? String(flags.title) : v.snippet.title,
      description: flags['description-file']
        ? fs.readFileSync(String(flags['description-file']), 'utf8')
        : v.snippet.description,
      categoryId: v.snippet.categoryId,
    };
    if (v.snippet.tags) snippet.tags = v.snippet.tags;
    if (v.snippet.defaultLanguage) snippet.defaultLanguage = v.snippet.defaultLanguage;
    if (v.snippet.defaultAudioLanguage) snippet.defaultAudioLanguage = v.snippet.defaultAudioLanguage;
    body.snippet = snippet;
    parts.push('snippet');
  }
  if (flags.privacy) {
    body.status = {
      privacyStatus: String(flags.privacy),
      selfDeclaredMadeForKids: v.status.selfDeclaredMadeForKids,
    };
    parts.push('status');
  }
  if (!parts.length) fail('Nothing to update (pass --title, --description-file, or --privacy).');

  const updated = await apiFetch(`${API_BASE}/videos?part=${parts.join(',')}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log('Updated:', updated.id, '|', updated.snippet?.title ?? '', '|', updated.status?.privacyStatus ?? '');
}

async function cmdReorderPlaylist(playlistId, orderCsv) {
  if (!playlistId || !orderCsv) fail('Usage: reorder-playlist <playlistId> <videoId1,videoId2,...>');
  const desired = orderCsv.split(',').map(s => s.trim()).filter(Boolean);
  const items = await listPlaylistItems(playlistId);
  const byVideoId = new Map(items.map(it => [it.contentDetails.videoId, it]));
  for (const vid of desired) {
    if (!byVideoId.has(vid)) fail(`Video ${vid} not found in playlist ${playlistId}`);
  }
  for (let i = 0; i < desired.length; i++) {
    const it = byVideoId.get(desired[i]);
    await apiFetch(`${API_BASE}/playlistItems?part=snippet`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: it.id,
        snippet: {
          playlistId,
          position: i,
          resourceId: it.snippet.resourceId,
        },
      }),
    });
    console.log(`Moved ${desired[i]} -> position ${i} (${it.snippet.title})`);
  }
}

async function cmdUpload(flags) {
  const file = flags.file;
  const title = flags.title;
  if (!file || !title) fail('Usage: upload --file path.mp4 --title "..." [--description-file path] [--privacy unlisted] [--thumbnail path.jpg] [--playlist id]');
  if (!fs.existsSync(file)) fail(`Video file not found: ${file}`);

  const stat = fs.statSync(file);
  const description = flags['description-file'] ? fs.readFileSync(String(flags['description-file']), 'utf8') : '';
  const privacy = String(flags.privacy || 'unlisted');
  const categoryId = String(flags.category || '24'); // Entertainment
  const tags = flags.tags ? String(flags.tags).split(',').map(s => s.trim()).filter(Boolean) : [];
  const madeForKids = String(flags['made-for-kids'] ?? 'false').toLowerCase() === 'true';

  const token = await getAccessToken();
  const initRes = await fetch(`${UPLOAD_BASE}/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(stat.size),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify({
      snippet: { title: String(title), description, categoryId, tags },
      status: { privacyStatus: privacy, selfDeclaredMadeForKids: madeForKids },
    }),
  });
  if (!initRes.ok) fail(`Upload init failed (${initRes.status}): ${await initRes.text()}`);
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) fail('Missing resumable upload Location header.');

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Length': String(stat.size),
      'Content-Type': 'video/mp4',
    },
    body: fs.createReadStream(file),
    duplex: 'half',
  });
  const bodyText = await putRes.text();
  if (!putRes.ok) fail(`Upload failed (${putRes.status}): ${bodyText}`);
  const uploaded = JSON.parse(bodyText);
  console.log(`Uploaded: https://youtu.be/${uploaded.id} (privacy=${uploaded.status?.privacyStatus})`);

  if (flags.thumbnail) {
    const thumbPath = String(flags.thumbnail);
    if (!fs.existsSync(thumbPath)) fail(`Thumbnail not found: ${thumbPath}`);
    const mime = thumbPath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    const thumbBuf = fs.readFileSync(thumbPath);
    const tRes = await fetch(`${UPLOAD_BASE}/thumbnails/set?videoId=${encodeURIComponent(uploaded.id)}&uploadType=media`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await getAccessToken()}`, 'Content-Type': mime },
      body: thumbBuf,
    });
    if (!tRes.ok) console.warn(`Thumbnail warning (${tRes.status}): ${await tRes.text()}`);
    else console.log('Thumbnail attached.');
  }

  if (flags.playlist) {
    await apiFetch(`${API_BASE}/playlistItems?part=snippet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        snippet: {
          playlistId: String(flags.playlist),
          resourceId: { kind: 'youtube#video', videoId: uploaded.id },
        },
      }),
    });
    console.log(`Added to playlist ${flags.playlist}.`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const { positional, flags } = parseFlags(rest);

switch (cmd) {
  case 'auth': await cmdAuth(); break;
  case 'whoami': await cmdWhoami(); break;
  case 'playlist': await cmdPlaylist(positional[0]); break;
  case 'video': await cmdVideo(positional[0]); break;
  case 'update-video': await cmdUpdateVideo(positional[0], flags); break;
  case 'reorder-playlist': await cmdReorderPlaylist(positional[0], positional[1]); break;
  case 'upload': await cmdUpload(flags); break;
  default:
    console.log('Commands: auth | whoami | playlist <id> | video <id> | update-video <id> | reorder-playlist <id> <v1,v2,...> | upload');
    process.exit(cmd ? 1 : 0);
}
