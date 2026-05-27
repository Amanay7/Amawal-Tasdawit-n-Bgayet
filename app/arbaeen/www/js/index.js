let bookData = [];
let currentChapterId = null;
let currentFontSize = 18;
let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
let highlights = JSON.parse(localStorage.getItem('highlights')) || {}; // chapterId: [html string]

document.addEventListener('deviceready', onDeviceReady, false);
// For browser testing
if (!window.cordova) {
    document.addEventListener('DOMContentLoaded', onDeviceReady);
}

function onDeviceReady() {
    fetchData();
    setupHighlighting();
}

async function fetchData() {
    try {
        const response = await fetch('data.json');
        bookData = await response.json();
        renderChapters();
    } catch (error) {
        console.error("Error loading data:", error);
        document.getElementById('chapters-list').innerHTML = "<p>خطأ في تحميل البيانات.</p>";
    }
}

function renderChapters() {
    const list = document.getElementById('chapters-list');
    list.innerHTML = '';
    bookData.forEach(chapter => {
        const div = document.createElement('div');
        div.className = 'chapter-card';
        div.textContent = chapter.title;
        div.onclick = () => showChapter(chapter.id);
        list.appendChild(div);
    });
}

function showChapter(id) {
    currentChapterId = id;
    const chapter = bookData.find(c => c.id === id);
    if (!chapter) return;

    document.getElementById('chapters-list').style.display = 'none';
    document.getElementById('bookmarks-view').style.display = 'none';
    document.getElementById('content-view').style.display = 'block';
    document.getElementById('backBtn').style.display = 'block';

    document.getElementById('chapter-title').textContent = chapter.title;

    // Check if we have saved highlights
    if (highlights[id]) {
        document.getElementById('text-container').innerHTML = highlights[id];
    } else {
        document.getElementById('text-container').innerHTML = `
            <div id="hadith-content" class="hadith-text">${chapter.hadith}</div>
            <h3>شرح ابن عثيمين:</h3>
            <div id="explanation-content" class="explanation-text">${chapter.explanation.replace(/\n/g, '<br>')}</div>
        `;
    }

    // Audio setup
    const audioContainer = document.getElementById('audio-container');
    const audioPlayer = document.getElementById('audio-player');

    // Assuming audio files are named audio/hadith_1.mp3, etc.
    const audioSrc = `audio/hadith_${id}.mp3`;
    audioPlayer.src = audioSrc;
    audioContainer.style.display = 'block';

    updateBookmarkBtn();
}

function showChapters() {
    // Save highlights before leaving
    if (currentChapterId) {
        highlights[currentChapterId] = document.getElementById('text-container').innerHTML;
        localStorage.setItem('highlights', JSON.stringify(highlights));
    }

    document.getElementById('chapters-list').style.display = 'block';
    document.getElementById('content-view').style.display = 'none';
    document.getElementById('bookmarks-view').style.display = 'none';
    document.getElementById('audio-container').style.display = 'none';
    document.getElementById('backBtn').style.display = 'none';
    document.getElementById('audio-player').pause();
    currentChapterId = null;
}

function changeFontSize(delta) {
    currentFontSize += delta;
    if (currentFontSize < 12) currentFontSize = 12;
    if (currentFontSize > 36) currentFontSize = 36;
    document.documentElement.style.setProperty('--font-size', currentFontSize + 'px');
}

// --- Highlighting Feature ---
function setupHighlighting() {
    const contentView = document.getElementById('content-view');

    // Add a highlight button that appears on selection
    const highlightBtn = document.createElement('button');
    highlightBtn.id = 'highlight-btn';
    highlightBtn.textContent = 'تظليل';
    highlightBtn.style.position = 'absolute';
    highlightBtn.style.display = 'none';
    highlightBtn.style.zIndex = '1001';
    highlightBtn.style.backgroundColor = '#f1c40f';
    highlightBtn.style.color = '#333';
    document.body.appendChild(highlightBtn);

    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        if (selection.toString().length > 0 && document.getElementById('content-view').style.display === 'block') {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            highlightBtn.style.top = `${rect.top + window.scrollY - 40}px`;
            highlightBtn.style.left = `${rect.left + (rect.width / 2) - 30}px`;
            highlightBtn.style.display = 'block';
        } else {
            highlightBtn.style.display = 'none';
        }
    });

    highlightBtn.addEventListener('click', () => {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;

        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.className = 'highlight';

        // Extract contents and append to span
        span.appendChild(range.extractContents());
        range.insertNode(span);

        // Remove selection and hide button
        selection.removeAllRanges();
        highlightBtn.style.display = 'none';

        // Save state
        if (currentChapterId) {
            highlights[currentChapterId] = document.getElementById('text-container').innerHTML;
            localStorage.setItem('highlights', JSON.stringify(highlights));
        }
    });
}

// --- Bookmarking Feature ---
function toggleBookmarkCurrent() {
    if (!currentChapterId) return;

    const index = bookmarks.indexOf(currentChapterId);
    if (index === -1) {
        bookmarks.push(currentChapterId);
    } else {
        bookmarks.splice(index, 1);
    }

    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    updateBookmarkBtn();
}

function updateBookmarkBtn() {
    const btn = document.querySelector('.bookmark-btn');
    if (!btn || !currentChapterId) return;

    if (bookmarks.includes(currentChapterId)) {
        btn.textContent = 'إزالة العلامة المرجعية';
        btn.style.backgroundColor = '#e74c3c';
    } else {
        btn.textContent = 'حفظ كعلامة مرجعية';
        btn.style.backgroundColor = '#f39c12';
    }
}

function toggleBookmarks() {
    const chaptersList = document.getElementById('chapters-list');
    const bookmarksView = document.getElementById('bookmarks-view');
    const contentView = document.getElementById('content-view');

    // If currently looking at content, save state
    if (currentChapterId) {
        highlights[currentChapterId] = document.getElementById('text-container').innerHTML;
        localStorage.setItem('highlights', JSON.stringify(highlights));
        document.getElementById('audio-player').pause();
        document.getElementById('audio-container').style.display = 'none';
        contentView.style.display = 'none';
        currentChapterId = null;
    }

    if (bookmarksView.style.display === 'block') {
        // Switch to chapters
        bookmarksView.style.display = 'none';
        chaptersList.style.display = 'block';
        document.getElementById('backBtn').style.display = 'none';
    } else {
        // Switch to bookmarks
        chaptersList.style.display = 'none';
        bookmarksView.style.display = 'block';
        document.getElementById('backBtn').style.display = 'block';
        document.getElementById('backBtn').onclick = toggleBookmarks;
        renderBookmarks();
    }
}

function renderBookmarks() {
    const list = document.getElementById('bookmarks-list');
    list.innerHTML = '';

    if (bookmarks.length === 0) {
        list.innerHTML = '<p>لا توجد علامات مرجعية محفوظة.</p>';
        return;
    }

    bookmarks.forEach(id => {
        const chapter = bookData.find(c => c.id === id);
        if (chapter) {
            const div = document.createElement('div');
            div.className = 'chapter-card';
            div.textContent = chapter.title;
            div.onclick = () => {
                document.getElementById('backBtn').onclick = showChapters;
                showChapter(id);
            };
            list.appendChild(div);
        }
    });
}
