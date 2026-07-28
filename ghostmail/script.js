// ==========================
// DECODE + FIX IMAGE URL
// ==========================
function fixImageURL(src) {
    try {
        // If it's Guerrilla proxy
        if (src.includes("res.php") && src.includes("q=")) {
            const url = new URL(src, window.location.origin);
            const encoded = url.searchParams.get("q");

            if (encoded) {
                return decodeURIComponent(encoded);
            }
        }

        // Otherwise return original
        return src;

    } catch (e) {
        console.warn("URL decode failed:", src);
        return src;
    }
}

// ==========================
// GLOBAL STATE
// ==========================
let lastInboxHTML = "";
let lastCount = 0;
let isFetching = false;

// ==========================
// TOAST NOTIFICATIONS
// ==========================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `glass-card p-1rem flex align-center gap-0_75rem`;
    toast.style.border = '1px solid #74c0fc';
    toast.style.backgroundColor = 'rgba(15, 23, 42, 0.9)';
    toast.style.color = 'white';
    toast.style.borderRadius = '0.75rem';
    toast.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    toast.style.transform = 'translateY(100%)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.3s ease-out';

    const icon = type === 'success' 
        ? '<i class="fa-solid fa-circle-check" style="color: #74c0fc;"></i>'
        : '<i class="fa-solid fa-ghost" style="color: #74c0fc;"></i>';

    toast.innerHTML = `${icon} <span class="font-bold font-s-0_75">${message}</span>`;
    
    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    });

    // Animate out
    setTimeout(() => {
        toast.style.transform = 'translateY(100%)';
        toast.style.opacity = '0';
        setTimeout(() => {
            if (container.contains(toast)) {
                container.removeChild(toast);
            }
        }, 300);
    }, 3000);
}


// ==========================
// COPY EMAIL
// ==========================
function copyText() {
    const box = document.getElementById("emailInput");
    const text = document.getElementById("emailInput").value;
    const btn = document.getElementById("copyBtn");

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text);
    } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();

        document.execCommand("copy");
        document.body.removeChild(textarea);
    }
    
    // ✅ VISUAL FEEDBACK
    box.style.outline = '2px solid #74c0fc';
    showToast('Email address copied to clipboard!', 'success');
    setTimeout(() => {
        box.style.outline = '';
    }, 1500);
}



function generateUsername() {
    let letters = '';
    for (let i = 0; i < 6; i++) {
        letters += String.fromCharCode(97 + Math.floor(Math.random() * 26));
    }
    let numbers = '';
    for (let i = 0; i < 3; i++) {
        numbers += Math.floor(Math.random() * 10);
    }
    return letters + numbers;
}


// ==========================
// GET / RESTORE EMAIL
// ==========================
async function getEmail() {
    const savedEmail = localStorage.getItem("email");
    const startTime = localStorage.getItem("startTime");
    let preferredDomain = "@grr.la";

    if (savedEmail && startTime) {
        document.getElementById("emailInput").value = savedEmail;
        return;
    }

    // Generate NEW email with specific username (LLLLLLNNN)
    const username = generateUsername();
    const finalEmail = username + preferredDomain;
    
    document.getElementById("emailInput").value = finalEmail;
    
    localStorage.setItem("email", finalEmail);
    localStorage.setItem("startTime", Date.now());
}
// ==========================
// FETCH INBOX
// ==========================
async function getInbox() {
    const inbox = document.getElementById("inbox");

    if (!window.sidToken || !inbox || isFetching) return;
    isFetching = true;

    try {
        const email = localStorage.getItem("email");
        if (!email) return;
        const res = await fetch(`/api/inbox/${email}`);

        const data = await res.json();
        const messages = Array.isArray(data) ? data : [];

        // 📊 Counter
        const countEl = document.getElementById("msg-count");
        if (countEl) countEl.innerText = messages.length;

        // 🔔 New mail detection (skip first load)
        if (messages.length > lastCount && lastCount !== 0) {
            console.log("📩 NEW MAIL ARRIVED!");
            showToast('New mail received!', 'info');
        }
        lastCount = messages.length;

        // 🧠 Build HTML
        let newHTML = "";

        if (messages.length === 0) {
            newHTML = `
                <div class="flex align-center justify-center p-2rem" style="flex-direction: column; text-align: center; height: 100%;">
                    <i class="fa-solid fa-ghost fa-3x mb-1rem" style="color: #74c0fc; opacity: 0.8; filter: drop-shadow(0 0 10px rgba(116, 192, 252, 0.4));"></i>
                    <h3 class="mb-0_5rem" style="color: #f1f5f9; font-weight: 600;">No emails yet!</h3>
                    <p style="font-size: 0.9rem; line-height: 1.5; color: #94a3b8; max-width: 300px;">
                        Your inbox is currently empty. Share your ghost email address to start receiving messages here instantly.
                    </p>
                </div>
            `;
        } else {
            messages.forEach(mail => {
                newHTML += `
                    <div class="mb-0_5rem p-1rem mail flex justify-between align-center"
                         style="border-left: 3px solid #74c0fc;"
                         onclick="openMail('${mail.mail_id}')">
                        <div>
                            <h4 class="color-blue">${mail.mail_from}</h4>
                            <p>${mail.mail_subject}</p>
                        </div>
                        <div>
                            <i class="fa-solid fa-angle-right color-blue"></i>
                        </div>
                    </div>
                `;
            });
        }

        // ✅ Prevent flicker + cache
        if (newHTML !== lastInboxHTML) {
            inbox.innerHTML = newHTML;
            lastInboxHTML = newHTML;
            localStorage.setItem("inboxHTML", newHTML);
        }

    } catch (err) {
        console.error("Inbox Error:", err);
    }

    isFetching = false;
}


// ==========================
// OPEN EMAIL (SANITIZED 👻)
// ==========================
function openMail(emailId) {
    if (window.sseSource) {
        window.sseSource.close();
        window.sseSource = null;
    }

    if (window.pollingInterval) clearInterval(window.pollingInterval);
    fetch(`/api/message/${emailId}`)
        .then(res => res.json())
        .then(data => {

            const parser = new DOMParser();
            let doc = parser.parseFromString(data.mail_html || data.mail_text || "No content", "text/html");


            // ==========================
            // ✅ FIX IMG TAGS
            // ==========================
            doc.querySelectorAll("img").forEach(img => {
                let src = img.getAttribute("src") || "";

                // Fix Guerrilla proxy
                if (src.includes("res.php") && src.includes("q=")) {
                    try {
                        const url = new URL(src, window.location.origin);
                        const real = url.searchParams.get("q");

                        if (real) {
                            img.src = decodeURIComponent(real);
                        }
                    } catch {}
                }

                img.style.maxWidth = "100%";
                img.style.height = "auto";
                img.style.display = "inline-block";
                img.onerror = () => {
                    img.style.display = "none";
                };
            });


            // ==========================
            // ✅ FIX INLINE CSS IMAGES
            // ==========================
            doc.querySelectorAll("*").forEach(el => {
                let style = el.getAttribute("style");
                if (!style) return;

                if (style.includes("res.php") && style.includes("q=")) {
                    try {
                        const match = style.match(/q=([^")]+)/);
                        if (match && match[1]) {
                            const real = decodeURIComponent(match[1]);
                            el.style.backgroundImage = `url("${real}")`;
                        }
                    } catch {}
                }
            });


            // ==========================
            // ❌ REMOVE STYLE TAGS (important)
            // ==========================
            doc.querySelectorAll("style").forEach(s => s.remove());


            // ==========================
            // ❌ REMOVE SCRIPTS
            // ==========================
            doc.querySelectorAll("script").forEach(s => s.remove());


            // ==========================
            // 🔗 SAFE LINKS
            // ==========================
            doc.querySelectorAll("a").forEach(a => {
                a.target = "_blank";
                a.rel = "noopener noreferrer";
            });


            // ==========================
            // FINAL HTML
            // ==========================
            const cleanHTML = doc.body.innerHTML;

            document.getElementById("inbox").innerHTML = `
                <div class="p-1_5rem flex flex-col">
                    <ul class="color-blue font-bold mb-0_5rem" onclick="goBack()">
                        <i class="fa-solid fa-angle-left"></i> Back
                    </ul>
                    <h3>${data.mail_subject}</h3>
                    <p class="mb-0_75rem"><b>From:</b> ${data.mail_from}</p>
                    <hr class="mb-0_75rem bg-blue">
                    <div class="mail-body">
                        ${cleanHTML}
                    </div>
                </div>
            `;
        });
}


// ==========================
// BACK TO INBOX
// ==========================
function goBack() {
    lastInboxHTML = "";
    isFetching = false;

    getInbox();
    startPolling();
}


// ==========================
// NEW EMAIL
// ==========================
function newEmail() {
    // Clear old data
    localStorage.removeItem("email");
    localStorage.removeItem("sidToken");
    localStorage.removeItem("startTime");
    localStorage.removeItem("inboxHTML");
    
    location.reload();
}
// ==========================
// AUTO RUN
// ==========================
window.onload = async () => {
    await getEmail();

    // 👻 Restore cached inbox
    const savedInbox = localStorage.getItem("inboxHTML");
    if (savedInbox) {
        document.getElementById("inbox").innerHTML = savedInbox;
        lastInboxHTML = savedInbox;
    }

    setTimeout(() => {
        getInbox();
        startPolling();
    }, 1500);
};

// ==========================
// POLLING
// ==========================
function startPolling() {
    if (window.pollingInterval) clearInterval(window.pollingInterval);
    window.pollingInterval = setInterval(() => {
        getInbox();
    }, 10000); // Poll every 10 seconds
}

function manualRefresh() {
    console.log("🔄 Manual refresh triggered");
    lastInboxHTML = ""; // clear cache so it updates instantly
    getInbox();
}
