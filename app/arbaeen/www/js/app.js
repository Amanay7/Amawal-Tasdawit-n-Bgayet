document.addEventListener('deviceready', onDeviceReady, false);
document.addEventListener('DOMContentLoaded', initApp, false);

// Global State
let currentHadithId = null;
let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
let highlights = JSON.parse(localStorage.getItem('arbaeen_highlights')) || {};
let currentFontSize = 1.2; // rem

// DOM Elements
const views = {
    list: document.getElementById('view-list'),
    detail: document.getElementById('view-detail'),
    bookmarks: document.getElementById('view-bookmarks')
};

const elements = {
    btnBack: document.getElementById('btn-back'),
    appTitle: document.getElementById('app-title'),
    btnBookmarks: document.getElementById('btn-bookmarks'),
    hadithList: document.getElementById('hadith-list'),
    bookmarksList: document.getElementById('bookmarks-list'),
    searchInput: document.getElementById('search-input'),

    // Detail View
    hadithText: document.getElementById('hadith-text'),
    hadithExplanation: document.getElementById('hadith-explanation'),
    contentContainer: document.getElementById('content-container'),

    // Controls
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnHighlight: document.getElementById('btn-highlight'),
    btnToggleBookmark: document.getElementById('btn-toggle-bookmark'),

    // Audio
    audioEl: document.getElementById('audio-element'),
    btnPlayPause: document.getElementById('btn-play-pause'),
    audioProgress: document.getElementById('audio-progress'),
    currentTimeDisplay: document.getElementById('current-time'),
    durationTimeDisplay: document.getElementById('duration-time')
};

function onDeviceReady() {
    // Cordova specific init if needed
}

function initApp() {
    renderList(hadithData);
    setupEventListeners();
    updateBookmarksList();
}

function setupEventListeners() {
    // Navigation
    elements.btnBack.addEventListener('click', showListView);
    elements.btnBookmarks.addEventListener('click', showBookmarksView);

    // Search
    elements.searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = hadithData.filter(h =>
            h.title.toLowerCase().includes(query) ||
            h.text.toLowerCase().includes(query)
        );
        renderList(filtered);
    });

    // Detail Controls
    elements.btnZoomIn.addEventListener('click', () => changeFontSize(0.1));
    elements.btnZoomOut.addEventListener('click', () => changeFontSize(-0.1));
    elements.btnToggleBookmark.addEventListener('click', toggleBookmark);
    elements.btnHighlight.addEventListener('click', handleHighlight);

    // Audio Controls
    elements.btnPlayPause.addEventListener('click', togglePlayPause);
    elements.audioEl.addEventListener('timeupdate', updateAudioProgress);
    elements.audioEl.addEventListener('loadedmetadata', () => {
        elements.audioProgress.max = elements.audioEl.duration;
        elements.durationTimeDisplay.textContent = formatTime(elements.audioEl.duration);
    });
    elements.audioEl.addEventListener('ended', () => {
        elements.btnPlayPause.innerHTML = '<i class="fas fa-play"></i>';
        elements.audioProgress.value = 0;
    });
    elements.audioProgress.addEventListener('input', (e) => {
        elements.audioEl.currentTime = e.target.value;
    });
}

// --- Navigation ---

function switchView(viewName) {
    Object.values(views).forEach(v => v.classList.remove('active'));
    Object.values(views).forEach(v => v.classList.add('hidden'));

    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('active');

    // Header logic
    if (viewName === 'list') {
        elements.btnBack.classList.add('hidden');
        elements.appTitle.textContent = 'الأربعين النووية';
        elements.audioEl.pause();
    } else {
        elements.btnBack.classList.remove('hidden');
    }
}

function showListView() {
    switchView('list');
}

function showBookmarksView() {
    elements.appTitle.textContent = 'المفضلة';
    updateBookmarksList();
    switchView('bookmarks');
}

// --- Rendering ---

function renderList(data) {
    elements.hadithList.innerHTML = '';
    data.forEach(hadith => {
        const li = document.createElement('li');
        li.className = 'hadith-item';
        li.innerHTML = `
            <div>
                <div class="hadith-item-title">${hadith.title}</div>
                <div class="hadith-item-preview">${hadith.text.substring(0, 50)}...</div>
            </div>
        `;
        li.addEventListener('click', () => loadHadithDetail(hadith.id));
        elements.hadithList.appendChild(li);
    });
}

function updateBookmarksList() {
    elements.bookmarksList.innerHTML = '';
    const noBookmarksEl = document.getElementById('no-bookmarks');

    if (bookmarks.length === 0) {
        noBookmarksEl.classList.remove('hidden');
    } else {
        noBookmarksEl.classList.add('hidden');
        const bookmarkedData = hadithData.filter(h => bookmarks.includes(h.id));

        bookmarkedData.forEach(hadith => {
            const li = document.createElement('li');
            li.className = 'hadith-item';
            li.innerHTML = `
                <div>
                    <div class="hadith-item-title">${hadith.title}</div>
                    <div class="hadith-item-preview">${hadith.text.substring(0, 50)}...</div>
                </div>
                <button class="icon-btn remove-bookmark" data-id="${hadith.id}" style="color:var(--primary)">
                    <i class="fas fa-trash"></i>
                </button>
            `;

            // Navigate to detail
            li.querySelector('div').addEventListener('click', () => loadHadithDetail(hadith.id));

            // Remove bookmark
            li.querySelector('.remove-bookmark').addEventListener('click', (e) => {
                e.stopPropagation();
                bookmarks = bookmarks.filter(id => id !== hadith.id);
                localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
                updateBookmarksList();
            });

            elements.bookmarksList.appendChild(li);
        });
    }
}

function loadHadithDetail(id) {
    currentHadithId = id;
    const hadith = hadithData.find(h => h.id === id);

    if (!hadith) return;

    elements.appTitle.textContent = hadith.title;

    // Apply highlights if any
    let textHTML = hadith.text;
    let expHTML = hadith.explanation;

    if (highlights[id]) {
        // Simple restorative logic for demo: we wrap saved texts directly
        // In a real app, offset-based highlighting using Range API is better.
        // For simplicity, we just save the modified innerHTML
        textHTML = highlights[id].text || textHTML;
        expHTML = highlights[id].explanation || expHTML;
    }

    elements.hadithText.innerHTML = textHTML;
    elements.hadithExplanation.innerHTML = expHTML;

    // Setup Audio
    elements.audioEl.src = `audio/hadith_${id}.mp3`;
    elements.btnPlayPause.innerHTML = '<i class="fas fa-play"></i>';
    elements.audioProgress.value = 0;
    elements.currentTimeDisplay.textContent = "00:00";
    elements.durationTimeDisplay.textContent = "00:00";

    updateBookmarkIcon();
    switchView('detail');
}

// --- Features ---

function changeFontSize(delta) {
    currentFontSize += delta;
    // Bound zoom limits
    if (currentFontSize < 0.8) currentFontSize = 0.8;
    if (currentFontSize > 2.5) currentFontSize = 2.5;

    elements.contentContainer.style.fontSize = `${currentFontSize}rem`;
}

function toggleBookmark() {
    if (!currentHadithId) return;

    if (bookmarks.includes(currentHadithId)) {
        bookmarks = bookmarks.filter(id => id !== currentHadithId);
    } else {
        bookmarks.push(currentHadithId);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkIcon();
}

function updateBookmarkIcon() {
    const icon = elements.btnToggleBookmark.querySelector('i');
    if (bookmarks.includes(currentHadithId)) {
        icon.className = 'fas fa-bookmark';
    } else {
        icon.className = 'far fa-bookmark';
    }
}

function handleHighlight() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) {
        alert("يرجى تحديد النص الذي تريد تمييزه أولاً");
        return;
    }

    const range = selection.getRangeAt(0);
    const span = document.createElement('span');
    span.className = 'highlight';

    try {
        range.surroundContents(span);
        // Save state
        if (!highlights[currentHadithId]) {
            highlights[currentHadithId] = {};
        }
        highlights[currentHadithId].text = elements.hadithText.innerHTML;
        highlights[currentHadithId].explanation = elements.hadithExplanation.innerHTML;
        localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));

        selection.removeAllRanges();
    } catch (e) {
        alert("لا يمكن تمييز هذا التحديد. يرجى التحديد داخل فقرة واحدة.");
    }
}

// --- Audio Utils ---

function togglePlayPause() {
    if (elements.audioEl.paused) {
        elements.audioEl.play().catch(e => console.log("Audio play error", e));
        elements.btnPlayPause.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
        elements.audioEl.pause();
        elements.btnPlayPause.innerHTML = '<i class="fas fa-play"></i>';
    }
}

function updateAudioProgress() {
    elements.audioProgress.value = elements.audioEl.currentTime;
    elements.currentTimeDisplay.textContent = formatTime(elements.audioEl.currentTime);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
