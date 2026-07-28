import re

with open('ghostmail/script.js', 'r') as f:
    js = f.read()

# Replace getEmail function
get_email_func = """// ==========================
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
}"""

js = re.sub(r'// ==========================\n// GET / RESTORE EMAIL\n// ==========================.+?// ==========================\n// FETCH INBOX', get_email_func + '\n// ==========================\n// FETCH INBOX', js, flags=re.DOTALL)

# Replace newEmail function
new_email_func = """// ==========================
// NEW EMAIL
// ==========================
function newEmail() {
    // Clear old data
    localStorage.removeItem("email");
    localStorage.removeItem("sidToken");
    localStorage.removeItem("startTime");
    localStorage.removeItem("inboxHTML");
    
    location.reload();
}"""

js = re.sub(r'// ==========================\n// NEW EMAIL\n// ==========================.+?// ==========================\n// AUTO RUN', new_email_func + '\n// ==========================\n// AUTO RUN', js, flags=re.DOTALL)

with open('ghostmail/script.js', 'w') as f:
    f.write(js)
