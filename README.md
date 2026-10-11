# The Higher Motion (THM)

High-end post-production, documentary editing, and motion design studio platform.

## ⚡ Tech Stack
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, Framer Motion, Lucide Icons
- **Backend / Database**: Supabase (PostgreSQL, Row-Level Security, Storage)
- **Email Service**: EmailJS REST API

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/thehighermotion-a11y/thm.git
   cd thm/project
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. **Database Setup**:
   Execute the SQL files located in `../supabase/`:
   - `schema.sql`: Sets up tables, RLS policies, and storage buckets.
   - `seed.sql`: Populates default projects, team members, and assets.

5. **Run Development Server**:
   ```bash
   npm run dev
   ```

6. **Build for Production**:
   ```bash
   npm run build
   ```
