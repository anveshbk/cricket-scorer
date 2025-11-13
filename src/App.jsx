import React, { useState, useEffect } from 'react'
import MatchSetup from './components/MatchSetup'
import LiveScoring from './components/LiveScoring'
import Scorecard from './components/Scorecard'
import MatchHistory from './components/MatchHistory'
import './App.css'

function App() {
  const [currentMatch, setCurrentMatch] = useState(null)
  const [view, setView] = useState('home') // home, setup, scoring, scorecard, history

  useEffect(() => {
    // Load current match from localStorage
    const savedMatch = localStorage.getItem('currentMatch')
    if (savedMatch) {
      try {
        const match = JSON.parse(savedMatch)
        if (match.status === 'live' || match.status === 'in-progress') {
          setCurrentMatch(match)
          setView('scoring')
        } else if (match.status === 'completed') {
          setCurrentMatch(match)
          setView('scorecard')
        }
      } catch (e) {
        console.error('Error loading match:', e)
      }
    }
  }, [])

  const handleMatchStart = (matchData) => {
    const battingTeamName = matchData.toss.decision === 'bat' ? matchData.toss.winner : 
                     (matchData.toss.winner === matchData.team1.name ? matchData.team2.name : matchData.team1.name)
    const bowlingTeamName = matchData.toss.decision === 'bat' ? 
                     (matchData.toss.winner === matchData.team1.name ? matchData.team2.name : matchData.team1.name) :
                     matchData.toss.winner
    
    const battingTeam = battingTeamName === matchData.team1.name ? matchData.team1 : matchData.team2
    const bowlingTeam = bowlingTeamName === matchData.team1.name ? matchData.team1 : matchData.team2

    const match = {
      ...matchData,
      id: Date.now().toString(),
      status: 'live',
      innings: [{
        id: '1',
        battingTeam: battingTeamName,
        bowlingTeam: bowlingTeamName,
        overs: [],
        totalRuns: 0,
        wickets: 0,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
        currentBatsmen: [
          {
            name: matchData.openingPlayers.batsman1,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            onStrike: matchData.openingPlayers.onStrike === matchData.openingPlayers.batsman1
          },
          {
            name: matchData.openingPlayers.batsman2,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            onStrike: matchData.openingPlayers.onStrike === matchData.openingPlayers.batsman2
          }
        ],
        currentBowler: {
          name: matchData.openingPlayers.bowler,
          overs: 0,
          balls: 0,
          runs: 0,
          wickets: 0,
          maidens: 0,
          ballWiseRuns: []
        },
        status: 'in-progress',
        maxOvers: matchData.format === 'T20' ? 20 : 
                  matchData.format === 'ODI' ? 50 : 
                  matchData.format === 'Test' ? 1000 : 
                  matchData.customOvers || 20
      }],
      createdAt: new Date().toISOString()
    }
    setCurrentMatch(match)
    localStorage.setItem('currentMatch', JSON.stringify(match))
    setView('scoring')
  }

  const handleMatchUpdate = (updatedMatch) => {
    setCurrentMatch(updatedMatch)
    localStorage.setItem('currentMatch', JSON.stringify(updatedMatch))
  }

  const handleMatchComplete = () => {
    if (currentMatch) {
      const completedMatch = {
        ...currentMatch,
        status: 'completed',
        completedAt: new Date().toISOString()
      }
      // Save to history
      const history = JSON.parse(localStorage.getItem('matchHistory') || '[]')
      history.unshift(completedMatch)
      localStorage.setItem('matchHistory', JSON.stringify(history))
      localStorage.removeItem('currentMatch')
      setCurrentMatch(completedMatch)
      setView('scorecard')
    }
  }

  const handleNewMatch = () => {
    setCurrentMatch(null)
    setView('setup')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏏 Cricket Scorer</h1>
        <nav className="nav-buttons">
          {view !== 'home' && (
            <button onClick={() => setView('home')} className="nav-btn">Home</button>
          )}
          {view !== 'history' && (
            <button onClick={() => setView('history')} className="nav-btn">History</button>
          )}
        </nav>
      </header>

      <main className="app-main">
        {view === 'home' && (
          <div className="home-view">
            <h2>Welcome to Cricket Scorer</h2>
            <div className="home-actions">
              <button onClick={handleNewMatch} className="primary-btn">
                Start New Match
              </button>
              {currentMatch && (
                <button onClick={() => setView('scoring')} className="primary-btn">
                  Continue Current Match
                </button>
              )}
              <button onClick={() => setView('history')} className="secondary-btn">
                View Match History
              </button>
            </div>
          </div>
        )}

        {view === 'setup' && (
          <MatchSetup 
            onMatchStart={handleMatchStart}
            onCancel={() => setView('home')}
          />
        )}

        {view === 'scoring' && currentMatch && (
          <LiveScoring 
            match={currentMatch}
            onMatchUpdate={handleMatchUpdate}
            onMatchComplete={handleMatchComplete}
            onViewScorecard={() => setView('scorecard')}
          />
        )}

        {view === 'scorecard' && currentMatch && (
          <Scorecard 
            match={currentMatch}
            onNewMatch={handleNewMatch}
            onBackToScoring={() => setView('scoring')}
          />
        )}

        {view === 'history' && (
          <MatchHistory 
            onSelectMatch={(match) => {
              setCurrentMatch(match)
              setView('scorecard')
            }}
            onNewMatch={handleNewMatch}
          />
        )}
      </main>
    </div>
  )
}

export default App

