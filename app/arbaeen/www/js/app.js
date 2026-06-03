let hadithData = [];
let currentHadithId = null;
let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
let currentFontSize = 18;

// DOM Elements
const views = {
    index: document.getElementById('index-view'),
    detail: document.getElementById('detail-view'),
    bookmarks: document.getElementById('bookmarks-view')
};

document.addEventListener('deviceready', onDeviceReady, false);

// Fallback for browser testing
if (!window.cordova) {
    document.addEventListener('DOMContentLoaded', onDeviceReady, false);
}

function onDeviceReady() {
    loadData();
    setupEventListeners();
    setupHighlighting();
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        hadithData = await response.json();
        renderIndex();
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('hadith-list').innerHTML = '<li>خطأ في تحميل البيانات</li>';
    }
}

function renderIndex() {
    const list = document.getElementById('hadith-list');
    list.innerHTML = '';
    hadithData.forEach(h => {
        const li = document.createElement('li');
        li.textContent = h.title;
        li.onclick = () => showHadith(h.id);
        list.appendChild(li);
    });
}

function showHadith(id) {
    const hadith = hadithData.find(h => h.id === id);
    if (!hadith) return;

    currentHadithId = id;

    document.getElementById('detail-title').textContent = hadith.title;

    // Set text preserving existing highlights
    setTextWithHighlights('detail-text', hadith.text, id, 'text');
    setTextWithHighlights('detail-exp', hadith.explanation, id, 'exp');

    // Setup audio
    setupAudio('text', id);
    setupAudio('exp', id);

    updateBookmarkButton();
    switchView('detail');
}

function setupAudio(type, id) {
    const audioEl = document.getElementById(`audio-${type}`);
    const playBtn = document.getElementById(`play-${type}`);
    const pauseBtn = document.getElementById(`pause-${type}`);

    // Stop currently playing audio
    audioEl.pause();
    audioEl.currentTime = 0;

    audioEl.src = `audio/hadith_${id}_${type}.mp3`;

    playBtn.style.display = 'inline-block';
    pauseBtn.style.display = 'none';

    playBtn.onclick = () => {
        audioEl.play();
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
    };

    pauseBtn.onclick = () => {
        audioEl.pause();
        pauseBtn.style.display = 'none';
        playBtn.style.display = 'inline-block';
    };

    audioEl.onended = () => {
        pauseBtn.style.display = 'none';
        playBtn.style.display = 'inline-block';
    };
}

function switchView(viewName) {
    Object.values(views).forEach(v => v.classList.remove('active'));
    views[viewName].classList.add('active');

    // Stop any playing audio when leaving detail view
    if (viewName !== 'detail') {
        document.getElementById('audio-text').pause();
        document.getElementById('audio-exp').pause();
    }
}

function setupEventListeners() {
    document.getElementById('btn-back').onclick = () => switchView('index');
    document.getElementById('btn-back-from-bookmarks').onclick = () => switchView('index');

    document.getElementById('btn-bookmarks').onclick = () => {
        renderBookmarks();
        switchView('bookmarks');
    };

    document.getElementById('btn-bookmark-current').onclick = toggleBookmark;

    // Zoom functionality
    document.getElementById('btn-zoom-in').onclick = () => {
        if (currentFontSize < 36) {
            currentFontSize += 2;
            document.body.style.fontSize = `${currentFontSize}px`;
        }
    };

    document.getElementById('btn-zoom-out').onclick = () => {
        if (currentFontSize > 14) {
            currentFontSize -= 2;
            document.body.style.fontSize = `${currentFontSize}px`;
        }
    };
}

function toggleBookmark() {
    if (!currentHadithId) return;

    const index = bookmarks.indexOf(currentHadithId);
    if (index > -1) {
        bookmarks.splice(index, 1);
    } else {
        bookmarks.push(currentHadithId);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkButton();
}

function updateBookmarkButton() {
    const btn = document.getElementById('btn-bookmark-current');
    if (bookmarks.includes(currentHadithId)) {
        btn.textContent = 'إزالة العلامة المرجعية';
        btn.style.backgroundColor = '#e74c3c';
    } else {
        btn.textContent = 'أضف علامة مرجعية';
        btn.style.backgroundColor = 'var(--accent-color)';
    }
}

function renderBookmarks() {
    const list = document.getElementById('bookmarks-list');
    list.innerHTML = '';

    if (bookmarks.length === 0) {
        list.innerHTML = '<li>لا توجد علامات مرجعية</li>';
        return;
    }

    bookmarks.forEach(id => {
        const hadith = hadithData.find(h => h.id === id);
        if (hadith) {
            const li = document.createElement('li');
            li.textContent = hadith.title;
            li.onclick = () => showHadith(id);
            list.appendChild(li);
        }
    });
}

// --- Highlighting Logic ---
function setupHighlighting() {
    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        // In a real app, we'd add a floating button to "Highlight" the selection.
        // For simplicity, we'll double tap/click to highlight later, or just save selection.
    });

    // Simple implementation: double click/tap to highlight the word/phrase
    document.addEventListener('dblclick', handleHighlight);
}

function handleHighlight(e) {
    if (!currentHadithId) return;

    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer.nodeType === 1 ?
                      range.commonAncestorContainer :
                      range.commonAncestorContainer.parentNode;

    // Only allow highlighting inside our text content
    if (!container.closest('.text-content')) return;

    const textId = container.closest('.text-content').id;
    const type = textId === 'detail-text' ? 'text' : 'exp';

    const text = selection.toString().trim();
    if (text) {
        saveHighlight(currentHadithId, type, text);

        // Re-render text with highlights
        const hadith = hadithData.find(h => h.id === currentHadithId);
        if(hadith) {
            setTextWithHighlights(`detail-${type}`, type === 'text' ? hadith.text : hadith.explanation, currentHadithId, type);
        }
    }

    selection.removeAllRanges();
}

function saveHighlight(hadithId, type, text) {
    const key = `arbaeen_hl_${hadithId}_${type}`;
    let highlights = JSON.parse(localStorage.getItem(key)) || [];
    if (!highlights.includes(text)) {
        highlights.push(text);
        // Sort by length descending to replace longer phrases first
        highlights.sort((a, b) => b.length - a.length);
        localStorage.setItem(key, JSON.stringify(highlights));
    }
}

function setTextWithHighlights(elementId, content, hadithId, type) {
    const el = document.getElementById(elementId);
    const key = `arbaeen_hl_${hadithId}_${type}`;
    const highlights = JSON.parse(localStorage.getItem(key)) || [];

    let html = content;

    highlights.forEach(hl => {
        // Simple replace, not perfect for overlapping highlights but works for basic needs
        const escapedHl = hl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedHl})`, 'g');
        html = html.replace(regex, '<span class="highlighted">$1</span>');
    });

    el.innerHTML = html;
}
