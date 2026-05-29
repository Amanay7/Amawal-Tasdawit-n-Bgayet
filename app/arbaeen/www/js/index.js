/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

let hadithData = [];
let currentHadithId = null;

document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    initApp();
}

// Support running in browser for testing
if (!window.cordova) {
    document.addEventListener("DOMContentLoaded", initApp);
}

function initApp() {
    fetchData();
}

function fetchData() {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            hadithData = data;
            renderList();
        })
        .catch(error => console.error('Error fetching data:', error));
}

function checkBookmark() {
    const bookmarkedId = localStorage.getItem('bookmarkedHadithId');
    const indicator = document.getElementById('bookmark-indicator');
    if (bookmarkedId) {
        indicator.style.display = 'block';
        document.getElementById('go-to-bookmark-btn').onclick = () => showDetail(parseInt(bookmarkedId));
    } else {
        indicator.style.display = 'none';
    }
}

function renderList() {
    const listContainer = document.getElementById('hadith-list');
    listContainer.innerHTML = '';

    hadithData.forEach(hadith => {
        const li = document.createElement('li');
        li.textContent = hadith.title;
        li.dir = "rtl";
        li.addEventListener('click', () => showDetail(hadith.id));
        listContainer.appendChild(li);
    });

    checkBookmark();
}

function showDetail(id) {
    const hadith = hadithData.find(h => h.id === id);
    if (!hadith) return;

    currentHadithId = id;

    document.getElementById('detail-title').textContent = hadith.title;
    document.getElementById('detail-text').innerHTML = hadith.text; // Use innerHTML to preserve highlights if any
    document.getElementById('detail-explanation').innerHTML = hadith.explanation;

    document.getElementById('list-view').style.display = 'none';
    document.getElementById('detail-view').style.display = 'block';
}

document.getElementById('back-btn').addEventListener('click', () => {
    stopAllAudio();
    document.getElementById('detail-view').style.display = 'none';
    document.getElementById('list-view').style.display = 'block';
    currentHadithId = null;
});

// Audio Logic
let currentAudio = null;

function playAudio(type) {
    if (!currentHadithId) return;

    stopAllAudio();

    const audioPath = `audio/${type}_${currentHadithId}.mp3`;
    currentAudio = new Audio(audioPath);
    currentAudio.play().catch(e => console.error("Error playing audio:", e));
}

function stopAllAudio() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
    }
}

document.getElementById('play-hadith-btn').addEventListener('click', () => playAudio('hadith'));
document.getElementById('play-explanation-btn').addEventListener('click', () => playAudio('explanation'));

// Zoom Logic
let currentFontSize = 18; // Default font size in px
const contentContainer = document.getElementById('detail-content');

document.getElementById('zoom-in-btn').addEventListener('click', () => {
    if (currentFontSize < 40) { // Max size
        currentFontSize += 2;
        contentContainer.style.fontSize = `${currentFontSize}px`;
    }
});

// Bookmark Logic
document.getElementById('bookmark-btn').addEventListener('click', () => {
    if (currentHadithId) {
        localStorage.setItem('bookmarkedHadithId', currentHadithId);
        alert('تم حفظ الإشارة المرجعية / Bookmark saved!');
        checkBookmark();
    }
});

// Highlight Logic
document.getElementById('highlight-btn').addEventListener('click', () => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    // Ensure the selection is within the detail content
    if (!contentContainer.contains(range.commonAncestorContainer)) return;
    if (selection.isCollapsed) return;

    const span = document.createElement('span');
    span.className = 'highlight';

    try {
        range.surroundContents(span);
        // Save back to our simple memory store if we wanted to persist, but for now we just modify DOM.
        // We can update the hadithData object so when user navigates back and forth it stays
        const hadith = hadithData.find(h => h.id === currentHadithId);
        if (hadith) {
            hadith.text = document.getElementById('detail-text').innerHTML;
            hadith.explanation = document.getElementById('detail-explanation').innerHTML;
        }
        selection.removeAllRanges();
    } catch(e) {
        console.log("Could not highlight across multiple nodes easily.", e);
        // Simple fallback or alert could go here, but surroundContents often fails on complex HTML
        // For simple text it works.
    }
});

document.getElementById('zoom-out-btn').addEventListener('click', () => {
    if (currentFontSize > 12) { // Min size
        currentFontSize -= 2;
        contentContainer.style.fontSize = `${currentFontSize}px`;
    }
});
