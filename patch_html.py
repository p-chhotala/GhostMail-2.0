import re

with open('ghostmail/index.html', 'r') as f:
    html = f.read()

# Replace the domain select and new button container with just the button
old_html = """            <div class="flex flex-grow-1 border2 curve-0_75rem glass-card">
                <select id="domainSelect" onchange="newEmail()" class="bg-transparent color-blue p-1rem w-full font-s-1 jetbmono curve-0_75rem border-none" style="outline: none; cursor: pointer;">
                    <option value="sharklasers.com" class="bg-dblue">@sharklasers.com (Default)</option>
                    <option value="guerrillamail.com" class="bg-dblue">@guerrillamail.com</option>
                    <option value="grr.la" class="bg-dblue">@grr.la</option>
                    <option value="guerrillamail.biz" class="bg-dblue">@guerrillamail.biz</option>
                    <option value="guerrillamail.org" class="bg-dblue">@guerrillamail.org</option>
                </select>
                <button onclick="newEmail()" class="flex align-center justify-center card-blue" style="cursor: pointer; padding: 0 1rem; border-radius: 0 0.75rem 0.75rem 0; border-left: 1px solid rgba(116, 192, 252, 0.3); min-width: 120px;">
                    <i class="fa-solid fa-ghost"></i>&nbsp;New
                </button>
            </div>"""

new_html = """            <button onclick="newEmail()" class="flex-grow-1 flex curve-0_75rem p-1rem align-center justify-center card-blue" style="cursor: pointer; gap: 0.5rem; border: 1px solid rgba(116, 192, 252, 0.3);">
                <i class="fa-solid fa-ghost"></i> New Ghost Email
            </button>"""

if old_html in html:
    html = html.replace(old_html, new_html)
else:
    print("Could not find old html block in index.html")

with open('ghostmail/index.html', 'w') as f:
    f.write(html)
