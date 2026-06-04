document.addEventListener('deviceready', onDeviceReady, false);

let hadithData = [];
let currentHadithId = null;
let currentFontSize = 1; // 1rem

function onDeviceReady() {
    loadData();
    setupEventListeners();
}

// Fallback for browser testing if deviceready doesn't fire
if (!window.cordova) {
    document.addEventListener("DOMContentLoaded", () => {
        onDeviceReady();
    });
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            hadithData = data;
            renderList();
        })
        .catch(error => console.error("Error loading data:", error));
}

function renderList() {
    const list = document.getElementById('hadith-list');
    list.innerHTML = '';
    const bookmark = localStorage.getItem('arbaeen_bookmark');

    hadithData.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item.title;
        if (bookmark && parseInt(bookmark) === item.id) {
            li.classList.add('bookmarked');
        }
        li.onclick = () => openDetail(item.id);
        list.appendChild(li);
    });
}

function openDetail(id) {
    currentHadithId = id;
    const item = hadithData.find(h => h.id === id);
    if (!item) return;

    // Load data into view
    document.getElementById('detail-title').textContent = item.title;

    // Clear previous highlights from DOM by using plain text (HTML will need to be safe, assuming JSON text is safe)
    document.getElementById('detail-text').innerHTML = item.text.replace(/\n/g, '<br>');
    document.getElementById('detail-explanation').innerHTML = item.explanation.replace(/\n/g, '<br>');

    // Load Audio
    const audioPlayer = document.getElementById('hadith-audio');
    audioPlayer.src = item.audio;
    audioPlayer.load();

    // Toggle views
    document.getElementById('list-view').classList.add('hidden');
    document.getElementById('detail-view').classList.remove('hidden');

    // Header controls
    document.getElementById('btn-back').classList.remove('hidden');
    document.getElementById('controls').classList.remove('hidden');
    document.getElementById('header-title').textContent = item.title;

    // Reset scroll
    document.getElementById('main-content').scrollTop = 0;
}

function closeDetail() {
    document.getElementById('hadith-audio').pause();
    document.getElementById('detail-view').classList.add('hidden');
    document.getElementById('list-view').classList.remove('hidden');

    document.getElementById('btn-back').classList.add('hidden');
    document.getElementById('controls').classList.add('hidden');
    document.getElementById('header-title').textContent = "الأربعين النووية";

    currentHadithId = null;
    renderList(); // re-render to update bookmark indicator
}

function setupEventListeners() {
    document.getElementById('btn-back').addEventListener('click', closeDetail);

    document.getElementById('btn-bookmark').addEventListener('click', () => {
        if (currentHadithId) {
            localStorage.setItem('arbaeen_bookmark', currentHadithId);
            alert("تم حفظ العلامة المرجعية بنجاح.");
        }
    });

    document.getElementById('btn-zoom-in').addEventListener('click', () => {
        if (currentFontSize < 2.5) {
            currentFontSize += 0.2;
            document.getElementById('hadith-content').style.fontSize = currentFontSize + "rem";
        }
    });

    document.getElementById('btn-zoom-out').addEventListener('click', () => {
        if (currentFontSize > 0.8) {
            currentFontSize -= 0.2;
            document.getElementById('hadith-content').style.fontSize = currentFontSize + "rem";
        }
    });

    document.getElementById('btn-highlight').addEventListener('click', () => {
        highlightSelection();
    });
}

function highlightSelection() {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);
    const container = document.createElement("span");
    container.className = "highlight";

    try {
        range.surroundContents(container);
        selection.removeAllRanges();
    } catch (e) {
        // Fallback for complex selections spanning multiple block elements
        alert("يرجى تحديد النص داخل فقرة واحدة للتظليل.");
    }
}
