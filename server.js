import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));
app.use(express.json());

const RAPIDAPI_KEY = 'b6f7b32527mshc653b0eead34f45p1cfe6bjsn1f14c5576177';
const RAPIDAPI_HOST = 'privatix-temp-mail-v1.p.rapidapi.com';

// Fetch inbox for a given email address
app.get('/api/inbox/:email', async (req, res) => {
    try {
        const email = req.params.email.toLowerCase();
        const hash = crypto.createHash('md5').update(email).digest('hex');
        
        const response = await fetch(`https://${RAPIDAPI_HOST}/request/mail/id/${hash}/`, {
            headers: {
                'x-rapidapi-key': RAPIDAPI_KEY,
                'x-rapidapi-host': RAPIDAPI_HOST
            }
        });
        const data = await response.json();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Fetch single message
app.get('/api/message/:id', async (req, res) => {
    try {
        const response = await fetch(`https://${RAPIDAPI_HOST}/request/one_mail/id/${req.params.id}/`, {
            headers: {
                'x-rapidapi-key': RAPIDAPI_KEY,
                'x-rapidapi-host': RAPIDAPI_HOST
            }
        });
        const data = await response.json();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Redirect root to /ghostmail/
app.get('/', (req, res) => {
    res.redirect('/ghostmail/');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
