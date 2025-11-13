# Quick Setup Guide

## For Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   - Desktop: `http://localhost:5173`
   - Mobile: Use your computer's IP address (e.g., `http://192.168.1.100:5173`)
   - Or use a tool like `ngrok` to create a public URL

## For Mobile Browser Testing

### Option 1: Same Network
1. Find your computer's local IP:
   - Mac/Linux: `ifconfig | grep "inet "`
   - Windows: `ipconfig`
2. Start dev server: `npm run dev`
3. On mobile, visit: `http://YOUR_IP:5173`

### Option 2: ngrok (Recommended)
1. Install ngrok: `npm install -g ngrok`
2. Start dev server: `npm run dev`
3. In another terminal: `ngrok http 5173`
4. Use the ngrok URL on your mobile browser

## For GitHub Pages Deployment

1. **Update configuration:**
   - Edit `package.json`: Update `homepage` field with your repo path
   - Edit `vite.config.js`: Update `base` field to match

2. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Add cricket scorer app"
   git push origin main
   ```

3. **Enable GitHub Pages:**
   - Go to repository Settings → Pages
   - Source: GitHub Actions
   - The workflow will automatically deploy

4. **Access your app:**
   - URL: `https://yourusername.github.io/website-live/cricket-scorer/`

## Building for Production

```bash
npm run build
```

Output will be in the `dist` folder, ready for deployment.

