const API_BASE = "http://localhost:3000/api";

document.addEventListener("DOMContentLoaded", () => {
  const setupView = document.getElementById("setup-view");
  const accountView = document.getElementById("account-view");
  const saveKeyBtn = document.getElementById("save-key-btn");
  const unlinkBtn = document.getElementById("unlink-btn");
  const apiKeyInput = document.getElementById("api-key-input");
  const errorEl = document.getElementById("setup-error");
  
  const userNameEl = document.getElementById("user-name");
  const userEmailEl = document.getElementById("user-email");
  const userAvatarEl = document.getElementById("user-avatar");
  
  const fetchProfile = async (key) => {
    try {
      const res = await fetch(`${API_BASE}/me`, {
        headers: { "Authorization": `Bearer ${key}` }
      });
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
      return null;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const showSetup = (error = "") => {
    setupView.classList.remove("hidden");
    accountView.classList.add("hidden");
    if (error) {
      errorEl.textContent = error;
      errorEl.classList.remove("hidden");
    } else {
      errorEl.classList.add("hidden");
    }
  };

  const loadAccountView = async (key) => {
    setupView.classList.add("hidden");
    accountView.classList.remove("hidden");
    
    userNameEl.textContent = "Loading...";
    userEmailEl.textContent = "Verifying key...";
    userAvatarEl.textContent = "?";
    
    const user = await fetchProfile(key);
    
    if (user) {
      userNameEl.textContent = user.name || "User";
      userEmailEl.textContent = user.email || "";
      if (user.name) {
        userAvatarEl.textContent = user.name.charAt(0).toUpperCase();
      }
    } else {
      userNameEl.textContent = "Invalid API Key";
      userEmailEl.textContent = "Please unlink and try again.";
      userAvatarEl.textContent = "!";
      userAvatarEl.style.background = "#ef4444";
      userAvatarEl.style.color = "#fff";
    }
  };

  chrome.storage.local.get(["apiKey"], (result) => {
    if (!result.apiKey) {
      showSetup();
    } else {
      loadAccountView(result.apiKey);
    }
  });

  saveKeyBtn.addEventListener("click", async () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      showSetup("Please enter an API key.");
      return;
    }
    
    saveKeyBtn.textContent = "Verifying...";
    saveKeyBtn.disabled = true;
    
    const user = await fetchProfile(key);
    
    saveKeyBtn.textContent = "Link Account";
    saveKeyBtn.disabled = false;
    
    if (user) {
      chrome.storage.local.set({ apiKey: key }, () => {
        loadAccountView(key);
      });
    } else {
      showSetup("Invalid API key or network error.");
    }
  });
  
  unlinkBtn.addEventListener("click", () => {
    chrome.storage.local.remove(["apiKey"], () => {
      apiKeyInput.value = "";
      showSetup();
    });
  });
});
