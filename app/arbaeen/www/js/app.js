let currentView = 'list';
let currentHadithId = null;
let isHighlighterActive = false;
let bookmarkedHadiths = JSON.parse(localStorage.getItem('bookmarks')) || [];
let savedHighlights = JSON.parse(localStorage.getItem('highlights')) || {};
let currentFontSize = 1.3; // em

// Web Speech API for TTS
let synth = window.speechSynthesis;
let currentUtterance = null;

document.addEventListener('DOMContentLoaded', () => {
    renderList();
});

function renderList() {
    currentView = 'list';
    const container = document.getElementById('app-content');
    let html = '<ul class="chapter-list">';

    ahadithData.forEach(hadith => {
        const isBookmarked = bookmarkedHadiths.includes(hadith.id) ? '⭐ ' : '';
        html += `<li class="chapter-item" onclick="showHadith(${hadith.id})">${isBookmarked}${hadith.title}</li>`;
    });

    html += '</ul>';
    container.innerHTML = html;
}

function showHadith(id) {
    currentView = 'detail';
    currentHadithId = id;
    const hadith = ahadithData.find(h => h.id === id);
    const container = document.getElementById('app-content');

    const isBookmarked = bookmarkedHadiths.includes(id);
    const bookmarkText = isBookmarked ? 'إزالة العلامة' : 'حفظ كعلامة';

    let html = `
        <button class="btn back-btn" onclick="stopAudio(); renderList()">العودة للقائمة</button>
        <div class="detail-view">
            <div class="controls zoom-controls">
                <button class="btn" onclick="zoomIn()">A+</button>
                <button class="btn" onclick="zoomOut()">A-</button>
            </div>
            <div class="controls">
                <button class="btn" onclick="playAudio('${hadith.text}')">🔊 استماع</button>
                <button class="btn" onclick="stopAudio()">⏹️ إيقاف</button>
                <button class="btn" onclick="toggleBookmark(${id})" id="bookmarkBtn">${bookmarkText}</button>
                <button class="btn" onclick="toggleHighlighter()" id="highlighterBtn">🖍️ تمييز</button>
            </div>

            <div class="hadith-text content-area" id="hadithText" style="font-size: ${currentFontSize}rem">
                ${hadith.text}
            </div>

            <h2 class="explanation-title">الشرح (الشيخ ابن عثيمين رحمه الله):</h2>
            <div class="explanation-text content-area" id="explanationText" style="font-size: ${currentFontSize * 0.85}rem">
                ${hadith.explanation}
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Apply saved highlights
    if(savedHighlights[id]) {
        document.getElementById('hadithText').innerHTML = savedHighlights[id].hadith;
        document.getElementById('explanationText').innerHTML = savedHighlights[id].explanation;
    }

    setupHighlighter();
}

function zoomIn() {
    currentFontSize += 0.2;
    updateFontSize();
}

function zoomOut() {
    if (currentFontSize > 0.8) {
        currentFontSize -= 0.2;
        updateFontSize();
    }
}

function updateFontSize() {
    document.getElementById('hadithText').style.fontSize = `${currentFontSize}rem`;
    document.getElementById('explanationText').style.fontSize = `${currentFontSize * 0.85}rem`;
}

// Audio reading function (using Cordova TTS plugin or fallback to Web Speech API)
function playAudio(text) {
    stopAudio();
    if (window.TTS) {
        window.TTS.speak({
            text: text,
            locale: 'ar-SA',
            rate: 0.9,
            pitch: 0.8
        }, function () {
            console.log('TTS success');
        }, function (reason) {
            console.log('TTS error: ' + reason);
        });
    } else if (synth) {
        currentUtterance = new SpeechSynthesisUtterance(text);
        currentUtterance.lang = 'ar-SA';
        currentUtterance.rate = 0.9;
        currentUtterance.pitch = 0.8; // Lower pitch for masculine feel

        // Try to find a male Arabic voice if available
        let voices = synth.getVoices();
        let arMaleVoice = voices.find(v => v.lang.startsWith('ar') && (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('majed') || v.name.toLowerCase().includes('tariq')));
        if(arMaleVoice) {
            currentUtterance.voice = arMaleVoice;
        }

        synth.speak(currentUtterance);
    } else {
        alert('خاصية القراءة الصوتية غير مدعومة في جهازك.');
    }
}

function stopAudio() {
    if (window.TTS) {
        window.TTS.speak({text: ''}, function(){}, function(){});
    } else if (synth && synth.speaking) {
        synth.cancel();
    }
}

// Bookmarking
function toggleBookmark(id) {
    const index = bookmarkedHadiths.indexOf(id);
    if (index > -1) {
        bookmarkedHadiths.splice(index, 1);
        document.getElementById('bookmarkBtn').innerText = 'حفظ كعلامة';
    } else {
        bookmarkedHadiths.push(id);
        document.getElementById('bookmarkBtn').innerText = 'إزالة العلامة';
    }
    localStorage.setItem('bookmarks', JSON.stringify(bookmarkedHadiths));
}

// Highlighting
function toggleHighlighter() {
    isHighlighterActive = !isHighlighterActive;
    const btn = document.getElementById('highlighterBtn');
    const contentAreas = document.querySelectorAll('.content-area');

    if (isHighlighterActive) {
        btn.style.backgroundColor = '#f39c12';
        contentAreas.forEach(area => area.classList.add('highlighter-active'));
    } else {
        btn.style.backgroundColor = '#2c3e50';
        contentAreas.forEach(area => area.classList.remove('highlighter-active'));
    }
}

function setupHighlighter() {
    const contentAreas = document.querySelectorAll('.content-area');

    contentAreas.forEach(area => {
        area.addEventListener('mouseup', () => {
            if (!isHighlighterActive) return;

            const selection = window.getSelection();
            if (!selection.isCollapsed) {
                highlightSelection();
                saveHighlights();
            }
        });
    });
}

function highlightSelection() {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const span = document.createElement('span');
    span.className = 'highlighted';

    try {
        range.surroundContents(span);
        selection.removeAllRanges();
    } catch (e) {
        console.log("Cannot highlight across multiple elements easily in simple mode.");
    }
}

function saveHighlights() {
    if(!currentHadithId) return;
    savedHighlights[currentHadithId] = {
        hadith: document.getElementById('hadithText').innerHTML,
        explanation: document.getElementById('explanationText').innerHTML
    };
    localStorage.setItem('highlights', JSON.stringify(savedHighlights));
}

if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {};
}
