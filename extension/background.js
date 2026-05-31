const SERVER_URL = "http://localhost:3000";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "LOG_SOLVE") {
    chrome.storage.local.get(["apiKey"], async (result) => {
      if (!result.apiKey) {
        sendResponse({ success: false, error: "API Key not set. Click extension icon to setup." });
        return;
      }
      
      try {
        const res = await fetch(`${SERVER_URL}/api/log`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${result.apiKey}`
          },
          body: JSON.stringify(request.payload)
        });
        
        if (res.ok) {
          sendResponse({ success: true });
        } else {
          const data = await res.json();
          sendResponse({ success: false, error: data.error || "Failed to log solve." });
        }
      } catch (err) {
        sendResponse({ success: false, error: "Network error. Server running?" });
      }
    });
    return true; // async response
  }
});
