// État de l'application
const state = {
    hadiths: [],
    currentHadith: null,
    zoomLevel: 18,
    mediaObj: null,
    bookmarks: JSON.parse(localStorage.getItem('arbaeen_bookmarks') || '[]'),
    highlights: JSON.parse(localStorage.getItem('arbaeen_highlights') || '{}') // { hadithId: [ { text, index } ] }
};

// Éléments DOM
const DOM = {
    views: {
        list: document.getElementById('list-view'),
        detail: document.getElementById('detail-view'),
        bookmarks: document.getElementById('bookmarks-view')
    },
    list: document.getElementById('hadith-list'),
    title: document.getElementById('app-title'),
    btnBack: document.getElementById('btn-back'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnBookmarks: document.getElementById('btn-bookmarks'),
    detail: {
        title: document.getElementById('hadith-title'),
        text: document.getElementById('hadith-text'),
        explanation: document.getElementById('hadith-explanation'),
        btnPlay: document.getElementById('btn-play'),
        btnPause: document.getElementById('btn-pause'),
        btnStop: document.getElementById('btn-stop')
    },
    tooltip: document.getElementById('selection-tooltip'),
    btnHighlight: document.getElementById('btn-highlight'),
    btnBookmarkText: document.getElementById('btn-bookmark-text'),
    bookmarksList: document.getElementById('bookmarks-list'),
    highlightsList: document.getElementById('highlights-list')
};

// Initialisation de Cordova
document.addEventListener('deviceready', onDeviceReady, false);

// Pour le test dans le navigateur (fallback si Cordova n'est pas dispo)
if (!window.cordova) {
    window.onload = onDeviceReady;
}

function onDeviceReady() {
    console.log("Device is ready");
    loadData();
    setupEventListeners();
    applyZoom();
}

function loadData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            state.hadiths = data;
            renderList();
        })
        .catch(err => {
            console.error("Erreur de chargement des données", err);
            // Fallback pour le développement local si fetch échoue (CORS sur file://)
            document.getElementById('app-title').textContent = "Erreur de chargement";
        });
}

function renderList() {
    DOM.list.innerHTML = '';
    state.hadiths.forEach(hadith => {
        const li = document.createElement('li');
        li.className = 'hadith-item';
        if (state.bookmarks.includes(hadith.number)) {
            li.classList.add('is-bookmarked');
        }

        li.innerHTML = `
            <div class="hadith-number">${hadith.number}</div>
            <div class="hadith-excerpt">${hadith.text.substring(0, 50)}...</div>
        `;

        li.addEventListener('click', () => showDetail(hadith));
        DOM.list.appendChild(li);
    });
}

function showDetail(hadith) {
    state.currentHadith = hadith;

    // Mettre à jour l'UI
    DOM.detail.title.textContent = `الحديث ${hadith.number}`;

    // Appliquer les surlignages s'il y en a
    let textHTML = escapeHTML(hadith.text);
    let expHTML = escapeHTML(hadith.explanation);

    if (state.highlights[hadith.number]) {
        state.highlights[hadith.number].forEach(hl => {
            const regex = new RegExp(escapeRegExp(hl.text), 'g');
            textHTML = textHTML.replace(regex, `<span class="highlight">${hl.text}</span>`);
            expHTML = expHTML.replace(regex, `<span class="highlight">${hl.text}</span>`);
        });
    }

    DOM.detail.text.innerHTML = textHTML;
    DOM.detail.explanation.innerHTML = expHTML;

    // Gérer l'état du marque-page pour le bouton (on pourrait ajouter un bouton de marque-page spécifique au détail)

    // Changer de vue
    switchView('detail');
    DOM.btnBack.classList.remove('hidden');
    DOM.title.textContent = `الحديث ${hadith.number}`;

    // Réinitialiser l'audio
    stopAudio();
}

function switchView(viewName) {
    Object.values(DOM.views).forEach(view => view.classList.remove('active'));
    DOM.views[viewName].classList.add('active');
}

function setupEventListeners() {
    // Navigation
    DOM.btnBack.addEventListener('click', () => {
        stopAudio();
        switchView('list');
        DOM.btnBack.classList.add('hidden');
        DOM.title.textContent = "الأربعون النووية";
        state.currentHadith = null;
        renderList(); // Re-render pour mettre à jour les icônes de marque-page
    });

    // Zoom
    DOM.btnZoomIn.addEventListener('click', () => {
        if (state.zoomLevel < 36) {
            state.zoomLevel += 2;
            applyZoom();
        }
    });

    DOM.btnZoomOut.addEventListener('click', () => {
        if (state.zoomLevel > 14) {
            state.zoomLevel -= 2;
            applyZoom();
        }
    });

    // Audio
    DOM.detail.btnPlay.addEventListener('click', playAudio);
    DOM.detail.btnPause.addEventListener('click', pauseAudio);
    DOM.detail.btnStop.addEventListener('click', stopAudio);

    // Surlignage et Sélection (Cordova support: touchend/selectionchange)
    document.addEventListener('selectionchange', handleSelection);
    // Pour Android, touchend est souvent plus fiable après une sélection
    document.addEventListener('touchend', handleSelection);

    DOM.btnHighlight.addEventListener('click', addHighlight);
    DOM.btnBookmarkText.addEventListener('click', toggleBookmark);

    // Vue Bookmarks
    DOM.btnBookmarks.addEventListener('click', showBookmarksView);

    // Cacher tooltip si on clique ailleurs
    document.addEventListener('mousedown', (e) => {
        if (!DOM.tooltip.contains(e.target) && e.target.id !== 'btn-highlight' && e.target.id !== 'btn-bookmark-text') {
            DOM.tooltip.classList.add('hidden');
        }
    });
}

function applyZoom() {
    document.body.style.fontSize = `${state.zoomLevel}px`;
}

// --- AUDIO ---
function getAudioPath(url) {
    // En Cordova, le chemin du fichier nécessite le format correct
    if (window.cordova) {
        var path = window.location.pathname;
        path = path.substr( 0, path.length - 10 ); // enlève "index.html"
        return 'file://' + path + url;
    }
    return url;
}

function playAudio() {
    if (!state.currentHadith) return;

    if (state.mediaObj) {
        // Déjà chargé, on reprend
        state.mediaObj.play();
    } else {
        // Nouveau fichier
        const src = getAudioPath(state.currentHadith.audio);

        if (window.Media) {
            // Utiliser cordova-plugin-media
            state.mediaObj = new Media(src,
                () => console.log("Audio success"),
                (err) => console.error("Audio error", err)
            );
            state.mediaObj.play();
        } else {
            // Fallback HTML5 Audio pour navigateur
            state.mediaObj = new Audio(src);
            state.mediaObj.play();
        }
    }

    DOM.detail.btnPlay.classList.add('hidden');
    DOM.detail.btnPause.classList.remove('hidden');
    DOM.detail.btnStop.classList.remove('hidden');
}

function pauseAudio() {
    if (state.mediaObj) {
        state.mediaObj.pause();
    }
    DOM.detail.btnPlay.classList.remove('hidden');
    DOM.detail.btnPause.classList.add('hidden');
}

function stopAudio() {
    if (state.mediaObj) {
        if (window.Media) {
            state.mediaObj.stop();
            state.mediaObj.release();
        } else {
            state.mediaObj.pause();
            state.mediaObj.currentTime = 0;
        }
        state.mediaObj = null;
    }
    DOM.detail.btnPlay.classList.remove('hidden');
    DOM.detail.btnPause.classList.add('hidden');
    DOM.detail.btnStop.classList.add('hidden');
}

// --- SÉLECTION ET SURLIGNAGE ---
function handleSelection() {
    if (!state.currentHadith) return;

    setTimeout(() => {
        const selection = window.getSelection();
        const text = selection.toString().trim();

        if (text.length > 0) {
            // Afficher le tooltip près de la sélection
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            DOM.tooltip.style.top = `${rect.top + window.scrollY - 40}px`;
            // Centrer horizontalement par rapport à la sélection
            DOM.tooltip.style.left = `${rect.left + (rect.width / 2) - (DOM.tooltip.offsetWidth / 2)}px`;
            DOM.tooltip.classList.remove('hidden');

            // Si on sort de l'écran à gauche/droite, ajuster
            if (parseInt(DOM.tooltip.style.left) < 10) DOM.tooltip.style.left = '10px';
        } else {
            DOM.tooltip.classList.add('hidden');
        }
    }, 100);
}

function addHighlight() {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text && state.currentHadith) {
        const id = state.currentHadith.number;
        if (!state.highlights[id]) {
            state.highlights[id] = [];
        }

        // Vérifier si pas déjà surligné
        if (!state.highlights[id].some(h => h.text === text)) {
            state.highlights[id].push({ text: text });
            localStorage.setItem('arbaeen_highlights', JSON.stringify(state.highlights));

            // Rafraîchir la vue pour appliquer le surlignage
            showDetail(state.currentHadith);
        }
    }
    DOM.tooltip.classList.add('hidden');
    selection.removeAllRanges();
}

// --- MARQUE-PAGES ---
function toggleBookmark() {
    if (state.currentHadith) {
        const id = state.currentHadith.number;
        const index = state.bookmarks.indexOf(id);

        if (index === -1) {
            state.bookmarks.push(id);
            alert("تمت الإضافة إلى العلامات المرجعية");
        } else {
            state.bookmarks.splice(index, 1);
            alert("تمت الإزالة من العلامات المرجعية");
        }

        localStorage.setItem('arbaeen_bookmarks', JSON.stringify(state.bookmarks));
    }
    DOM.tooltip.classList.add('hidden');
    window.getSelection().removeAllRanges();
}

function showBookmarksView() {
    stopAudio();
    switchView('bookmarks');
    DOM.btnBack.classList.remove('hidden');
    DOM.title.textContent = "المحفوظات";

    // Rendre les favoris (Hadiths complets)
    DOM.bookmarksList.innerHTML = '';
    if (state.bookmarks.length === 0) {
        DOM.bookmarksList.innerHTML = '<li>لا توجد علامات مرجعية</li>';
    } else {
        state.bookmarks.forEach(id => {
            const hadith = state.hadiths.find(h => h.number === id);
            if (hadith) {
                const li = document.createElement('li');
                li.className = 'bookmark-item';
                li.innerHTML = `الحديث ${hadith.number}`;
                li.addEventListener('click', () => showDetail(hadith));
                DOM.bookmarksList.appendChild(li);
            }
        });
    }

    // Rendre les surlignages
    DOM.highlightsList.innerHTML = '';
    let hasHighlights = false;

    for (const [id, hlArray] of Object.entries(state.highlights)) {
        if (hlArray.length > 0) {
            hasHighlights = true;
            const hadith = state.hadiths.find(h => h.number === parseInt(id));

            hlArray.forEach(hl => {
                const li = document.createElement('li');
                li.className = 'bookmark-item';
                li.innerHTML = `<strong>الحديث ${id}:</strong> <span class="highlight">${hl.text.substring(0, 30)}...</span>`;
                li.addEventListener('click', () => {
                    if (hadith) showDetail(hadith);
                });
                DOM.highlightsList.appendChild(li);
            });
        }
    }

    if (!hasHighlights) {
        DOM.highlightsList.innerHTML = '<li>لا توجد نصوص مظللة</li>';
    }
}

// Utilitaires
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
        .replace(/\n/g, '<br>');
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
