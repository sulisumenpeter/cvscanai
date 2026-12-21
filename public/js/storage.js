// LocalStorage Wrappers for CV Versions, Job Bookmarks, and Analysis History

const STORAGE_KEYS = {
  HISTORY: 'cvscan_history',
  BOOKMARKS: 'cvscan_bookmarks'
};

function getStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Storage error:", e);
    return [];
  }
}

function setStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Storage save error:", e);
  }
}

// --- Job Bookmarks ---
function toggleBookmark(jobId, jobName, url) {
  let bookmarks = getStorage(STORAGE_KEYS.BOOKMARKS);
  const exists = bookmarks.find(b => b.id === jobId);
  
  if (exists) {
    bookmarks = bookmarks.filter(b => b.id !== jobId);
    showToast('Removed ' + jobName + ' from bookmarks');
  } else {
    bookmarks.push({ id: jobId, name: jobName, url: url, date: new Date().toISOString() });
    showToast('Bookmarked ' + jobName);
  }
  setStorage(STORAGE_KEYS.BOOKMARKS, bookmarks);
  renderBookmarks();
}

function renderBookmarks() {
  const container = document.getElementById('bookmarks-list');
  if (!container) return;
  const bookmarks = getStorage(STORAGE_KEYS.BOOKMARKS);
  
  if (bookmarks.length === 0) {
    container.innerHTML = '<p class="text-sm text-gray-500 dark:text-gray-400">No bookmarked jobs yet.</p>';
    return;
  }
  
  container.replaceChildren();
  for (const b of bookmarks) {
    const row = document.createElement('div');
    row.className = 'flex justify-between p-4 mb-2';
    const link = document.createElement('a');
    link.textContent = b.name;
    if (/^https?:\/\//i.test(b.url)) link.href = b.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => toggleBookmark(b.id, b.name, b.url);
    row.append(link, remove);
    container.append(row);
  }
}

// --- Analysis History & CV Versions ---
function saveHistoryRecord(score, matchKw, missKw, summary) {
  const history = getStorage(STORAGE_KEYS.HISTORY);
  
  const record = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    score: score,
    matched: matchKw,
    missing: missKw,
    summary: summary,
  };
  
  // Keep only the last 10 records
  history.unshift(record);
  if (history.length > 10) history.pop();
  
  setStorage(STORAGE_KEYS.HISTORY, history);
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById('history-list');
  if (!container) return;
  const history = getStorage(STORAGE_KEYS.HISTORY);
  
  if (history.length === 0) {
    container.innerHTML = '<p class="text-sm text-gray-500 dark:text-gray-400">No analysis history found.</p>';
    return;
  }
  
  container.innerHTML = history.map(h => `
    <div class="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm mb-3">
      <div class="flex justify-between items-center mb-2">
        <span class="text-xs text-gray-400">${new Date(h.date).toLocaleString()}</span>
        <span class="font-bold text-indigo-600 dark:text-indigo-400">Score: ${escapeText(h.score)}</span>
      </div>
      <p class="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">${escapeText(h.summary)}</p>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderBookmarks();
  renderHistory();
});
