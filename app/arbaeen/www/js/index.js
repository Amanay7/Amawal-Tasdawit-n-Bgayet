let hadithsData = [];
let currentHadithId = null;
let currentFontSize = 1.2; // in rem
let bookmarks = JSON.parse(localStorage.getItem('arbaeen_bookmarks')) || [];
let highlights = JSON.parse(localStorage.getItem('arbaeen_highlights')) || {};

document.addEventListener('deviceready', onDeviceReady, false);
// Also initialize for browser testing
document.addEventListener('DOMContentLoaded', onDeviceReady, false);

function onDeviceReady() {
    loadData();
    setupEventListeners();
}

async function loadData() {
    try {
        const response = await fetch('data.json');
        hadithsData = await response.json();
        renderList();
    } catch (error) {
        console.error("Error loading data:", error);
        document.getElementById('chapter-list').innerHTML = '<li>خطأ في تحميل البيانات</li>';
    }
}

function renderList() {
    const list = document.getElementById('chapter-list');
    list.innerHTML = '';

    hadithsData.forEach(hadith => {
        const li = document.createElement('li');

        const titleSpan = document.createElement('span');
        titleSpan.textContent = hadith.title;
        li.appendChild(titleSpan);

        if (bookmarks.includes(hadith.id)) {
            const icon = document.createElement('i');
            icon.className = 'fas fa-bookmark bookmark-icon';
            li.appendChild(icon);
        }

        li.onclick = () => showDetail(hadith.id);
        list.appendChild(li);
    });
}

function showDetail(id) {
    currentHadithId = id;
    const hadith = hadithsData.find(h => h.id === id);
    if (!hadith) return;

    // Reset zoom
    currentFontSize = 1.2;
    updateZoom();

    document.getElementById('hadith-title').textContent = hadith.title;

    // Load text and apply highlights if any
    document.getElementById('hadith-text').innerHTML = applyHighlights(id, 'text', hadith.text);
    document.getElementById('hadith-explanation').innerHTML = applyHighlights(id, 'explanation', hadith.explanation);

    const audioEl = document.getElementById('hadith-audio');
    audioEl.src = hadith.audio;
    audioEl.load();

    updateBookmarkIcon();

    document.getElementById('list-view').classList.remove('active');
    document.getElementById('detail-view').classList.add('active');

    window.scrollTo(0, 0);
}

function showList() {
    const audioEl = document.getElementById('hadith-audio');
    audioEl.pause();

    document.getElementById('detail-view').classList.remove('active');
    document.getElementById('list-view').classList.add('active');
    renderList(); // re-render to show updated bookmarks
}

function setupEventListeners() {
    document.getElementById('btn-back').onclick = showList;

    document.getElementById('btn-zoom-in').onclick = () => {
        if (currentFontSize < 3.0) {
            currentFontSize += 0.2;
            updateZoom();
        }
    };

    document.getElementById('btn-zoom-out').onclick = () => {
        if (currentFontSize > 0.8) {
            currentFontSize -= 0.2;
            updateZoom();
        }
    };

    document.getElementById('btn-bookmark').onclick = toggleBookmark;

    document.getElementById('btn-highlight').onclick = highlightSelection;
}

function updateZoom() {
    const zoomables = document.querySelectorAll('.zoomable');
    zoomables.forEach(el => {
        el.style.fontSize = `${currentFontSize}rem`;
    });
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
    updateBookmarkIcon();
}

function updateBookmarkIcon() {
    const btn = document.getElementById('btn-bookmark');
    const icon = btn.querySelector('i');

    if (bookmarks.includes(currentHadithId)) {
        icon.className = 'fas fa-bookmark'; // Solid
        btn.style.color = 'var(--secondary-color)';
    } else {
        icon.className = 'far fa-bookmark'; // Regular/Outline
        btn.style.color = 'var(--primary-color)';
    }
}

// Simplistic highlighting logic for local storage
function highlightSelection() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.toString().trim() === '') return;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;

    let section = null;
    if (container.closest('#hadith-text')) section = 'text';
    else if (container.closest('#hadith-explanation')) section = 'explanation';

    if (!section) return; // Not in a highlightable area

    const textToHighlight = selection.toString();

    // Save to state
    if (!highlights[currentHadithId]) highlights[currentHadithId] = { text: [], explanation: [] };
    highlights[currentHadithId][section].push(textToHighlight);
    localStorage.setItem('arbaeen_highlights', JSON.stringify(highlights));

    // Simple visual update (re-render)
    const hadith = hadithsData.find(h => h.id === currentHadithId);
    document.getElementById(`hadith-${section}`).innerHTML = applyHighlights(currentHadithId, section, hadith[section]);

    selection.removeAllRanges();
}

function applyHighlights(id, section, rawText) {
    if (!highlights[id] || !highlights[id][section] || highlights[id][section].length === 0) {
        return escapeHTML(rawText);
    }

    let result = escapeHTML(rawText);

    // Sort longer strings first to avoid replacing parts of already replaced strings
    const sortedTerms = [...highlights[id][section]].sort((a, b) => b.length - a.length);

    sortedTerms.forEach(term => {
        const safeTerm = escapeHTML(term);
        // Basic replace. In a robust app, we'd use better text node traversal to avoid breaking HTML.
        // Since our source text is plain string without HTML, this simple approach works.
        const regex = new RegExp(escapeRegExp(safeTerm), 'g');
        result = result.replace(regex, `<span class="highlighted">${safeTerm}</span>`);
    });

    return result;
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
