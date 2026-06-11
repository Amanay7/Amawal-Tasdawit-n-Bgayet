document.addEventListener('deviceready', onDeviceReady, false);
document.addEventListener('DOMContentLoaded', initApp, false);

let hadithsData = [];
let currentHadithIndex = 0;
let currentMedia = null;
let isPlaying = false;
let currentPlayingBtn = null;

// Settings
let currentZoomLevel = 18; // Base font size in px
const MAX_ZOOM = 36;
const MIN_ZOOM = 12;

function onDeviceReady() {
    console.log('Cordova is ready.');
    // Cordova specific init if needed
}

function initApp() {
    loadData();
    setupEventListeners();
    applySavedZoom();
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            hadithsData = data;
            populateSidebar();
            document.getElementById('loading').classList.add('hidden');
            showHadith(0);
        })
        .catch(error => {
            console.error('Error loading data:', error);
            document.getElementById('loading').innerText = 'حدث خطأ أثناء تحميل البيانات.';
        });
}

function populateSidebar() {
    const list = document.getElementById('chapter-list');
    list.innerHTML = '';
    hadithsData.forEach((hadith, index) => {
        const li = document.createElement('li');
        li.innerText = hadith.title;
        li.onclick = () => {
            showHadith(index);
            closeSidebar();
        };
        list.appendChild(li);
    });
}

function showHadith(index) {
    if (index < 0 || index >= hadithsData.length) return;

    currentHadithIndex = index;
    const hadith = hadithsData[index];

    document.getElementById('hadith-title').innerText = hadith.title;

    // We apply highlights to the text before inserting
    document.getElementById('hadith-text').innerHTML = applyHighlights(hadith.id, 'text', hadith.text);
    document.getElementById('hadith-exp').innerHTML = applyHighlights(hadith.id, 'exp', hadith.explanation);

    document.getElementById('hadith-view').classList.remove('hidden');
    document.getElementById('bookmarks-view').classList.add('hidden');

    updateBookmarkButtonStatus();
    stopAudio();

    // Scroll to top
    window.scrollTo(0, 0);
}

function setupEventListeners() {
    // Sidebar
    document.getElementById('btn-menu').onclick = openSidebar;
    document.getElementById('btn-close-sidebar').onclick = closeSidebar;
    document.getElementById('sidebar-overlay').onclick = closeSidebar;

    // Zoom
    document.getElementById('btn-zoom-in').onclick = () => changeZoom(2);
    document.getElementById('btn-zoom-out').onclick = () => changeZoom(-2);

    // Bookmarks
    document.getElementById('btn-bookmark').onclick = toggleBookmark;
    document.getElementById('btn-bookmarks-view').onclick = showBookmarksList;

    // Audio
    document.getElementById('btn-play-text').onclick = (e) => toggleAudio(e.target, `hadith_${hadithsData[currentHadithIndex].id}_text.mp3`);
    document.getElementById('btn-play-exp').onclick = (e) => toggleAudio(e.target, `hadith_${hadithsData[currentHadithIndex].id}_exp.mp3`);

    // Highlighting
    setupHighlighting();
}

// --- Navigation ---
function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-overlay').classList.add('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('active');
}

// --- Zoom ---
function changeZoom(amount) {
    currentZoomLevel += amount;
    if (currentZoomLevel > MAX_ZOOM) currentZoomLevel = MAX_ZOOM;
    if (currentZoomLevel < MIN_ZOOM) currentZoomLevel = MIN_ZOOM;

    document.body.style.fontSize = currentZoomLevel + 'px';
    localStorage.setItem('arbaeen_zoom', currentZoomLevel);
}

function applySavedZoom() {
    const saved = localStorage.getItem('arbaeen_zoom');
    if (saved) {
        currentZoomLevel = parseInt(saved);
        document.body.style.fontSize = currentZoomLevel + 'px';
    }
}

// --- Bookmarks ---
function toggleBookmark() {
    const hadithId = hadithsData[currentHadithIndex].id;
    let bookmarks = getBookmarks();

    const index = bookmarks.indexOf(hadithId);
    if (index > -1) {
        bookmarks.splice(index, 1);
    } else {
        bookmarks.push(hadithId);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkButtonStatus();
}

function getBookmarks() {
    const saved = localStorage.getItem('arbaeen_bookmarks');
    return saved ? JSON.parse(saved) : [];
}

function updateBookmarkButtonStatus() {
    const hadithId = hadithsData[currentHadithIndex].id;
    const bookmarks = getBookmarks();
    const btn = document.getElementById('btn-bookmark');

    if (bookmarks.includes(hadithId)) {
        btn.classList.add('bookmarked');
        btn.innerHTML = '★';
    } else {
        btn.classList.remove('bookmarked');
        btn.innerHTML = '☆';
    }
}

function showBookmarksList() {
    document.getElementById('hadith-view').classList.add('hidden');
    document.getElementById('bookmarks-view').classList.remove('hidden');
    stopAudio();

    const list = document.getElementById('bookmarks-list');
    list.innerHTML = '';

    const bookmarks = getBookmarks();
    if (bookmarks.length === 0) {
        list.innerHTML = '<li>لا توجد علامات مرجعية.</li>';
        return;
    }

    bookmarks.forEach(id => {
        const hadith = hadithsData.find(h => h.id === id);
        if (hadith) {
            const li = document.createElement('li');
            li.innerText = hadith.title;
            li.onclick = () => {
                showHadith(hadithsData.indexOf(hadith));
            };
            list.appendChild(li);
        }
    });
}

// --- Audio ---
function getAudioPath(filename) {
    // In Cordova, path might need adjustment depending on platform.
    // Usually, putting it in www/audio/ is accessed relatively.
    var path = window.location.pathname;
    path = path.substr(0, path.lastIndexOf('/') + 1);
    return path + 'audio/' + filename;
}

function toggleAudio(btnElement, filename) {
    if (isPlaying && currentPlayingBtn === btnElement) {
        stopAudio();
        return;
    }

    stopAudio(); // Stop any currently playing

    if (typeof Media !== 'undefined') {
        const src = getAudioPath(filename);
        currentMedia = new Media(src,
            () => { console.log('Audio Success'); stopAudio(); },
            (err) => { console.error('Audio Error', err); stopAudio(); }
        );
        currentMedia.play();
    } else {
        // Fallback for browser testing
        console.log("Media plugin not found, using HTML5 Audio for fallback.");
        currentMedia = new Audio('audio/' + filename);
        currentMedia.onended = stopAudio;
        currentMedia.play().catch(e => {
            console.error("Audio playback failed:", e);
            alert("لم يتم العثور على ملف الصوت.");
            stopAudio();
        });
    }

    isPlaying = true;
    currentPlayingBtn = btnElement;
    btnElement.classList.add('playing');
    btnElement.innerText = '⏹ إيقاف';
}

function stopAudio() {
    if (currentMedia) {
        if (typeof Media !== 'undefined') {
            currentMedia.stop();
            currentMedia.release();
        } else {
            currentMedia.pause();
            currentMedia.currentTime = 0;
        }
        currentMedia = null;
    }
    isPlaying = false;

    // Reset buttons
    document.querySelectorAll('.audio-btn').forEach(btn => {
        btn.classList.remove('playing');
        btn.innerText = '▶ استماع';
    });
    currentPlayingBtn = null;
}

// --- Highlighting ---
let currentSelectionRange = null;

function setupHighlighting() {
    const textBodies = document.querySelectorAll('.selectable');

    textBodies.forEach(el => {
        el.addEventListener('mouseup', handleSelection);
        el.addEventListener('touchend', () => {
            // Slight delay for mobile to register selection
            setTimeout(handleSelection, 100);
        });
    });

    document.getElementById('btn-highlight').onclick = applyHighlightToSelection;
    document.getElementById('btn-remove-highlight').onclick = removeHighlight;

    // Close context menu on click elsewhere
    document.addEventListener('mousedown', (e) => {
        if (!e.target.closest('#highlight-menu') && !e.target.classList.contains('selectable')) {
            hideContextMenu();
        }
    });
}

function handleSelection(e) {
    const selection = window.getSelection();
    if (selection && selection.toString().trim() !== '') {
        currentSelectionRange = selection.getRangeAt(0);
        showContextMenu(e);
    } else {
        hideContextMenu();
    }
}

function showContextMenu(e) {
    const menu = document.getElementById('highlight-menu');
    // Basic positioning (can be improved for exact touch coords)
    menu.style.top = (e.pageY || e.changedTouches?.[0]?.pageY || window.scrollY + 100) + 'px';
    menu.style.left = (e.pageX || e.changedTouches?.[0]?.pageX || 50) + 'px';
    menu.classList.remove('hidden');
}

function hideContextMenu() {
    document.getElementById('highlight-menu').classList.add('hidden');
    currentSelectionRange = null;
}

function getHighlights() {
    const saved = localStorage.getItem('arbaeen_highlights');
    return saved ? JSON.parse(saved) : {};
}

function saveHighlights(hadithId, section, text) {
    const highlights = getHighlights();
    if (!highlights[hadithId]) highlights[hadithId] = {};

    // Save the raw HTML of the section containing span tags
    highlights[hadithId][section] = text;
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
}

function applyHighlights(hadithId, section, defaultText) {
    const highlights = getHighlights();
    if (highlights[hadithId] && highlights[hadithId][section]) {
        return highlights[hadithId][section];
    }
    return defaultText;
}

function applyHighlightToSelection() {
    if (!currentSelectionRange) return;

    const span = document.createElement('span');
    span.className = 'highlighted';
    currentSelectionRange.surroundContents(span);

    window.getSelection().removeAllRanges();
    hideContextMenu();

    saveCurrentHadithHighlights();
}

function removeHighlight() {
    // Basic implementation: clears all highlights in the current view
    // A robust implementation would detect if selection is inside a highlight
    const hadithId = hadithsData[currentHadithIndex].id;

    if (confirm("هل تريد إزالة جميع التمييزات في هذا النص؟")) {
        // Reset HTML
        document.getElementById('hadith-text').innerHTML = hadithsData[currentHadithIndex].text;
        document.getElementById('hadith-exp').innerHTML = hadithsData[currentHadithIndex].explanation;

        saveCurrentHadithHighlights();
    }
    hideContextMenu();
}

function saveCurrentHadithHighlights() {
    const hadithId = hadithsData[currentHadithIndex].id;
    const textHtml = document.getElementById('hadith-text').innerHTML;
    const expHtml = document.getElementById('hadith-exp').innerHTML;

    saveHighlights(hadithId, 'text', textHtml);
    saveHighlights(hadithId, 'exp', expHtml);
}
