let appData = [];
let currentHadith = null;
let media = null;
let mediaTimer = null;
let fontSize = 18;

document.addEventListener('deviceready', onDeviceReady, false);

// Fallback for browser testing
if (!window.cordova) {
    window.onload = onDeviceReady;
}

function onDeviceReady() {
    loadData();
    setupEventListeners();
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            appData = data;
            renderList(appData);
        })
        .catch(error => {
            console.error('Error loading data:', error);
            document.getElementById('hadith-list').innerHTML = '<li>خطأ في تحميل البيانات</li>';
        });
}

function renderList(data, filterBookmarks = false) {
    const listEl = document.getElementById('hadith-list');
    listEl.innerHTML = '';

    let bookmarks = getBookmarks();

    data.forEach(item => {
        if (filterBookmarks && !bookmarks.includes(item.number)) {
            return;
        }

        const li = document.createElement('li');
        li.className = 'hadith-item';
        li.innerHTML = `<h3>الحديث ${getOrdinal(item.number)}</h3><p>${item.text.substring(0, 50)}...</p>`;
        li.onclick = () => showDetail(item.number);
        listEl.appendChild(li);
    });

    if (listEl.innerHTML === '') {
        listEl.innerHTML = '<li style="padding: 15px; text-align: center;">لا توجد عناصر</li>';
    }
}

function showDetail(id) {
    currentHadith = appData.find(item => item.number === id);
    if (!currentHadith) return;

    document.getElementById('list-view').classList.add('hidden');
    document.getElementById('detail-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.remove('hidden');

    document.getElementById('detail-title').innerText = `الحديث ${getOrdinal(currentHadith.number)}`;

    const textEl = document.getElementById('detail-text');
    const expEl = document.getElementById('detail-explanation');

    // Set text directly, will apply highlights later
    textEl.innerHTML = currentHadith.text;
    expEl.innerHTML = currentHadith.explanation;

    // Update Bookmark Button
    updateBookmarkButton();

    // Apply Highlights
    applyHighlights();

    // Reset Audio
    stopAudio();
}

function showList() {
    document.getElementById('detail-view').classList.add('hidden');
    document.getElementById('list-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    stopAudio();
    currentHadith = null;

    // Refresh list in case bookmarks changed
    const activeTab = document.querySelector('.tab-btn.active').getAttribute('data-target');
    renderList(appData, activeTab === 'bookmarks');
}

function setupEventListeners() {
    document.getElementById('back-btn').addEventListener('click', showList);

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderList(appData, e.target.getAttribute('data-target') === 'bookmarks');
        });
    });

    // Zoom
    document.getElementById('zoom-in-btn').addEventListener('click', () => {
        if (fontSize < 36) {
            fontSize += 2;
            document.body.style.fontSize = fontSize + 'px';
        }
    });
    document.getElementById('zoom-out-btn').addEventListener('click', () => {
        if (fontSize > 12) {
            fontSize -= 2;
            document.body.style.fontSize = fontSize + 'px';
        }
    });

    // Audio
    document.getElementById('play-pause-btn').addEventListener('click', toggleAudio);
    document.getElementById('stop-btn').addEventListener('click', stopAudio);
}

// Audio Functions
function getAudioPath(url) {
    if (!window.cordova) return url;
    let path = window.location.pathname;
    path = path.replace(/\/index\.html$/, '');
    return path + '/' + url;
}

function toggleAudio() {
    if (!currentHadith) return;

    const btn = document.getElementById('play-pause-btn');

    if (media) {
        // Assume playing, so pause it
        if (btn.innerText === 'إيقاف مؤقت') {
            media.pause();
            btn.innerText = 'استمرار';
        } else {
            media.play();
            btn.innerText = 'إيقاف مؤقت';
        }
    } else {
        // Create and play
        const src = getAudioPath(currentHadith.audio);
        if (window.cordova && window.Media) {
            media = new Media(src,
                () => { // Success
                    stopAudio();
                },
                (err) => { // Error
                    console.error("Audio Error:", err);
                    stopAudio();
                }
            );
            media.play();

            // Progress Bar
            mediaTimer = setInterval(() => {
                media.getCurrentPosition((pos) => {
                    if (pos > -1) {
                        const dur = media.getDuration();
                        if (dur > 0) {
                            const percent = (pos / dur) * 100;
                            document.getElementById('progress-bar').style.width = percent + '%';
                        }
                    }
                }, (e) => console.log("Error getting position", e));
            }, 1000);
        } else {
            // Browser fallback
            media = new Audio(src);
            media.play();
            media.onended = stopAudio;
            media.ontimeupdate = () => {
                if (media.duration) {
                    const percent = (media.currentTime / media.duration) * 100;
                    document.getElementById('progress-bar').style.width = percent + '%';
                }
            };
        }
        btn.innerText = 'إيقاف مؤقت';
    }
}

function stopAudio() {
    if (media) {
        if (window.cordova && window.Media) {
            media.stop();
            media.release();
        } else {
            media.pause();
            media.currentTime = 0;
        }
        media = null;
    }
    if (mediaTimer) {
        clearInterval(mediaTimer);
        mediaTimer = null;
    }
    document.getElementById('play-pause-btn').innerText = 'تشغيل';
    document.getElementById('progress-bar').style.width = '0%';
}

// Helpers
function getOrdinal(n) {
    const ordinals = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
        "الحادي والأربعون", "الثاني والأربعون"];
    return ordinals[n-1] || n.toString();
}

// Placeholder for Bookmark and Highlight
function getBookmarks() { return []; }
function updateBookmarkButton() {}
function applyHighlights() {}

// Bookmarking
function getBookmarks() {
    try {
        return JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
    } catch {
        return [];
    }
}

function saveBookmarks(bookmarks) {
    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
}

function toggleBookmark() {
    if (!currentHadith) return;
    let bookmarks = getBookmarks();
    if (bookmarks.includes(currentHadith.number)) {
        bookmarks = bookmarks.filter(b => b !== currentHadith.number);
    } else {
        bookmarks.push(currentHadith.number);
    }
    saveBookmarks(bookmarks);
    updateBookmarkButton();
}

function updateBookmarkButton() {
    const btn = document.getElementById('bookmark-btn');
    if (!currentHadith) return;
    const isBookmarked = getBookmarks().includes(currentHadith.number);
    if (isBookmarked) {
        btn.innerText = 'إزالة من المفضلة';
        btn.classList.add('bookmarked');
    } else {
        btn.innerText = 'حفظ في المفضلة';
        btn.classList.remove('bookmarked');
    }
}

// Highlighting
function getHighlights() {
    try {
        return JSON.parse(localStorage.getItem('arbaeen_highlights')) || {};
    } catch {
        return {};
    }
}

function saveHighlights(highlights) {
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
}

function applyHighlights() {
    if (!currentHadith) return;
    const highlights = getHighlights();
    const hadithHighlights = highlights[currentHadith.number];
    if (!hadithHighlights || hadithHighlights.length === 0) return;

    // Simple implementation: find and wrap exact strings.
    // For a more robust app, range-based highlighting is preferred, but text search is adequate here.
    const textEl = document.getElementById('detail-text');
    const expEl = document.getElementById('detail-explanation');

    let textHtml = currentHadith.text;
    let expHtml = currentHadith.explanation;

    hadithHighlights.forEach(hl => {
        // Escape regex characters
        const safeHl = hl.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`(${safeHl})`, 'g');
        textHtml = textHtml.replace(regex, '<span class="highlight">$1</span>');
        expHtml = expHtml.replace(regex, '<span class="highlight">$1</span>');
    });

    textEl.innerHTML = textHtml;
    expEl.innerHTML = expHtml;
}

function clearHighlights() {
    if (!currentHadith) return;
    let highlights = getHighlights();
    delete highlights[currentHadith.number];
    saveHighlights(highlights);

    const textEl = document.getElementById('detail-text');
    const expEl = document.getElementById('detail-explanation');
    textEl.innerHTML = currentHadith.text;
    expEl.innerHTML = currentHadith.explanation;
}

// Handle text selection
let selectedText = '';
document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    const popup = document.getElementById('highlight-popup');

    if (selection && selection.toString().trim() !== '' && document.getElementById('detail-view').classList.contains('hidden') === false) {
        selectedText = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        popup.style.top = (rect.top - 40) + 'px';
        popup.style.left = (rect.left + (rect.width/2) - 30) + 'px';
        popup.classList.remove('hidden');
    } else {
        setTimeout(() => {
            if (window.getSelection().toString().trim() === '') {
                popup.classList.add('hidden');
                selectedText = '';
            }
        }, 100);
    }
});

document.addEventListener('touchend', () => {
    // Selection change triggers on touchend as well
});

document.getElementById('highlight-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (selectedText && currentHadith) {
        let highlights = getHighlights();
        if (!highlights[currentHadith.number]) {
            highlights[currentHadith.number] = [];
        }
        // Avoid duplicates or too short highlights
        if (selectedText.length > 2 && !highlights[currentHadith.number].includes(selectedText)) {
            highlights[currentHadith.number].push(selectedText);
            saveHighlights(highlights);
            applyHighlights();
        }
        window.getSelection().removeAllRanges();
        document.getElementById('highlight-popup').classList.add('hidden');
    }
});

// Setup these listeners
document.getElementById('bookmark-btn').addEventListener('click', toggleBookmark);
document.getElementById('clear-highlights-btn').addEventListener('click', clearHighlights);
