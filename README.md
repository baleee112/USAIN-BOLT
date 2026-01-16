# Usain Bolt - Βιογραφική Εφαρμογή

Διαδικτυακή εφαρμογή Single Page Application (SPA) με τη βιογραφία του Usain Bolt του ταχύτερου ανθρώπου στον κόσμο.


## Εγκατάσταση

1. Εγκατάσταση dependencies:
```bash
npm install
```

2. Εκκίνηση του server:
```bash
npm start
```

## Στοιχεία Διαχειριστή

- **Username:** admin
- **Password:** bolt2024



## Λειτουργίες

### Δημόσιες Σελίδες

1. **Βιογραφία** - Πρώτα χρόνια, Καριέρα, Ρεκόρ, Αποχώρηση
2. **Φωτογραφίες** - Συλλογές φωτογραφιών με Flexbox
3. **Διακρίσεις** - Δυναμική φόρτωση από JSON
4. **Σύνδεσμοι** - Δυναμική φόρτωση από JSON

### Διαχείριση (Απαιτεί Σύνδεση)

1. **Σύνδεση/Αποσύνδεση** - Session-based authentication
2. **Διαχείριση Διακρίσεων** - Προσθήκη/Διαγραφή
3. **Διαχείριση Συνδέσμων** - Προσθήκη/Διαγραφή

## API Endpoints

### Authentication
- `POST /api/auth/login` - Σύνδεση
- `POST /api/auth/logout` - Αποσύνδεση
- `GET /api/auth/status` - Έλεγχος κατάστασης

### Awards
- `GET /api/awards` - Όλες οι διακρίσεις
- `GET /api/awards/:category` - Διακρίσεις ανά κατηγορία
- `POST /api/awards` - Προσθήκη (απαιτεί auth)
- `PUT /api/awards/:id` - Ενημέρωση (απαιτεί auth)
- `DELETE /api/awards/:id` - Διαγραφή (απαιτεί auth)

### Links
- `GET /api/links` - Όλοι οι σύνδεσμοι
- `GET /api/links/:category` - Σύνδεσμοι ανά κατηγορία
- `POST /api/links` - Προσθήκη (απαιτεί auth)
- `PUT /api/links/:id` - Ενημέρωση (απαιτεί auth)
- `DELETE /api/links/:id` - Διαγραφή (απαιτεί auth)

## Responsive Breakpoints

- **Desktop:** > 1024px
- **Tablet:** 768px - 1024px
- **Mobile:** < 768px

## Development

Για development με auto-reload:
```bash
npm run dev
```

## Παραγωγή

Για production deployment:
```bash
npm start
```

## License

Educational Project - 2024
