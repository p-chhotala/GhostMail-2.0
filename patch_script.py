import re

with open('ghostmail/script.js', 'r') as f:
    code = f.read()

# Update getEmail function
get_email_func = """
// ==========================
// GET / RESTORE EMAIL
// ==========================
async function getEmail() {
    const savedEmail = localStorage.getItem("email");
    const startTime = localStorage.getItem("startTime");
    let preferredDomain = localStorage.getItem("preferredDomain");

    // Fetch available domains from our backend proxy
    try {
        const domainRes = await fetch("/api/domains");
        const domains = await domainRes.json();
        
        const domainSelect = document.getElementById("domainSelect");
        if (domainSelect && Array.isArray(domains)) {
            domainSelect.innerHTML = "";
            domains.forEach((dom, idx) => {
                const option = document.createElement("option");
                option.value = dom;
                option.className = "bg-dblue";
                option.innerText = dom + (idx === 0 ? " (Default)" : "");
                domainSelect.appendChild(option);
            });
            
            if (!preferredDomain || !domains.includes(preferredDomain)) {
                preferredDomain = domains[0];
            } else {
                domainSelect.value = preferredDomain;
            }
        }
    } catch (err) {
        console.error("Failed to load domains", err);
    }

    if (!preferredDomain) {
        preferredDomain = "@ghost.net"; // Fallback
    }

    if (savedEmail && startTime) {
        document.getElementById("emailInput").value = savedEmail;
        const domainSelect = document.getElementById("domainSelect");
        if (domainSelect) {
            domainSelect.value = "@" + savedEmail.split('@')[1];
        }
        return;
    }

    // Generate NEW email with specific username (LLLLLLNNN)
    const username = generateUsername();
    const finalEmail = username + preferredDomain;
    
    document.getElementById("emailInput").value = finalEmail;
    
    localStorage.setItem("email", finalEmail);
    localStorage.setItem("startTime", Date.now());
}
"""

code = re.sub(r'// ==========================\n// GET / RESTORE EMAIL\n// ==========================.+?// ==========================\n// FETCH INBOX', get_email_func + '\n// ==========================\n// FETCH INBOX', code, flags=re.DOTALL)

# Update getInbox function
get_inbox_orig = r'const res = await fetch\(\s*`https://api\.guerrillamail\.com/ajax\.php\?f=get_email_list&offset=0&sid_token=\$\{window\.sidToken\}`\s*\);'
get_inbox_new = """const email = localStorage.getItem("email");
        if (!email) return;
        const res = await fetch(`/api/inbox/${email}`);"""
code = re.sub(get_inbox_orig, get_inbox_new, code)

# Fix how messages array is handled (Privatix API returns error obj or array)
msg_handling_orig = r'const data = await res\.json\(\);\s*const messages = data\.list \|\| \[\];'
msg_handling_new = """const data = await res.json();
        const messages = Array.isArray(data) ? data : [];"""
code = re.sub(msg_handling_orig, msg_handling_new, code)

# Update HTML generation variables
html_gen_orig = r'mail\.mail_id'
html_gen_new = "mail.mail_id"
code = re.sub(html_gen_orig, html_gen_new, code)

html_gen_from = r'mail\.mail_from'
html_gen_from_new = "mail.mail_from"
code = re.sub(html_gen_from, html_gen_from_new, code)

html_gen_subj = r'mail\.mail_subject'
html_gen_subj_new = "mail.mail_subject"
code = re.sub(html_gen_subj, html_gen_subj_new, code)

# Update openMail function
open_mail_orig = r'fetch\(`https://api\.guerrillamail\.com/ajax\.php\?f=fetch_email&email_id=\$\{emailId\}&sid_token=\$\{window\.sidToken\}`\)'
open_mail_new = """fetch(`/api/message/${emailId}`)"""
code = re.sub(open_mail_orig, open_mail_new, code)

# Fix openMail HTML population
open_mail_html_orig = r'let doc = parser\.parseFromString\(data\.mail_body, "text/html"\);'
open_mail_html_new = """let doc = parser.parseFromString(data.mail_html || data.mail_text || "No content", "text/html");"""
code = re.sub(open_mail_html_orig, open_mail_html_new, code)

with open('ghostmail/script.js', 'w') as f:
    f.write(code)

