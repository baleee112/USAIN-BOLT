// Global State
let isAuthenticated = false;
let currentUser = null;

// API Base URL
const API_BASE = '/api';

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSidebarNavigation();
    initManagement();
    checkAuthStatus();

    // Show default content
    showContent('bio-early');
});

// Navigation System
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Get section
            const section = link.dataset.section;

            // Show appropriate sidebar
            showSidebar(section);

            // Show default content for section
            showDefaultContent(section);
        });
    });
}

// Sidebar Navigation
function initSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-menu a');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const contentId = link.dataset.content;
            showContent(contentId);
        });
    });
}

// Show Sidebar
function showSidebar(section) {
    // Hide all sidebars
    const sidebars = document.querySelectorAll('.sidebar-section');
    sidebars.forEach(sidebar => sidebar.classList.add('hidden'));

    // Show selected sidebar
    const selectedSidebar = document.getElementById(`sidebar-${section}`);
    if (selectedSidebar) {
        selectedSidebar.classList.remove('hidden');
    }
}

// Show Default Content
function showDefaultContent(section) {
    const defaultContent = {
        'biography': 'bio-early',
        'photos': 'photos-olympics',
        'awards': 'awards-olympics',
        'links': 'links-videos',
        'management': isAuthenticated ? 'mgmt-logout' : 'mgmt-login'
    };

    const contentId = defaultContent[section];
    if (contentId) {
        showContent(contentId);
    }
}

// Show Content
function showContent(contentId) {
    // Hide all content sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.add('hidden'));

    // Show selected content
    const selectedContent = document.getElementById(`content-${contentId}`);
    if (selectedContent) {
        selectedContent.classList.remove('hidden');

        // Load dynamic content if needed
        if (contentId.startsWith('awards-')) {
            loadAwards(contentId);
        } else if (contentId.startsWith('links-')) {
            loadLinks(contentId);
        } else if (contentId === 'mgmt-awards') {
            loadAwardsManagement();
        } else if (contentId === 'mgmt-links') {
            loadLinksManagement();
        }
    }
}

// Load Awards
async function loadAwards(contentId) {
    const categoryMap = {
        'awards-olympics': 'ολυμπιακοι_αγωνες',
        'awards-world': 'παγκοσμια_πρωταθληματα',
        'awards-records': 'παγκοσμια_ρεκορ',
        'awards-other': 'βραβεια'
    };

    const category = categoryMap[contentId];
    const listId = contentId.replace('awards-', 'awards-') + '-list';
    const listElement = document.getElementById(listId);

    if (!listElement) return;

    try {
        const response = await fetch(`${API_BASE}/awards/${category}`);
        const awards = await response.json();

        if (awards.length === 0) {
            listElement.innerHTML = '<p class="loading">Δεν υπάρχουν διακρίσεις σε αυτή την κατηγορία.</p>';
            return;
        }

        // Create table
        let html = '<table class="awards-table"><thead><tr>';
        html += '<th>Τίτλος</th><th>Περιγραφή</th><th>Έτος</th>';
        html += '</tr></thead><tbody>';

        awards.forEach(award => {
            html += '<tr>';
            html += `<td><strong>${award.title}</strong></td>`;
            html += `<td>${award.description || '-'}</td>`;
            html += `<td>${award.year || '-'}</td>`;
            html += '</tr>';
        });

        html += '</tbody></table>';
        listElement.innerHTML = html;

    } catch (error) {
        console.error('Error loading awards:', error);
        listElement.innerHTML = '<p class="message error">Σφάλμα κατά τη φόρτωση των διακρίσεων.</p>';
    }
}

// Load Links
async function loadLinks(contentId) {
    const categoryMap = {
        'links-videos': 'βιντεο',
        'links-interviews': 'συνεντευξεις',
        'links-articles': 'αρθρα',
        'links-official': 'επισημες_σελιδες'
    };

    const category = categoryMap[contentId];
    const listId = contentId.replace('links-', 'links-') + '-list';
    const listElement = document.getElementById(listId);

    if (!listElement) return;

    try {
        const response = await fetch(`${API_BASE}/links/${category}`);
        const links = await response.json();

        if (links.length === 0) {
            listElement.innerHTML = '<p class="loading">Δεν υπάρχουν σύνδεσμοι σε αυτή την κατηγορία.</p>';
            return;
        }

        // Create table
        let html = '<table class="links-table"><thead><tr>';
        html += '<th>Τίτλος</th><th>Περιγραφή</th><th>Σύνδεσμος</th>';
        html += '</tr></thead><tbody>';

        links.forEach(link => {
            html += '<tr>';
            html += `<td><strong>${link.title}</strong></td>`;
            html += `<td>${link.description || '-'}</td>`;
            html += `<td><a href="${link.url}" target="_blank">Επίσκεψη →</a></td>`;
            html += '</tr>';
        });

        html += '</tbody></table>';
        listElement.innerHTML = html;

    } catch (error) {
        console.error('Error loading links:', error);
        listElement.innerHTML = '<p class="message error">Σφάλμα κατά τη φόρτωση των συνδέσμων.</p>';
    }
}

// Management System
function initManagement() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Awards management
    const addAwardBtn = document.getElementById('add-award-btn');
    if (addAwardBtn) {
        addAwardBtn.addEventListener('click', () => {
            document.getElementById('add-award-form').classList.remove('hidden');
        });
    }

    const cancelAwardBtn = document.getElementById('cancel-award-btn');
    if (cancelAwardBtn) {
        cancelAwardBtn.addEventListener('click', () => {
            document.getElementById('add-award-form').classList.add('hidden');
            document.getElementById('award-form').reset();
        });
    }

    const awardForm = document.getElementById('award-form');
    if (awardForm) {
        awardForm.addEventListener('submit', handleAddAward);
    }

    // Links management
    const addLinkBtn = document.getElementById('add-link-btn');
    if (addLinkBtn) {
        addLinkBtn.addEventListener('click', () => {
            document.getElementById('add-link-form').classList.remove('hidden');
        });
    }

    const cancelLinkBtn = document.getElementById('cancel-link-btn');
    if (cancelLinkBtn) {
        cancelLinkBtn.addEventListener('click', () => {
            document.getElementById('add-link-form').classList.add('hidden');
            document.getElementById('link-form').reset();
        });
    }

    const linkForm = document.getElementById('link-form');
    if (linkForm) {
        linkForm.addEventListener('submit', handleAddLink);
    }
}

// Check Authentication Status
async function checkAuthStatus() {
    try {
        const response = await fetch(`${API_BASE}/auth/status`);
        const data = await response.json();

        isAuthenticated = data.authenticated;
        currentUser = data.username;

        updateAuthUI();
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
}

// Update Authentication UI
function updateAuthUI() {
    const loginLink = document.querySelector('.mgmt-login-link');
    const logoutLink = document.querySelector('.mgmt-logout-link');
    const protectedLinks = document.querySelectorAll('.mgmt-protected');

    if (isAuthenticated) {
        loginLink?.classList.add('hidden');
        logoutLink?.classList.remove('hidden');
        protectedLinks.forEach(link => link.classList.remove('hidden'));
    } else {
        loginLink?.classList.remove('hidden');
        logoutLink?.classList.add('hidden');
        protectedLinks.forEach(link => link.classList.add('hidden'));
    }
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageEl = document.getElementById('login-message');

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            isAuthenticated = true;
            currentUser = data.username;
            updateAuthUI();

            messageEl.textContent = data.message;
            messageEl.className = 'message success';

            // Redirect to logout page
            setTimeout(() => {
                showContent('mgmt-logout');
            }, 1000);
        } else {
            messageEl.textContent = data.message;
            messageEl.className = 'message error';
        }
    } catch (error) {
        console.error('Login error:', error);
        messageEl.textContent = 'Σφάλμα κατά τη σύνδεση';
        messageEl.className = 'message error';
    }
}

// Handle Logout
async function handleLogout() {
    const messageEl = document.getElementById('logout-message');

    try {
        const response = await fetch(`${API_BASE}/auth/logout`, {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            isAuthenticated = false;
            currentUser = null;
            updateAuthUI();

            messageEl.textContent = data.message;
            messageEl.className = 'message success';

            // Redirect to login page
            setTimeout(() => {
                showContent('mgmt-login');
            }, 1000);
        }
    } catch (error) {
        console.error('Logout error:', error);
        messageEl.textContent = 'Σφάλμα κατά την αποσύνδεση';
        messageEl.className = 'message error';
    }
}

// Load Awards Management
async function loadAwardsManagement() {
    const listElement = document.getElementById('awards-management-list');

    try {
        const response = await fetch(`${API_BASE}/awards`);
        const allAwards = await response.json();

        let html = '';
        let totalCount = 0;

        for (const category in allAwards) {
            const awards = allAwards[category];
            totalCount += awards.length;

            awards.forEach(award => {
                html += `<div class="management-item" data-id="${award.id}">`;
                html += `<div class="management-item-info">`;
                html += `<h4>${award.title}</h4>`;
                html += `<p>${award.description || ''} (${award.year || '-'})</p>`;
                html += `<p><em>Κατηγορία: ${award.category}</em></p>`;
                html += `</div>`;
                html += `<div class="management-item-actions">`;
                html += `<button class="btn btn-danger btn-delete-award" data-id="${award.id}">Διαγραφή</button>`;
                html += `</div>`;
                html += `</div>`;
            });
        }

        if (totalCount === 0) {
            html = '<p class="loading">Δεν υπάρχουν διακρίσεις.</p>';
        }

        listElement.innerHTML = html;

        // Add delete event listeners
        document.querySelectorAll('.btn-delete-award').forEach(btn => {
            btn.addEventListener('click', () => handleDeleteAward(btn.dataset.id));
        });

    } catch (error) {
        console.error('Error loading awards management:', error);
        listElement.innerHTML = '<p class="message error">Σφάλμα κατά τη φόρτωση.</p>';
    }
}

// Handle Add Award
async function handleAddAward(e) {
    e.preventDefault();

    const title = document.getElementById('award-title').value;
    const description = document.getElementById('award-description').value;
    const year = document.getElementById('award-year').value;
    const category = document.getElementById('award-category').value;

    try {
        const response = await fetch(`${API_BASE}/awards`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, description, year, category })
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            document.getElementById('award-form').reset();
            document.getElementById('add-award-form').classList.add('hidden');
            loadAwardsManagement();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error adding award:', error);
        alert('Σφάλμα κατά την προσθήκη');
    }
}

// Handle Delete Award
async function handleDeleteAward(id) {
    if (!confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτή τη διάκριση;')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/awards/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            loadAwardsManagement();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error deleting award:', error);
        alert('Σφάλμα κατά τη διαγραφή');
    }
}

// Load Links Management
async function loadLinksManagement() {
    const listElement = document.getElementById('links-management-list');

    try {
        const response = await fetch(`${API_BASE}/links`);
        const allLinks = await response.json();

        let html = '';
        let totalCount = 0;

        for (const category in allLinks) {
            const links = allLinks[category];
            totalCount += links.length;

            links.forEach(link => {
                html += `<div class="management-item" data-id="${link.id}">`;
                html += `<div class="management-item-info">`;
                html += `<h4>${link.title}</h4>`;
                html += `<p>${link.description || ''}</p>`;
                html += `<p><a href="${link.url}" target="_blank">${link.url}</a></p>`;
                html += `<p><em>Κατηγορία: ${link.category}</em></p>`;
                html += `</div>`;
                html += `<div class="management-item-actions">`;
                html += `<button class="btn btn-danger btn-delete-link" data-id="${link.id}">Διαγραφή</button>`;
                html += `</div>`;
                html += `</div>`;
            });
        }

        if (totalCount === 0) {
            html = '<p class="loading">Δεν υπάρχουν σύνδεσμοι.</p>';
        }

        listElement.innerHTML = html;

        // Add delete event listeners
        document.querySelectorAll('.btn-delete-link').forEach(btn => {
            btn.addEventListener('click', () => handleDeleteLink(btn.dataset.id));
        });

    } catch (error) {
        console.error('Error loading links management:', error);
        listElement.innerHTML = '<p class="message error">Σφάλμα κατά τη φόρτωση.</p>';
    }
}

// Handle Add Link
async function handleAddLink(e) {
    e.preventDefault();

    const title = document.getElementById('link-title').value;
    const url = document.getElementById('link-url').value;
    const description = document.getElementById('link-description').value;
    const category = document.getElementById('link-category').value;

    try {
        const response = await fetch(`${API_BASE}/links`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, url, description, category })
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            document.getElementById('link-form').reset();
            document.getElementById('add-link-form').classList.add('hidden');
            loadLinksManagement();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error adding link:', error);
        alert('Σφάλμα κατά την προσθήκη');
    }
}

// Handle Delete Link
async function handleDeleteLink(id) {
    if (!confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτόν τον σύνδεσμο;')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/links/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            loadLinksManagement();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error deleting link:', error);
        alert('Σφάλμα κατά τη διαγραφή');
    }
}
