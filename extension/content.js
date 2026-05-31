// Inject fonts
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;900&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

function getProblemTitle() {
  let title = document.title.split("-")[0].trim();
  return title.replace(/^\d+\.\s*/, "");
}

const btn = document.createElement("div");
btn.id = "leettracker-floating-btn";
btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"></path><path d="M9 13a4.5 4.5 0 0 0 3-4"></path><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"></path><path d="M3.477 10.896a4 4 0 0 1 .585-.396"></path><path d="M6 18a4 4 0 0 1-1.967-.516"></path><path d="M12 13h4"></path><path d="M12 18h6a2 2 0 0 1 2 2v1"></path><path d="M12 8h8"></path><path d="M16 8V5a2 2 0 0 1 2-2"></path><circle cx="16" cy="13" r=".5"></circle><circle cx="18" cy="3" r=".5"></circle><circle cx="20" cy="21" r=".5"></circle><circle cx="20" cy="8" r=".5"></circle></svg>`;

const modal = document.createElement("div");
modal.id = "leettracker-modal";
modal.innerHTML = `
  <h1>Log Solve</h1>
  <div id="leettracker-error"></div>
  <label>Problem Title</label>
  <input type="text" id="leettracker-title" value="${getProblemTitle()}" />
  <label>Notes (optional)</label>
  <textarea id="leettracker-note" rows="3" placeholder="Time complexity, edge cases, etc."></textarea>
  
  <div class="lt-toggle-container">
    <span class="lt-toggle-label">Schedule for Review</span>
    <label class="lt-toggle">
      <input type="checkbox" id="leettracker-review-toggle" checked>
      <span class="lt-slider"></span>
    </label>
  </div>
  
  <div class="lt-days-container" id="leettracker-days-container">
    <label style="margin:0; flex-shrink: 0;">Review in (days):</label>
    <input type="number" id="leettracker-review-days" value="10" min="1" max="365" />
  </div>

  <button id="leettracker-submit">Log Solve</button>
`;

document.body.appendChild(btn);
document.body.appendChild(modal);

let isOpen = false;

btn.addEventListener("click", () => {
  isOpen = !isOpen;
  if (isOpen) {
    modal.classList.add("show");
    document.getElementById("leettracker-title").value = getProblemTitle();
    
    // Attach toggle listener once opened
    const toggle = document.getElementById("leettracker-review-toggle");
    const daysContainer = document.getElementById("leettracker-days-container");
    toggle.addEventListener("change", (e) => {
      if (e.target.checked) {
        daysContainer.classList.remove("hidden");
      } else {
        daysContainer.classList.add("hidden");
      }
    });
  } else {
    modal.classList.remove("show");
  }
});

function getProblemTopics() {
  const anchors = document.querySelectorAll('a[href*="/tag/"]');
  const topics = new Set();
  anchors.forEach(a => {
    const text = a.textContent.trim();
    if (text) topics.add(text);
  });
  return Array.from(topics);
}

function getProblemCode() {
  const codeLines = [];
  const viewLines = document.querySelectorAll('.view-lines.monaco-mouse-cursor-text .view-line');
  viewLines.forEach(line => {
    // Replace non-breaking spaces with normal spaces to ensure proper formatting
    const text = line.textContent || "";
    codeLines.push(text.replace(/\u00a0/g, " "));
  });
  return codeLines.join('\n');
}

document.getElementById("leettracker-submit").addEventListener("click", () => {
  const title = document.getElementById("leettracker-title").value.trim();
  const note = document.getElementById("leettracker-note").value.trim();
  const scheduleReview = document.getElementById("leettracker-review-toggle").checked;
  const days = document.getElementById("leettracker-review-days").value;
  const errorEl = document.getElementById("leettracker-error");
  const submitBtn = document.getElementById("leettracker-submit");
  
  if (!title) {
    errorEl.textContent = "Title is required";
    errorEl.style.display = "block";
    return;
  }
  
  errorEl.style.display = "none";
  submitBtn.textContent = "Scheduling...";
  submitBtn.disabled = true;
  
  const topics = getProblemTopics();
  const code = getProblemCode();
  
  chrome.runtime.sendMessage({
    type: "LOG_SOLVE",
    payload: { title, url: window.location.href, note, days, scheduleReview, topics, code }
  }, (response) => {
    if (response.success) {
      modal.innerHTML = `
        <div style="text-align: center; padding: 32px 0;">
          <div style="background: #9fe870; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px auto;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#163300" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h2 style="margin:0; font-size: 24px; font-weight: 800;">Logged!</h2>
          <p style="margin: 8px 0 0 0; color: #868685; font-size: 14px;">${scheduleReview ? 'Added to your review queue.' : 'Solve recorded in history.'}</p>
        </div>
      `;
      setTimeout(() => {
        isOpen = false;
        modal.classList.remove("show");
        btn.style.display = "none";
      }, 3000);
    } else {
      errorEl.textContent = response.error || "Failed to log solve.";
      errorEl.style.display = "block";
      submitBtn.textContent = "Log Solve";
      submitBtn.disabled = false;
    }
  });
});
