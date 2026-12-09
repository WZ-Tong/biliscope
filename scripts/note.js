function getUserIdFromLink(s) {
    let regex = /.*?bilibili.com\/([0-9]*)(\/dynamic)?([^\/]*|\/|\/\?.*)$/;
    let userId = null;

    if (s && s.match(regex)) {
        return s.match(regex)[1];
    }
    return userId;
}

function getNoteTextareaHTML(userId, className) {
    return `
        <textarea
            rows="${Math.max(3, (noteData[userId] || "").split("\n").length)}"
            placeholder="请输入备注\n手动换行后的内容将不显示在卡片上，只能在主页中查看\n还可以加入#标签#"
            type="textarea"
            maxlength="5000"
            class="${className}"
            style="resize: vertical"
            id="biliscope-note-textarea"></textarea>
    `;
}

function createNoteNode(userId) {
    // New space layout (2025) puts user info in an aside column
    const aside = document.querySelector("main.space-main .aside") ||
                  document.querySelector("main.space-main .space-dynamic__right");
    const legacyWrapper = document.querySelector("#page-index > div.col-2");

    if (!aside && !legacyWrapper) {
        return;
    }

    let noteNode = document.createElement("div");
    noteNode.id = "biliscope-profile-note";

    if (aside) {
        noteNode.className = "biliscope-aside-section";
        noteNode.innerHTML = `
            <div class="biliscope-note-card">
                <div class="biliscope-note-title">备注</div>
                ${getNoteTextareaHTML(userId, "biliscope-note-textarea")}
            </div>
        `;
        aside.appendChild(noteNode);
    } else {
        noteNode.className = "section user-info";
        noteNode.innerHTML = `
            <p class="user-info-title"><span class="info-title">备注</span></p>
            <div class="be-textarea be-input--append">
                ${getNoteTextareaHTML(userId, "be-textarea_inner")}
            </div>
        `;
        legacyWrapper.appendChild(noteNode);
    }

    const textarea = noteNode.getElementsByTagName("textarea")[0];
    textarea.value = noteData[userId] || "";

    textarea.addEventListener("blur", (ev) => {
        // if the value is empty, delete the key
        if (ev.target.value == "") {
            delete noteData[userId];
        } else {
            noteData[userId] = ev.target.value;
        }
        chrome.storage.local.set({
            noteData: noteData
        });
    });
}

var noteObserver = new MutationObserver((mutationList, observer) => {
    if (window.location.href.startsWith(BILIBILI_SPACE_URL) && noteData != null && document.getElementById("biliscope-profile-note") == null) {
        let userId = getUserIdFromLink(window.location.href);
        if (userId) {
            createNoteNode(userId);
        }
    }
});

function changeUsernameColor(element, userId) {
    if (enableTagColor && noteData[userId]) {
        let tags = getTags(userId);
        for (let tag of tags) {
            if (tagColors[tag]) {
                if (element.classList.contains("up-name__text")) {
                    // Popular page
                    element.style.color = tagColors[tag];
                } else {
                    // Other pages
                    let authorElements = element.querySelectorAll(".bili-video-card__info--author, .name");
                    Array.from(authorElements).forEach((el) => {
                        el.style.color = tagColors[tag];
                    });
                }
                return;
            }
        }
    }
}

var userNameObserver = new MutationObserver((mutationList, observer) => {
    if (enableTagColor) {
        for (let el of document.querySelectorAll("[biliscope-userid]")) {
            let userId = el.getAttribute("biliscope-userid");
            if (userId) {
                changeUsernameColor(el, userId);
            }
        }
    }
});

window.addEventListener("load", function() {
    noteObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

    userNameObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
});
