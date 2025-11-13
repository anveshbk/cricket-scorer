# Quick Deployment to GitHub Pages

## ✅ Step 1: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `cricket-scorer`
3. Make it **PUBLIC** (required for free GitHub Pages)
4. **DO NOT** check any boxes (no README, .gitignore, or license)
5. Click "Create repository"

## ✅ Step 2: Run These Commands

```bash
cd cricket-scorer

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Cricket Scorer Web App"

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/cricket-scorer.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## ✅ Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source**, select: **GitHub Actions**
4. Save

## ✅ Step 4: Wait for Deployment

- Check the **Actions** tab in your repository
- Wait 1-2 minutes for deployment to complete
- Your site will be live at: `https://YOUR_USERNAME.github.io/cricket-scorer/`

## 🔧 If Your Repository Name is Different

If you used a different repository name (not `cricket-scorer`), update `vite.config.js`:

```js
base: '/YOUR_REPO_NAME/',
```

Then rebuild and push:
```bash
npm run build
git add .
git commit -m "Update base path"
git push
```

