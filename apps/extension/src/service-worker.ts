// Service Worker for Chrome Extension
// Handles side panel opening and receives messages from the sidepanel

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error: Error) => console.error(error));

// Listen for messages from the sidepanel
chrome.runtime.onMessage.addListener(
  (request: any, sender: chrome.runtime.MessageSender, sendResponse: Function) => {
    if (request.type === "GET_CURRENT_URL") {
      // Get the current tab URL
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.url) {
          sendResponse({ url: tabs[0].url });
        } else {
          sendResponse({ error: "Could not get tab URL" });
        }
      });
      return true; // Keep channel open for async response
    }
  }
);

console.log("Vinegar service worker loaded");
