document.addEventListener('deviceready', onDeviceReady, false);

// Global state
let hadithsData = [];
let currentHadithId = null;
let currentFontSize = 18;
const MAX_FONT_SIZE = 36;
const MIN_FONT_SIZE = 14;

// Audio objects
let hadithAudio = null;
let explanationAudio = null;

// DOM Elements
const homeView = document.getElementById('home-view');
const detailView = document.getElementById('detail-view');
const hadithList = document.getElementById('hadith-list');
const backBtn = document.getElementById('back-btn');
const zoomInBtn = document.getElementById('zoom-in-btn');
const zoomOutBtn = document.getElementById('zoom-out-btn');
const bookmarkBtn = document.getElementById('bookmark-btn');

const detailTitle = document.getElementById('detail-title');
const detailText = document.getElementById('detail-text');
const detailExplanation = document.getElementById('detail-explanation');
const playHadithBtn = document.getElementById('play-hadith-btn');
const playExplanationBtn = document.getElementById('play-explanation-btn');

function onDeviceReady() {
    loadData();
    setupEventListeners();
}

// For browser testing where deviceready might not fire if cordova.js isn't loaded properly
if (!window.cordova) {
    window.addEventListener('DOMContentLoaded', () => {
        onDeviceReady();
    });
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        hadithsData = await response.json();
        renderHomeList();
    } catch (error) {
        console.error('Error loading data:', error);
        hadithList.innerHTML = '<li>خطأ في تحميل البيانات</li>';
    }
}

function getBookmarks() {
    const b = localStorage.getItem('arbaeen_bookmarks');
    return b ? JSON.parse(b) : [];
}

function toggleBookmark(id) {
    let bookmarks = getBookmarks();
    if (bookmarks.includes(id)) {
        bookmarks = bookmarks.filter(b => b !== id);
    } else {
        bookmarks.push(id);
    }
    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
}

function getHighlights(id) {
    const h = localStorage.getItem('arbaeen_highlights');
    const highlights = h ? JSON.parse(h) : {};
    return highlights[id] || [];
}

function saveHighlight(id, wordIndex) {
    const h = localStorage.getItem('arbaeen_highlights');
    const highlights = h ? JSON.parse(h) : {};
    if (!highlights[id]) highlights[id] = [];

    const idx = highlights[id].indexOf(wordIndex);
    if (idx > -1) {
        highlights[id].splice(idx, 1); // remove highlight
    } else {
        highlights[id].push(wordIndex); // add highlight
    }
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
}

function renderHomeList() {
    hadithList.innerHTML = '';
    const bookmarks = getBookmarks();

    hadithsData.forEach(hadith => {
        const li = document.createElement('li');

        const titleSpan = document.createElement('span');
        titleSpan.textContent = hadith.title;

        const iconSpan = document.createElement('span');
        iconSpan.className = 'bookmark-icon';
        if (bookmarks.includes(hadith.id)) {
            iconSpan.textContent = '🔖';
        }

        li.appendChild(titleSpan);
        li.appendChild(iconSpan);

        li.addEventListener('click', () => showDetail(hadith.id));
        hadithList.appendChild(li);
    });
}

function wrapWords(text, hadithId, containerId) {
    // Split text into words, keeping spaces
    const words = text.split(/(\s+)/);
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    const highlights = getHighlights(`${hadithId}_${containerId}`);

    let wordIndex = 0;
    words.forEach(word => {
        if (word.trim() === '') {
            container.appendChild(document.createTextNode(word));
        } else {
            const span = document.createElement('span');
            span.textContent = word;
            span.className = 'word';
            span.dataset.index = wordIndex;

            if (highlights.includes(wordIndex)) {
                span.classList.add('highlighted');
            }

            span.addEventListener('click', function() {
                this.classList.toggle('highlighted');
                saveHighlight(`${hadithId}_${containerId}`, parseInt(this.dataset.index));
            });

            container.appendChild(span);
            wordIndex++;
        }
    });
}

function showDetail(id) {
    currentHadithId = id;
    const hadith = hadithsData.find(h => h.id === id);
    if (!hadith) return;

    detailTitle.textContent = hadith.title;

    wrapWords(hadith.text, id, 'detail-text');
    wrapWords(hadith.explanation, id, 'detail-explanation');

    // Update bookmark button state
    updateBookmarkButtonState();

    // Toggle views
    homeView.classList.add('hidden');
    detailView.classList.remove('hidden');

    // Show header controls
    backBtn.classList.remove('hidden');
    zoomInBtn.classList.remove('hidden');
    zoomOutBtn.classList.remove('hidden');
    bookmarkBtn.classList.remove('hidden');

    updateFontSize();
    stopAudio();
}

function showHome() {
    currentHadithId = null;
    stopAudio();

    // Refresh list to update bookmark icons
    renderHomeList();

    // Toggle views
    detailView.classList.add('hidden');
    homeView.classList.remove('hidden');

    // Hide header controls
    backBtn.classList.add('hidden');
    zoomInBtn.classList.add('hidden');
    zoomOutBtn.classList.add('hidden');
    bookmarkBtn.classList.add('hidden');
}

function updateBookmarkButtonState() {
    if (!currentHadithId) return;
    const bookmarks = getBookmarks();
    if (bookmarks.includes(currentHadithId)) {
        bookmarkBtn.classList.add('bookmarked');
    } else {
        bookmarkBtn.classList.remove('bookmarked');
    }
}

function updateFontSize() {
    detailText.style.fontSize = `${currentFontSize}px`;
    detailExplanation.style.fontSize = `${currentFontSize}px`;
}

function playAudio(type) {
    if (!currentHadithId) return;

    stopAudio(); // Stop any currently playing audio

    const basePath = 'audio/';
    const filename = type === 'hadith' ? `hadith_${currentHadithId}.mp3` : `explanation_${currentHadithId}.mp3`;
    const btn = type === 'hadith' ? playHadithBtn : playExplanationBtn;

    // Note: In a real Cordova app with cordova-plugin-media, you might use new Media().
    // We'll use HTML5 Audio which works in modern webviews.
    const audio = new Audio(basePath + filename);

    audio.play().then(() => {
        btn.textContent = '⏸ إيقاف';
    }).catch(err => {
        console.error("Audio play failed. File might be missing.", err);
        alert("ملف الصوت غير متوفر");
    });

    audio.onended = () => {
        btn.textContent = '▶ تشغيل';
    };

    if (type === 'hadith') {
        hadithAudio = audio;
    } else {
        explanationAudio = audio;
    }
}

function stopAudio() {
    if (hadithAudio) {
        hadithAudio.pause();
        hadithAudio.currentTime = 0;
        playHadithBtn.textContent = '▶ تشغيل';
    }
    if (explanationAudio) {
        explanationAudio.pause();
        explanationAudio.currentTime = 0;
        playExplanationBtn.textContent = '▶ تشغيل';
    }
}

function setupEventListeners() {
    backBtn.addEventListener('click', showHome);

    zoomInBtn.addEventListener('click', () => {
        if (currentFontSize < MAX_FONT_SIZE) {
            currentFontSize += 2;
            updateFontSize();
        }
    });

    zoomOutBtn.addEventListener('click', () => {
        if (currentFontSize > MIN_FONT_SIZE) {
            currentFontSize -= 2;
            updateFontSize();
        }
    });

    bookmarkBtn.addEventListener('click', () => {
        if (currentHadithId) {
            toggleBookmark(currentHadithId);
            updateBookmarkButtonState();
        }
    });

    playHadithBtn.addEventListener('click', () => {
        if (hadithAudio && !hadithAudio.paused) {
            stopAudio();
        } else {
            playAudio('hadith');
        }
    });

    playExplanationBtn.addEventListener('click', () => {
        if (explanationAudio && !explanationAudio.paused) {
            stopAudio();
        } else {
            playAudio('explanation');
        }
    });
}