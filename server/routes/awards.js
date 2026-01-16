const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('./auth');

const AWARDS_FILE = path.join(__dirname, '../data/awards.json');

// Helper function to read awards from file
const readAwards = () => {
    try {
        const data = fs.readFileSync(AWARDS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading awards file:', error);
        return {};
    }
};

// Helper function to write awards to file
const writeAwards = (awards) => {
    try {
        fs.writeFileSync(AWARDS_FILE, JSON.stringify(awards, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error writing awards file:', error);
        return false;
    }
};

// GET all awards
router.get('/', (req, res) => {
    const awards = readAwards();
    res.json(awards);
});

// GET awards by category
router.get('/:category', (req, res) => {
    const awards = readAwards();
    const category = req.params.category;

    if (awards[category]) {
        res.json(awards[category]);
    } else {
        res.status(404).json({
            success: false,
            message: 'Η κατηγορία δεν βρέθηκε'
        });
    }
});

// POST new award (requires authentication)
router.post('/', requireAuth, (req, res) => {
    const awards = readAwards();
    const { title, description, year, category } = req.body;

    if (!title || !category) {
        return res.status(400).json({
            success: false,
            message: 'Απαιτούνται τίτλος και κατηγορία'
        });
    }

    // Initialize category if it doesn't exist
    if (!awards[category]) {
        awards[category] = [];
    }

    // Generate new ID
    const allAwards = Object.values(awards).flat();
    const maxId = allAwards.length > 0 ? Math.max(...allAwards.map(a => a.id)) : 0;
    const newId = maxId + 1;

    const newAward = {
        id: newId,
        title,
        description: description || '',
        year: year || new Date().getFullYear(),
        category
    };

    awards[category].push(newAward);

    if (writeAwards(awards)) {
        res.json({
            success: true,
            message: 'Η διάκριση προστέθηκε επιτυχώς',
            award: newAward
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Σφάλμα κατά την αποθήκευση'
        });
    }
});

// PUT update award (requires authentication)
router.put('/:id', requireAuth, (req, res) => {
    const awards = readAwards();
    const awardId = parseInt(req.params.id);
    const { title, description, year, category } = req.body;

    let found = false;
    let oldCategory = null;

    // Find and update the award
    for (const cat in awards) {
        const index = awards[cat].findIndex(a => a.id === awardId);
        if (index !== -1) {
            oldCategory = cat;

            // If category changed, move to new category
            if (category && category !== oldCategory) {
                const award = awards[oldCategory].splice(index, 1)[0];
                if (!awards[category]) {
                    awards[category] = [];
                }
                award.title = title || award.title;
                award.description = description || award.description;
                award.year = year || award.year;
                award.category = category;
                awards[category].push(award);
            } else {
                // Update in same category
                if (title) awards[cat][index].title = title;
                if (description !== undefined) awards[cat][index].description = description;
                if (year) awards[cat][index].year = year;
            }

            found = true;
            break;
        }
    }

    if (found) {
        if (writeAwards(awards)) {
            res.json({
                success: true,
                message: 'Η διάκριση ενημερώθηκε επιτυχώς'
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
            message: 'Η διάκριση δεν βρέθηκε'
        });
    }
});

// DELETE award (requires authentication)
router.delete('/:id', requireAuth, (req, res) => {
    const awards = readAwards();
    const awardId = parseInt(req.params.id);

    let found = false;

    // Find and delete the award
    for (const cat in awards) {
        const index = awards[cat].findIndex(a => a.id === awardId);
        if (index !== -1) {
            awards[cat].splice(index, 1);
            found = true;
            break;
        }
    }

    if (found) {
        if (writeAwards(awards)) {
            res.json({
                success: true,
                message: 'Η διάκριση διαγράφηκε επιτυχώς'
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
            message: 'Η διάκριση δεν βρέθηκε'
        });
    }
});

module.exports = router;
