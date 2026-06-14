let hadithData = [];
let currentHadithIndex = null;
let currentZoom = 1;
let media = null;
let isPlaying = false;

document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    loadData();
    setupEventListeners();
    loadBookmarks();
}

// Fallback for browser testing
if (!window.cordova) {
    window.onload = () => {
        onDeviceReady();
    };
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            hadithData = data;
            renderHadithList();
        })
        .catch(error => console.error('Error loading data:', error));
}

function renderHadithList() {
    const listContainer = document.getElementById('hadith-list-container');
    listContainer.innerHTML = '';

    hadithData.forEach((hadith, index) => {
        const item = document.createElement('div');
        item.className = 'hadith-list-item';
        item.textContent = `الحديث ${hadith.number}`;
        item.onclick = () => showHadith(index);
        listContainer.appendChild(item);
    });
}

function showHadith(index) {
    currentHadithIndex = index;
    const hadith = hadithData[index];

    document.getElementById('list-view').style.display = 'none';
    document.getElementById('hadith-view').style.display = 'block';
    document.getElementById('home-btn').style.display = 'block';

    const textContainer = document.getElementById('hadith-text');
    textContainer.innerHTML = hadith.text;

    const expContainer = document.getElementById('explanation-text');
    expContainer.innerHTML = hadith.explanation;

    applyHighlights();
    updateBookmarkUI();
    stopAudio();

    // Setup highlighting events
    setupHighlighting();
}

function goHome() {
    document.getElementById('hadith-view').style.display = 'none';
    document.getElementById('list-view').style.display = 'block';
    document.getElementById('home-btn').style.display = 'none';
    stopAudio();
    currentHadithIndex = null;
}

function setupEventListeners() {
    document.getElementById('home-btn').addEventListener('click', goHome);

    document.getElementById('zoom-in-btn').addEventListener('click', () => {
        if(currentZoom < 2) {
            currentZoom += 0.1;
            applyZoom();
        }
    });

    document.getElementById('zoom-out-btn').addEventListener('click', () => {
        if(currentZoom > 0.8) {
            currentZoom -= 0.1;
            applyZoom();
        }
    });

    document.getElementById('play-btn').addEventListener('click', toggleAudio);

    document.getElementById('bookmark-btn').addEventListener('click', toggleBookmark);

    document.getElementById('tab-all').addEventListener('click', () => switchTab('all'));
    document.getElementById('tab-bookmarks').addEventListener('click', () => switchTab('bookmarks'));
}

function applyZoom() {
    document.getElementById('hadith-text').style.fontSize = `${1.5 * currentZoom}em`;
    document.getElementById('explanation-text').style.fontSize = `${1.3 * currentZoom}em`;
}

function toggleAudio() {
    if (currentHadithIndex === null) return;

    const hadith = hadithData[currentHadithIndex];
    const playBtn = document.getElementById('play-btn');

    if (isPlaying) {
        stopAudio();
        return;
    }

    const audioPath = 'audio/' + hadith.number + '.mp3';

    if (window.cordova) {
        const src = cordova.file.applicationDirectory + 'www/' + audioPath;
        media = new Media(src,
            () => {
                isPlaying = false;
                playBtn.textContent = '▶ تشغيل';
            },
            (err) => console.error('Audio Error', err)
        );
        media.play();
    } else {
        // Browser fallback
        media = new Audio(audioPath);
        media.onended = () => {
            isPlaying = false;
            playBtn.textContent = '▶ تشغيل';
        };
        media.play().catch(e => console.log('Audio playback failed', e));
    }

    isPlaying = true;
    playBtn.textContent = '⏹ إيقاف';
}

function stopAudio() {
    if (media) {
        if (window.cordova) {
            media.stop();
            media.release();
        } else {
            media.pause();
            media.currentTime = 0;
        }
        media = null;
    }
    isPlaying = false;
    document.getElementById('play-btn').textContent = '▶ تشغيل';
}

// Bookmarking
function toggleBookmark() {
    if (currentHadithIndex === null) return;

    let bookmarks = getBookmarks();
    const id = hadithData[currentHadithIndex].number;

    if (bookmarks.includes(id)) {
        bookmarks = bookmarks.filter(b => b !== id);
    } else {
        bookmarks.push(id);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkUI();
    renderBookmarks();
}

function getBookmarks() {
    const saved = localStorage.getItem('arbaeen_bookmarks');
    return saved ? JSON.parse(saved) : [];
}

function updateBookmarkUI() {
    if (currentHadithIndex === null) return;

    const bookmarks = getBookmarks();
    const id = hadithData[currentHadithIndex].number;
    const btn = document.getElementById('bookmark-btn');

    if (bookmarks.includes(id)) {
        btn.textContent = '★ محفوظ';
        btn.classList.add('bookmarked');
    } else {
        btn.textContent = '☆ حفظ';
        btn.classList.remove('bookmarked');
    }
}

function renderBookmarks() {
    const bookmarks = getBookmarks();
    const container = document.getElementById('bookmark-items');
    container.innerHTML = '';

    if (bookmarks.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#777;">لا توجد أحاديث محفوظة</p>';
        return;
    }

    hadithData.forEach((hadith, index) => {
        if (bookmarks.includes(hadith.number)) {
            const item = document.createElement('div');
            item.className = 'hadith-list-item';
            item.textContent = `الحديث ${hadith.number}`;
            item.onclick = () => showHadith(index);
            container.appendChild(item);
        }
    });
}

function loadBookmarks() {
    renderBookmarks();
}

function switchTab(tab) {
    if (tab === 'all') {
        document.getElementById('hadith-list-container').style.display = 'block';
        document.getElementById('bookmark-list').style.display = 'none';
        document.getElementById('tab-all').classList.add('active');
        document.getElementById('tab-bookmarks').classList.remove('active');
    } else {
        document.getElementById('hadith-list-container').style.display = 'none';
        document.getElementById('bookmark-list').style.display = 'block';
        document.getElementById('tab-all').classList.remove('active');
        document.getElementById('tab-bookmarks').classList.add('active');
        renderBookmarks();
    }
}

// Highlighting
function setupHighlighting() {
    document.addEventListener('selectionchange', handleSelection);
    document.addEventListener('touchend', handleSelection);
    document.addEventListener('mouseup', handleSelection);
}

let lastSelectedText = "";

function handleSelection() {
    if (currentHadithIndex === null) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const text = selection.toString().trim();
    if (text.length > 0 && text !== lastSelectedText) {
        lastSelectedText = text;

        // Determine if text is in hadith or explanation
        let type = null;
        let node = selection.anchorNode;
        while (node && node !== document.body) {
            if (node.id === 'hadith-text') type = 'hadith';
            if (node.id === 'explanation-text') type = 'explanation';
            node = node.parentNode;
        }

        if (type && confirm('هل تريد تظليل هذا النص؟')) {
            saveHighlight(currentHadithIndex, type, text);
            selection.removeAllRanges(); // Clear selection
            applyHighlights();
        }
    }
}

function saveHighlight(hadithIndex, type, text) {
    const id = hadithData[hadithIndex].number;
    let highlights = getHighlights();

    if (!highlights[id]) highlights[id] = { hadith: [], explanation: [] };

    if (!highlights[id][type].includes(text)) {
        highlights[id][type].push(text);
        localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
    }
}

function getHighlights() {
    const saved = localStorage.getItem('arbaeen_highlights');
    return saved ? JSON.parse(saved) : {};
}

function applyHighlights() {
    if (currentHadithIndex === null) return;

    const id = hadithData[currentHadithIndex].number;
    const highlights = getHighlights();

    document.getElementById('hadith-text').innerHTML = hadithData[currentHadithIndex].text;
    document.getElementById('explanation-text').innerHTML = hadithData[currentHadithIndex].explanation;

    if (highlights[id]) {
        if (highlights[id].hadith && highlights[id].hadith.length > 0) {
            highlightTextNodes(document.getElementById('hadith-text'), highlights[id].hadith);
        }
        if (highlights[id].explanation && highlights[id].explanation.length > 0) {
            highlightTextNodes(document.getElementById('explanation-text'), highlights[id].explanation);
        }
    }
}

function highlightTextNodes(element, textsToHighlight) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
    const nodes = [];
    let node;
    while(node = walker.nextNode()) {
        nodes.push(node);
    }

    nodes.forEach(node => {
        let nodeText = node.nodeValue;

        textsToHighlight.forEach(text => {
            if (nodeText.includes(text) && text.trim().length > 0) {
                const regex = new RegExp(`(${escapeRegExp(text)})`, 'gi');
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = nodeText.replace(regex, '<span class="highlighted">$1</span>');

                if (tempDiv.innerHTML !== nodeText) {
                    const fragment = document.createDocumentFragment();
                    Array.from(tempDiv.childNodes).forEach(child => fragment.appendChild(child.cloneNode(true)));
                    node.parentNode.replaceChild(fragment, node);
                    // Stop further processing for this node to avoid recursive replacement issues in this basic implementation
                    nodeText = "";
                }
            }
        });
    });
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
