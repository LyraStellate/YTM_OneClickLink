const LINK_ICON = `
<svg viewBox="0 0 24 24">
  <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"></path>
</svg>
`;


function showToast(message) {
    let toast = document.querySelector('.ytm-ocl-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'ytm-ocl-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

function copyLink(link) {
    if (!link) {
        showToast('No link found');
        return;
    }
    navigator.clipboard.writeText(link).then(() => {
        showToast('Link copied!');
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        showToast('Failed to copy');
    });
}


function getUrlFromElement(element) {
    let link = element.querySelector('a[href*="watch?v="]');
    if (link) {
        const url = new URL(link.href);
        const v = url.searchParams.get('v');
        if (v) return `https://www.youtube.com/watch?v=${v}`;
    }

    const titleLink = element.querySelector('.title a, .song-title a');
    if (titleLink && titleLink.href) {
        const url = new URL(titleLink.href);
        const v = url.searchParams.get('v');
        if (v) return `https://www.youtube.com/watch?v=${v}`;
    }

    const fallbackLink = element.querySelector('a[href^="/browse"], a[href^="/playlist"], a.yt-simple-endpoint');
    if (fallbackLink && fallbackLink.href) {
        if (fallbackLink.href.includes('watch?v=')) {
            const url = new URL(fallbackLink.href);
            const v = url.searchParams.get('v');
            if (v) return `https://www.youtube.com/watch?v=${v}`;
        }
        return fallbackLink.href;
    }

    return null;
}

function createButton(className, getLinkFn) {
    const btn = document.createElement('button');
    btn.className = `ytm-ocl-btn ${className}`;
    btn.innerHTML = LINK_ICON;
    btn.title = 'Copy Link';
    btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        const link = getLinkFn();
        copyLink(link);
    };
    return btn;
}

function addPlayerButton() {
    const targetContainer = document.querySelector('ytmusic-player-bar .middle-controls-buttons');
    if (targetContainer && !document.querySelector('ytmusic-player-bar .ytm-ocl-btn')) {
        const btn = document.createElement('button');
        btn.className = 'ytm-ocl-btn ytm-ocl-player-btn';
        btn.innerHTML = LINK_ICON;
        btn.title = 'Copy Link';
        btn.onclick = () => {
            const params = new URLSearchParams(window.location.search);
            const v = params.get('v');
            if (v) copyLink(`https://www.youtube.com/watch?v=${v}`);
            else copyLink(window.location.href);
        };
        targetContainer.appendChild(btn);
    }
}

function insertBeforeMenu(container, btn) {
    if (!container) return;

    const menu = container.querySelector('ytmusic-menu-renderer');
    if (menu) {
        if (menu.parentNode === container) {
            container.insertBefore(btn, menu);
        } else {
            menu.parentNode.insertBefore(btn, menu);
        }
    } else {
        container.appendChild(btn);
    }
}

function processResponsiveListItems() {
    const items = document.querySelectorAll('ytmusic-responsive-list-item-renderer');
    items.forEach(item => {
        if (item.querySelector('.ytm-ocl-list-btn')) return;

        let container = item.querySelector('.fixed-columns');
        if (!container) container = item.querySelector('.secondary-flex-columns');
        if (!container && item.classList.contains('desktop')) {
        }

        if (container) {
            const link = getUrlFromElement(item);
            if (link) {
                const btn = createButton('ytm-ocl-list-btn', () => getUrlFromElement(item));
                insertBeforeMenu(container, btn);
            }
        }
    });
}

function processSimpleListItems() {
    const items = document.querySelectorAll('ytmusic-list-item-renderer');
    items.forEach(item => {
        if (item.querySelector('.ytm-ocl-list-btn')) return;

        const menu = item.querySelector('ytmusic-menu-renderer');
        if (menu) {
            const link = getUrlFromElement(item);
            if (link) {
                const btn = createButton('ytm-ocl-list-btn', () => getUrlFromElement(item));
                menu.parentNode.insertBefore(btn, menu);
            }
        }
    });
}

function processQueueItems() {
    const items = document.querySelectorAll('ytmusic-player-queue-item');
    items.forEach(item => {
        if (item.querySelector('.ytm-ocl-list-btn')) return;

        const menu = item.querySelector('ytmusic-menu-renderer');
        if (menu) {
            const link = getUrlFromElement(item);
            if (link) {
                const btn = createButton('ytm-ocl-list-btn', () => getUrlFromElement(item));
                menu.parentNode.insertBefore(btn, menu);
            }
        }
    });
}

function processCardItems() {
    const items = document.querySelectorAll('ytmusic-two-row-item-renderer, ytmusic-mvt-item-renderer');

    items.forEach(item => {
        if (item.querySelector('.ytm-ocl-card-btn')) return;

        const imageWrapper = item.querySelector('.image-wrapper');
        if (!imageWrapper) return;

        const link = getUrlFromElement(item);
        if (!link) return;

        const btn = createButton('ytm-ocl-card-btn', () => getUrlFromElement(item));
        imageWrapper.appendChild(btn);
    });
}



const observer = new MutationObserver((mutations) => {
    addPlayerButton();
    processResponsiveListItems();
    processSimpleListItems();
    processQueueItems();
    processCardItems();
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});

addPlayerButton();
processResponsiveListItems();
processSimpleListItems();
processQueueItems();
processCardItems();
