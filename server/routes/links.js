const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('./auth');

const LINKS_FILE = path.join(__dirname, '../data/links.json');

// Helper function to read links from file
const readLinks = () => {
    try {
        const data = fs.readFileSync(LINKS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading links file:', error);
        return {};
    }
};

// Helper function to write links to file
const writeLinks = (links) => {
    try {
        fs.writeFileSync(LINKS_FILE, JSON.stringify(links, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error writing links file:', error);
        return false;
    }
};

// GET all links
router.get('/', (req, res) => {
    const links = readLinks();
    res.json(links);
});

// GET links by category
router.get('/:category', (req, res) => {
    const links = readLinks();
    const category = req.params.category;

    if (links[category]) {
        res.json(links[category]);
    } else {
        res.status(404).json({
            success: false,
            message: 'Η κατηγορία δεν βρέθηκε'
        });
    }
});

// POST new link (requires authentication)
router.post('/', requireAuth, (req, res) => {
    const links = readLinks();
    const { title, url, description, category } = req.body;

    if (!title || !url || !category) {
        return res.status(400).json({
            success: false,
            message: 'Απαιτούνται τίτλος, URL και κατηγορία'
        });
    }

    // Initialize category if it doesn't exist
    if (!links[category]) {
        links[category] = [];
    }

    // Generate new ID
    const allLinks = Object.values(links).flat();
    const maxId = allLinks.length > 0 ? Math.max(...allLinks.map(l => l.id)) : 0;
    const newId = maxId + 1;

    const newLink = {
        id: newId,
        title,
        url,
        description: description || '',
        category
    };

    links[category].push(newLink);

    if (writeLinks(links)) {
        res.json({
            success: true,
            message: 'Ο σύνδεσμος προστέθηκε επιτυχώς',
            link: newLink
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Σφάλμα κατά την αποθήκευση'
        });
    }
});

// PUT update link (requires authentication)
router.put('/:id', requireAuth, (req, res) => {
    const links = readLinks();
    const linkId = parseInt(req.params.id);
    const { title, url, description, category } = req.body;

    let found = false;
    let oldCategory = null;

    // Find and update the link
    for (const cat in links) {
        const index = links[cat].findIndex(l => l.id === linkId);
        if (index !== -1) {
            oldCategory = cat;

            // If category changed, move to new category
            if (category && category !== oldCategory) {
                const link = links[oldCategory].splice(index, 1)[0];
                if (!links[category]) {
                    links[category] = [];
                }
                link.title = title || link.title;
                link.url = url || link.url;
                link.description = description || link.description;
                link.category = category;
                links[category].push(link);
            } else {
                // Update in same category
                if (title) links[cat][index].title = title;
                if (url) links[cat][index].url = url;
                if (description !== undefined) links[cat][index].description = description;
            }

            found = true;
            break;
        }
    }

    if (found) {
        if (writeLinks(links)) {
            res.json({
                success: true,
                message: 'Ο σύνδεσμος ενημερώθηκε επιτυχώς'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Σφάλμα κατά την αποθήκευση'
            });
        }
    } else {
        res.status(404).json({
            success: false,
            message: 'Ο σύνδεσμος δεν βρέθηκε'
        });
    }
});

// DELETE link (requires authentication)
router.delete('/:id', requireAuth, (req, res) => {
    const links = readLinks();
    const linkId = parseInt(req.params.id);

    let found = false;

    // Find and delete the link
    for (const cat in links) {
        const index = links[cat].findIndex(l => l.id === linkId);
        if (index !== -1) {
            links[cat].splice(index, 1);
            found = true;
            break;
        }
    }

    if (found) {
        if (writeLinks(links)) {
            res.json({
                success: true,
                message: 'Ο σύνδεσμος διαγράφηκε επιτυχώς'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Σφάλμα κατά την αποθήκευση'
            });
        }
    } else {
        res.status(404).json({
            success: false,
            message: 'Ο σύνδεσμος δεν βρέθηκε'
        });
    }
});

module.exports = router;
