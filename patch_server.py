import re

with open('server.js', 'r') as f:
    server = f.read()

# Remove /api/domains endpoint
server = re.sub(r'// Fetch available domains\napp\.get\(\'/api/domains.+?\}\);\n', '', server, flags=re.DOTALL)

with open('server.js', 'w') as f:
    f.write(server)
