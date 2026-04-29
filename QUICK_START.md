# QUICK START (5 Minutes to Running App)

## For MacBook (Right Now)

### Step 1: Install Node.js (if not already installed)
```bash
# Check if you have Node.js
node --version

# If not, install from: https://nodejs.org/
# Download the LTS version
```

### Step 2: Get the Code
```bash
# Create a folder for the app
mkdir agent-assessment-app
cd agent-assessment-app

# Option A: Clone from GitHub (if you pushed it)
git clone https://github.com/YOUR_USERNAME/agent-assessment-app.git .

# Option B: Create from scratch
# Copy all the files I created into this folder
```

### Step 3: Install Dependencies
```bash
npm install
```

This installs:
- next (web framework)
- react (UI library)
- pdfkit (PDF generation)
- papaparse (CSV export)

**Cost: $0 (all free)**

### Step 4: Run the App
```bash
npm run dev
```

You should see:
```
ready - started server on http://localhost:3000
```

### Step 5: Open in Browser
Go to: **http://localhost:3000**

You should see the upload form!

---

## Using the App

1. **Upload your skills.md file**
2. **Select Tier (1/2/3)**
3. **Click "Run Assessment"**
4. **Review results** (shows evidence found + line numbers)
5. **Override any findings** (if app got it wrong)
6. **Download PDF** (formal report)
7. **Download CSV** (gaps for tracking)

---

## For Windows PC (Later)

Same steps:
1. Install Node.js (https://nodejs.org/)
2. `git clone` your repo
3. `npm install`
4. `npm run dev`
5. http://localhost:3000

---

## Deploy to Vercel (Free Hosting)

### One-Time Setup

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial: Agent assessment app"
   git remote add origin https://github.com/YOUR_USERNAME/agent-assessment-app.git
   git push -u origin main
   ```

2. **Go to Vercel:**
   - Visit https://vercel.com/signup
   - Click "Continue with GitHub"
   - Authorize Vercel
   - Select your repo
   - Click "Deploy"
   - **Done!** ✓

3. **Your app is live at:**
   ```
   https://agent-assessment-app.vercel.app
   ```
   (or a custom domain)

### Every Time You Update

```bash
git add .
git commit -m "Update assessment criteria"
git push origin main
# Vercel auto-deploys in ~1 minute
```

---

## Troubleshooting

### `npm: command not found`
→ Install Node.js from https://nodejs.org/

### `Port 3000 already in use`
→ Kill the process: `lsof -i :3000` then `kill -9 <PID>`

### App won't start
→ Check `npm install` completed without errors
→ Try `rm -rf node_modules && npm install` (reinstall)

### PDF won't generate
→ Check file size <8MB
→ Check it's `.md` or `.txt` format

---

## File Structure (What I Created)

```
agent-assessment-app/
├── pages/
│  ├── api/assess.js           ← Handles file uploads + runs assessment
│  └── index.js                ← Upload form + results display
├── lib/
│  ├── criteria.js             ← All the assessment criteria (B1-B7, T1-T12)
│  ├── assessor.js             ← Scans MD + calculates score
│  └── pdf-generator.js        ← Creates PDF reports
├── styles/
│  └── Home.module.css         ← Styling
├── package.json               ← Dependencies list
├── next.config.js             ← Next.js config
└── README.md                  ← Full documentation
```

---

## What's Happening Behind the Scenes

1. **You upload MD file** → API receives file
2. **App parses MD** → Extracts sections + content
3. **App scans for patterns** → Uses regex to find evidence
4. **Scoring engine runs** → Calculates confidence % + score
5. **Gaps identified** → Lists what's missing + severity
6. **PDF generated** → Creates formal report with all findings
7. **Results returned** → Display in browser + download options

---

## Next Steps

1. **Get it running locally** (today)
2. **Test with a sample skills.md file**
3. **Deploy to Vercel** (free hosting)
4. **Share the URL** with your team
5. **Iterate** (feedback → improve)

---

## Support

- Stuck? Check the README.md for full docs
- Want to customize? Edit `lib/criteria.js`
- Want to change PDF layout? Edit `lib/pdf-generator.js`
- Questions? Read the code comments

---

**You're ready! Run `npm install` and `npm run dev` NOW 🚀**
