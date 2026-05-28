let allChapters = [];
let currentChapterId = null;
let currentFontSize = 16;
const MAX_FONT_SIZE = 36;
const MIN_FONT_SIZE = 12;

document.addEventListener('deviceready', onDeviceReady, false);
// Also allow running in standard browser for testing
if (!window.cordova) {
    document.addEventListener("DOMContentLoaded", onDeviceReady);
}

function onDeviceReady() {
    loadData();
    setupEventListeners();
    loadBookmarks();
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        allChapters = data.chapters;
        renderList(allChapters, 'chapters-list');
    } catch (error) {
        console.error("Error loading data.json", error);
    }
}

function renderList(chapters, elementId) {
    const listElement = document.getElementById(elementId);
    listElement.innerHTML = '';
    chapters.forEach(chapter => {
        const li = document.createElement('li');
        li.textContent = chapter.title;
        li.onclick = () => openDetailView(chapter.id);
        listElement.appendChild(li);
    });
}

function openDetailView(chapterId) {
    currentChapterId = chapterId;
    const chapter = allChapters.find(c => c.id === chapterId);
    if (!chapter) return;

    // Set title and content
    document.getElementById('detail-title').textContent = chapter.title;

    // Check if there are saved highlights for this chapter
    const savedHadith = localStorage.getItem(`highlight_hadith_${chapterId}`);
    const savedExplanation = localStorage.getItem(`highlight_exp_${chapterId}`);

    document.getElementById('detail-hadith').innerHTML = savedHadith ? savedHadith : chapter.hadith;
    document.getElementById('detail-explanation').innerHTML = savedExplanation ? savedExplanation : chapter.explanation;

    // Set audio source
    const audioEl = document.getElementById('audio-element');
    audioEl.src = `audio/${chapterId}.mp3`;
    audioEl.load();

    // Show Back Button
    document.getElementById('btn-back').classList.remove('hidden');

    switchView('view-detail');
}

function setupEventListeners() {
    // Navigation
    document.getElementById('btn-back').addEventListener('click', () => {
        const audioEl = document.getElementById('audio-element');
        audioEl.pause();

        switchView('view-list');
        document.getElementById('btn-back').classList.add('hidden');
    });

    document.getElementById('btn-bookmarks').addEventListener('click', () => {
        document.getElementById('btn-back').classList.remove('hidden');
        loadBookmarks();
        switchView('view-bookmarks');
    });

    // Zoom
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
        if (currentFontSize < MAX_FONT_SIZE) {
            currentFontSize += 2;
            updateFontSize();
        }
    });

    document.getElementById('btn-zoom-out').addEventListener('click', () => {
        if (currentFontSize > MIN_FONT_SIZE) {
            currentFontSize -= 2;
            updateFontSize();
        }
    });

    // Highlight
    document.getElementById('btn-highlight').addEventListener('click', highlightSelection);

    // Bookmark
    document.getElementById('btn-bookmark-current').addEventListener('click', toggleBookmark);
}

function updateFontSize() {
    document.getElementById('detail-content').style.fontSize = currentFontSize + 'px';
}

function highlightSelection() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);
    // Ensure selection is within detail-content to avoid breaking UI
    const detailContent = document.getElementById('detail-content');
    if (!detailContent.contains(range.commonAncestorContainer)) return;

    const mark = document.createElement('mark');
    try {
        range.surroundContents(mark);

        // Save state to localStorage
        saveHighlights();
    } catch (e) {
        console.warn("Selection crosses node boundaries, skipping highlight", e);
        alert("يرجى تحديد نص داخل فقرة واحدة فقط لتظليله.");
    }

    selection.removeAllRanges();
}

function saveHighlights() {
    if (currentChapterId === null) return;
    const hadithHtml = document.getElementById('detail-hadith').innerHTML;
    const expHtml = document.getElementById('detail-explanation').innerHTML;
    localStorage.setItem(`highlight_hadith_${currentChapterId}`, hadithHtml);
    localStorage.setItem(`highlight_exp_${currentChapterId}`, expHtml);
}

function toggleBookmark() {
    if (currentChapterId === null) return;
    let bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');

    if (bookmarks.includes(currentChapterId)) {
        bookmarks = bookmarks.filter(id => id !== currentChapterId);
        alert("تمت الإزالة من المفضلة");
    } else {
        bookmarks.push(currentChapterId);
        alert("تمت الإضافة إلى المفضلة");
    }
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
}

function loadBookmarks() {
    let bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    const bookmarkedChapters = allChapters.filter(c => bookmarks.includes(c.id));

    const listElement = document.getElementById('bookmarks-list');
    listElement.innerHTML = '';

    if (bookmarkedChapters.length === 0) {
        listElement.innerHTML = '<li>لا توجد أحاديث في المفضلة</li>';
    } else {
        bookmarkedChapters.forEach(chapter => {
            const li = document.createElement('li');
            li.textContent = chapter.title;
            li.onclick = () => openDetailView(chapter.id);
            listElement.appendChild(li);
        });
    }
}

function switchView(viewId) {
    const views = document.querySelectorAll('.view');
    views.forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
}
