# Supabase Database Setup Guide for The Higher Motion

This repository contains the complete PostgreSQL schema, Row-Level Security (RLS) policies, Storage bucket configs, and initial seed data for **The Higher Motion** studio platform.

---

## 🚀 3-Minute Quick Setup

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**, choose an organization, give it a name (e.g. `thehighermotion`), and choose a strong database password.
3. Select your closest region (e.g., `South Asia (Mumbai)` or `US East`).

---

### Step 2: Run the SQL Schema & Seed Scripts
1. Open your Supabase project dashboard.
2. In the left navigation, click **SQL Editor**.
3. Click **New query**:
   - Open and copy the contents of [`supabase/schema.sql`](file:///d:/TheHigherMotion-main/supabase/schema.sql)
   - Paste into the SQL Editor and click **Run**.
4. Create a second query:
   - Open and copy the contents of [`supabase/seed.sql`](file:///d:/TheHigherMotion-main/supabase/seed.sql)
   - Paste into the SQL Editor and click **Run**.

*(Your database is now fully created with 14 tables, security policies, storage buckets, and populated with all 20+ projects, team members, reels, presets, and SOP materials!)*

---

### Step 3: Connect Your Application
1. In the Supabase dashboard, navigate to **Project Settings** (gear icon) -> **API**.
2. Copy your:
   - **Project URL**
   - **Project API Anon Key**
3. In `d:/TheHigherMotion-main/project/`, create or edit your `.env` file:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
   ```
4. Start or restart your development server:
   ```bash
   npm run dev
   ```

---

## 🛡️ Security Architecture & Row-Level Security (RLS)

Every single table in this database has **Row Level Security (RLS)** strictly enabled:

| Table | Public Access | Authenticated / Admin Access | Notes |
| :--- | :--- | :--- | :--- |
| `hero_scenes` | **Read-Only** | Full CRUD | Portfolio reel scenes on Homepage |
| `marquee_items` | **Read-Only** | Full CRUD | Marquee ticker videos (Row 1 & 2) |
| `projects` | **Read-Only** | Full CRUD | Works portfolio with tags, views, duration |
| `comparison_presets` | **Read-Only** | Full CRUD | Before / After video grading showcase |
| `site_settings` | **Read-Only** | Full CRUD | Studio stats & secure admin passcode |
| `asset_sub_options` | **Read-Only** | Full CRUD | Subcategories for assets |
| `training_sub_options` | **Read-Only** | Full CRUD | Subcategories for training |
| `employees` | Restricted | Full CRUD | Passcode & bank details protected |
| `employee_documents` | Restricted | Full CRUD | KYC IDs, PAN cards, contracts |
| `employee_work_logs` | Restricted | Full CRUD | Tasks, hours spent, deliverable URLs |
| `employee_resources` | Restricted | Full CRUD | Shared project stems & LUTs |
| `production_assets` | Restricted | Full CRUD | Studio templates, SFX packs, overlays |
| `training_materials` | Restricted | Full CRUD | Studio SOPs, video courses, workflows |
| `contact_inquiries` | **Insert Only** | Read / Manage | Public visitors can submit, but cannot read others' leads |
| `job_applications` | **Insert Only** | Read / Manage | Public applicants can apply, cannot view other applications |

---

## 🔒 Passcode Security Functions (RPC)

Rather than querying raw passcodes in the browser, two PostgreSQL stored procedures (`security definer`) are included:

- `verify_admin_passcode(passcode text)`: Returns `true` or `false` without transmitting the stored password over the wire.
- `verify_employee_login(p_email text, p_passcode text)`: Checks credentials server-side and returns the employee profile safely.

---

## 📁 Storage Buckets Created

- `portfolio-media`: Public bucket for project thumbnails and video previews.
- `production-assets`: Public/internal bucket for studio assets, LUTs, and audio packs.
- `employee-documents`: Private bucket for KYC PDF verification, national IDs, and contracts.
