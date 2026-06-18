let currentAudio = null;
let currentPlayingId = null;
let baseFontSize = 18;

function init() {
    loadData();
    setupControls();
}

if (window.cordova) {
    document.addEventListener('deviceready', init, false);
} else {
    document.addEventListener('DOMContentLoaded', init, false);
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        renderHadiths(data);
        restoreHighlights();
    } catch (error) {
        console.error("Error loading data:", error);
        document.getElementById('hadithList').innerHTML = '<p>حدث خطأ أثناء تحميل البيانات.</p>';
    }
}

function renderHadiths(hadiths) {
    const container = document.getElementById('hadithList');
    const bookmarks = getBookmarks();
    let html = '';

    hadiths.forEach(h => {
        const isBookmarked = bookmarks.includes(h.id);
        const bookmarkClass = isBookmarked ? 'bookmarked' : '';
        const bookmarkIcon = isBookmarked ? '🔖' : '📑';

        html += `
            <div class="hadith-card" id="hadith-${h.id}">
                <div class="hadith-header">
                    <h2>الحديث ${h.id}</h2>
                    <button class="action-btn bookmark-btn ${bookmarkClass}" data-id="${h.id}" aria-label="حفظ كعلامة">${bookmarkIcon}</button>
                </div>
                <div class="hadith-text highlightable" data-id="${h.id}">${h.text}</div>
                <div class="explanation-section">
                    <h3>شرح ابن عثيمين:</h3>
                    <div class="explanation-text highlightable" data-id="exp-${h.id}">${h.explanation}</div>
                </div>
                <div class="audio-controls">
                    <button class="audio-btn play-btn" data-audio="${h.audio}" data-id="${h.id}">▶️</button>
                    <span class="audio-status" id="status-${h.id}">متوقف</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    attachEventListeners();
}

function getBookmarks() {
    return JSON.parse(localStorage.getItem('arbaeen_bookmarks') || '[]');
}

function toggleBookmark(id, btnElement) {
    let bookmarks = getBookmarks();
    const index = bookmarks.indexOf(id);

    if (index > -1) {
        bookmarks.splice(index, 1);
        btnElement.classList.remove('bookmarked');
        btnElement.innerHTML = '📑';
    } else {
        bookmarks.push(id);
        btnElement.classList.add('bookmarked');
        btnElement.innerHTML = '🔖';
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
}

function playAudioBrowser(audioPath, id) {
    if (currentAudio) {
        currentAudio.pause();
        if (currentPlayingId) {
            document.getElementById(`status-${currentPlayingId}`).innerText = 'متوقف';
            document.querySelector(`.play-btn[data-id="${currentPlayingId}"]`).innerText = '▶️';
        }
    }

    currentAudio = new Audio(audioPath);
    currentPlayingId = id;

    currentAudio.onended = () => {
        document.getElementById(`status-${id}`).innerText = 'انتهى';
        document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
        currentAudio = null;
        currentPlayingId = null;
    };

    currentAudio.onplaying = () => {
        document.getElementById(`status-${id}`).innerText = 'قيد التشغيل...';
        document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '⏹️';
    };

    currentAudio.onpause = () => {
        document.getElementById(`status-${id}`).innerText = 'متوقف';
        document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
    };

    currentAudio.onerror = () => {
        document.getElementById(`status-${id}`).innerText = 'خطأ';
        document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
        currentAudio = null;
    };

    currentAudio.play().catch(e => console.error("Audio playback error:", e));
}

function playAudioCordova(audioPath, id) {
    if (currentAudio) {
        currentAudio.stop();
        currentAudio.release();
        if (currentPlayingId) {
            document.getElementById(`status-${currentPlayingId}`).innerText = 'متوقف';
            document.querySelector(`.play-btn[data-id="${currentPlayingId}"]`).innerText = '▶️';
        }
    }

    const path = cordova.file.applicationDirectory + 'www/' + audioPath;

    currentAudio = new Media(path,
        () => {
            document.getElementById(`status-${id}`).innerText = 'انتهى';
            document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
            currentAudio.release();
            currentAudio = null;
            currentPlayingId = null;
        },
        (err) => {
            console.error("Audio Error:", err);
            document.getElementById(`status-${id}`).innerText = 'خطأ';
            document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
            if(currentAudio) {
                currentAudio.release();
                currentAudio = null;
            }
        },
        (status) => {
            if (status === Media.MEDIA_STARTING || status === Media.MEDIA_RUNNING) {
                document.getElementById(`status-${id}`).innerText = 'قيد التشغيل...';
                document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '⏹️';
            } else if (status === Media.MEDIA_PAUSED || status === Media.MEDIA_STOPPED) {
                document.getElementById(`status-${id}`).innerText = 'متوقف';
                document.querySelector(`.play-btn[data-id="${id}"]`).innerText = '▶️';
            }
        }
    );

    currentPlayingId = id;
    currentAudio.play();
}

function stopCurrentAudio() {
    if (currentAudio && currentPlayingId) {
        if (window.cordova) {
            currentAudio.stop();
        } else {
            currentAudio.pause();
        }
    }
}

function attachEventListeners() {
    document.querySelectorAll('.bookmark-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            toggleBookmark(id, e.currentTarget);
        });
    });

    document.querySelectorAll('.play-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const audio = e.currentTarget.getAttribute('data-audio');

            if (currentPlayingId === id && document.getElementById(`status-${id}`).innerText === 'قيد التشغيل...') {
                stopCurrentAudio();
            } else {
                if (window.cordova) {
                    playAudioCordova(audio, id);
                } else {
                    playAudioBrowser(audio, id);
                }
            }
        });
    });

    document.addEventListener('selectionchange', showHighlightBtn);

    const highlightBtn = document.getElementById('highlightActionBtn');
    highlightBtn.addEventListener('click', applyHighlight);

    // Hide button when clicking outside
    document.addEventListener('mousedown', (e) => {
        if (e.target !== highlightBtn) {
            highlightBtn.style.display = 'none';
        }
    });
    document.addEventListener('touchstart', (e) => {
        if (e.target !== highlightBtn) {
            highlightBtn.style.display = 'none';
        }
    });
}

function showHighlightBtn() {
    const selection = window.getSelection();
    const highlightBtn = document.getElementById('highlightActionBtn');

    if (!selection.rangeCount || selection.isCollapsed) {
        highlightBtn.style.display = 'none';
        return;
    }

    let node = selection.anchorNode;
    let container = null;
    while (node && node !== document.body) {
        if (node.classList && node.classList.contains('highlightable')) {
            container = node;
            break;
        }
        node = node.parentNode;
    }

    if (container) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        highlightBtn.style.top = (rect.top + window.scrollY - 40) + 'px';
        highlightBtn.style.left = (rect.left + (rect.width/2) - (highlightBtn.offsetWidth/2)) + 'px';
        highlightBtn.style.display = 'block';
    } else {
        highlightBtn.style.display = 'none';
    }
}

function applyHighlight() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;

    try {
        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.className = 'highlighted';
        range.surroundContents(span);

        saveHighlights();
        selection.removeAllRanges();
        document.getElementById('highlightActionBtn').style.display = 'none';
    } catch (e) {
        console.log("Could not surround contents. Selection might cross element boundaries.");
        document.getElementById('highlightActionBtn').style.display = 'none';
    }
}

function saveHighlights() {
    const highlightables = document.querySelectorAll('.highlightable');
    const highlightsData = {};

    highlightables.forEach(el => {
        const id = el.getAttribute('data-id');
        highlightsData[id] = el.innerHTML;
    });

    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlightsData));
}

function restoreHighlights() {
    const highlightsData = JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}');
    for (const [id, html] of Object.entries(highlightsData)) {
        const el = document.querySelector(`.highlightable[data-id="${id}"]`);
        if (el) {
            el.innerHTML = html;
        }
    }
}

function setupControls() {
    const body = document.body;

    document.getElementById('zoomInBtn').addEventListener('click', () => {
        if (baseFontSize < 36) {
            baseFontSize += 2;
            body.style.fontSize = baseFontSize + 'px';
        }
    });

    document.getElementById('zoomOutBtn').addEventListener('click', () => {
        if (baseFontSize > 12) {
            baseFontSize -= 2;
            body.style.fontSize = baseFontSize + 'px';
        }
    });

    const modal = document.getElementById('bookmarksModal');

    document.getElementById('viewBookmarksBtn').addEventListener('click', () => {
        const list = document.getElementById('bookmarksList');
        const bookmarks = getBookmarks();

        if (bookmarks.length === 0) {
            list.innerHTML = '<li>لا توجد علامات مرجعية.</li>';
        } else {
            list.innerHTML = bookmarks.map(id => `
                <li><a href="#hadith-${id}" onclick="document.getElementById('bookmarksModal').classList.add('hidden');">الحديث رقم ${id}</a></li>
            `).join('');
        }

        modal.classList.remove('hidden');
    });

    document.getElementById('closeBookmarksModal').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}
