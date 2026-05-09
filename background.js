const HOST_NAME = "native_bridge";
const RECONNECT_DELAY = 5000;

let port = null;
let reconnectTimer = null;

function connect() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }

    try {
        port = browser.runtime.connectNative(HOST_NAME);

        port.onMessage.addListener((message) => {
            handleHostMessage(message);
        });

        port.onDisconnect.addListener(() => {
            port = null;
            reconnectTimer = setTimeout(connect, RECONNECT_DELAY);
        });
    } catch (err) {
        port = null;
        reconnectTimer = setTimeout(connect, RECONNECT_DELAY);
    }
}

function sendToHost(message) {
    if (!port) return;
    try {
        port.postMessage(message);
    } catch (err) {
        port = null;
        reconnectTimer = setTimeout(connect, RECONNECT_DELAY);
    }
}

function handleHostMessage(message) {
    const action = message.action;

    if (action === "query_tabs") {
        browser.tabs.query({}).then((tabs) => {
            sendToHost({
                type: "tabs_response",
                data: tabs.map((tab) => ({
                    id: tab.id,
                    url: tab.url,
                    title: tab.title,
                    active: tab.active,
                    windowId: tab.windowId
                }))
            });
        });
        return;
    }

    if (action === "activate_tab") {
        const tabId = message.tabId;
        if (tabId != null) {
            browser.tabs.update(tabId, { active: true });
        }
        return;
    }

    if (action === "close_tab") {
        const tabId = message.tabId;
        if (tabId != null) {
            browser.tabs.remove(tabId);
        }
        return;
    }

    if (action === "navigate") {
        const tabId = message.tabId;
        const url = message.url;
        if (tabId != null && url) {
            browser.tabs.update(tabId, { url: url });
        }
        return;
    }

    if (action === "new_tab") {
        const url = message.url || "about:newtab";
        browser.tabs.create({ url: url }).then((tab) => {
            sendToHost({
                type: "new_tab_response",
                data: { id: tab.id, url: tab.url }
            });
        });
        return;
    }
}

browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status !== "complete") return;
    sendToHost({
        type: "tab_updated",
        data: {
            id: tabId,
            url: tab.url,
            title: tab.title,
            active: tab.active,
            windowId: tab.windowId
        }
    });
});

browser.tabs.onCreated.addListener((tab) => {
    sendToHost({
        type: "tab_created",
        data: {
            id: tab.id,
            url: tab.url,
            title: tab.title,
            active: tab.active,
            windowId: tab.windowId
        }
    });
});

browser.tabs.onRemoved.addListener((tabId, removeInfo) => {
    sendToHost({
        type: "tab_removed",
        data: {
            id: tabId,
            windowId: removeInfo.windowId,
            isWindowClosing: removeInfo.isWindowClosing
        }
    });
});

browser.tabs.onActivated.addListener((activeInfo) => {
    sendToHost({
        type: "tab_activated",
        data: {
            id: activeInfo.tabId,
            windowId: activeInfo.windowId
        }
    });
});

connect();
