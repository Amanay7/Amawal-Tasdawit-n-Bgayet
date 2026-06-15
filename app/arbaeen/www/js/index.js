document.addEventListener('deviceready', onDeviceReady, false);

let appData = [];
let currentAudio = null;
let currentZoom = 1;
let currentChapter = null;

async function onDeviceReady() {
    try {
        const response = await fetch('data.json');
        appData = await response.json();
        renderList();
        loadBookmarks();
    } catch (e) {
        console.error("Error loading data", e);
    }

    setupEventListeners();
}

function renderList() {
    const listView = document.getElementById('listView');
    listView.innerHTML = '';

    appData.forEach(item => {
        const card = document.createElement('div');
        card.className = 'chapter-card';
        card.innerHTML = `
            <h2>الحديث ${item.number}</h2>
            <div class="chapter-preview">${item.text}</div>
        `;
        card.onclick = () => openDetail(item);
        listView.appendChild(card);
    });
}

function openDetail(item) {
    currentChapter = item;
    document.getElementById('listView').style.display = 'none';
    document.getElementById('detailView').classList.add('active');
    document.getElementById('backBtn').style.display = 'block';
    document.getElementById('audioControls').style.display = 'flex';

    document.getElementById('detailTitle').innerText = `الحديث ${item.number}`;

    // Set the initial text
    document.getElementById('hadithText').innerHTML = item.text;
    document.getElementById('explanationText').innerHTML = item.explanation;

    applyHighlights(item.number);
    updateBookmarkButton(item.number);

    if (currentAudio) {
        currentAudio.stop();
        currentAudio.release();
        currentAudio = null;
    }
}

function closeDetail() {
    if (currentAudio) {
        currentAudio.stop();
        currentAudio.release();
        currentAudio = null;
    }
    document.getElementById('detailView').classList.remove('active');
    document.getElementById('listView').style.display = 'flex';
    document.getElementById('backBtn').style.display = 'none';
    document.getElementById('audioControls').style.display = 'none';
    currentChapter = null;
}

function setupEventListeners() {
    document.getElementById('backBtn').addEventListener('click', closeDetail);

    document.getElementById('zoomBtn').addEventListener('click', () => {
        currentZoom += 0.2;
        if (currentZoom > 2) currentZoom = 1;
        document.body.style.fontSize = `${18 * currentZoom}px`;
    });

    document.getElementById('playBtn').addEventListener('click', playAudio);
    document.getElementById('pauseBtn').addEventListener('click', pauseAudio);
    document.getElementById('stopBtn').addEventListener('click', stopAudio);

    const selectableElements = document.querySelectorAll('.selectable');
    selectableElements.forEach(el => {
        el.addEventListener('touchend', handleSelection);
    });

    // Attach selectionchange to document instead of elements
    document.addEventListener('selectionchange', handleSelection);

    document.getElementById('highlightBtn').addEventListener('click', highlightSelection);
    document.getElementById('bookmarkBtn').addEventListener('click', toggleBookmark);
}

function getAudioPath(number) {
    // We just return relative path for Android Asset
    return 'audio/' + number + '.mp3';
}

function playAudio() {
    if (!currentChapter) return;

    if (!currentAudio) {
        let src = getAudioPath(currentChapter.number);
        if(window.device && device.platform && device.platform.toLowerCase() === 'android') {
            src = '/android_asset/www/' + src;
        }
        currentAudio = new Media(src,
            () => {
                console.log("Audio success");
                document.getElementById('playBtn').style.display = 'block';
                document.getElementById('pauseBtn').style.display = 'none';
                currentAudio.release();
                currentAudio = null;
            },
            (err) => console.log("Audio error", err)
        );
    }

    currentAudio.play();
    document.getElementById('playBtn').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'block';
}

function pauseAudio() {
    if (currentAudio) {
        currentAudio.pause();
        document.getElementById('playBtn').style.display = 'block';
        document.getElementById('pauseBtn').style.display = 'none';
    }
}

function stopAudio() {
    if (currentAudio) {
        currentAudio.stop();
        document.getElementById('playBtn').style.display = 'block';
        document.getElementById('pauseBtn').style.display = 'none';
    }
}

// Highlight Feature
let selectedRange = null;

function handleSelection() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && !selection.isCollapsed) {
        selectedRange = selection.getRangeAt(0);
    } else {
        selectedRange = null;
    }
}

function highlightSelection() {
    if (selectedRange && currentChapter) {
        try {
            const span = document.createElement('span');
            span.className = 'highlight';
            selectedRange.surroundContents(span);

            saveHighlight(currentChapter.number, document.getElementById('hadithText').innerHTML, document.getElementById('explanationText').innerHTML);
            window.getSelection().removeAllRanges();
            selectedRange = null;
        } catch(e) {
            console.warn("Could not highlight selection across multiple nodes", e);
        }
    }
}

function saveHighlight(chapterNumber, hadithHtml, expHtml) {
    try {
        let highlights = JSON.parse(localStorage.getItem('arbaeen_highlights')) || {};
        highlights[chapterNumber] = {
            hadith: hadithHtml,
            explanation: expHtml
        };
        localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
    } catch(e) {
        console.warn("Could not save highlight. Storage limit exceeded?", e);
    }
}

function applyHighlights(chapterNumber) {
    let highlights = JSON.parse(localStorage.getItem('arbaeen_highlights')) || {};
    if (highlights[chapterNumber]) {
        if(highlights[chapterNumber].hadith) {
             document.getElementById('hadithText').innerHTML = highlights[chapterNumber].hadith;
        }
        if(highlights[chapterNumber].explanation) {
             document.getElementById('explanationText').innerHTML = highlights[chapterNumber].explanation;
        }
    }
}

// Bookmark Feature
function toggleBookmark() {
    if (!currentChapter) return;
    let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
    const index = bookmarks.indexOf(currentChapter.number);

    if (index > -1) {
        bookmarks.splice(index, 1);
    } else {
        bookmarks.push(currentChapter.number);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkButton(currentChapter.number);
}

function updateBookmarkButton(number) {
    let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
    const btn = document.getElementById('bookmarkBtn');
    if (bookmarks.includes(number)) {
        btn.innerText = '🔖 محفوظ';
        btn.classList.add('active');
    } else {
        btn.innerText = '🔖 حفظ كعلامة';
        btn.classList.remove('active');
    }
}

function loadBookmarks() {
    // Visual indicators could go here
}

if (!window.cordova) {
    setTimeout(onDeviceReady, 500);
}
