# Revora (DeadStock Recovery)

Revora is a high-velocity, two-sided marketplace where distributors and retailers liquidate near-expiry FMCG, pharma, and electronics stock, while bulk buyers, discount retailers, and institutional buyers procure clearance inventory at deep discounts.

---

## ⚡ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Motion, Zustand
- **Routing:** React Router v7
- **Backend & Database:** Google Firebase (Spark Free Tier)
  - **Firebase Authentication:** Email/Password & Google Sign-In
  - **Cloud Firestore:** Real-time NoSQL database with Security Rules
- **Deployment Targets:** Vercel / Netlify / Firebase Hosting (Frontend)

---

## 🚀 Quick Setup Guide (Firebase Spark Free Tier)

### 1. Create a Firebase Project
1. Go to [console.firebase.google.com](https://console.firebase.google.com/) and click **Add Project**.
2. Name your project (e.g., `revora-deadstock`).
3. Under **Project Overview**, click the **Web icon (`</>`)** to register a web app.
4. Copy the `firebaseConfig` object values.

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Firebase credentials:
```env
VITE_FIREBASE_API_KEY="AIzaSy..."
VITE_FIREBASE_AUTH_DOMAIN="your-app.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-app"
VITE_FIREBASE_STORAGE_BUCKET="your-app.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="123456789"
VITE_FIREBASE_APP_ID="1:123456789:web:abcdef"
```

### 3. Enable Authentication in Firebase Console
1. Navigate to **Build > Authentication** and click **Get Started**.
2. Under the **Sign-in method** tab:
   - Enable **Email/Password**.
   - (Optional) Enable **Google**.

### 4. Create Cloud Firestore Database & Deploy Rules
1. Navigate to **Build > Firestore Database** and click **Create Database**.
2. Select a location close to your users and choose **Start in production mode**.
3. Open the **Rules** tab, paste the contents of `firestore.rules`, and click **Publish**.

### 5. Install & Run Locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000` to preview the app.

---

## 🛡️ Architecture & Security
- **Firestore Security Rules:** Access control enforced on every read/write. Active listings are publicly browsable; only the seller who created a listing can modify or delete it.
- **Computed Expiry Score:** Dynamic calculation (`days_left / shelf_life_days`) with color-coded circular SVG rings (green, amber, red).
- **Dual Commerce Mode:** Instant B2B wholesale procurement or B2C retail clearance.
- **Flash Sale Window:** Real-time 19:00 - 20:00 Asia/Kolkata countdown and live flash pricing.
