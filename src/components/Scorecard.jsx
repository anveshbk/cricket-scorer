import React from 'react'
import './Scorecard.css'

function Scorecard({ match, onNewMatch, onBackToScoring }) {
  const innings1 = match.innings[0]
  const innings2 = match.innings[1]

  const getPlayerStats = (innings, team) => {
    const players = {}
    const battingTeam = match.team1.name === innings.battingTeam ? match.team1 : match.team2

    // Initialize all players
    battingTeam.players.forEach(player => {
      players[player] = {
        name: player,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        howOut: null,
        bowler: null
      }
    })

    // Calculate stats from overs
    innings.overs.forEach(over => {
      over.balls.forEach(ball => {
        if (!ball.extras && players[ball.batsman]) {
          players[ball.batsman].runs += ball.runs
          players[ball.batsman].balls++
          if (ball.runs === 4) players[ball.batsman].fours++
          if (ball.runs === 6) players[ball.batsman].sixes++
          if (ball.isWicket) {
            players[ball.batsman].howOut = ball.wicketType
            players[ball.batsman].bowler = ball.bowler
          }
        }
      })
    })

    return Object.values(players).filter(p => p.balls > 0 || p.howOut)
  }

  const getBowlerStats = (innings) => {
    const bowlers = {}
    const bowlingTeam = match.team1.name === innings.bowlingTeam ? match.team1 : match.team2

    bowlingTeam.players.forEach(player => {
      bowlers[player] = {
        name: player,
        overs: 0,
        balls: 0,
        runs: 0,
        wickets: 0,
        maidens: 0
      }
    })

    innings.overs.forEach(over => {
      if (!bowlers[over.bowler]) return
      const bowler = bowlers[over.bowler]
      // Count only legal balls (excluding wide, no ball, bye, leg bye)
      const legalBalls = over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
      bowler.overs += Math.floor(legalBalls / 6)
      bowler.runs += over.runs
      bowler.wickets += over.wickets
      if (over.runs === 0 && legalBalls === 6) bowler.maidens++
    })

    return Object.values(bowlers).filter(b => b.overs > 0)
  }

  const innings1Batsmen = getPlayerStats(innings1, match.team1)
  const innings1Bowlers = getBowlerStats(innings1)
  const innings2Batsmen = innings2 ? getPlayerStats(innings2, match.team2) : []
  const innings2Bowlers = innings2 ? getBowlerStats(innings2) : []

  const totalExtras1 = Object.values(innings1.extras).reduce((a, b) => a + b, 0)
  const totalExtras2 = innings2 ? Object.values(innings2.extras).reduce((a, b) => a + b, 0) : 0

  return (
    <div className="scorecard">
      <div className="scorecard-header">
        <h2>{match.team1.name} vs {match.team2.name}</h2>
        <p>{match.format} • {match.venue} • {new Date(match.date).toLocaleDateString()}</p>
        {match.status === 'completed' && (
          <div className="match-result">
            {innings2 ? (
              innings1.totalRuns > innings2.totalRuns ? (
                <p className="result-text">{innings1.battingTeam} won by {innings1.totalRuns - innings2.totalRuns} runs</p>
              ) : innings2.totalRuns > innings1.totalRuns ? (
                <p className="result-text">{innings2.battingTeam} won by {10 - innings2.wickets} wickets</p>
              ) : (
                <p className="result-text">Match Tied</p>
              )
            ) : (
              <p className="result-text">Match in progress</p>
            )}
          </div>
        )}
      </div>

      <div className="scorecard-content">
        {/* First Innings */}
        <div className="innings-section">
          <h3>First Innings - {innings1.battingTeam}</h3>
          <div className="innings-summary">
            <div className="score-summary">
              <span className="runs">{innings1.totalRuns}</span>
              <span className="separator">/</span>
              <span className="wickets">{innings1.wickets}</span>
              <span className="overs">({Math.floor(innings1.overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</span>
            </div>
            <div className="extras-info">
              Extras: {totalExtras1} (w {innings1.extras.wides}, nb {innings1.extras.noBalls}, b {innings1.extras.byes}, lb {innings1.extras.legByes})
            </div>
          </div>

          <div className="stats-table">
            <h4>Batting</h4>
            <table>
              <thead>
                <tr>
                  <th>Batsman</th>
                  <th>R</th>
                  <th>B</th>
                  <th>4s</th>
                  <th>6s</th>
                  <th>SR</th>
                  <th>How Out</th>
                </tr>
              </thead>
              <tbody>
                {innings1Batsmen.map((player, idx) => (
                  <tr key={idx}>
                    <td>{player.name}</td>
                    <td>{player.runs}</td>
                    <td>{player.balls}</td>
                    <td>{player.fours}</td>
                    <td>{player.sixes}</td>
                    <td>{player.balls > 0 ? ((player.runs / player.balls) * 100).toFixed(1) : '0.0'}</td>
                    <td>{player.howOut ? `${player.howOut} b ${player.bowler}` : 'not out'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h4>Bowling</h4>
            <table>
              <thead>
                <tr>
                  <th>Bowler</th>
                  <th>Overs</th>
                  <th>M</th>
                  <th>R</th>
                  <th>W</th>
                  <th>Econ</th>
                </tr>
              </thead>
              <tbody>
                {innings1Bowlers.map((bowler, idx) => (
                  <tr key={idx}>
                    <td>{bowler.name}</td>
                    <td>{bowler.overs}</td>
                    <td>{bowler.maidens}</td>
                    <td>{bowler.runs}</td>
                    <td>{bowler.wickets}</td>
                    <td>{bowler.overs > 0 ? (bowler.runs / bowler.overs).toFixed(2) : '0.00'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Second Innings */}
        {innings2 && (
          <div className="innings-section">
            <h3>Second Innings - {innings2.battingTeam}</h3>
            <div className="innings-summary">
              <div className="score-summary">
                <span className="runs">{innings2.totalRuns}</span>
                <span className="separator">/</span>
                <span className="wickets">{innings2.wickets}</span>
                <span className="overs">({Math.floor(innings2.overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</span>
              </div>
              <div className="extras-info">
                Extras: {totalExtras2} (w {innings2.extras.wides}, nb {innings2.extras.noBalls}, b {innings2.extras.byes}, lb {innings2.extras.legByes})
              </div>
            </div>

            <div className="stats-table">
              <h4>Batting</h4>
              <table>
                <thead>
                  <tr>
                    <th>Batsman</th>
                    <th>R</th>
                    <th>B</th>
                    <th>4s</th>
                    <th>6s</th>
                    <th>SR</th>
                    <th>How Out</th>
                  </tr>
                </thead>
                <tbody>
                  {innings2Batsmen.map((player, idx) => (
                    <tr key={idx}>
                      <td>{player.name}</td>
                      <td>{player.runs}</td>
                      <td>{player.balls}</td>
                      <td>{player.fours}</td>
                      <td>{player.sixes}</td>
                      <td>{player.balls > 0 ? ((player.runs / player.balls) * 100).toFixed(1) : '0.0'}</td>
                      <td>{player.howOut ? `${player.howOut} b ${player.bowler}` : 'not out'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h4>Bowling</h4>
              <table>
                <thead>
                  <tr>
                    <th>Bowler</th>
                    <th>Overs</th>
                    <th>M</th>
                    <th>R</th>
                    <th>W</th>
                    <th>Econ</th>
                  </tr>
                </thead>
                <tbody>
                  {innings2Bowlers.map((bowler, idx) => (
                    <tr key={idx}>
                      <td>{bowler.name}</td>
                      <td>{bowler.overs}.{bowler.balls}</td>
                      <td>{bowler.maidens}</td>
                      <td>{bowler.runs}</td>
                      <td>{bowler.wickets}</td>
                      <td>{bowler.overs + bowler.balls / 6 > 0 ? (bowler.runs / (bowler.overs + bowler.balls / 6)).toFixed(2) : '0.00'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="scorecard-actions">
        {onBackToScoring && match.status !== 'completed' && (
          <button onClick={onBackToScoring} className="back-scoring-btn">Back to Scoring</button>
        )}
        {match.status === 'completed' && (
          <button onClick={() => {
            const history = JSON.parse(localStorage.getItem('matchHistory') || '[]')
            history.unshift(match)
            localStorage.setItem('matchHistory', JSON.stringify(history))
            alert('Match data saved successfully!')
          }} className="save-btn">Save Match Data</button>
        )}
        <button onClick={onNewMatch} className="new-match-btn">New Match</button>
      </div>
    </div>
  )
}

export default Scorecard

