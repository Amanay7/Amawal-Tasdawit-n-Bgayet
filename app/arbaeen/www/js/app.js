document.addEventListener('deviceready', initApp, false);
// fallback for browser testing
if(!window.cordova) {
    document.addEventListener('DOMContentLoaded', initApp);
}

let bookData = [];
let currentHadith = null;
let currentZoom = 18; // base font size in px
let isHighlightMode = false;

async function initApp() {
    try {
        const response = await fetch('data/book.json');
        bookData = await response.json();
        renderChapters();
        setupEventListeners();
        loadBookmark();
    } catch (error) {
        console.error("Error loading book data:", error);
        document.getElementById('chapters-list').innerHTML = "<p>عذراً، حدث خطأ في تحميل البيانات.</p>";
    }
}

function renderChapters() {
    const listDiv = document.getElementById('chapters-list');
    listDiv.innerHTML = '';

    bookData.forEach(hadith => {
        const card = document.createElement('div');
        card.className = 'chapter-card';
        card.innerHTML = `<h3>${hadith.title}</h3>`;
        card.onclick = () => showHadith(hadith.id);
        listDiv.appendChild(card);
    });
}

function showHadith(id) {
    currentHadith = bookData.find(h => h.id === id);
    if (!currentHadith) return;

    document.getElementById('chapters-list').className = 'view-hidden';
    document.getElementById('hadith-view').className = 'view-active';

    document.getElementById('hadith-title').textContent = currentHadith.title;

    // Process text for highlighting support
    document.getElementById('hadith-text').innerHTML = processTextForHighlight(currentHadith.text);
    document.getElementById('hadith-explanation').innerHTML = processTextForHighlight(currentHadith.explanation);

    // Set audio source
    const audioEl = document.getElementById('audio-element');
    audioEl.src = `audio/hadith_${id}.mp3`;
    audioEl.load();

    // Restore highlights if any
    restoreHighlights(id);

    // Scroll to top
    window.scrollTo(0, 0);
}

function goBack() {
    document.getElementById('hadith-view').className = 'view-hidden';
    document.getElementById('chapters-list').className = 'view-active';
    const audioEl = document.getElementById('audio-element');
    audioEl.pause();
    isHighlightMode = false;
    document.getElementById('btn-highlight').classList.remove('active');
}

function setupEventListeners() {
    document.getElementById('btn-back').addEventListener('click', goBack);

    // Zoom
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
        if (currentZoom < 36) {
            currentZoom += 2;
            document.body.style.fontSize = currentZoom + 'px';
        }
    });

    document.getElementById('btn-zoom-out').addEventListener('click', () => {
        if (currentZoom > 12) {
            currentZoom -= 2;
            document.body.style.fontSize = currentZoom + 'px';
        }
    });

    // Bookmark
    document.getElementById('btn-bookmark').addEventListener('click', () => {
        if (currentHadith) {
            localStorage.setItem('arbaeen_bookmark', currentHadith.id);
            alert('تم حفظ العلامة المرجعية بنجاح.');
        }
    });

    // Highlight mode toggle
    document.getElementById('btn-highlight').addEventListener('click', (e) => {
        isHighlightMode = !isHighlightMode;
        e.target.classList.toggle('active');
    });

    // Event delegation for text spans
    document.getElementById('hadith-content').addEventListener('click', (e) => {
        if (isHighlightMode && e.target.classList.contains('word')) {
            e.target.classList.toggle('highlighted');
            saveHighlights(currentHadith.id);
        }
    });
}

function loadBookmark() {
    const bookmark = localStorage.getItem('arbaeen_bookmark');
    if (bookmark) {
        // Optional: Add a visual indicator on the chapter card
        console.log("Bookmarked:", bookmark);
    }
}

// Wrap words in spans to allow individual clicking for highlights
function processTextForHighlight(text) {
    return text.split(' ').map((word, index) => {
        return `<span class="word" data-index="${index}">${word}</span>`;
    }).join(' ');
}

function saveHighlights(hadithId) {
    const textWords = document.querySelectorAll('#hadith-text .word.highlighted');
    const expWords = document.querySelectorAll('#hadith-explanation .word.highlighted');

    const highlights = {
        text: Array.from(textWords).map(w => w.getAttribute('data-index')),
        explanation: Array.from(expWords).map(w => w.getAttribute('data-index'))
    };

    localStorage.setItem(`arbaeen_highlights_${hadithId}`, JSON.stringify(highlights));
}

function restoreHighlights(hadithId) {
    const saved = localStorage.getItem(`arbaeen_highlights_${hadithId}`);
    if (saved) {
        const highlights = JSON.parse(saved);

        highlights.text.forEach(idx => {
            const el = document.querySelector(`#hadith-text .word[data-index="${idx}"]`);
            if(el) el.classList.add('highlighted');
        });

        highlights.explanation.forEach(idx => {
            const el = document.querySelector(`#hadith-explanation .word[data-index="${idx}"]`);
            if(el) el.classList.add('highlighted');
        });
    }
}
