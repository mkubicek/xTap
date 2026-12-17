const statusEl = document.getElementById('status');
const transportErrorEl = document.getElementById('transport-error');
const savedEl = document.getElementById('saved-count');
const pendingEl = document.getElementById('pending-count');
const droppedEl = document.getElementById('dropped-count');
const lastSaveEl = document.getElementById('last-save');
const toggleBtn = document.getElementById('toggle');
const outputDirInput = document.getElementById('output-dir');
const saveDirBtn = document.getElementById('save-dir');
const imageDownloadCheckbox = document.getElementById('image-download');
const videoSection = document.getElementById('video-section');
const videoLabel = document.getElementById('video-label');
const ytdlpHint = document.getElementById('ytdlp-hint');
const downloadBtn = document.getElementById('download-btn');

function render(state) {
  savedEl.textContent = state.saved.toLocaleString();
  pendingEl.textContent = state.pending.toLocaleString();
  droppedEl.textContent = state.dropped.toLocaleString();
  lastSaveEl.textContent = state.lastSavedAt
    ? 'Last saved ' + new Date(state.lastSavedAt).toLocaleString()
    : 'No writes confirmed this session';

  const warnings = [];
  if (!state.connected) warnings.push(state.transportError);
  else if (state.writeError) warnings.push('Write failed. Retrying. ' + state.writeError);
  if (state.parserWarnings.length) {
    warnings.push('Parser may be outdated for ' + state.parserWarnings.join(', '));
  }
  if (state.dropped) warnings.push('Some tweets were dropped this session.');
  transportErrorEl.textContent = warnings.join(' ');
  transportErrorEl.style.display = warnings.length ? '' : 'none';
  statusEl.className = warnings.length ? 'status disconnected' : 'status connected';
  statusEl.textContent = !state.captureEnabled ? 'Capture paused'
    : !state.connected ? 'Not connected'
    : warnings.length ? 'Capture needs attention'
    : state.pending ? 'Waiting for disk confirmation' : 'Capture enabled';

  if (state.captureEnabled) {
    toggleBtn.textContent = 'Pause';
    toggleBtn.className = 'capturing';
  } else {
    toggleBtn.textContent = 'Resume';
    toggleBtn.className = 'paused';
  }

  if (state.outputDir) {
    outputDirInput.value = state.outputDir;
  }

  imageDownloadCheckbox.checked = !!state.imageDownload;

  currentTransport = state.transport;
}

function refresh() {
  chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (response) => {
    if (response) {
      render(response);
      checkForVideo();
    }
  });
}

toggleBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'TOGGLE_CAPTURE' }, (response) => {
    if (response) refresh();
  });
});

imageDownloadCheckbox.addEventListener('change', () => {
  chrome.runtime.sendMessage({
    type: 'SET_IMAGE_DOWNLOAD',
    imageDownload: imageDownloadCheckbox.checked,
  });
});

saveDirBtn.addEventListener('click', () => {
  const dir = outputDirInput.value.trim();
  saveDirBtn.textContent = '...';
  saveDirBtn.disabled = true;
  chrome.runtime.sendMessage({ type: 'SET_OUTPUT_DIR', outputDir: dir }, (resp) => {
    saveDirBtn.disabled = false;
    if (resp?.error) {
      saveDirBtn.textContent = 'Error';
      saveDirBtn.classList.add('error');
      outputDirInput.title = resp.error;
    } else {
      saveDirBtn.textContent = 'Saved!';
      saveDirBtn.classList.remove('error');
      outputDirInput.title = '';
    }
    setTimeout(() => { saveDirBtn.textContent = 'Save'; }, 2000);
  });
});

// --- Video download (HTTP daemon only) ---

let pollTimer = null;
let currentTransport = null;
let videoChecked = false;

function checkForVideo() {
  // Video download requires the HTTP daemon
  if (currentTransport !== 'http') return;
  // Only check once per popup open
  if (videoChecked) return;
  videoChecked = true;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    const url = tabs[0].url || '';
    const match = url.match(/\/status\/(\d+)/);
    if (!match) return;
    const tweetId = match[1];

    chrome.runtime.sendMessage({ type: 'CHECK_VIDEO', tweetId }, (resp) => {
      if (!resp || !resp.hasVideo) return;

      // Show video section
      const typeLabel = resp.mediaType === 'animated_gif' ? 'GIF' : 'Video';
      let duration = '';
      if (resp.durationMs) {
        const totalSec = Math.round(resp.durationMs / 1000);
        duration = totalSec >= 60
          ? ` (${Math.floor(totalSec / 60)}m ${totalSec % 60}s)`
          : ` (${totalSec}s)`;
      }
      videoLabel.textContent = `${typeLabel} detected${duration}`;
      videoSection.style.display = '';

      // Resume polling if there's an active download for this tweet
      if (resp.activeDownloadId) {
        downloadBtn.textContent = 'Downloading...';
        downloadBtn.className = 'download-btn downloading';
        downloadBtn.disabled = true;
        pollDownload(resp.activeDownloadId);
        return;
      }

      // Check yt-dlp availability
      chrome.runtime.sendMessage({ type: 'CHECK_YTDLP' }, (ytResp) => {
        const hasYtdlp = ytResp && ytResp.ok && ytResp.available;
        if (hasYtdlp) {
          downloadBtn.textContent = 'Download Video';
        } else {
          ytdlpHint.style.display = '';
          downloadBtn.textContent = 'Download MP4';
        }

        downloadBtn.onclick = () => startDownload(tweetId, resp.tweetUrl, resp.directUrl, resp.postDate);
      });
    });
  });
}

function startDownload(tweetId, tweetUrl, directUrl, postDate) {
  downloadBtn.disabled = true;
  downloadBtn.textContent = 'Starting...';
  downloadBtn.className = 'download-btn downloading';

  chrome.runtime.sendMessage({
    type: 'DOWNLOAD_VIDEO',
    tweetId,
    tweetUrl,
    directUrl,
    postDate,
  }, (resp) => {
    if (!resp || !resp.ok) {
      showDownloadResult('error', resp?.error || 'Download failed');
      return;
    }
    pollDownload(resp.downloadId);
  });
}

function pollDownload(downloadId) {
  pollTimer = setInterval(() => {
    chrome.runtime.sendMessage({
      type: 'DOWNLOAD_STATUS',
      downloadId,
    }, (resp) => {
      if (!resp || !resp.ok) return;

      if (resp.status === 'downloading') {
        if (resp.progress != null) {
          downloadBtn.textContent = `Downloading... ${Math.round(resp.progress)}%`;
        } else {
          downloadBtn.textContent = 'Downloading...';
        }
      } else if (resp.status === 'done') {
        clearInterval(pollTimer);
        showDownloadResult('success', 'Download complete');
      } else if (resp.status === 'error') {
        clearInterval(pollTimer);
        showDownloadResult('error', resp.error || 'Download failed');
      } else if (resp.status === 'unknown') {
        // Daemon restarted and lost the download state — stop polling.
        clearInterval(pollTimer);
        showDownloadResult('error', 'Download state lost — try again');
      }
    });
  }, 500);
}

function showDownloadResult(type, message) {
  downloadBtn.textContent = message;
  downloadBtn.className = `download-btn ${type}`;
  downloadBtn.disabled = true;
  setTimeout(() => {
    downloadBtn.textContent = 'Download Video';
    downloadBtn.className = 'download-btn';
    downloadBtn.disabled = false;
  }, 3000);
}

document.getElementById('open-debug').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('debug.html') });
});

refresh();
setInterval(refresh, 2000);
