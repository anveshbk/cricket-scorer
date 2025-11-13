# GitHub Pages Deployment Guide

## Step 1: Create a New GitHub Repository

1. Go to https://github.com/new
2. Repository name: `cricket-scorer` (or your preferred name)
3. Description: "Cricket Scoring Web Application"
4. Choose **Public** (required for free GitHub Pages)
5. **DO NOT** initialize with README, .gitignore, or license
6. Click "Create repository"

## Step 2: Update Vite Config (if needed)

The `vite.config.js` is already configured with:
```js
base: '/cricket-scorer/'
```

If your repository name is different, update this path accordingly.

## Step 3: Initialize Git and Push to GitHub

Run these commands in the `cricket-scorer` directory:

```bash
# Initialize git (if not already initialized)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Cricket Scorer Web App"

# Add your GitHub repository as remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/cricket-scorer.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 4: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on **Settings** tab
3. Scroll down to **Pages** section (left sidebar)
4. Under **Source**, select:
   - **Source**: `GitHub Actions`
5. The deployment will start automatically via the workflow file

## Step 5: Access Your Deployed Site

After deployment completes (usually 1-2 minutes), your site will be available at:
```
https://YOUR_USERNAME.github.io/cricket-scorer/
```

## Troubleshooting

- If the site shows 404, wait a few minutes for GitHub Pages to propagate
- Check the **Actions** tab in your repository to see deployment status
- Ensure the workflow file `.github/workflows/deploy.yml` exists
- Make sure `vite.config.js` has the correct `base` path matching your repo name

