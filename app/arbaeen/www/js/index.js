let appData = [];
let currentHadithId = null;
let currentFontSize = 18;
let mediaFile = null;
let mediaTimer = null;
let highlights = JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}');
let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks') || '[]');

document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    loadData();
    setupEventListeners();
}

// For local browser testing
if (!window.cordova) {
    window.addEventListener('load', () => {
        loadData();
        setupEventListeners();
    });
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            appData = data;
            renderIndex();
            document.getElementById('loading').classList.add('hidden');
            document.getElementById('chapter-list').classList.remove('hidden');
        })
        .catch(err => {
            console.error('Error loading data:', err);
            document.getElementById('loading').innerText = 'حدث خطأ أثناء تحميل البيانات.';
        });
}

function setupEventListeners() {
    document.getElementById('back-btn').addEventListener('click', goBack);
    document.getElementById('nav-home').addEventListener('click', showIndex);
    document.getElementById('nav-bookmarks').addEventListener('click', showBookmarks);

    document.getElementById('zoom-in').addEventListener('click', () => changeFontSize(2));
    document.getElementById('zoom-out').addEventListener('click', () => changeFontSize(-2));

    document.getElementById('bookmark-btn').addEventListener('click', toggleBookmark);

    document.getElementById('play-btn').addEventListener('click', playAudio);
    document.getElementById('pause-btn').addEventListener('click', pauseAudio);
    document.getElementById('stop-btn').addEventListener('click', stopAudio);

    // Highlighting setup
    const contentArea = document.getElementById('content');
    contentArea.addEventListener('touchend', handleSelection);
    contentArea.addEventListener('mouseup', handleSelection); // For browser fallback

    document.getElementById('highlight-btn').addEventListener('click', applyHighlight);
    document.getElementById('remove-highlight-btn').addEventListener('click', removeHighlight);

    // Hide menu on tap elsewhere
    document.addEventListener('touchstart', (e) => {
        if (!e.target.closest('#highlight-menu')) {
            hideHighlightMenu();
        }
    });
    document.addEventListener('mousedown', (e) => {
        if (!e.target.closest('#highlight-menu')) {
            hideHighlightMenu();
        }
    });
}

function renderIndex() {
    const list = document.getElementById('chapter-list');
    list.innerHTML = '';
    appData.forEach(hadith => {
        const li = document.createElement('li');
        li.innerText = `الحديث ${hadith.id}`;
        li.addEventListener('click', () => showHadith(hadith.id));
        list.appendChild(li);
    });
}

function showHadith(id) {
    currentHadithId = id;
    const hadith = appData.find(h => h.id === id);
    if (!hadith) return;

    document.getElementById('chapter-list').classList.add('hidden');
    document.getElementById('bookmarks-view').classList.add('hidden');
    document.getElementById('hadith-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.remove('hidden');
    document.getElementById('header-title').innerText = `الحديث ${id}`;

    document.getElementById('hadith-title').innerText = `الحديث ${id}`;

    // Load text and apply highlights
    let textHtml = escapeHtml(hadith.text);
    let expHtml = escapeHtml(hadith.explanation);

    if (highlights[id]) {
        highlights[id].forEach(hl => {
            const regex = new RegExp(`(${escapeRegExp(hl)})`, 'g');
            textHtml = textHtml.replace(regex, '<span class="highlighted">$1</span>');
            expHtml = expHtml.replace(regex, '<span class="highlighted">$1</span>');
        });
    }

    document.getElementById('hadith-text').innerHTML = textHtml;
    document.getElementById('hadith-explanation').innerHTML = expHtml;

    // Update bookmark icon
    const bookmarkBtn = document.getElementById('bookmark-btn');
    if (bookmarks.includes(id)) {
        bookmarkBtn.innerHTML = '&#9733;'; // Solid star
        bookmarkBtn.classList.add('active');
    } else {
        bookmarkBtn.innerHTML = '&#9734;'; // Outline star
        bookmarkBtn.classList.remove('active');
    }

    resetAudioUI();

    // Ensure font size is applied
    document.getElementById('hadith-text').style.fontSize = currentFontSize + 'px';
    document.getElementById('hadith-explanation').style.fontSize = currentFontSize + 'px';
}

function goBack() {
    stopAudio();
    if (!document.getElementById('hadith-view').classList.contains('hidden')) {
        showIndex();
    }
}

function showIndex() {
    stopAudio();
    document.getElementById('hadith-view').classList.add('hidden');
    document.getElementById('bookmarks-view').classList.add('hidden');
    document.getElementById('chapter-list').classList.remove('hidden');
    document.getElementById('back-btn').classList.add('hidden');
    document.getElementById('header-title').innerText = 'شرح الأربعين النووية';

    document.getElementById('nav-home').classList.add('active');
    document.getElementById('nav-bookmarks').classList.remove('active');
}

function changeFontSize(delta) {
    currentFontSize += delta;
    if (currentFontSize < 12) currentFontSize = 12;
    if (currentFontSize > 40) currentFontSize = 40;

    document.getElementById('hadith-text').style.fontSize = currentFontSize + 'px';
    document.getElementById('hadith-explanation').style.fontSize = currentFontSize + 'px';
}

function toggleBookmark() {
    if (!currentHadithId) return;

    const index = bookmarks.indexOf(currentHadithId);
    if (index > -1) {
        bookmarks.splice(index, 1);
    } else {
        bookmarks.push(currentHadithId);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    showHadith(currentHadithId); // Refresh view
}

function showBookmarks() {
    stopAudio();
    document.getElementById('hadith-view').classList.add('hidden');
    document.getElementById('chapter-list').classList.add('hidden');
    document.getElementById('bookmarks-view').classList.remove('hidden');
    document.getElementById('back-btn').classList.remove('hidden');
    document.getElementById('header-title').innerText = 'المفضلة';

    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-bookmarks').classList.add('active');

    const list = document.getElementById('bookmarks-list');
    list.innerHTML = '';

    if (bookmarks.length === 0) {
        list.innerHTML = '<li style="text-align:center; color:#666;">لا توجد علامات مرجعية.</li>';
        return;
    }

    bookmarks.sort((a,b) => a-b).forEach(id => {
        const li = document.createElement('li');
        li.innerText = `الحديث ${id}`;
        li.addEventListener('click', () => showHadith(id));
        list.appendChild(li);
    });
}

// --- Audio Handling ---

function getMediaUrl(path) {
    if (window.cordova) {
        // Android requires path adjustments depending on where the app runs
        var pathPrefix = window.location.pathname;
        pathPrefix = pathPrefix.substr(0, pathPrefix.lastIndexOf('/'));
        return pathPrefix + '/' + path;
    }
    return path;
}

function playAudio() {
    const hadith = appData.find(h => h.id === currentHadithId);
    if (!hadith || !hadith.audio_file) return;

    if (mediaFile === null) {
        let src = getMediaUrl(hadith.audio_file);
        if (window.cordova && window.Media) {
            mediaFile = new Media(src,
                function() { // success
                    resetAudioUI();
                },
                function(err) { // error
                    console.error("Audio Error:", err);
                    document.getElementById('audio-status').innerText = 'خطأ في التشغيل';
                    resetAudioUI();
                },
                function(status) { // status change
                    if (status === Media.MEDIA_STOPPED) {
                        resetAudioUI();
                    }
                }
            );
            mediaFile.play();
        } else {
            // Browser fallback
            mediaFile = new Audio(src);
            mediaFile.onended = resetAudioUI;
            mediaFile.play().catch(e => console.error("Audio fallback error", e));
        }
    } else {
        // Resume
        if (window.cordova && window.Media) {
            mediaFile.play();
        } else {
            mediaFile.play();
        }
    }

    document.getElementById('play-btn').classList.add('hidden');
    document.getElementById('pause-btn').classList.remove('hidden');
    document.getElementById('stop-btn').classList.remove('hidden');
    document.getElementById('audio-status').innerText = 'جاري التشغيل...';
}

function pauseAudio() {
    if (mediaFile) {
        mediaFile.pause();
        document.getElementById('play-btn').classList.remove('hidden');
        document.getElementById('pause-btn').classList.add('hidden');
        document.getElementById('audio-status').innerText = 'متوقف مؤقتاً';
    }
}

function stopAudio() {
    if (mediaFile) {
        if (window.cordova && window.Media) {
            mediaFile.stop();
            mediaFile.release();
        } else {
            mediaFile.pause();
            mediaFile.currentTime = 0;
        }
        mediaFile = null;
    }
    resetAudioUI();
}

function resetAudioUI() {
    if(document.getElementById('play-btn')) {
        document.getElementById('play-btn').classList.remove('hidden');
        document.getElementById('pause-btn').classList.add('hidden');
        document.getElementById('stop-btn').classList.add('hidden');
        document.getElementById('audio-status').innerText = '';
    }
}

// --- Highlighting ---

let currentSelection = '';

function handleSelection(e) {
    setTimeout(() => {
        const selection = window.getSelection();
        const text = selection.toString().trim();

        if (text.length > 0) {
            currentSelection = text;
            const menu = document.getElementById('highlight-menu');

            // Basic positioning
            let x, y;
            if (e.changedTouches) {
                x = e.changedTouches[0].pageX;
                y = e.changedTouches[0].pageY;
            } else {
                x = e.pageX;
                y = e.pageY;
            }

            menu.style.left = (x - 50) + 'px';
            menu.style.top = (y + 20) + 'px';
            menu.classList.remove('hidden');
        }
    }, 100);
}

function hideHighlightMenu() {
    document.getElementById('highlight-menu').classList.add('hidden');
    currentSelection = '';
}

function applyHighlight() {
    if (!currentHadithId || !currentSelection) return;

    if (!highlights[currentHadithId]) {
        highlights[currentHadithId] = [];
    }

    if (!highlights[currentHadithId].includes(currentSelection)) {
        highlights[currentHadithId].push(currentSelection);
        localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));

        // Save scroll position
        const scrollPos = document.getElementById('content').scrollTop;
        showHadith(currentHadithId);
        document.getElementById('content').scrollTop = scrollPos;
    }

    hideHighlightMenu();
    window.getSelection().removeAllRanges();
}

function removeHighlight() {
    if (!currentHadithId || !currentSelection) return;

    if (highlights[currentHadithId]) {
        const index = highlights[currentHadithId].indexOf(currentSelection);
        if (index > -1) {
            highlights[currentHadithId].splice(index, 1);
            localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));

            const scrollPos = document.getElementById('content').scrollTop;
            showHadith(currentHadithId);
            document.getElementById('content').scrollTop = scrollPos;
        }
    }

    hideHighlightMenu();
    window.getSelection().removeAllRanges();
}

// Utils
function escapeHtml(unsafe) {
    if(!unsafe) return '';
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
