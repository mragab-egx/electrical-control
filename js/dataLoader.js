/**
 * Runtime Educational Data Loader v2
 * Zero educational data is hardcoded in JS.
 * Loads ./config.json at runtime, then fetches components.json, lessons.json,
 * circuits.json, pinouts.json, and electronics.json from Google Drive or ./data.
 */

const OVERRIDE_KEY = 'ec_sim_source_override_v2';
const CACHE_DATA_KEY = 'ec_sim_cached_dataset_v2';

export function extractDriveFolderId(urlOrId) {
  if (!urlOrId || typeof urlOrId !== 'string') return '';
  const trimmed = urlOrId.trim();
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParam) return idParam[1];
  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) return trimmed;
  return '';
}

export function getSavedSourceOverride() {
  try {
    const raw = localStorage.getItem(OVERRIDE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSourceOverride(override) {
  if (!override) {
    localStorage.removeItem(OVERRIDE_KEY);
    return;
  }
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify(override));
}

async function fetchJsonNoCache(url) {
  const sep = url.includes('?') ? '&' : '?';
  const res = await fetch(`${url}${sep}_t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (${url})`);
  }
  return res.json();
}

async function safeOptionalFetch(fn, fallbackObj) {
  try {
    return await fn();
  } catch {
    return fallbackObj;
  }
}

async function loadFromAppsScript(appsScriptUrl, folderId, files) {
  const base = appsScriptUrl.trim();
  const get = (name) =>
    fetchJsonNoCache(`${base}?folderId=${encodeURIComponent(folderId)}&file=${encodeURIComponent(name)}`);
  const [componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc] = await Promise.all([
    get(files.components),
    get(files.lessons),
    get(files.circuits),
    safeOptionalFetch(() => get(files.pinouts), { connectors: [] }),
    safeOptionalFetch(() => get(files.electronics), { resistorTypes: [], electronicParts: [], quickLookup: [] })
  ]);
  return { componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc };
}

async function loadFromGoogleDriveApi(folderId, apiKey, files) {
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime)&key=${encodeURIComponent(apiKey)}`;
  const listRes = await fetchJsonNoCache(listUrl);
  const byName = new Map((listRes.files || []).map((f) => [f.name.trim(), f.id]));

  const required = [files.components, files.lessons, files.circuits];
  for (const fname of required) {
    if (!byName.has(fname)) {
      throw new Error(`الملف ${fname} غير موجود في فولدر Google Drive`);
    }
  }

  const fetchDriveFile = (fileId) =>
    fetchJsonNoCache(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${encodeURIComponent(apiKey)}`);

  const [componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc] = await Promise.all([
    fetchDriveFile(byName.get(files.components)),
    fetchDriveFile(byName.get(files.lessons)),
    fetchDriveFile(byName.get(files.circuits)),
    byName.has(files.pinouts)
      ? fetchDriveFile(byName.get(files.pinouts))
      : safeOptionalFetch(() => fetchJsonNoCache(`./data/${files.pinouts}`), { connectors: [] }),
    byName.has(files.electronics)
      ? fetchDriveFile(byName.get(files.electronics))
      : safeOptionalFetch(() => fetchJsonNoCache(`./data/${files.electronics}`), { resistorTypes: [], electronicParts: [], quickLookup: [] })
  ]);

  return { componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc };
}

async function loadFromRelativeData(localDataPath, files) {
  const base = (localDataPath || './data').replace(/\/+$/, '');
  const [componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc] = await Promise.all([
    fetchJsonNoCache(`${base}/${files.components}`),
    fetchJsonNoCache(`${base}/${files.lessons}`),
    fetchJsonNoCache(`${base}/${files.circuits}`),
    safeOptionalFetch(() => fetchJsonNoCache(`${base}/${files.pinouts}`), { connectors: [] }),
    safeOptionalFetch(() => fetchJsonNoCache(`${base}/${files.electronics}`), { resistorTypes: [], electronicParts: [], quickLookup: [] })
  ]);
  return { componentsDoc, lessonsDoc, circuitsDoc, pinoutsDoc, electronicsDoc };
}

export async function loadAppDataset() {
  let config;
  try {
    config = await fetchJsonNoCache('./config.json');
  } catch {
    const res = await fetch('./config.json');
    config = await res.json();
  }

  const override = getSavedSourceOverride();
  const ds = {
    ...config.dataSource,
    ...(override || {})
  };
  const files = {
    components: 'components.json',
    lessons: 'lessons.json',
    circuits: 'circuits.json',
    pinouts: 'pinouts.json',
    electronics: 'electronics.json',
    ...(ds.files || {})
  };

  const folderId = extractDriveFolderId(ds.googleDriveFolderUrl);
  let sourceMode = 'local-json';
  let sourceLabel = 'JSON خارجي (./data)';
  let warning = '';
  let payload = null;

  try {
    if (ds.appsScriptUrl && folderId) {
      payload = await loadFromAppsScript(ds.appsScriptUrl, folderId, files);
      sourceMode = 'google-drive-script';
      sourceLabel = 'Google Drive (مباشر)';
    } else if (folderId && ds.googleDriveApiKey) {
      payload = await loadFromGoogleDriveApi(folderId, ds.googleDriveApiKey, files);
      sourceMode = 'google-drive-api';
      sourceLabel = 'Google Drive (مباشر)';
    } else if (folderId && !ds.googleDriveApiKey && !ds.appsScriptUrl) {
      warning = 'تم إدخال رابط فولدر Google Drive بدون API Key أو رابط Apps Script. تم التحميل مؤقتًا من ./data.';
      payload = await loadFromRelativeData(ds.localDataPath, files);
      sourceMode = 'local-fallback';
      sourceLabel = 'JSON محلي (بانتظار مفتاح Drive)';
    } else {
      payload = await loadFromRelativeData(ds.localDataPath, files);
      sourceMode = 'local-json';
      sourceLabel = 'Drive غير مربوط (./data)';
      warning = 'ضع رابط فولدر Google Drive العام في config.json (أو في الخانات أدناه) للتحميل المباشر من درايف بدل ملفات ./data الاحتياطية.';
    }

    const result = {
      config,
      effectiveSource: ds,
      folderId,
      sourceMode,
      sourceLabel,
      warning,
      offline: false,
      loadedAt: new Date().toISOString(),
      components: payload.componentsDoc.components || [],
      lessons: payload.lessonsDoc.lessons || [],
      circuits: payload.circuitsDoc.circuits || [],
      faultScenarios: payload.circuitsDoc.faultScenarios || [],
      connectors: payload.pinoutsDoc?.connectors || [],
      electronics: payload.electronicsDoc || { resistorTypes: [], electronicParts: [], quickLookup: [] }
    };

    try {
      localStorage.setItem(CACHE_DATA_KEY, JSON.stringify(result));
    } catch {
      // Ignore storage quota errors
    }

    return result;
  } catch (err) {
    if (sourceMode !== 'local-json') {
      try {
        const fallback = await loadFromRelativeData(ds.localDataPath, files);
        return {
          config,
          effectiveSource: ds,
          folderId,
          sourceMode: 'local-fallback',
          sourceLabel: 'JSON احتياطي (تعذّر Drive)',
          warning: `تعذّر الاتصال بـ Google Drive: ${err.message}`,
          offline: false,
          loadedAt: new Date().toISOString(),
          components: fallback.componentsDoc.components || [],
          lessons: fallback.lessonsDoc.lessons || [],
          circuits: fallback.circuitsDoc.circuits || [],
          faultScenarios: fallback.circuitsDoc.faultScenarios || [],
          connectors: fallback.pinoutsDoc?.connectors || [],
          electronics: fallback.electronicsDoc || { resistorTypes: [], electronicParts: [], quickLookup: [] }
        };
      } catch {
        // Continue to offline cache
      }
    }

    try {
      const cachedRaw = localStorage.getItem(CACHE_DATA_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        return {
          ...cached,
          offline: true,
          sourceMode: 'offline-cache',
          sourceLabel: 'وضع أوفلاين (نسخة محفوظة)',
          warning: 'أنت تعمل حاليًا بدون إنترنت — يتم عرض آخر نسخة محفوظة من البيانات.'
        };
      }
    } catch {
      // Nothing cached
    }

    throw err;
  }
}
