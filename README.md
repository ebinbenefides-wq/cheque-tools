# Cheque Printing Tool — Next.js (UAE)

A multi-bank cheque printing & audit web app built with **Next.js 14 (App Router)**, **NextAuth.js**, and **TypeScript**. Data is stored in JSON files in `/data` — seeded with realistic UAE banks (Emirates NBD, FAB, ADCB).

## Features

- 🔐 NextAuth.js authentication with email/password
- 👤 Role-based access (Admin / Operator / Viewer)
- 🏦 Multi-bank cheque issuance with per-bank templates
- 📝 Live cheque preview as you type
- 💰 UAE Dirhams amount-to-words (e.g. *"UAE Dirhams Four Thousand Five Hundred Sixty Seven and Fifty Fils Only"*)
- 🖨 Client-side PDF generation at exact cheque size (178 × 80 mm)
- 📋 Searchable cheque history with CSV export
- ❌ Cancel printed cheques (admin only)
- 🛡 Immutable audit log of every action
- 🎨 Tailwind CSS with banking-grade UI

---

## 🚀 Quick Start (Local)

### Prerequisites
- **Node.js 18.17+** (or 20.x recommended)
- **npm** (comes with Node)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env.local

# 3. Generate a NEXTAUTH_SECRET and paste into .env.local
#    On macOS/Linux:
openssl rand -base64 32
#    On Windows PowerShell:
[Convert]::ToBase64String((1..32 | %{[byte](Get-Random -Max 256)}))

# 4. Start dev server
npm run dev
```

Open <http://localhost:3000> — you'll be redirected to the login page.

### Demo Credentials

| Email                 | Password   | Role     |
| --------------------- | ---------- | -------- |
| `admin@company.ae`    | `admin123` | Admin    |
| `ops@company.ae`      | `ops123`   | Operator |
| `viewer@company.ae`   | `view123`  | Viewer   |

---

## 📁 Project Structure

```
cheque-tool/
├── app/
│   ├── (app)/                  # Authenticated routes (sidebar layout)
│   │   ├── dashboard/
│   │   ├── cheques/new/        # New cheque form
│   │   ├── cheques/            # History
│   │   ├── banks/
│   │   ├── templates/
│   │   ├── users/
│   │   └── audit/
│   ├── login/
│   ├── api/
│   │   ├── auth/[...nextauth]/ # NextAuth handler
│   │   ├── cheques/            # Create, list, cancel
│   │   ├── banks/
│   │   └── audit/
│   └── layout.tsx
├── components/                 # Reusable UI
├── lib/
│   ├── auth.ts                 # NextAuth config
│   ├── store.ts                # JSON file-based store
│   ├── amount-words.ts         # AED conversion
│   ├── pdf.ts                  # jsPDF cheque generator
│   ├── permissions.ts          # RBAC
│   └── types.ts                # TypeScript interfaces
├── data/                       # Seed JSON data
│   ├── users.json
│   ├── banks.json
│   ├── templates.json
│   ├── cheques.json
│   └── audit.json
├── types/next-auth.d.ts        # Session type extensions
└── middleware.ts               # Route protection
```

---

## 🌐 Deploy to Vercel (Free)

### Why Vercel?
- Free tier is generous (100 GB bandwidth/month, plenty for a cheque tool)
- Native Next.js support — zero config
- Auto-deploys when you push to GitHub
- Free `*.vercel.app` subdomain

### Steps

#### 1. Push code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/cheque-tool.git
git branch -M main
git push -u origin main
```

#### 2. Connect to Vercel

1. Go to <https://vercel.com> and sign in with GitHub
2. Click **Add New → Project**
3. Select your `cheque-tool` repo
4. Click **Import**

#### 3. Add environment variables

In the Vercel project settings → **Environment Variables**, add:

| Variable          | Value                                                              |
| ----------------- | ------------------------------------------------------------------ |
| `NEXTAUTH_SECRET` | (run `openssl rand -base64 32` and paste the result)               |
| `NEXTAUTH_URL`    | Your Vercel URL, e.g. `https://cheque-tool-yourname.vercel.app`    |

> Important: `NEXTAUTH_URL` must match your actual deployment URL. Without it, login won't work in production.

#### 4. Deploy

Click **Deploy**. First build takes ~2 minutes. After it's done, click the URL Vercel gives you.

#### 5. (Optional) Custom domain

In Vercel project settings → **Domains**, add your own domain (e.g. `cheque.yourcompany.ae`). Vercel will give you DNS records to point at it. Update `NEXTAUTH_URL` to the new domain.

---

## ⚠️ Important: Data Persistence

This demo uses **JSON files** in the `data/` folder as the "database".

### In local development
- Reads and writes both work
- New cheques persist between server restarts (written back to JSON files)

### On Vercel (production)
- Vercel's filesystem is **read-only** — writes will fail silently
- Reads still work (seed data is always available)
- Cheques you create are kept in **memory** for the lifetime of the serverless function instance (a few minutes), then disappear on next cold start
- **This is acceptable for a demo** — the client can see the full flow

### Moving to real persistence

When you're ready to make data persistent in production, replace the JSON store with a real database. Simplest options:

| Option                     | Free tier      | Setup time |
| -------------------------- | -------------- | ---------- |
| **Neon Postgres** + Prisma | 0.5 GB         | ~10 min    |
| **Supabase**               | 500 MB         | ~10 min    |
| **Turso (SQLite)**         | 9 GB           | ~10 min    |
| **Vercel Postgres**        | 256 MB         | ~5 min     |

The `lib/store.ts` file is the single point of integration — swap the JSON read/write with your DB calls and everything else keeps working.

---

## 🔐 Security Notes (Important Before Production)

The demo intentionally takes shortcuts. **Fix these before any real use:**

1. **Passwords are plain text in `data/users.json`**
   - Replace with bcrypt hashes
   - Update `lib/auth.ts` to use `bcrypt.compare()`
   - `npm install bcryptjs @types/bcryptjs`

2. **No CSRF protection on the cheque cancellation endpoint** — use NextAuth's CSRF token

3. **`NEXTAUTH_SECRET` must be strong** — at least 32 random bytes, never commit it

4. **Add rate limiting** on the login endpoint to prevent brute force

5. **Session cookies should be `httpOnly` + `secure`** — NextAuth does this by default but verify in production

6. **HTTPS only** — Vercel enforces this automatically

---

## 🖨 How Printing Actually Works

The PDF generated for printing has these properties:
- **Page size**: 178 × 80 mm (UAE cheque dimension)
- **Content**: Only the variable data (payee, amount, date, etc.) positioned at exact mm coordinates
- **Empty everywhere else**: Designed to print on top of the pre-printed cheque leaf from the bank

### Workflow
1. Load pre-printed cheque into printer's manual feed tray
2. In the app, fill in cheque details and click "Preview & Print"
3. PDF downloads — open it and print
4. **Disable "Fit to page"** in the print dialog (this kills alignment)
5. Text lands on the correct fields of the pre-printed leaf

### Printer alignment varies
Different printers can be 1–4 mm off on the same PDF. Production should add a per-printer X/Y offset (in mm) that shifts all coordinates by the calibration amount. This is a planned Phase 2 feature.

---

## 🧪 Testing the Flow

1. **Log in as Operator** (`ops@company.ae` / `ops123`)
2. **New Cheque** → fill in:
   - Bank: Emirates NBD
   - Payee: `DEWA`
   - Amount: `1500000.50`
   - Watch the live preview show *"UAE Dirhams One Million Five Hundred Thousand and Fifty Fils Only"*
3. **Preview & Print** → confirm → PDF downloads (sized 178 × 80 mm)
4. Open PDF — observe it's empty except for the text positioned where it should land on the cheque
5. **Cheque History** → see the new cheque listed → **Export CSV**
6. **Sign out** → **Log in as Admin** (`admin@company.ae`)
7. **Audit Log** → see every action recorded
8. **History** → cancel a printed cheque with a reason

---

## 📦 Useful Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build (test before deploying)
npm run start    # Run production build locally
npm run lint     # Lint check
```

---

## 🛠 Tech Stack

- **Next.js 14** (App Router, server components)
- **TypeScript 5**
- **NextAuth.js 4** (credentials provider, JWT sessions)
- **Tailwind CSS 3**
- **jsPDF** (client-side PDF generation)
- **No database** — JSON files in `/data` (easy to swap for Prisma + Postgres later)

---

## 📝 License

Internal use only — not for redistribution.
