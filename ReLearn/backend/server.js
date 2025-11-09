// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { adminAuth, adminDb } from './firebase-admin-config.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// middleware: verify Firebase ID token and attach user info + role
async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const m = authHeader.match(/^Bearer (.+)$/);
  if (!m) return res.status(401).json({ error: 'Missing token' });
  const idToken = m[1];
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    req.user = decoded; // contains uid, email, etc.
    const userDoc = await adminDb.collection('users').doc(decoded.uid).get();
    req.user.role = userDoc.exists ? userDoc.data().role : null;
    next();
  } catch (err) {
    console.error('verifyToken failed', err);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/* --------------------------
   Public / Unprotected routes
   -------------------------- */

// Get all active listings (public)
app.get('/api/listings', async (req, res) => {
  try {
    const snap = await adminDb.collection('listings').where('active', '==', true).orderBy('createdAt', 'desc').get();
    const listings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* --------------------------
   Protected routes (require auth)
   -------------------------- */

// Create listing — seller or admin
app.post('/api/listings', verifyToken, async (req, res) => {
  try {
    if (!['seller', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    const { title, author, price, category, img, sem } = req.body;
    const docRef = await adminDb.collection('listings').add({
      title, author, price: Number(price)||0, category: category || 'Book', img: img || null, sem: sem || null,
      ownerUid: req.user.uid, ownerEmail: req.user.email || null,
      soldCount: 0, requestedCount: 0, active: true,
      createdAt: adminDb.FieldValue ? adminDb.FieldValue.serverTimestamp() : new Date()
    });
    res.json({ id: docRef.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark purchase/reservation (buyer) — creates a purchase record and increments counters
app.post('/api/purchase', verifyToken, async (req, res) => {
  try {
    // buyers or any logged-in user can request/purchase
    const { listingId } = req.body;
    if (!listingId) return res.status(400).json({ error: 'listingId required' });

    const listingRef = adminDb.collection('listings').doc(listingId);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists) return res.status(404).json({ error: 'Listing not found' });

    const listing = listingSnap.data();

    // create purchase doc
    await adminDb.collection('purchases').add({
      listingId,
      listingTitle: listing.title || null,
      buyerUid: req.user.uid,
      buyerEmail: req.user.email || null,
      sellerUid: listing.ownerUid || null,
      price: listing.price || null,
      createdAt: adminDb.FieldValue ? adminDb.FieldValue.serverTimestamp() : new Date()
    });

    // increment soldCount and/or requestedCount
    await listingRef.update({ soldCount: (listing.soldCount || 0) + 1 });

    res.json({ message: 'Purchase recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Seller analytics: number sold for this seller, top requested/book with highest requestedCount
app.get('/api/analytics/seller', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'seller' && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const sellerUid = req.user.uid;
    // total sold for this seller (aggregate by purchases where sellerUid == sellerUid)
    const purchasesSnap = await adminDb.collection('purchases').where('sellerUid', '==', sellerUid).get();
    const totalSold = purchasesSnap.size;

    // top-selling listing for seller (order by soldCount desc)
    const listingsSnap = await adminDb.collection('listings').where('ownerUid', '==', sellerUid).orderBy('soldCount', 'desc').limit(1).get();
    const topListing = listingsSnap.empty ? null : { id: listingsSnap.docs[0].id, ...listingsSnap.docs[0].data() };

    // most requested across all (highest requestedCount)
    const requestedSnap = await adminDb.collection('listings').orderBy('requestedCount', 'desc').limit(5).get();
    const mostRequested = requestedSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    res.json({ totalSold, topListing, mostRequested });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin analytics: site-wide metrics, list users
app.get('/api/analytics/admin', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });

    const listingsSnap = await adminDb.collection('listings').get();
    const usersSnap = await adminDb.collection('users').get();
    const purchasesSnap = await adminDb.collection('purchases').get();

    // top listings by soldCount
    const topListingsSnap = await adminDb.collection('listings').orderBy('soldCount', 'desc').limit(5).get();
    const topListings = topListingsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    res.json({
      totalListings: listingsSnap.size,
      totalUsers: usersSnap.size,
      totalPurchases: purchasesSnap.size,
      topListings
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin-only: create user (auth + users collection) — requires server app credentials (admin)
app.post('/api/admin/create-user', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    const { email, password, role } = req.body;
    if (!email || !password || !role) return res.status(400).json({ error: 'email,password,role required' });

    const userRecord = await adminAuth.createUser({ email, password });
    await adminDb.collection('users').doc(userRecord.uid).set({ email, role });
    res.json({ message: 'User created', uid: userRecord.uid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
