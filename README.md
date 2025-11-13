# 🏏 Cricket Scorer Webapp

A modern, responsive cricket scoring web application built with React. Score cricket matches live with ball-by-ball tracking, detailed statistics, and match history.

## Features

- **Multiple Formats**: Support for T20, ODI, Test, and Custom formats
- **Live Scoring**: Real-time ball-by-ball scoring with runs, wickets, and extras
- **Detailed Statistics**: Batsman and bowler statistics with strike rates and economy
- **Match History**: Save and view past matches
- **Responsive Design**: Works seamlessly on desktop and mobile browsers
- **Offline Support**: Uses localStorage for data persistence

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd cricket-scorer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment to GitHub Pages

1. Update the `homepage` field in `package.json` with your repository path:
```json
"homepage": "https://yourusername.github.io/your-repo-name/cricket-scorer"
```

2. Update the `base` field in `vite.config.js`:
```js
base: '/your-repo-name/cricket-scorer/',
```

3. Push to GitHub and the GitHub Actions workflow will automatically build and deploy to GitHub Pages.

4. Enable GitHub Pages in your repository settings:
   - Go to Settings → Pages
   - Source: GitHub Actions

## Usage

1. **Start New Match**: Click "Start New Match" and follow the setup wizard
2. **Select Format**: Choose T20, ODI, Test, or Custom (with custom overs)
3. **Enter Teams**: Add team names and player lists
4. **Toss**: Record toss winner and decision
5. **Score**: Use the scoring buttons to record each ball
6. **View Scorecard**: Check detailed statistics anytime
7. **Match History**: View and manage past matches

## Project Structure

```
cricket-scorer/
├── src/
│   ├── components/
│   │   ├── MatchSetup.jsx      # Match setup wizard
│   │   ├── LiveScoring.jsx      # Main scoring interface
│   │   ├── Scorecard.jsx        # Detailed scorecard view
│   │   └── MatchHistory.jsx     # Match history list
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── .github/
│   └── workflows/
│       └── deploy.yml            # GitHub Actions deployment
└── package.json
```

## Backend & Data Storage

**Current Setup**: Client-side only with localStorage
- ✅ Works offline
- ✅ No backend required
- ✅ Perfect for GitHub Pages
- ✅ Fast and simple
- ❌ Data stored only in browser (cleared if cache cleared)

**Future Option**: Supabase Integration
If you want cloud sync and multi-device access, you can integrate Supabase:
- Add Supabase client library
- Replace localStorage calls with Supabase database calls
- Enable real-time updates for multi-user scoring
- Data persists across devices

**Local Backend**: Not recommended for mobile browsers
- Requires same network or port forwarding
- Complex setup for mobile access
- Not suitable for GitHub Pages deployment

## Technologies Used

- React 18
- Vite
- CSS3 (Mobile-first responsive design)
- LocalStorage API

## Future Enhancements

- Cloud sync with Supabase
- Multi-user real-time scoring
- Export scorecards as PDF
- Advanced analytics and charts
- Tournament management

## License

MIT

