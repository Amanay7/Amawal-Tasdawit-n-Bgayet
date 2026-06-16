let appData = [];
let currentHadithId = null;

document.addEventListener('deviceready', onDeviceReady, false);

// Fallback for browser testing
if (!window.cordova) {
    window.addEventListener('DOMContentLoaded', onDeviceReady);
}

function onDeviceReady() {
    loadData();
    setupEventListeners();
    loadBookmarks();
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        appData = await response.json();
        renderList();
    } catch (e) {
        console.error("Failed to load data.json", e);
        document.getElementById('hadith-list').innerHTML = '<li>Error loading data.</li>';
    }
}

function renderList() {
    const listEl = document.getElementById('hadith-list');
    listEl.innerHTML = '';

    appData.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<h3>${item.title}</h3>`;
        li.addEventListener('click', () => openHadith(item.id));
        listEl.appendChild(li);
    });
}

function openHadith(id) {
    const item = appData.find(h => h.id === id);
    if (!item) return;

    currentHadithId = id;

    // Update UI
    document.getElementById('detail-title').innerText = item.title;
    document.getElementById('hadith-text').innerHTML = item.text;
    document.getElementById('hadith-explanation').innerHTML = item.explanation;

    // Restore highlights if any
    restoreHighlights(id);

    // Update bookmark UI
    updateBookmarkButton();

    // Toggle Views
    document.getElementById('list-view').classList.add('hidden');
    document.getElementById('detail-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.remove('hidden');
    document.getElementById('controls').classList.remove('hidden');

    // Reset Audio (if any playing)
    stopAudio();
}

function closeHadith() {
    stopAudio();
    currentHadithId = null;

    // Toggle Views
    document.getElementById('detail-view').classList.add('hidden');
    document.getElementById('list-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    document.getElementById('controls').classList.add('hidden');

    loadBookmarks(); // refresh bookmarks on main screen
}

function setupEventListeners() {
    document.getElementById('back-btn').addEventListener('click', closeHadith);

    // Audio controls
    document.getElementById('play-audio').addEventListener('click', playAudio);
    document.getElementById('pause-audio').addEventListener('click', pauseAudio);
    document.getElementById('stop-audio').addEventListener('click', stopAudio);

    // Zoom controls
    document.getElementById('zoom-in').addEventListener('click', () => adjustZoom(1));
    document.getElementById('zoom-out').addEventListener('click', () => adjustZoom(-1));

    // Bookmark control
    document.getElementById('bookmark-btn').addEventListener('click', toggleBookmark);

    // Highlighting
    document.addEventListener('selectionchange', handleSelectionChange);
    document.getElementById('btn-highlight').addEventListener('click', applyHighlight);
    document.getElementById('btn-remove-highlight').addEventListener('click', removeHighlight);
}

// --- Audio Logic ---
let mediaTimer = null;
let myMedia = null;

function getAudioPath(path) {
    if (window.cordova) {
        // In Android, files in www are accessed this way
        return cordova.file.applicationDirectory + 'www/' + path;
    }
    return path; // Browser fallback
}

function playAudio() {
    if (!currentHadithId) return;

    const item = appData.find(h => h.id === currentHadithId);
    if (!item) return;

    if (myMedia === null) {
        const src = getAudioPath(item.audio_path);

        if (window.cordova && window.Media) {
            myMedia = new Media(src,
                () => { console.log("playAudio():Audio Success"); updateAudioStatus("تم الانتهاء"); },
                (err) => { console.error("playAudio():Audio Error", err); updateAudioStatus("خطأ في التشغيل"); }
            );
        } else {
            // Browser fallback using HTML5 Audio
            myMedia = new Audio(src);
            myMedia.onended = () => updateAudioStatus("تم الانتهاء");
            myMedia.onerror = () => updateAudioStatus("خطأ في التشغيل");
        }
    }

    myMedia.play();
    updateAudioStatus("جاري التشغيل...");
}

function pauseAudio() {
    if (myMedia) {
        myMedia.pause();
        updateAudioStatus("متوقف مؤقتاً");
    }
}

function stopAudio() {
    if (myMedia) {
        if (window.cordova && window.Media) {
            myMedia.stop();
            myMedia.release();
        } else {
            myMedia.pause();
            myMedia.currentTime = 0;
        }
        myMedia = null;
        updateAudioStatus("");
    }
}

function updateAudioStatus(msg) {
    document.getElementById('audio-status').innerText = msg;
}

// --- Zoom Logic ---
let currentZoomLevel = 18; // base font size in px
function adjustZoom(step) {
    const newSize = currentZoomLevel + (step * 2);
    if (newSize >= 14 && newSize <= 40) {
        currentZoomLevel = newSize;
        document.body.style.fontSize = currentZoomLevel + 'px';
    }
}

// --- Bookmark Logic ---
function getBookmarks() {
    return JSON.parse(localStorage.getItem('arbaeen_bookmarks') || '[]');
}

function saveBookmarks(bookmarks) {
    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
}

function loadBookmarks() {
    const bookmarks = getBookmarks();
    const listEl = document.getElementById('bookmarks-list');
    listEl.innerHTML = '';

    if (bookmarks.length === 0) {
        listEl.innerHTML = '<li>لا توجد علامات محفوظة.</li>';
        return;
    }

    bookmarks.forEach(id => {
        const item = appData.find(h => h.id === id);
        if (item) {
            const li = document.createElement('li');
            li.innerHTML = `<h3>${item.title}</h3>`;
            li.addEventListener('click', () => openHadith(item.id));
            listEl.appendChild(li);
        }
    });
}

function toggleBookmark() {
    if (!currentHadithId) return;

    let bookmarks = getBookmarks();
    const idx = bookmarks.indexOf(currentHadithId);

    if (idx > -1) {
        bookmarks.splice(idx, 1);
        alert('تم إزالة العلامة');
    } else {
        bookmarks.push(currentHadithId);
        alert('تم حفظ العلامة');
    }

    saveBookmarks(bookmarks);
    updateBookmarkButton();
}

function updateBookmarkButton() {
    if (!currentHadithId) return;
    const btn = document.getElementById('bookmark-btn');
    const bookmarks = getBookmarks();
    if (bookmarks.includes(currentHadithId)) {
        btn.style.color = 'var(--accent-color)';
    } else {
        btn.style.color = 'white';
    }
}

// --- Highlight Logic ---
let savedSelection = null;

function getHighlights() {
    return JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}');
}

function saveHighlights(highlights) {
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
}

function handleSelectionChange() {
    if (!currentHadithId) return;

    const selection = window.getSelection();
    const tooltip = document.getElementById('highlight-tooltip');

    if (!selection.isCollapsed && selection.rangeCount > 0) {
        // Find if selection is inside a selectable text area
        let node = selection.anchorNode;
        let isSelectable = false;
        while (node && node !== document.body) {
            if (node.classList && node.classList.contains('selectable-text')) {
                isSelectable = true;
                break;
            }
            node = node.parentNode;
        }

        if (isSelectable) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            tooltip.style.left = `${rect.left + window.scrollX}px`;
            tooltip.style.top = `${rect.top + window.scrollY - tooltip.offsetHeight - 5}px`;
            tooltip.classList.remove('hidden');

            savedSelection = range;
            return;
        }
    }

    tooltip.classList.add('hidden');
}

function applyHighlight() {
    if (!savedSelection || !currentHadithId) return;

    const range = savedSelection;
    const span = document.createElement('span');
    span.className = 'highlight';
    span.textContent = range.toString();

    range.deleteContents();
    range.insertNode(span);

    // Clear selection
    window.getSelection().removeAllRanges();
    document.getElementById('highlight-tooltip').classList.add('hidden');

    persistCurrentViewHighlights();
}

function removeHighlight() {
    if (!savedSelection || !currentHadithId) return;

    const range = savedSelection;
    // Check if we selected an existing highlight
    let node = range.commonAncestorContainer;
    if (node.nodeType === 3) node = node.parentNode; // text node -> element

    if (node.classList && node.classList.contains('highlight')) {
        const text = document.createTextNode(node.textContent);
        node.parentNode.replaceChild(text, node);
        persistCurrentViewHighlights();
    }

    window.getSelection().removeAllRanges();
    document.getElementById('highlight-tooltip').classList.add('hidden');
}

function persistCurrentViewHighlights() {
    const highlights = getHighlights();
    highlights[currentHadithId] = {
        text: document.getElementById('hadith-text').innerHTML,
        explanation: document.getElementById('hadith-explanation').innerHTML
    };
    saveHighlights(highlights);
}

function restoreHighlights(id) {
    const highlights = getHighlights();
    const savedHtml = highlights[id];
    const item = appData.find(h => h.id === id);

    if (savedHtml && item) {
        // Basic check to ensure original text hasn't completely changed
        document.getElementById('hadith-text').innerHTML = savedHtml.text || item.text;
        document.getElementById('hadith-explanation').innerHTML = savedHtml.explanation || item.explanation;
    }
}
