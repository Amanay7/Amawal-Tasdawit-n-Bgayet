document.addEventListener('DOMContentLoaded', onDeviceReady, false);

let hadithsData = [];
let currentHadithIndex = 0;
let baseFontSize = 18;
let mediaFile = null;
let isPlaying = false;
let mediaTimer = null;

// DOM Elements
const hadithContainer = document.getElementById('hadith-container');
const loadingIndicator = document.getElementById('loading');
const hadithTitle = document.getElementById('hadith-title');
const hadithText = document.getElementById('hadith-text');
const hadithExplanation = document.getElementById('hadith-explanation');

const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnMenu = document.getElementById('btn-menu');
const btnCloseDrawer = document.getElementById('btn-close-drawer');
const drawer = document.getElementById('drawer');
const drawerOverlay = document.getElementById('drawer-overlay');
const tocList = document.getElementById('toc-list');
const bookmarksList = document.getElementById('bookmarks-list');
const btnBookmark = document.getElementById('btn-bookmark');

const btnPlayPause = document.getElementById('btn-play-pause');
const audioTime = document.getElementById('audio-time');

// Highlight Menu Elements
const highlightMenu = document.getElementById('highlight-menu');
const btnHighlightAdd = document.getElementById('btn-highlight-add');
const btnHighlightRemove = document.getElementById('btn-highlight-remove');

function onDeviceReady() {
    loadData();
    setupEventListeners();
    applySavedZoom();
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            hadithsData = data;
            loadingIndicator.style.display = 'none';
            hadithContainer.style.display = 'block';
            buildToc();
            updateBookmarksList();

            // Check if there's a saved last read hadith
            const savedIndex = localStorage.getItem('arbaeen_last_read');
            if (savedIndex !== null && savedIndex >= 0 && savedIndex < hadithsData.length) {
                currentHadithIndex = parseInt(savedIndex);
            }

            renderHadith(currentHadithIndex);
        })
        .catch(error => {
            console.error('Error loading data:', error);
            loadingIndicator.innerText = 'حدث خطأ في تحميل البيانات';
        });
}

function setupEventListeners() {
    btnPrev.addEventListener('click', () => navigate(-1));
    btnNext.addEventListener('click', () => navigate(1));
    btnMenu.addEventListener('click', toggleDrawer);
    btnCloseDrawer.addEventListener('click', toggleDrawer);
    drawerOverlay.addEventListener('click', toggleDrawer);

    btnZoomIn.addEventListener('click', () => changeZoom(2));
    btnZoomOut.addEventListener('click', () => changeZoom(-2));

    btnBookmark.addEventListener('click', toggleBookmark);

    btnPlayPause.addEventListener('click', toggleAudio);

    // Highlighting events
    document.addEventListener('selectionchange', handleSelectionChange);
    // document.addEventListener('touchend', handleSelectionChange); // Backup for touch devices

    btnHighlightAdd.addEventListener('click', addHighlight);
    btnHighlightRemove.addEventListener('click', removeHighlight);

    // Hide context menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!highlightMenu.contains(e.target)) {
            hideHighlightMenu();
        }
    });
}

function buildToc() {
    tocList.innerHTML = '';
    hadithsData.forEach((hadith, index) => {
        const li = document.createElement('li');
        li.textContent = `الحديث ${hadith.number}`;
        li.onclick = () => {
            currentHadithIndex = index;
            renderHadith(currentHadithIndex);
            toggleDrawer();
        };
        tocList.appendChild(li);
    });
}

function renderHadith(index) {
    if (index < 0 || index >= hadithsData.length) return;

    // Stop current audio if playing
    stopAudio();

    const hadith = hadithsData[index];
    hadithTitle.textContent = `الحديث ${hadith.number}`;

    // Render text, restoring highlights if any
    const savedHighlights = getSavedHighlights(hadith.number);
    hadithText.innerHTML = restoreHighlights(hadith.text, savedHighlights.text);
    hadithExplanation.innerHTML = restoreHighlights(hadith.explanation, savedHighlights.explanation);

    btnPrev.disabled = index === 0;
    btnNext.disabled = index === hadithsData.length - 1;

    localStorage.setItem('arbaeen_last_read', index);

    // Update TOC highlight
    Array.from(tocList.children).forEach((li, i) => {
        li.classList.toggle('active', i === index);
    });

    updateBookmarkIcon();

    // Reset scroll
    window.scrollTo(0, 0);
}

function navigate(direction) {
    const newIndex = currentHadithIndex + direction;
    if (newIndex >= 0 && newIndex < hadithsData.length) {
        currentHadithIndex = newIndex;
        renderHadith(currentHadithIndex);
    }
}

function toggleDrawer() {
    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
        drawer.classList.remove('open');
        drawerOverlay.classList.remove('active');
    } else {
        drawer.classList.add('open');
        drawerOverlay.classList.add('active');
        updateBookmarksList();
    }
}

function changeZoom(delta) {
    baseFontSize += delta;
    if (baseFontSize < 14) baseFontSize = 14;
    if (baseFontSize > 40) baseFontSize = 40;

    document.body.style.fontSize = baseFontSize + 'px';
    localStorage.setItem('arbaeen_zoom', baseFontSize);
}

function applySavedZoom() {
    const saved = localStorage.getItem('arbaeen_zoom');
    if (saved) {
        baseFontSize = parseInt(saved);
        document.body.style.fontSize = baseFontSize + 'px';
    }
}

// --- Audio ---

function getMediaURL(s) {
    if(window.device && device.platform.toLowerCase() === "android") {
        return "/android_asset/www/" + s;
    }
    return s;
}

function toggleAudio() {
    const hadith = hadithsData[currentHadithIndex];
    if (!hadith.audio_file) return;

    if (isPlaying) {
        // Pause
        if (mediaFile) mediaFile.pause();
        isPlaying = false;
        btnPlayPause.textContent = '▶️';
    } else {
        // Play
        if (!mediaFile) {
            let src = hadith.audio_file;
            if (typeof Media !== 'undefined') {
                src = getMediaURL(src);
                mediaFile = new Media(src,
                    () => {
                        // Success
                        isPlaying = false;
                        btnPlayPause.textContent = '▶️';
                        clearInterval(mediaTimer);
                        audioTime.textContent = '00:00';
                    },
                    (err) => {
                        console.error("Audio error", err);
                        isPlaying = false;
                        btnPlayPause.textContent = '▶️';
                        clearInterval(mediaTimer);
                    }
                );
            } else {
                // Fallback for browser testing
                mediaFile = new Audio(src);
                mediaFile.onended = () => {
                    isPlaying = false;
                    btnPlayPause.textContent = '▶️';
                    clearInterval(mediaTimer);
                    audioTime.textContent = '00:00';
                };
            }
        }
        mediaFile.play();
        isPlaying = true;
        btnPlayPause.textContent = '⏸️';

        // Update timer
        if (mediaTimer) clearInterval(mediaTimer);
        mediaTimer = setInterval(() => {
            if (typeof Media !== 'undefined') {
                mediaFile.getCurrentPosition((position) => {
                    if (position > -1) {
                        audioTime.textContent = formatTime(position);
                    }
                });
            } else {
                audioTime.textContent = formatTime(mediaFile.currentTime);
            }
        }, 1000);
    }
}

function stopAudio() {
    if (mediaFile) {
        if (typeof Media !== 'undefined') {
            mediaFile.stop();
            mediaFile.release();
        } else {
            mediaFile.pause();
            mediaFile.currentTime = 0;
        }
        mediaFile = null;
    }
    isPlaying = false;
    btnPlayPause.textContent = '▶️';
    if (mediaTimer) clearInterval(mediaTimer);
    audioTime.textContent = '00:00';
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return (m < 10 ? '0'+m : m) + ':' + (s < 10 ? '0'+s : s);
}

// --- Bookmarks ---

function getBookmarks() {
    return JSON.parse(localStorage.getItem('arbaeen_bookmarks') || '[]');
}

function toggleBookmark() {
    const hadithNum = hadithsData[currentHadithIndex].number;
    let bookmarks = getBookmarks();

    if (bookmarks.includes(hadithNum)) {
        bookmarks = bookmarks.filter(b => b !== hadithNum);
    } else {
        bookmarks.push(hadithNum);
    }

    localStorage.setItem('arbaeen_bookmarks', JSON.stringify(bookmarks));
    updateBookmarkIcon();
    updateBookmarksList();
}

function updateBookmarkIcon() {
    const hadithNum = hadithsData[currentHadithIndex].number;
    const bookmarks = getBookmarks();
    if (bookmarks.includes(hadithNum)) {
        btnBookmark.classList.add('bookmarked');
        btnBookmark.textContent = '📑';
    } else {
        btnBookmark.classList.remove('bookmarked');
        btnBookmark.textContent = '🔖';
    }
}

function updateBookmarksList() {
    const bookmarks = getBookmarks();
    bookmarksList.innerHTML = '';

    if (bookmarks.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'لا توجد علامات مرجعية';
        li.style.color = 'gray';
        bookmarksList.appendChild(li);
        return;
    }

    bookmarks.forEach(num => {
        const index = hadithsData.findIndex(h => h.number === num);
        if (index !== -1) {
            const li = document.createElement('li');
            li.textContent = `الحديث ${num}`;
            li.onclick = () => {
                currentHadithIndex = index;
                renderHadith(currentHadithIndex);
                toggleDrawer();
            };
            bookmarksList.appendChild(li);
        }
    });
}

// --- Highlighting ---

let currentSelectionRange = null;
let currentSelectionNode = null; // To know if it's text or explanation

function getSavedHighlights(hadithNum) {
    const highlights = JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}');
    return highlights[hadithNum] || { text: [], explanation: [] };
}

function saveHighlights(hadithNum, highlightsObj) {
    const highlights = JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}');
    highlights[hadithNum] = highlightsObj;
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));
}

// For simplicity in a plain JS setup without changing DOM too much,
// we will store the exact string matches for highlighting.
// This is less robust than text ranges if the text changes, but data is static here.
function restoreHighlights(htmlText, stringList) {
    if (!stringList || stringList.length === 0) return htmlText;
    let newHtml = htmlText;
    stringList.forEach(str => {
        // Escape regex
        const escaped = str.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`(${escaped})`, 'g');
        // Simple replacement, careful with HTML tags (assuming no inner HTML tags in our text/explanation)
        newHtml = newHtml.replace(regex, '<span class="highlighted">$1</span>');
    });
    return newHtml;
}

function handleSelectionChange() {
    const selection = window.getSelection();
    if (!selection.isCollapsed && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;

        // Find if we are inside hadithText or hadithExplanation
        let parent = container.nodeType === 3 ? container.parentNode : container;
        let isText = false;
        let isExplanation = false;

        while (parent && parent !== document.body) {
            if (parent.id === 'hadith-text') isText = true;
            if (parent.id === 'hadith-explanation') isExplanation = true;
            if (parent.classList && parent.classList.contains('highlighted')) {
                // Clicking on an existing highlight
                showHighlightMenu(range, true, parent);
                return;
            }
            parent = parent.parentNode;
        }

        if (isText || isExplanation) {
            currentSelectionRange = range;
            currentSelectionNode = isText ? 'text' : 'explanation';
            showHighlightMenu(range, false, null);
        } else {
            hideHighlightMenu();
        }
    } else {
        // setTimeout to allow click to process on menu before hiding
        setTimeout(() => {
            if (!highlightMenu.contains(document.activeElement)) {
                // hideHighlightMenu();
            }
        }, 100);
    }
}

let activeHighlightSpan = null;

function showHighlightMenu(range, isExisting, spanNode) {
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    highlightMenu.style.display = 'flex';
    // Position near the selection
    highlightMenu.style.top = `${rect.bottom + window.scrollY + 5}px`;
    highlightMenu.style.left = `${rect.left + window.scrollX}px`;

    if (isExisting) {
        btnHighlightAdd.style.display = 'none';
        btnHighlightRemove.style.display = 'block';
        activeHighlightSpan = spanNode;
        // Determine section based on span parent
        currentSelectionNode = spanNode.closest('#hadith-text') ? 'text' : 'explanation';
    } else {
        btnHighlightAdd.style.display = 'block';
        btnHighlightRemove.style.display = 'none';
        activeHighlightSpan = null;
    }
}

function hideHighlightMenu() {
    highlightMenu.style.display = 'none';
    currentSelectionRange = null;
    activeHighlightSpan = null;
}

function addHighlight() {
    if (!currentSelectionRange) return;

    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (selectedText) {
        const hadithNum = hadithsData[currentHadithIndex].number;
        const hObj = getSavedHighlights(hadithNum);

        if (currentSelectionNode === 'text') {
            if (!hObj.text.includes(selectedText)) hObj.text.push(selectedText);
        } else {
            if (!hObj.explanation.includes(selectedText)) hObj.explanation.push(selectedText);
        }

        saveHighlights(hadithNum, hObj);

        // Re-render
        selection.removeAllRanges();
        hideHighlightMenu();
        renderHadith(currentHadithIndex);
    }
}

function removeHighlight() {
    if (!activeHighlightSpan) return;

    const highlightedText = activeHighlightSpan.textContent;
    const hadithNum = hadithsData[currentHadithIndex].number;
    const hObj = getSavedHighlights(hadithNum);

    if (currentSelectionNode === 'text') {
        hObj.text = hObj.text.filter(t => t !== highlightedText);
    } else {
        hObj.explanation = hObj.explanation.filter(t => t !== highlightedText);
    }

    saveHighlights(hadithNum, hObj);

    hideHighlightMenu();
    renderHadith(currentHadithIndex);
}

// Fallback for touch devices to show menu reliably
document.addEventListener('touchend', (e) => {
    // Slight delay to let selection change
    setTimeout(handleSelectionChange, 100);
});
