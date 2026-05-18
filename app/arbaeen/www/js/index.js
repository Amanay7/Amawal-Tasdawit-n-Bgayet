document.addEventListener('deviceready', onDeviceReady, false);
document.addEventListener('DOMContentLoaded', initApp, false);

let currentHadithId = null;
let baseFontSize = 1.1; // rem

function onDeviceReady() {
    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    initApp();
}

function initApp() {
    renderChaptersList();
    setupEventListeners();
    checkBookmark();
}

function renderChaptersList(searchQuery = '') {
    const listContainer = document.getElementById('chapters-list');
    listContainer.innerHTML = '';

    const bookmarkedId = localStorage.getItem('bookmarkedHadith');

    const filtered = hadithsData.filter(h =>
        h.title.includes(searchQuery) || h.text.includes(searchQuery)
    );

    filtered.forEach(hadith => {
        const card = document.createElement('div');
        card.className = 'chapter-card';
        card.onclick = () => openHadith(hadith.id);

        let bookmarkHtml = '';
        if (bookmarkedId && parseInt(bookmarkedId) === hadith.id) {
            bookmarkHtml = '<span class="bookmark-icon">🔖</span>';
        }

        card.innerHTML = `${bookmarkHtml}<h3>${hadith.title}</h3>`;
        listContainer.appendChild(card);
    });
}

function setupEventListeners() {
    // Search
    document.getElementById('searchInput').addEventListener('input', (e) => {
        renderChaptersList(e.target.value);
    });

    // Navigation
    document.getElementById('back-btn').addEventListener('click', closeHadith);

    // Zoom
    document.getElementById('zoom-in').addEventListener('click', () => adjustZoom(0.1));
    document.getElementById('zoom-out').addEventListener('click', () => adjustZoom(-0.1));

    // Audio
    document.getElementById('audio-btn').addEventListener('click', toggleAudio);

    // Highlight
    document.getElementById('highlight-btn').addEventListener('click', highlightSelection);

    // Bookmark
    document.getElementById('bookmark-btn').addEventListener('click', toggleBookmark);
}

function openHadith(id) {
    currentHadithId = id;
    const hadith = hadithsData.find(h => h.id === id);
    if (!hadith) return;

    // Load saved content if exists (for highlights), else load raw text
    const savedText = localStorage.getItem(`hadith_${id}_text`);
    const savedExp = localStorage.getItem(`hadith_${id}_exp`);

    document.getElementById('detail-title').innerText = hadith.title.split(':')[0]; // Short title
    document.getElementById('hadith-text').innerHTML = savedText || hadith.text.replace(/\n/g, '<br>');
    document.getElementById('hadith-explanation').innerHTML = savedExp || hadith.explanation.replace(/\n/g, '<br>');

    // Apply base font size
    updateFontSize();

    // Switch screen
    document.getElementById('home-screen').classList.remove('active');
    document.getElementById('detail-screen').classList.add('active');

    // Update bookmark icon state
    updateBookmarkBtnState();
}

function closeHadith() {
    stopAudio();
    document.getElementById('detail-screen').classList.remove('active');
    document.getElementById('home-screen').classList.add('active');
    renderChaptersList(document.getElementById('searchInput').value); // Refresh to show bookmark changes
    currentHadithId = null;
}

function adjustZoom(change) {
    baseFontSize += change;
    if (baseFontSize < 0.8) baseFontSize = 0.8;
    if (baseFontSize > 2.5) baseFontSize = 2.5;
    updateFontSize();
}

function updateFontSize() {
    const textElements = document.querySelectorAll('.text-content');
    textElements.forEach(el => {
        el.style.fontSize = baseFontSize + 'rem';
    });
}

/* ==========================
   Highlighting Feature
   ========================== */
function highlightSelection() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);

    // Ensure selection is inside text-content
    const container1 = range.startContainer.parentElement.closest('.text-content');
    const container2 = range.endContainer.parentElement.closest('.text-content');

    if (container1 && container1 === container2) {
        const span = document.createElement('span');
        span.className = 'highlighted';
        try {
            range.surroundContents(span);
            selection.removeAllRanges();
            saveHighlights(container1.id);
        } catch (e) {
            alert("لا يمكن تظليل هذا الجزء بسبب تداخل مع تظليل سابق.");
        }
    }
}

function saveHighlights(containerId) {
    if (!currentHadithId) return;
    const content = document.getElementById(containerId).innerHTML;
    if (containerId === 'hadith-text') {
        localStorage.setItem(`hadith_${currentHadithId}_text`, content);
    } else if (containerId === 'hadith-explanation') {
        localStorage.setItem(`hadith_${currentHadithId}_exp`, content);
    }
}

/* ==========================
   Bookmark Feature
   ========================== */
function toggleBookmark() {
    if (!currentHadithId) return;
    const currentBookmark = localStorage.getItem('bookmarkedHadith');

    if (currentBookmark && parseInt(currentBookmark) === currentHadithId) {
        // Remove bookmark
        localStorage.removeItem('bookmarkedHadith');
    } else {
        // Set bookmark
        localStorage.setItem('bookmarkedHadith', currentHadithId);
    }
    updateBookmarkBtnState();
}

function updateBookmarkBtnState() {
    const btn = document.getElementById('bookmark-btn');
    const currentBookmark = localStorage.getItem('bookmarkedHadith');
    if (currentBookmark && parseInt(currentBookmark) === currentHadithId) {
        btn.style.color = 'var(--highlight-color)';
    } else {
        btn.style.color = 'white';
    }
}

function checkBookmark() {
    // optional: could auto-open the bookmarked hadith on start
}

/* ==========================
   Audio (Text-to-Speech)
   ========================== */
let isPlaying = false;

function toggleAudio() {
    if (isPlaying) {
        stopAudio();
    } else {
        playAudio();
    }
}

function playAudio() {
    if (!currentHadithId) return;
    if (!('speechSynthesis' in window)) {
        alert("خاصية القراءة الصوتية غير مدعومة في جهازك.");
        return;
    }

    const hadith = hadithsData.find(h => h.id === currentHadithId);
    // Combine text to read
    const textToRead = "نص الحديث. " + hadith.text + ". الشرح للشيخ ابن عثيمين. " + hadith.explanation;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'ar-SA';
    // Adjust rate for natural voice
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    // Try to pick a male voice if available (dependent on OS)
    const voices = speechSynthesis.getVoices();
    const arabicVoices = voices.filter(v => v.lang.startsWith('ar'));
    if (arabicVoices.length > 0) {
        // Just pick the first Arabic voice available, or specific if known male
        utterance.voice = arabicVoices[0];
    }

    utterance.onstart = () => {
        isPlaying = true;
        document.getElementById('audio-btn').innerText = '⏸️'; // Pause icon
    };

    utterance.onend = () => {
        isPlaying = false;
        document.getElementById('audio-btn').innerText = '🔊';
    };

    utterance.onerror = (e) => {
        console.error("Speech error", e);
        isPlaying = false;
        document.getElementById('audio-btn').innerText = '🔊';
    };

    speechSynthesis.speak(utterance);
}

function stopAudio() {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }
    isPlaying = false;
    const audioBtn = document.getElementById('audio-btn');
    if(audioBtn) audioBtn.innerText = '🔊';
}

// Ensure voices are loaded
if ('speechSynthesis' in window && speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = () => {};
}
