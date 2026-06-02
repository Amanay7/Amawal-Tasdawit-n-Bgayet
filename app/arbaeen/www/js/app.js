document.addEventListener('deviceready', onDeviceReady, false);

let appData = { chapters: [] };
let currentChapter = null;
let currentFontSize = 18;
let highlightMode = false;
let media = null; // Cordova Media object

function onDeviceReady() {
    console.log('Device is ready');
    // Load data and setup app if on device, or fallback to browser load
    initApp();
}

// Fallback for browser testing
if (!window.cordova) {
    document.addEventListener('DOMContentLoaded', initApp);
}

async function initApp() {
    setupEventListeners();
    loadBookmarks();
    await loadData();
    renderChaptersList();
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        appData = await response.json();
    } catch (e) {
        console.error("Error loading data.json", e);
        // Fallback for local file protocol in some browsers
        if (e.message.includes('fetch')) {
             console.log("Could not fetch, ensure you run via http server");
        }
    }
}

function renderChaptersList() {
    const list = document.getElementById('chapters-list');
    list.innerHTML = '';
    appData.chapters.forEach(chapter => {
        const li = document.createElement('li');
        li.textContent = chapter.title;
        li.onclick = () => showDetailView(chapter.id);
        list.appendChild(li);
    });
}

function showDetailView(chapterId) {
    currentChapter = appData.chapters.find(c => c.id === chapterId);
    if (!currentChapter) return;

    // Update UI
    document.getElementById('detail-title').textContent = currentChapter.title;
    document.getElementById('detail-hadith').innerHTML = currentChapter.hadith;
    document.getElementById('detail-explanation').innerHTML = currentChapter.explanation;

    // Update Bookmarks Button
    updateBookmarkButtonUI();

    // Setup Audio
    setupAudioPlayer(chapterId);

    // Switch Views
    document.getElementById('view-chapters').classList.remove('active');
    document.getElementById('view-bookmarks').classList.remove('active');
    document.getElementById('view-detail').classList.add('active');

    document.getElementById('btn-home').style.display = 'inline-block';

    // Reset Zoom
    currentFontSize = 18;
    applyFontSize();
}

function showChaptersView() {
    if (media) {
        try {
            media.stop();
            media.release();
        } catch(e) {}
    }
    const audioEl = document.getElementById('audio-element');
    if (audioEl) audioEl.pause();

    document.getElementById('view-detail').classList.remove('active');
    document.getElementById('view-bookmarks').classList.remove('active');
    document.getElementById('view-chapters').classList.add('active');

    document.getElementById('btn-home').style.display = 'none';
}

function showBookmarksView() {
    if (media) {
        try {
            media.stop();
            media.release();
        } catch(e) {}
    }
    const audioEl = document.getElementById('audio-element');
    if (audioEl) audioEl.pause();

    renderBookmarksList();
    document.getElementById('view-detail').classList.remove('active');
    document.getElementById('view-chapters').classList.remove('active');
    document.getElementById('view-bookmarks').classList.add('active');

    document.getElementById('btn-home').style.display = 'inline-block';
}

// ----------------------------------------------------
// Audio Player Logic
// ----------------------------------------------------
function setupAudioPlayer(chapterId) {
    const src = `audio/chapter_${chapterId}.mp3`;
    const audioEl = document.getElementById('audio-element');
    const audioSource = document.getElementById('audio-source');

    if (window.cordova && window.Media) {
        // Use Cordova Media Plugin
        // Let's use HTML5 audio for Cordova too

        // Add custom play/pause buttons if needed, or re-use HTML5 audio controls for styling
        // For simplicity in this demo, we'll keep the HTML5 audio but intercept play if on device
        // Actually, let's just use HTML5 audio element for both if possible, as it works well in modern Cordova webviews
        // If strict requirement for Media plugin, we build a custom UI. Let's use HTML5 Audio for simplicity and consistency,
        // it works natively on Android Webview.
        audioSource.src = src;
        audioEl.load();
    } else {
        // Browser fallback
        audioEl.style.display = 'block';
        audioSource.src = src;
        audioEl.load();
    }
}

// ----------------------------------------------------
// Zooming Logic
// ----------------------------------------------------
function zoomIn() {
    if (currentFontSize < 40) {
        currentFontSize += 2;
        applyFontSize();
    }
}

function zoomOut() {
    if (currentFontSize > 12) {
        currentFontSize -= 2;
        applyFontSize();
    }
}

function applyFontSize() {
    document.getElementById('content-container').style.fontSize = currentFontSize + 'px';
}

// ----------------------------------------------------
// Bookmarking Logic
// ----------------------------------------------------
function toggleBookmark() {
    if (!currentChapter) return;

    let bookmarks = getBookmarks();
    const index = bookmarks.indexOf(currentChapter.id);

    if (index > -1) {
        bookmarks.splice(index, 1);
    } else {
        bookmarks.push(currentChapter.id);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkButtonUI();
}

function getBookmarks() {
    const bm = localStorage.getItem('arbaeen_bookmarks');
    return bm ? JSON.parse(bm) : [];
}

function loadBookmarks() {
    // Initial load logic if needed
}

function updateBookmarkButtonUI() {
    if (!currentChapter) return;
    const btn = document.getElementById('btn-bookmark');
    const bookmarks = getBookmarks();
    if (bookmarks.includes(currentChapter.id)) {
        btn.textContent = '🏷️ إزالة العلامة';
        btn.classList.add('active');
    } else {
        btn.textContent = '🔖 حفظ كعلامة';
        btn.classList.remove('active');
    }
}

function renderBookmarksList() {
    const list = document.getElementById('bookmarks-list');
    list.innerHTML = '';
    const bookmarks = getBookmarks();

    if (bookmarks.length === 0) {
        list.innerHTML = '<li>لا توجد علامات مرجعية.</li>';
        return;
    }

    bookmarks.forEach(id => {
        const chapter = appData.chapters.find(c => c.id === id);
        if (chapter) {
            const li = document.createElement('li');
            li.textContent = chapter.title;
            li.onclick = () => showDetailView(chapter.id);
            list.appendChild(li);
        }
    });
}

// ----------------------------------------------------
// Highlighting Logic
// ----------------------------------------------------
function toggleHighlightMode() {
    highlightMode = !highlightMode;
    const btn = document.getElementById('btn-highlight-mode');
    if (highlightMode) {
        btn.classList.add('active');
        document.getElementById('content-container').addEventListener('mouseup', handleTextSelection);
        // touch events for mobile
        document.getElementById('content-container').addEventListener('touchend', handleTextSelection);
    } else {
        btn.classList.remove('active');
        document.getElementById('content-container').removeEventListener('mouseup', handleTextSelection);
        document.getElementById('content-container').removeEventListener('touchend', handleTextSelection);
    }
}

function handleTextSelection() {
    if (!highlightMode) return;

    const selection = window.getSelection();
    if (selection.rangeCount > 0 && !selection.isCollapsed) {
        const range = selection.getRangeAt(0);

        // Basic highlighting: wrap in a span
        const span = document.createElement('span');
        span.className = 'highlight';
        try {
            range.surroundContents(span);
        } catch(e) {
            console.log("Cannot highlight across elements cleanly in this basic implementation");
        }
        selection.removeAllRanges();
    }
}


function setupEventListeners() {
    document.getElementById('btn-home').addEventListener('click', showChaptersView);
    document.getElementById('btn-bookmarks-view').addEventListener('click', showBookmarksView);
    document.getElementById('btn-zoom-in').addEventListener('click', zoomIn);
    document.getElementById('btn-zoom-out').addEventListener('click', zoomOut);
    document.getElementById('btn-bookmark').addEventListener('click', toggleBookmark);
    document.getElementById('btn-highlight-mode').addEventListener('click', toggleHighlightMode);
}
