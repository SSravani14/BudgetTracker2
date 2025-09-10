#!/bin/bash

# GitHub Deployment Script for Personal Budget Tracker
# Run this script after creating your GitHub repository

echo "🚀 GitHub Deployment Script for Personal Budget Tracker"
echo "=================================================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not initialized. Please run 'git init' first."
    exit 1
fi

# Get GitHub username
echo "📝 Please enter your GitHub username:"
read GITHUB_USERNAME

if [ -z "$GITHUB_USERNAME" ]; then
    echo "❌ GitHub username is required!"
    exit 1
fi

# Get repository name
echo "📝 Please enter your repository name (default: BudgetTracker):"
read REPO_NAME

if [ -z "$REPO_NAME" ]; then
    REPO_NAME="BudgetTracker"
fi

echo "🔗 Setting up remote repository..."
git remote add origin https://github.com/$GITHUB_USERNAME/$REPO_NAME.git

echo "📤 Pushing code to GitHub..."
git branch -M main
git push -u origin main

echo "✅ Code pushed successfully!"
echo ""
echo "🌐 Next steps for GitHub Pages:"
echo "1. Go to https://github.com/$GITHUB_USERNAME/$REPO_NAME"
echo "2. Click on 'Settings' tab"
echo "3. Scroll down to 'Pages' section"
echo "4. Under 'Source', select 'Deploy from a branch'"
echo "5. Select 'main' branch and '/ (root)' folder"
echo "6. Click 'Save'"
echo ""
echo "🎉 Your app will be available at:"
echo "https://$GITHUB_USERNAME.github.io/$REPO_NAME"
echo ""
echo "⏰ It may take 2-3 minutes for GitHub Pages to build and deploy."
