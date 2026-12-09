function loadOptions() {
    chrome.storage.local.get({
        noteData: {}
    }, function(result) {
        noteData = result.noteData;
    });

    chrome.storage.sync.get({
        tagColors: {},
        enableTagColor: false,
    }, function(result) {
        tagColors = result.tagColors;
        enableTagColor = result.enableTagColor;
    });

    return chrome.storage.sync.get({
        enableUpCard: true,
        enableBlockButton: true,
        enableRollbackFeedcard: true,
        enableWordCloud: true,
        enableAiSummary: true,
        enableHotComment: true,
        aiSummaryHoverThreshold: 800,
        enableVideoTag: true,
        enableVideoData: true,
        enableIpLabel: true,
        minSize: 5
    });
}

window.addEventListener("load", function() {

    var s = document.createElement('script');
    s.src = chrome.runtime.getURL('scripts/sitescripts/labelid.js');
    s.onload = function() { this.remove(); };
    (document.head || document.documentElement).appendChild(s);

    s = document.createElement('script');
    s.src = chrome.runtime.getURL('scripts/sitescripts/dmfp.js');
    s.onload = function() { this.remove(); };
    (document.head || document.documentElement).appendChild(s);

    loadOptions().then((items) => {
        biliScopeOptions = items;

        // Load the user profile card
        userProfileCard = new UserProfileCard();
        videoProfileCard = new VideoProfileCard();
        this.document.addEventListener("mouseover", showProfileDebounce);

        if (biliScopeOptions.enableIpLabel) {
            s = document.createElement('script');
            s.src = chrome.runtime.getURL('scripts/sitescripts/labelip.js');
            s.onload = function() { this.remove(); };
            (document.head || document.documentElement).appendChild(s);
        }

        if (biliScopeOptions.enableRollbackFeedcard && document.location.pathname == '/' && document.location.hostname == 'www.bilibili.com') {
            // The feed renders after the load event and can re-render, so delegate the
            // click at the document level and (re)inject the buttons whenever they are gone
            document.addEventListener("click", (ev) => {
                if (ev.target.closest(".roll-btn") &&
                    !ev.target.closest("#biliscope-feedcard-backward, #biliscope-feedcard-forward")) {
                    feedcardManager.onRollFeedcard();
                }
            }, true);

            const setupFeedcardRollback = () => {
                const feedRollBtn = document.querySelector(".feed-roll-btn");
                if (!feedRollBtn || document.getElementById("biliscope-feedcard-backward")) {
                    return;
                }
                feedcardManager.addButton(feedRollBtn);
                feedcardManager.refreshButtonState();
            };

            setupFeedcardRollback();
            const feedcardObserver = new MutationObserver(() => {
                setupFeedcardRollback();
            });
            feedcardObserver.observe(document.body, {
                childList: true,
                subtree: true,
            });
        }

        if (document.location.pathname == '/' && document.location.hostname == 'www.bilibili.com') {
            // The feed can re-render, mark the ad cards in place and keep the slot
            const adSignature = (card) => [...card.querySelectorAll('a[href*="cm.bilibili.com"]')]
                .map(a => a.href)
                .join(',');
            const blockAdCard = (card) => {
                if (card.classList.contains('biliscope-ad-card-revealed')) {
                    if (card.dataset.biliscopeAdSig == adSignature(card)) {
                        return;
                    }
                    card.classList.remove('biliscope-ad-card-revealed');
                }
                card.classList.add('biliscope-ad-card');
                card.dataset.biliscopeAdSig = adSignature(card);
                if (!card.querySelector('.biliscope-ad-card-mask')) {
                    const mask = document.createElement('div');
                    mask.className = 'biliscope-ad-card-mask';
                    mask.textContent = '广告已屏蔽，点击显示';
                    card.appendChild(mask);
                }
            };
            const maskAdCards = () => {
                for (const card of document.querySelectorAll('.feed-card')) {
                    if (card.classList.contains('biliscope-ad-card')) {
                        blockAdCard(card);
                        continue;
                    }
                    const adBadge = [...card.querySelectorAll('span')]
                        .some(span => span.textContent.trim() == '广告');
                    const hasTracker = !!card.querySelector('a[href*="cm.bilibili.com"]');
                    const hasVideo = !!card.querySelector('a[href*="/video/BV"]');
                    if (!hasTracker && !(adBadge && !hasVideo)) {
                        continue;
                    }
                    blockAdCard(card);
                }
            };
            maskAdCards();
            const adObserver = new MutationObserver(maskAdCards);
            adObserver.observe(document.body, {
                childList: true,
                subtree: true,
            });

            // Swallow the clicks on blocked ad cards, the mask itself reveals the card
            document.addEventListener('click', (ev) => {
                const card = ev.target.closest('.feed-card.biliscope-ad-card');
                if (!card || card.classList.contains('biliscope-ad-card-revealed')) {
                    return;
                }
                if (ev.target.closest('.biliscope-ad-card-mask')) {
                    card.classList.add('biliscope-ad-card-revealed');
                    const mask = card.querySelector('.biliscope-ad-card-mask');
                    if (mask) {
                        mask.remove();
                    }
                } else {
                    ev.preventDefault();
                    ev.stopPropagation();
                }
            }, true);
        }

        const labelComments = (observer) => {

            const tryObserve = (root) => {
                if (root) {
                    observer.observe(root, {
                        childList: true,
                        subtree: true,
                    })
                }
            };

            const comments = document.getElementsByTagName("bili-comments");

            for (const comment of comments) {
                const feed = comment?.shadowRoot?.children?.contents?.children?.feed;

                tryObserve(comment?.shadowRoot);

                if (!feed) {
                    return;
                }

                for (const commentStack of feed.children) {
                    const mainComment = commentStack.shadowRoot.children.comment;
                    const replies = commentStack.shadowRoot.children?.replies;

                    tryObserve(commentStack.shadowRoot);

                    if (mainComment) {
                        tryObserve(mainComment.shadowRoot);
                        const avatar = mainComment.shadowRoot.getElementById("user-avatar");
                        avatar?.addEventListener("mouseover", showProfileDebounce);

                        const userNameA = mainComment.shadowRoot
                                          ?.querySelector("bili-comment-user-info")?.shadowRoot
                                          ?.querySelector("#user-name > a");
                        userNameA?.addEventListener("mouseover", showProfileDebounce);

                        const richText = mainComment.shadowRoot.querySelector("bili-rich-text");
                        if (richText) {
                            tryObserve(richText.shadowRoot);
                            const userNameAts = richText.shadowRoot.querySelectorAll("a[data-user-profile-id]");
                            for (const userNameAt of userNameAts) {
                                userNameAt.addEventListener("mouseover", showProfileDebounce);
                            }
                        }
                    }

                    if (replies) {
                        tryObserve(replies.children[0].shadowRoot);
                        for (const reply of replies.children[0].shadowRoot
                                            .querySelectorAll("bili-comment-reply-renderer")) {
                            tryObserve(reply.shadowRoot);
                            const userInfo = reply.shadowRoot.querySelector("bili-comment-user-info");
                            if (userInfo) {
                                const avatar = userInfo.querySelector("#user-avatar");
                                avatar?.addEventListener("mouseover", showProfileDebounce);

                                tryObserve(userInfo.shadowRoot);
                                const userNameA = userInfo.shadowRoot?.querySelector("#user-name > a");
                                userNameA?.addEventListener("mouseover", showProfileDebounce);
                            }

                            const richText = reply.shadowRoot.querySelector("bili-rich-text");
                            if (richText) {
                                tryObserve(richText.shadowRoot);
                                const userNameAts = richText.shadowRoot.querySelectorAll("a[data-user-profile-id]");
                                for (const userNameAt of userNameAts) {
                                    userNameAt.addEventListener("mouseover", showProfileDebounce);
                                }
                            }
                        }
                    }

                }
            }
        }

        if (window.location.href.startsWith(BILIBILI_SPACE_URL) ||
            window.location.href.startsWith(BILIBILI_DYNAMIC_URL) ||
            window.location.href.startsWith(BILIBILI_DYNAMIC_DETAIL_URL) ||
            window.location.href.startsWith(BILIBILI_VIDEO_URL) ||
            window.location.href.startsWith(BILIBILI_WATCH_LATER_URL)) {
            const idObserver = new MutationObserver((mutationList, observer) => {
                labelComments(idObserver);
            });
            idObserver.observe(document.body, {
                childList: true,
                subtree: true,
            });
    }
    });

    getGuardInfo(6726252, 245645656).then((data) => {
        guardInfo = data;
        // Shuffle guardInfo
        let i = guardInfo.length;
        while (i) {
            let j = Math.floor(Math.random() * i--);
            [guardInfo[i], guardInfo[j]] = [guardInfo[j], guardInfo[i]];
        }
    });

    getTagsInfo().then((data) => {
        biliTags = data;
    });

    getMyInfo().then((data) => {
        myMid = data["profile"]["mid"];
    })

});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action == "reloadOptions") {
        loadOptions().then((items) => {
            biliScopeOptions = items;
        });
    }
});
