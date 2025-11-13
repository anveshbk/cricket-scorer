#!/bin/bash

# GitHub Repository Setup Script for Cricket Scorer
# Run this script after creating a new GitHub repository

echo "🚀 Setting up GitHub repository for Cricket Scorer"
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
fi

# Check if remote exists
if git remote get-url origin > /dev/null 2>&1; then
    echo "⚠️  Remote 'origin' already exists"
    read -p "Do you want to update it? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Enter your GitHub username: " GITHUB_USERNAME
        read -p "Enter your repository name (default: cricket-scorer): " REPO_NAME
        REPO_NAME=${REPO_NAME:-cricket-scorer}
        git remote set-url origin "https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
        echo "✅ Remote updated to: https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
    fi
else
    read -p "Enter your GitHub username: " GITHUB_USERNAME
    read -p "Enter your repository name (default: cricket-scorer): " REPO_NAME
    REPO_NAME=${REPO_NAME:-cricket-scorer}
    git remote add origin "https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
    echo "✅ Remote added: https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
    
    # Update vite.config.js if repo name is different
    if [ "$REPO_NAME" != "cricket-scorer" ]; then
        echo "📝 Updating vite.config.js with new base path..."
        sed -i.bak "s|base: '/cricket-scorer/'|base: '/$REPO_NAME/'|g" vite.config.js
        rm vite.config.js.bak 2>/dev/null
        echo "✅ vite.config.js updated"
    fi
fi

echo ""
echo "📋 Next steps:"
echo "1. Create a new repository on GitHub: https://github.com/new"
echo "   - Name: (use the name you entered above)"
echo "   - Make it PUBLIC (required for free GitHub Pages)"
echo "   - DO NOT initialize with README"
echo ""
echo "2. Run these commands:"
echo "   git add ."
echo "   git commit -m 'Initial commit: Cricket Scorer Web App'"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Enable GitHub Pages:"
echo "   - Go to repository Settings > Pages"
echo "   - Source: GitHub Actions"
echo ""
echo "4. Your site will be available at:"
echo "   https://$GITHUB_USERNAME.github.io/$REPO_NAME/"
echo ""

