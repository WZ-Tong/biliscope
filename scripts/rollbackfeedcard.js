function FeedcardManager() {
    this.backwardStack = [];
    this.forwardStack = [];
    this.backwardButton = null;
    this.forwardButton = null;
}

FeedcardManager.prototype.addButton = function (parentNode) {
    const backwardWrapper = document.createElement('div');
    backwardWrapper.className = 'biliscope-feedcard-nav';
    backwardWrapper.innerHTML = `
        <button id="biliscope-feedcard-backward" class="primary-btn roll-btn" disabled>
            <svg width="16" height="16" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="scale: 0.85; rotate: -90deg;">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M22.2692 6.98965C23.0395 5.65908 24.9605 5.65908 25.7309 6.98965L44.262 38.9979C45.0339 40.3313 44.0718 42 42.5311 42H5.4689C3.92823 42 2.96611 40.3313 3.73804 38.9979L22.2692 6.98965Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
        <style>
            .biliscope-feedcard-nav {
                width: 40px;
            }
            #biliscope-feedcard-backward,
            #biliscope-feedcard-forward {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 40px;
                height: 40px;
                margin: 4px 0;
                padding: 0;
            }
            #biliscope-feedcard-backward:disabled,
            #biliscope-feedcard-forward:disabled {
                outline: none;
                background: none;
                opacity: 0.45;
            }
            #biliscope-feedcard-backward:disabled:active,
            #biliscope-feedcard-forward:disabled:active {
                transform: none;
            }
            #biliscope-feedcard-backward:disabled svg path,
            #biliscope-feedcard-forward:disabled svg path {
                stroke: gray;
            }
        </style>
    `;

    const forwardWrapper = document.createElement('div');
    forwardWrapper.className = 'biliscope-feedcard-nav';
    forwardWrapper.innerHTML = `
        <button id="biliscope-feedcard-forward" class="primary-btn roll-btn" disabled>
            <svg width="16" height="16" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="scale: 0.85; rotate: 90deg;">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M22.2692 6.98965C23.0395 5.65908 24.9605 5.65908 25.7309 6.98965L44.262 38.9979C45.0339 40.3313 44.0718 42 42.5311 42H5.4689C3.92823 42 2.96611 40.3313 3.73804 38.9979L22.2692 6.98965Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    `;

    parentNode.insertBefore(backwardWrapper, parentNode.firstChild);
    parentNode.appendChild(forwardWrapper);

    this.backwardButton = document.getElementById('biliscope-feedcard-backward');
    this.backwardButton.addEventListener('click', () => {
        this.backward();
    });

    this.forwardButton = document.getElementById('biliscope-feedcard-forward');
    this.forwardButton.addEventListener('click', () => {
        this.forward();
    });
}

FeedcardManager.prototype.refreshButtonState = function () {
    this.backwardButton.style.display = 'flex';
    if (this.backwardStack.length > 0) {
        this.backwardButton.removeAttribute('disabled');
    } else {
        this.backwardButton.setAttribute('disabled', '')
    }
    this.forwardButton.style.display = 'flex';
    if (this.forwardStack.length > 0) {
        this.forwardButton.removeAttribute('disabled');
    } else {
        this.forwardButton.setAttribute('disabled', '')
    }
}

FeedcardManager.prototype.onRollFeedcard = function () {
    const oldFeedcards = document.querySelectorAll('.feed-card');

    // 防止连续点击换一换导致重复入栈
    if (this.backwardStack.length > 0 && oldFeedcards[0] == this.backwardStack.at(-1)[0]) {
        return;
    }

    this.backwardStack.push(oldFeedcards);

    if (this.forwardStack.length > 0) {
        // gh-211
        // Restore to the actual state to avoid failure
        // Bilibili reuses the same feedcard elements if the roll gives the same video.
        // We can't simply remove all the feedback cards. The safest way is to restore the state.
        // This will give a flash to the initial state, but it's better than failure.
        // The good side of this is that now Bilibili handles the removal of all the feedback cards.
        this.replaceFeedcards(this.forwardStack[0]);

        // Keep the forward pages in the backward history instead of dropping them
        for (const feedcards of this.forwardStack.slice().reverse()) {
            this.backwardStack.push(feedcards);
        }
    }

    this.forwardStack = [];
    this.refreshButtonState();
}

FeedcardManager.prototype.replaceFeedcards = function (newFeedcards) {
    const oldFeedcards = document.querySelectorAll('.feed-card');
    const referenceNode = [...oldFeedcards].at(-1).nextElementSibling;
    const parentNode = oldFeedcards[0].parentElement;

    for (const feedcard of oldFeedcards) {
        feedcard.remove();
    }
    for (const feedcard of newFeedcards) {
        parentNode.insertBefore(feedcard, referenceNode);
    }

    return oldFeedcards;
}

FeedcardManager.prototype.backward = function () {
    if (this.backwardStack.length > 0) {
        const newFeedcards = this.backwardStack.pop();
        const oldFeedcards = this.replaceFeedcards(newFeedcards);
        this.forwardStack.push(oldFeedcards);
        this.refreshButtonState();
    }
}

FeedcardManager.prototype.forward = function () {
    if (this.forwardStack.length > 0) {
        const newFeedcards = this.forwardStack.pop();
        const oldFeedcards = this.replaceFeedcards(newFeedcards);
        this.backwardStack.push(oldFeedcards);
        this.refreshButtonState();
    }
}

feedcardManager = new FeedcardManager();
