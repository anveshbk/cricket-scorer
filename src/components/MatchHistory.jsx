import React, { useState, useEffect } from 'react'
import './MatchHistory.css'

function MatchHistory({ onSelectMatch, onNewMatch }) {
  const [matches, setMatches] = useState([])

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]')
    setMatches(history)
  }, [])

  const handleDelete = (matchId) => {
    if (window.confirm('Are you sure you want to delete this match?')) {
      const updatedMatches = matches.filter(m => m.id !== matchId)
      setMatches(updatedMatches)
      localStorage.setItem('matchHistory', JSON.stringify(updatedMatches))
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getMatchResult = (match) => {
    if (match.innings.length < 2) return 'Incomplete'
    const innings1 = match.innings[0]
    const innings2 = match.innings[1]
    if (innings1.totalRuns > innings2.totalRuns) {
      return `${innings1.battingTeam} won by ${innings1.totalRuns - innings2.totalRuns} runs`
    } else if (innings2.totalRuns > innings1.totalRuns) {
      return `${innings2.battingTeam} won by ${10 - innings2.wickets} wickets`
    } else {
      return 'Match Tied'
    }
  }

  return (
    <div className="match-history">
      <div className="history-header">
        <h2>Match History</h2>
        <button onClick={onNewMatch} className="new-match-btn">New Match</button>
      </div>

      {matches.length === 0 ? (
        <div className="empty-state">
          <p>No matches found</p>
          <p className="empty-subtitle">Start scoring your first match!</p>
        </div>
      ) : (
        <div className="matches-list">
          {matches.map(match => (
            <div key={match.id} className="match-card">
              <div className="match-card-header">
                <h3>{match.team1.name} vs {match.team2.name}</h3>
                <div className="match-actions">
                  <button onClick={() => onSelectMatch(match)} className="view-btn">View</button>
                  <button onClick={() => handleDelete(match.id)} className="delete-btn">Delete</button>
                </div>
              </div>
              <div className="match-card-info">
                <p><strong>Format:</strong> {match.format} {match.format === 'Custom' && `(${match.customOvers} overs)`}</p>
                <p><strong>Venue:</strong> {match.venue}</p>
                <p><strong>Date:</strong> {formatDate(match.date)}</p>
                {match.innings.length >= 1 && (
                  <div className="match-scores">
                    <div className="innings-score">
                      <span className="team-name">{match.innings[0].battingTeam}</span>
                      <span className="score">{match.innings[0].totalRuns}/{match.innings[0].wickets}</span>
                    </div>
                    {match.innings.length >= 2 && (
                      <div className="innings-score">
                        <span className="team-name">{match.innings[1].battingTeam}</span>
                        <span className="score">{match.innings[1].totalRuns}/{match.innings[1].wickets}</span>
                      </div>
                    )}
                  </div>
                )}
                {match.innings.length >= 2 && (
                  <p className="match-result">{getMatchResult(match)}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MatchHistory

