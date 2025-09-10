# 🚀 GitHub Setup & Deployment Guide

## Quick Setup (Automated)

1. **Run the deployment script:**
   ```bash
   ./deploy.sh
   ```

2. **Follow the prompts** to enter your GitHub username and repository name

3. **Enable GitHub Pages** (see manual steps below)

## Manual Setup

### Step 1: Create GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** button in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name:** `BudgetTracker` (or your preferred name)
   - **Description:** `Personal Budget Tracker - Track income, expenses, and savings with SQLite database`
   - **Visibility:** Public (required for free GitHub Pages)
   - **Don't initialize** with README, .gitignore, or license

### Step 2: Connect Local Repository

After creating the repository, run these commands in your terminal:

```bash
# Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on **"Settings"** tab
3. Scroll down to **"Pages"** section in the left sidebar
4. Under **"Source"**, select **"Deploy from a branch"**
5. Select **"main"** branch and **"/ (root)"** folder
6. Click **"Save"**

### Step 4: Access Your Live App

Your app will be available at:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME
```

**Note:** It may take 2-3 minutes for GitHub Pages to build and deploy.

## File Structure for GitHub Pages

Your repository should have this structure:
```
BudgetTracker/
├── index.html              # Landing page
├── simple-tracker.html     # Main application
├── README.md              # Project documentation
├── .gitignore             # Git ignore file
├── DEPLOYMENT.md          # Deployment guide
└── GITHUB_SETUP.md        # This file
```

## Troubleshooting

### If GitHub Pages doesn't work:
1. Check that your repository is **public**
2. Ensure you selected **"main"** branch and **"/ (root)"** folder
3. Wait 2-3 minutes for the build to complete
4. Check the **"Actions"** tab for any build errors

### If you get 404 errors:
1. Make sure `index.html` is in the root directory
2. Check that the file names match exactly (case-sensitive)
3. Verify the repository is public

## Success! 🎉

Once deployed, your Personal Budget Tracker will be:
- ✅ **Publicly accessible** at your GitHub Pages URL
- ✅ **Mobile responsive** on all devices
- ✅ **Offline capable** with Local Storage fallback
- ✅ **Fast loading** with CDN resources
- ✅ **Secure** with HTTPS encryption

## Support

If you encounter any issues:
1. Check the [GitHub Pages documentation](https://docs.github.com/en/pages)
2. Look at the troubleshooting section above
3. Check the repository's "Actions" tab for build errors
