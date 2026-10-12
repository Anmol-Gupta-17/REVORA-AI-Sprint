# DeadStock Recovery

DeadStock Recovery is a high-velocity, two-sided marketplace where distributors and retailers liquidate near-expiry FMCG, pharma, and electronics stock, while bulk buyers, discount retailers, and institutional buyers procure clearance inventory at deep discounts.

---

## ⚡ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Motion
- **Routing:** React Router v7
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security, Auth, Storage)
- **Deployment Targets:** Vercel (Frontend), Supabase (Backend)

---

## 🚀 Quick Setup Guide

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Under **Project Settings > API**, copy:
   - **Project URL**
   - **anon / public key**

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Supabase project credentials:
```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-api-key"
```

### 3. Run the Database Migration
1. In your Supabase Dashboard, open the **SQL Editor**.
2. Open `supabase/migrations/20261012000000_initial_schema.sql` from this repository.
3. Paste and run the entire SQL script.
4. Verify under **Database > Tables** that `profiles`, `listings`, and `enquiries` are created with RLS enabled.
5. Verify under **Storage** that the public bucket `listing-images` is created.

### 4. Enable Google OAuth (Optional)
In Supabase Dashboard under **Authentication > Providers**:
- Enable **Google** and provide your OAuth Client ID and Secret if you wish to use Google sign-in alongside email/password.

### 5. Install & Run Locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000` to preview the app.

---

## 🛡️ Architecture & Security
- **Strict RLS:** All access control is enforced at the database level. Sellers cannot access other sellers' private enquiries; buyers cannot create listings or tamper with prices.
- **Computed Expiry Score:** Dynamic calculation (`days_left / shelf_life_days`) on client/server without persisting stale data.
- **Flash Sale Window:** 19:00 - 20:00 Asia/Kolkata countdown and flash pricing logic.
