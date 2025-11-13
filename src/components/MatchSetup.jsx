import React, { useState } from 'react'
import './MatchSetup.css'

function MatchSetup({ onMatchStart, onCancel }) {
  const [step, setStep] = useState(1)
  const [format, setFormat] = useState('T20')
  const [customOvers, setCustomOvers] = useState('')
  const [team1Name, setTeam1Name] = useState('')
  const [team2Name, setTeam2Name] = useState('')
  const [numPlayers, setNumPlayers] = useState(11)
  const [team1Players, setTeam1Players] = useState(Array(11).fill(''))
  const [team2Players, setTeam2Players] = useState(Array(11).fill(''))
  const [tossWinner, setTossWinner] = useState('')
  const [tossDecision, setTossDecision] = useState('')
  const [venue, setVenue] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [openingBatsman1, setOpeningBatsman1] = useState('')
  const [openingBatsman2, setOpeningBatsman2] = useState('')
  const [onStrike, setOnStrike] = useState('')
  const [openingBowler, setOpeningBowler] = useState('')

  const handleFormatChange = (e) => {
    setFormat(e.target.value)
    if (e.target.value !== 'Custom') {
      setCustomOvers('')
    }
  }

  const handleNumPlayersChange = (e) => {
    const num = parseInt(e.target.value)
    setNumPlayers(num)
    setTeam1Players(Array(num).fill(''))
    setTeam2Players(Array(num).fill(''))
  }

  const handlePlayerChange = (team, index, value) => {
    if (team === 1) {
      const newPlayers = [...team1Players]
      newPlayers[index] = value
      setTeam1Players(newPlayers)
    } else {
      const newPlayers = [...team2Players]
      newPlayers[index] = value
      setTeam2Players(newPlayers)
    }
  }

  const validateStep1 = () => {
    if (format === 'Custom' && (!customOvers || parseInt(customOvers) <= 0)) {
      alert('Please enter a valid number of overs for Custom format')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!team1Name.trim() || !team2Name.trim()) {
      alert('Please enter both team names')
      return false
    }
    if (team1Name === team2Name) {
      alert('Team names must be different')
      return false
    }
    const team1Valid = team1Players.filter(p => p.trim()).length >= 2
    const team2Valid = team2Players.filter(p => p.trim()).length >= 2
    if (!team1Valid || !team2Valid) {
      alert('Each team must have at least 2 players')
      return false
    }
    return true
  }

  const validateStep3 = () => {
    if (!tossWinner || !tossDecision) {
      alert('Please complete toss information')
      return false
    }
    if (!venue.trim()) {
      alert('Please enter venue')
      return false
    }
    return true
  }

  const validateStep4 = () => {
    const battingTeam = tossDecision === 'bat' ? 
      (tossWinner === team1Name ? team1Players : team2Players) :
      (tossWinner === team1Name ? team2Players : team1Players)
    const bowlingTeam = tossDecision === 'bat' ?
      (tossWinner === team1Name ? team2Players : team1Players) :
      (tossWinner === team1Name ? team1Players : team2Players)

    if (!openingBatsman1 || !openingBatsman2) {
      alert('Please select both opening batsmen')
      return false
    }
    if (openingBatsman1 === openingBatsman2) {
      alert('Opening batsmen must be different')
      return false
    }
    if (!onStrike) {
      alert('Please select which batsman is on strike')
      return false
    }
    if (!openingBowler) {
      alert('Please select opening bowler')
      return false
    }
    return true
  }

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return
    if (step === 2 && !validateStep2()) return
    if (step === 3 && !validateStep3()) return
    if (step === 4 && !validateStep4()) return
    setStep(step + 1)
  }

  const handleStart = () => {
    if (!validateStep4()) return

    const battingTeamName = tossDecision === 'bat' ? 
      tossWinner : 
      (tossWinner === team1Name ? team2Name : team1Name)
    const bowlingTeamName = tossDecision === 'bat' ?
      (tossWinner === team1Name ? team2Name : team1Name) :
      tossWinner

    const battingTeam = battingTeamName === team1Name ? 
      { name: team1Name, players: team1Players.filter(p => p.trim()) } :
      { name: team2Name, players: team2Players.filter(p => p.trim()) }
    const bowlingTeam = bowlingTeamName === team1Name ?
      { name: team1Name, players: team1Players.filter(p => p.trim()) } :
      { name: team2Name, players: team2Players.filter(p => p.trim()) }

    const matchData = {
      format,
      customOvers: format === 'Custom' ? parseInt(customOvers) : null,
      team1: {
        name: team1Name.trim(),
        players: team1Players.filter(p => p.trim())
      },
      team2: {
        name: team2Name.trim(),
        players: team2Players.filter(p => p.trim())
      },
      toss: {
        winner: tossWinner,
        decision: tossDecision
      },
      venue: venue.trim(),
      date,
      openingPlayers: {
        batsman1: openingBatsman1,
        batsman2: openingBatsman2,
        onStrike: onStrike,
        bowler: openingBowler
      }
    }

    onMatchStart(matchData)
  }

  const getBattingTeamPlayers = () => {
    if (!tossWinner || !tossDecision) return []
    const battingTeamName = tossDecision === 'bat' ? 
      tossWinner : 
      (tossWinner === team1Name ? team2Name : team1Name)
    return battingTeamName === team1Name ? 
      team1Players.filter(p => p.trim()) : 
      team2Players.filter(p => p.trim())
  }

  const getBowlingTeamPlayers = () => {
    if (!tossWinner || !tossDecision) return []
    const bowlingTeamName = tossDecision === 'bat' ?
      (tossWinner === team1Name ? team2Name : team1Name) :
      tossWinner
    return bowlingTeamName === team1Name ? 
      team1Players.filter(p => p.trim()) : 
      team2Players.filter(p => p.trim())
  }

  return (
    <div className="match-setup">
      <div className="setup-header">
        <h2>Match Setup</h2>
        <div className="step-indicator">
          <span className={step >= 1 ? 'active' : ''}>1</span>
          <span className={step >= 2 ? 'active' : ''}>2</span>
          <span className={step >= 3 ? 'active' : ''}>3</span>
          <span className={step >= 4 ? 'active' : ''}>4</span>
        </div>
      </div>

      {step === 1 && (
        <div className="setup-step">
          <h3>Match Format</h3>
          <div className="format-options">
            <label className="format-option">
              <input
                type="radio"
                name="format"
                value="T20"
                checked={format === 'T20'}
                onChange={handleFormatChange}
              />
              <span>T20 (20 overs)</span>
            </label>
            <label className="format-option">
              <input
                type="radio"
                name="format"
                value="ODI"
                checked={format === 'ODI'}
                onChange={handleFormatChange}
              />
              <span>ODI (50 overs)</span>
            </label>
            <label className="format-option">
              <input
                type="radio"
                name="format"
                value="Test"
                checked={format === 'Test'}
                onChange={handleFormatChange}
              />
              <span>Test (Unlimited)</span>
            </label>
            <label className="format-option">
              <input
                type="radio"
                name="format"
                value="Custom"
                checked={format === 'Custom'}
                onChange={handleFormatChange}
              />
              <span>Custom</span>
            </label>
          </div>

          {format === 'Custom' && (
            <div className="custom-overs-input">
              <label>
                Number of Overs:
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={customOvers}
                  onChange={(e) => setCustomOvers(e.target.value)}
                  placeholder="Enter overs"
                />
              </label>
            </div>
          )}

          <div className="setup-actions">
            <button onClick={onCancel} className="cancel-btn">Cancel</button>
            <button onClick={handleNext} className="next-btn">Next</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="setup-step">
          <h3>Teams & Players</h3>
          
          <div className="num-players-input">
            <label>
              Number of Players per Team:
              <select value={numPlayers} onChange={handleNumPlayersChange}>
                {[5, 6, 7, 8, 9, 10, 11].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="teams-container">
            <div className="team-input">
              <label>
                Team 1 Name:
                <input
                  type="text"
                  value={team1Name}
                  onChange={(e) => setTeam1Name(e.target.value)}
                  placeholder="e.g., India"
                />
              </label>
              <div className="players-list">
                <h4>Players:</h4>
                {team1Players.map((player, index) => (
                  <input
                    key={index}
                    type="text"
                    value={player}
                    onChange={(e) => handlePlayerChange(1, index, e.target.value)}
                    placeholder={`Player ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="team-input">
              <label>
                Team 2 Name:
                <input
                  type="text"
                  value={team2Name}
                  onChange={(e) => setTeam2Name(e.target.value)}
                  placeholder="e.g., Australia"
                />
              </label>
              <div className="players-list">
                <h4>Players:</h4>
                {team2Players.map((player, index) => (
                  <input
                    key={index}
                    type="text"
                    value={player}
                    onChange={(e) => handlePlayerChange(2, index, e.target.value)}
                    placeholder={`Player ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="setup-actions">
            <button onClick={() => setStep(1)} className="back-btn">Back</button>
            <button onClick={handleNext} className="next-btn">Next</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="setup-step">
          <h3>Toss & Match Details</h3>
          
          <div className="toss-section">
            <label>
              Toss Winner:
              <select value={tossWinner} onChange={(e) => setTossWinner(e.target.value)}>
                <option value="">Select team</option>
                <option value={team1Name || 'Team 1'}>{team1Name || 'Team 1'}</option>
                <option value={team2Name || 'Team 2'}>{team2Name || 'Team 2'}</option>
              </select>
            </label>

            {tossWinner && (
              <label>
                Decision:
                <select value={tossDecision} onChange={(e) => setTossDecision(e.target.value)}>
                  <option value="">Select decision</option>
                  <option value="bat">Bat</option>
                  <option value="bowl">Bowl</option>
                </select>
              </label>
            )}
          </div>

          <div className="match-details">
            <label>
              Venue:
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g., Wankhede Stadium"
                required
              />
            </label>
            <label>
              Date:
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>

          <div className="setup-actions">
            <button onClick={() => setStep(2)} className="back-btn">Back</button>
            <button onClick={handleNext} className="next-btn">Next</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="setup-step">
          <h3>Opening Players</h3>
          
          <div className="opening-players-section">
            <div className="batsmen-selection">
              <h4>Select Opening Batsmen ({tossDecision === 'bat' ? tossWinner : (tossWinner === team1Name ? team2Name : team1Name)})</h4>
              <label>
                Batsman 1:
                <select value={openingBatsman1} onChange={(e) => setOpeningBatsman1(e.target.value)}>
                  <option value="">Select batsman</option>
                  {getBattingTeamPlayers().map((player, idx) => (
                    <option key={idx} value={player} disabled={player === openingBatsman2}>
                      {player}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Batsman 2:
                <select value={openingBatsman2} onChange={(e) => setOpeningBatsman2(e.target.value)}>
                  <option value="">Select batsman</option>
                  {getBattingTeamPlayers().map((player, idx) => (
                    <option key={idx} value={player} disabled={player === openingBatsman1}>
                      {player}
                    </option>
                  ))}
                </select>
              </label>
              {openingBatsman1 && openingBatsman2 && (
                <label>
                  On Strike:
                  <select value={onStrike} onChange={(e) => setOnStrike(e.target.value)}>
                    <option value="">Select batsman</option>
                    <option value={openingBatsman1}>{openingBatsman1}</option>
                    <option value={openingBatsman2}>{openingBatsman2}</option>
                  </select>
                </label>
              )}
            </div>

            <div className="bowler-selection">
              <h4>Select Opening Bowler ({tossDecision === 'bat' ? (tossWinner === team1Name ? team2Name : team1Name) : tossWinner})</h4>
              <label>
                Opening Bowler:
                <select value={openingBowler} onChange={(e) => setOpeningBowler(e.target.value)}>
                  <option value="">Select bowler</option>
                  {getBowlingTeamPlayers().map((player, idx) => (
                    <option key={idx} value={player}>{player}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="setup-actions">
            <button onClick={() => setStep(3)} className="back-btn">Back</button>
            <button onClick={handleStart} className="start-btn">Start Match</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MatchSetup
