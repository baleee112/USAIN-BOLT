const express = require('express');
const router = express.Router();

// Hardcoded credentials (in production, use database with hashed passwords)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'bolt2024'
};

// Login endpoint
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        req.session.isAuthenticated = true;
        req.session.username = username;
        res.json({
            success: true,
            message: 'Επιτυχής σύνδεση',
            username: username
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Λάθος όνομα χρήστη ή κωδικός'
        });
    }
});

// Logout endpoint
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({
                success: false,
                message: 'Σφάλμα κατά την αποσύνδεση'
            });
        } else {
            res.json({
                success: true,
                message: 'Επιτυχής αποσύνδεση'
            });
        }
    });
});

// Check authentication status
router.get('/status', (req, res) => {
    if (req.session.isAuthenticated) {
        res.json({
            authenticated: true,
            username: req.session.username
        });
    } else {
        res.json({
            authenticated: false
        });
    }
});

// Middleware to check authentication
const requireAuth = (req, res, next) => {
    if (req.session.isAuthenticated) {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Απαιτείται σύνδεση'
        });
    }
};

module.exports = router;
module.exports.requireAuth = requireAuth;
