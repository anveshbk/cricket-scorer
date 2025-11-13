import React, { useState, useEffect } from 'react'
import './LiveScoring.css'

function LiveScoring({ match, onMatchUpdate, onMatchComplete, onViewScorecard }) {
  const [currentInnings, setCurrentInnings] = useState(match.innings[match.innings.length - 1])
  const [showExtraRunsPrompt, setShowExtraRunsPrompt] = useState(false)
  const [pendingExtra, setPendingExtra] = useState(null)
  const [showBowlerSelect, setShowBowlerSelect] = useState(false)
  const [showInningsComplete, setShowInningsComplete] = useState(false)
  const [showSecondInningsSetup, setShowSecondInningsSetup] = useState(false)
  const [secondInningsBatsman1, setSecondInningsBatsman1] = useState('')
  const [secondInningsBatsman2, setSecondInningsBatsman2] = useState('')
  const [secondInningsOnStrike, setSecondInningsOnStrike] = useState('')
  const [secondInningsBowler, setSecondInningsBowler] = useState('')
  const [showBatsmanSelect, setShowBatsmanSelect] = useState(false)
  const [pendingWicket, setPendingWicket] = useState(null)
  const [pendingBatsmanIndex, setPendingBatsmanIndex] = useState(null)
  const [showSuperOverSetup, setShowSuperOverSetup] = useState(false)
  const [superOverBatsman1, setSuperOverBatsman1] = useState('')
  const [superOverBatsman2, setSuperOverBatsman2] = useState('')
  const [superOverOnStrike, setSuperOverOnStrike] = useState('')
  const [superOverBowler, setSuperOverBowler] = useState('')
  const [isSuperOver, setIsSuperOver] = useState(false)

  useEffect(() => {
    const latestInnings = match.innings[match.innings.length - 1]
    if (latestInnings) {
      setCurrentInnings(latestInnings)
      // Check if innings just completed
      if (latestInnings.status === 'completed' && match.innings.length === 1) {
        setShowInningsComplete(true)
      } else if (match.innings.length === 2 && !isSuperOver) {
        setShowInningsComplete(false)
        setShowSecondInningsSetup(false)
        setShowBowlerSelect(false) // Reset bowler select when second innings starts
        // Check if match is tied and needs super over
        const firstInnings = match.innings[0]
        if (latestInnings.status === 'completed' && latestInnings.totalRuns === firstInnings.totalRuns) {
          setShowSuperOverSetup(true)
        }
      } else if (match.innings.length > 2) {
        // Super over in progress
        setIsSuperOver(true)
      }
    }
  }, [match.innings.length, isSuperOver])

  const getCurrentOver = () => {
    if (!currentInnings.overs.length) return null
    const lastOver = currentInnings.overs[currentInnings.overs.length - 1]
    const legalBalls = lastOver.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
    if (legalBalls < 6) {
      return lastOver
    }
    return null
  }

  const getCurrentBatsmen = () => {
    return currentInnings.currentBatsmen || []
  }

  const getCurrentBowler = () => {
    return currentInnings.currentBowler || { name: '', overs: 0, balls: 0, runs: 0, wickets: 0, maidens: 0, ballWiseRuns: [] }
  }

  const handleExtraRuns = (extraType) => {
    if (extraType === 'bye' || extraType === 'legBye') {
      setPendingExtra({ type: extraType, runs: 0 })
      setShowExtraRunsPrompt(true)
    } else {
      setPendingExtra({ type: extraType, runs: 1 })
      setShowExtraRunsPrompt(true)
    }
  }

  const handleExtraRunsSelected = (runs) => {
    if (pendingExtra) {
      addBall(0, false, null, { type: pendingExtra.type, runs: pendingExtra.runs + runs })
      setShowExtraRunsPrompt(false)
      setPendingExtra(null)
    }
  }

  const addBall = (runs, isWicket = false, wicketType = null, extras = null) => {
    const batsmen = [...getCurrentBatsmen()]
    const bowler = { ...getCurrentBowler() }
    let currentOver = getCurrentOver()

    // Create new over if needed
    if (!currentOver) {
      const overNumber = currentInnings.overs.length + 1
      currentOver = {
        overNumber,
        balls: [],
        runs: 0,
        wickets: 0,
        bowler: bowler.name
      }
    }

    const onStrikeBatsman = batsmen.find(b => b.onStrike) || batsmen[0]
    const isLegalBall = !extras || (extras.type !== 'wide' && extras.type !== 'noBall')

    if (extras && (extras.type === 'wide' || extras.type === 'noBall')) {
      // Wide/No-ball: Add to extras, not a legal ball, no strike rotation
      const ball = {
        ballNumber: currentOver.balls.length + 1,
        runs: extras.runs,
        isWicket: false,
        wicketType: null,
        batsman: onStrikeBatsman.name,
        bowler: bowler.name,
        extras: { type: extras.type, runs: extras.runs }
      }
      currentOver.balls.push(ball)
      currentOver.runs += extras.runs
      currentInnings.totalRuns += extras.runs
      // Count no ball as only 1, regardless of runs scored
      if (extras.type === 'wide') {
        currentInnings.extras.wides += extras.runs
      } else {
        currentInnings.extras.noBalls += 1 // Only count 1 no ball, runs are separate
      }
      bowler.runs += extras.runs
      if (!bowler.ballWiseRuns) bowler.ballWiseRuns = []
      // Display code for ball-wise runs
      if (extras.runs === 1) {
        bowler.ballWiseRuns.push(extras.type === 'wide' ? 'W' : 'NB')
      } else {
        bowler.ballWiseRuns.push(`${extras.type === 'wide' ? 'W' : 'NB'}+${extras.runs - 1}`)
      }
      // NO strike rotation for wide/no-ball
    } else if (extras) {
      // Bye/Leg-bye: NOT a legal ball, can rotate strike
      const ball = {
        ballNumber: currentOver.balls.length + 1,
        runs: extras.runs,
        isWicket: false,
        wicketType: null,
        batsman: onStrikeBatsman.name,
        bowler: bowler.name,
        extras: { type: extras.type, runs: extras.runs }
      }
      currentOver.balls.push(ball)
      currentOver.runs += extras.runs
      currentInnings.totalRuns += extras.runs
      currentInnings.extras[extras.type === 'bye' ? 'byes' : 'legByes'] += extras.runs
      bowler.runs += extras.runs
      // Bye/Leg-bye don't count as legal balls - don't increment bowler.balls or batsman.balls
      if (!bowler.ballWiseRuns) bowler.ballWiseRuns = []
      // Display code for ball-wise runs
      if (extras.runs === 1) {
        bowler.ballWiseRuns.push(extras.type === 'bye' ? 'B' : 'LB')
      } else {
        bowler.ballWiseRuns.push(`${extras.type === 'bye' ? 'B' : 'LB'}+${extras.runs}`)
      }
      
      // Rotate strike on odd runs
      if (extras.runs % 2 === 1) {
        batsmen.forEach(b => b.onStrike = !b.onStrike)
      }
    } else {
      // Regular ball
      const ball = {
        ballNumber: currentOver.balls.length + 1,
        runs,
        isWicket,
        wicketType,
        batsman: onStrikeBatsman.name,
        bowler: bowler.name,
        extras: null
      }
      currentOver.balls.push(ball)
      currentOver.runs += runs
      currentInnings.totalRuns += runs
      onStrikeBatsman.runs += runs
      onStrikeBatsman.balls++
      bowler.runs += runs
      bowler.balls++
      if (!bowler.ballWiseRuns) bowler.ballWiseRuns = []
      bowler.ballWiseRuns.push(runs)

      if (runs === 4) onStrikeBatsman.fours++
      if (runs === 6) onStrikeBatsman.sixes++

      // Rotate strike on odd runs (1, 3, 5)
      if (runs % 2 === 1) {
        batsmen.forEach(b => b.onStrike = !b.onStrike)
      }

      // Handle wicket
      if (isWicket) {
        currentOver.wickets++
        currentInnings.wickets++
        bowler.wickets++

        const battingTeam = match.team1.name === currentInnings.battingTeam ? match.team1 : match.team2
        const outBatsmanIndex = batsmen.findIndex(b => b.name === onStrikeBatsman.name)
        const maxWickets = isSuperOver ? 2 : (battingTeam.players.length - 1)
        
        if (currentInnings.wickets < maxWickets) {
          // Update over and innings first
          const overIndex = currentInnings.overs.findIndex(o => o.overNumber === currentOver.overNumber)
          if (overIndex >= 0) {
            currentInnings.overs[overIndex] = currentOver
          } else {
            currentInnings.overs.push(currentOver)
          }
          currentInnings.currentBatsmen = batsmen
          currentInnings.currentBowler = bowler
          
          // Save match state
          const updatedMatch = { ...match, innings: [...match.innings] }
          onMatchUpdate(updatedMatch)
          
          // Show batsman selection modal
          setPendingWicket({ outBatsmanIndex, wicketType })
          setPendingBatsmanIndex(outBatsmanIndex)
          setShowBatsmanSelect(true)
          return
        } else {
          batsmen.splice(outBatsmanIndex, 1)
          if (batsmen.length === 0) {
            currentInnings.status = 'completed'
          }
        }
      }
    }

    // Update over in innings
    const overIndex = currentInnings.overs.findIndex(o => o.overNumber === currentOver.overNumber)
    if (overIndex >= 0) {
      currentInnings.overs[overIndex] = currentOver
    } else {
      currentInnings.overs.push(currentOver)
    }

    // Check if over is complete (6 legal balls - excluding wide, no ball, bye, leg bye)
    const legalBallsInOver = currentOver.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
    if (legalBallsInOver === 6 && isLegalBall) {
      // Over complete - switch strike and prompt for new bowler
      batsmen.forEach(b => b.onStrike = !b.onStrike)
      bowler.overs++
      if (currentOver.runs === 0) {
        bowler.maidens++
      }
      setShowBowlerSelect(true)
    }
    // Note: Bowler overs are updated when over completes (6 legal balls)
    // Bowler.balls is not used for over calculation, only legalBallsInOver matters

    // Update innings
    currentInnings.currentBatsmen = batsmen
    currentInnings.currentBowler = bowler

    // Check if innings is complete
    const legalBallsCount = currentInnings.overs.reduce((sum, over) => {
      return sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
    }, 0)
    const completedOvers = Math.floor(legalBallsCount / 6)
    const maxWickets = isSuperOver ? 2 : (match.team1.name === currentInnings.battingTeam ? match.team1.players.length - 1 : match.team2.players.length - 1)
    const maxOversForInnings = isSuperOver ? 1 : currentInnings.maxOvers
    
    const isInningsComplete = currentInnings.wickets >= maxWickets || 
                              (completedOvers >= maxOversForInnings && legalBallsCount % 6 === 0)

    if (isInningsComplete && currentInnings.status !== 'completed') {
      currentInnings.status = 'completed'
      if (match.innings.length === 1) {
        setShowInningsComplete(true)
      } else if (isSuperOver && match.innings.length === 3) {
        // First super over complete, start second super over
        setShowSuperOverSetup(true)
        const updatedMatch = { ...match, innings: [...match.innings] }
        onMatchUpdate(updatedMatch)
        return
      } else if (isSuperOver && match.innings.length === 4) {
        // Both super overs complete - determine winner
        match.status = 'completed'
        const updatedMatch = { ...match, innings: [...match.innings] }
        onMatchUpdate(updatedMatch)
        onMatchComplete()
        return
      } else {
        // Check if tied - need super over
        const firstInnings = match.innings[0]
        if (currentInnings.totalRuns === firstInnings.totalRuns) {
          setShowSuperOverSetup(true)
          const updatedMatch = { ...match, innings: [...match.innings] }
          onMatchUpdate(updatedMatch)
          return
        } else {
          // Match complete
          match.status = 'completed'
          onMatchComplete()
          return
        }
      }
    }

    const updatedMatch = { ...match, innings: [...match.innings] }
    onMatchUpdate(updatedMatch)
  }

  const handleBatsmanSelect = (batsmanName) => {
    if (!pendingWicket) return
    
    const batsmen = [...getCurrentBatsmen()]
    const battingTeam = match.team1.name === currentInnings.battingTeam ? match.team1 : match.team2
    
    batsmen[pendingWicket.outBatsmanIndex] = {
      name: batsmanName,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      onStrike: true
    }
    
    currentInnings.currentBatsmen = batsmen
    const updatedMatch = { ...match, innings: [...match.innings] }
    onMatchUpdate(updatedMatch)
    setShowBatsmanSelect(false)
    setPendingWicket(null)
    setPendingBatsmanIndex(null)
  }

  const handleBowlerSelect = (bowlerName) => {
    const bowlingTeam = match.team1.name === currentInnings.bowlingTeam ? match.team1 : match.team2
    const newBowler = {
      name: bowlerName,
      overs: 0,
      balls: 0,
      runs: 0,
      wickets: 0,
      maidens: 0,
      ballWiseRuns: []
    }
    currentInnings.currentBowler = newBowler
    const updatedMatch = { ...match, innings: [...match.innings] }
    onMatchUpdate(updatedMatch)
    setShowBowlerSelect(false)
  }

  const handleStartSuperOver = () => {
    const firstInnings = match.innings[0]
    const secondInnings = match.innings[1]
    const isFirstSuperOver = match.innings.length === 2
    
    // Second innings batting team bats first in super over
    const superOverBattingTeam = isFirstSuperOver ? 
      (match.team1.name === secondInnings.battingTeam ? match.team1 : match.team2) :
      (match.team1.name === match.innings[2].bowlingTeam ? match.team1 : match.team2)
    const superOverBowlingTeam = isFirstSuperOver ?
      (match.team1.name === secondInnings.bowlingTeam ? match.team1 : match.team2) :
      (match.team1.name === match.innings[2].battingTeam ? match.team1 : match.team2)

    if (!superOverBatsman1 || !superOverBatsman2 || !superOverOnStrike || !superOverBowler) {
      alert('Please select all players for Super Over')
      return
    }

    const superOverInnings = {
      id: isFirstSuperOver ? '3' : '4',
      battingTeam: superOverBattingTeam.name,
      bowlingTeam: superOverBowlingTeam.name,
      overs: [],
      totalRuns: 0,
      wickets: 0,
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
      currentBatsmen: [
        {
          name: superOverBatsman1,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          onStrike: superOverOnStrike === superOverBatsman1
        },
        {
          name: superOverBatsman2,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          onStrike: superOverOnStrike === superOverBatsman2
        }
      ],
      currentBowler: {
        name: superOverBowler,
        overs: 0,
        balls: 0,
        runs: 0,
        wickets: 0,
        maidens: 0,
        ballWiseRuns: []
      },
      status: 'in-progress',
      maxOvers: 1, // Super over is 1 over
      isSuperOver: true
    }
    const updatedMatch = { 
      ...match, 
      innings: [...match.innings, superOverInnings]
    }
    setCurrentInnings(superOverInnings)
    setShowSuperOverSetup(false)
    setIsSuperOver(true)
    setSuperOverBatsman1('')
    setSuperOverBatsman2('')
    setSuperOverOnStrike('')
    setSuperOverBowler('')
    onMatchUpdate(updatedMatch)
  }

  const handleStartSecondInnings = () => {
    const battingTeam = match.team1.name === currentInnings.bowlingTeam ? match.team1 : match.team2
    const bowlingTeam = match.team1.name === currentInnings.battingTeam ? match.team1 : match.team2

    if (!secondInningsBatsman1 || !secondInningsBatsman2 || !secondInningsOnStrike || !secondInningsBowler) {
      alert('Please select all opening players')
      return
    }

    const newInnings = {
      id: '2',
      battingTeam: battingTeam.name,
      bowlingTeam: bowlingTeam.name,
      overs: [],
      totalRuns: 0,
      wickets: 0,
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
      currentBatsmen: [
        {
          name: secondInningsBatsman1,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          onStrike: secondInningsOnStrike === secondInningsBatsman1
        },
        {
          name: secondInningsBatsman2,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          onStrike: secondInningsOnStrike === secondInningsBatsman2
        }
      ],
      currentBowler: {
        name: secondInningsBowler,
        overs: 0,
        balls: 0,
        runs: 0,
        wickets: 0,
        maidens: 0,
        ballWiseRuns: []
      },
      status: 'in-progress',
      maxOvers: currentInnings.maxOvers
    }
    const updatedMatch = { 
      ...match, 
      innings: [...match.innings, newInnings]
    }
    setCurrentInnings(newInnings)
    setShowSecondInningsSetup(false)
    setShowInningsComplete(false)
    onMatchUpdate(updatedMatch)
  }

  const handleUndo = () => {
    if (!currentInnings.overs.length) return
    
    const lastOver = currentInnings.overs[currentInnings.overs.length - 1]
    if (lastOver.balls.length === 0) {
      currentInnings.overs.pop()
      const updatedMatch = { ...match, innings: [...match.innings] }
      onMatchUpdate(updatedMatch)
      return
    }
    
    const lastBall = lastOver.balls.pop()
    
    // Undo runs
    currentInnings.totalRuns -= lastBall.runs
    currentOver.runs -= lastBall.runs
    
    // Undo wicket
    if (lastBall.isWicket) {
      currentInnings.wickets--
      currentOver.wickets--
      bowler.wickets--
    }
    
    // Undo extras
    if (lastBall.extras) {
      const extraType = lastBall.extras.type
      if (extraType === 'wide') {
        currentInnings.extras.wides -= lastBall.extras.runs
      } else if (extraType === 'noBall') {
        currentInnings.extras.noBalls -= 1 // Only 1 no ball was counted
      } else if (extraType === 'bye') {
        currentInnings.extras.byes -= lastBall.extras.runs
      } else if (extraType === 'legBye') {
        currentInnings.extras.legByes -= lastBall.extras.runs
      }
    }
    
    // Undo batsman stats
    if (lastBall.batsman) {
      const batsman = batsmen.find(b => b.name === lastBall.batsman)
      if (batsman) {
        if (!lastBall.extras || (lastBall.extras.type !== 'bye' && lastBall.extras.type !== 'legBye')) {
          // Regular ball or wide/no-ball - undo batsman stats
          if (!lastBall.extras || (lastBall.extras.type !== 'wide' && lastBall.extras.type !== 'noBall')) {
            batsman.runs -= lastBall.runs
            batsman.balls--
            if (lastBall.runs === 4) batsman.fours--
            if (lastBall.runs === 6) batsman.sixes--
          }
        } else {
          // Bye/Leg-bye - only undo runs if they were scored
          batsman.runs -= lastBall.runs
        }
        
        // Undo strike rotation if needed
        if (!lastBall.extras || (lastBall.extras.type !== 'wide' && lastBall.extras.type !== 'noBall')) {
          // Rotate strike back if odd runs
          if (lastBall.runs % 2 === 1) {
            batsmen.forEach(b => b.onStrike = !b.onStrike)
          }
        }
      }
    }
    
    // Undo bowler stats
    if (lastBall.bowler && bowler.name === lastBall.bowler) {
      bowler.runs -= lastBall.runs
      if (!lastBall.extras || (lastBall.extras.type !== 'bye' && lastBall.extras.type !== 'legBye')) {
        // Regular ball or wide/no-ball - undo bowler balls
        if (lastBall.extras && (lastBall.extras.type === 'wide' || lastBall.extras.type === 'noBall')) {
          // Wide/No-ball don't count as legal balls, but we still need to undo ballWiseRuns
        } else {
          bowler.balls--
        }
      }
      
      // Undo ball-wise runs
      if (bowler.ballWiseRuns && bowler.ballWiseRuns.length > 0) {
        bowler.ballWiseRuns.pop()
      }
      
      // Check if over was complete and undo over completion
      const legalBallsBeforeUndo = lastOver.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
      if (legalBallsBeforeUndo === 5 && !lastBall.extras) {
        // Over was complete, undo it
        bowler.overs--
        if (currentOver.runs === 0) {
          bowler.maidens--
        }
        // Rotate strike back
        batsmen.forEach(b => b.onStrike = !b.onStrike)
      }
    }
    
    // Remove over if empty
    if (lastOver.balls.length === 0) {
      currentInnings.overs.pop()
    } else {
      // Update the over in innings
      const overIndex = currentInnings.overs.findIndex(o => o.overNumber === lastOver.overNumber)
      if (overIndex >= 0) {
        currentInnings.overs[overIndex] = lastOver
      }
    }
    
    // Update innings
    currentInnings.currentBatsmen = batsmen
    currentInnings.currentBowler = bowler
    
    const updatedMatch = { ...match, innings: [...match.innings] }
    onMatchUpdate(updatedMatch)
  }

  const batsmen = getCurrentBatsmen()
  const bowler = getCurrentBowler()
  const currentOver = getCurrentOver()
  
    // Calculate overs correctly (6 legal balls = 1 over - excluding wide, no ball, bye, leg bye)
    const legalBallsCount = currentInnings.overs.reduce((sum, over) => {
      return sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length
    }, 0)
  const completedOvers = Math.floor(legalBallsCount / 6)
  const ballsInCurrentOver = currentOver ? currentOver.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length : 0
  const oversDisplay = isSuperOver ? `${ballsInCurrentOver}/6` : `${completedOvers}.${ballsInCurrentOver}`
  const runRate = legalBallsCount > 0 ? (currentInnings.totalRuns / (legalBallsCount / 6)).toFixed(2) : '0.00'

  // Define teams and first innings - need to do this before conditional returns
  const firstInnings = match.innings[0]
  
  // Calculate target and required runs for second innings or super over
  let target = null
  let requiredRuns = null
  let remainingBalls = null
  let requiredRunRate = null
  
  if (isSuperOver && match.innings.length === 3) {
    // Second super over - target is first super over + 1
    target = match.innings[2].totalRuns + 1
    requiredRuns = Math.max(0, target - currentInnings.totalRuns)
    remainingBalls = 6 - ballsInCurrentOver
    requiredRunRate = remainingBalls > 0 ? (requiredRuns / (remainingBalls / 6)).toFixed(2) : null
  } else if (!isSuperOver) {
    // Normal second innings
    target = firstInnings && firstInnings.status === 'completed' ? firstInnings.totalRuns + 1 : null
    requiredRuns = target ? Math.max(0, target - currentInnings.totalRuns) : null
    remainingBalls = target ? (currentInnings.maxOvers * 6) - legalBallsCount : null
    requiredRunRate = requiredRuns && remainingBalls > 0 ? (requiredRuns / (remainingBalls / 6)).toFixed(2) : null
  }
  const bowlingTeam = match.team1.name === currentInnings.bowlingTeam ? match.team1 : match.team2
  const battingTeam = match.team1.name === currentInnings.battingTeam ? match.team1 : match.team2
  // For second innings setup, teams are swapped
  const secondInningsBattingTeam = match.team1.name === currentInnings.bowlingTeam ? match.team1 : match.team2
  const secondInningsBowlingTeam = match.team1.name === currentInnings.battingTeam ? match.team1 : match.team2

  // Check if target is reached during second innings or super over (before innings completes)
  if (target && currentInnings.totalRuns >= target && currentInnings.status !== 'completed') {
    currentInnings.status = 'completed'
    if (isSuperOver && match.innings.length === 4) {
      // Both super overs complete
      match.status = 'completed'
    } else if (!isSuperOver) {
      // Normal match - target reached
      match.status = 'completed'
    }
    const updatedMatch = { ...match, innings: [...match.innings] }
    onMatchUpdate(updatedMatch)
  }

  // Check if match is complete (including super over)
  if (match.innings.length === 4 && currentInnings.status === 'completed') {
    // Super over completed - determine winner
    const superOver1 = match.innings[2]
    const superOver2 = match.innings[3]
    let winner, winBy
    
    if (superOver2.totalRuns > superOver1.totalRuns) {
      // Second super over team wins
      winner = superOver2.battingTeam
      winBy = `${superOver2.battingTeam} won Super Over by ${superOver2.totalRuns - superOver1.totalRuns} runs`
    } else if (superOver1.totalRuns > superOver2.totalRuns) {
      // First super over team wins
      winner = superOver1.battingTeam
      winBy = `${superOver1.battingTeam} won Super Over by ${superOver1.totalRuns - superOver2.totalRuns} runs`
    } else {
      // Super over also tied - decide by wickets
      if (superOver2.wickets < superOver1.wickets) {
        winner = superOver2.battingTeam
        winBy = `${superOver2.battingTeam} won Super Over by fewer wickets (${superOver2.wickets} vs ${superOver1.wickets})`
      } else if (superOver1.wickets < superOver2.wickets) {
        winner = superOver1.battingTeam
        winBy = `${superOver1.battingTeam} won Super Over by fewer wickets (${superOver1.wickets} vs ${superOver2.wickets})`
      } else {
        winner = 'Match Tied'
        winBy = 'Super Over also tied - Match Drawn'
      }
    }
    
    return (
      <div className="live-scoring">
        <div className="match-complete-screen">
          <h2>Match Complete!</h2>
          <div className="match-result">
            <p className="winner">{winner === 'Match Tied' ? 'Match Tied!' : `${winner} Wins!`}</p>
            <p className="win-by">{winBy}</p>
          </div>
          <div className="final-scores">
            <div className="final-score">
              <h3>{firstInnings.battingTeam}</h3>
              <p>{firstInnings.totalRuns}/{firstInnings.wickets} ({Math.floor(firstInnings.overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</p>
              {superOver1 && <p className="super-over-score">Super Over: {superOver1.totalRuns}/{superOver1.wickets}</p>}
            </div>
            <div className="final-score">
              <h3>{currentInnings.battingTeam}</h3>
              <p>{match.innings[1].totalRuns}/{match.innings[1].wickets} ({Math.floor(match.innings[1].overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</p>
              {superOver2 && <p className="super-over-score">Super Over: {superOver2.totalRuns}/{superOver2.wickets}</p>}
            </div>
          </div>
          <div className="match-complete-actions">
            <button onClick={onMatchComplete} className="complete-btn">View Full Scorecard</button>
            <button onClick={() => {
              onMatchComplete()
              onViewScorecard()
            }} className="save-btn">Save Match Data</button>
          </div>
        </div>
      </div>
    )
  }

  // Check if match is complete (normal match without super over)
  if (match.innings.length === 2 && currentInnings.status === 'completed' && !isSuperOver) {
    const targetReached = currentInnings.totalRuns >= target
    let winner, winBy
    
    if (targetReached) {
      // Target reached - second innings team wins
      winner = currentInnings.battingTeam
      winBy = `${currentInnings.battingTeam} won by ${10 - currentInnings.wickets} wickets`
    } else {
      // Target not reached - first innings team wins
      winner = firstInnings.battingTeam
      winBy = `${firstInnings.battingTeam} won by ${target - currentInnings.totalRuns - 1} runs`
    }
    
    return (
      <div className="live-scoring">
        <div className="match-complete-screen">
          <h2>Match Complete!</h2>
          <div className="match-result">
            <p className="winner">{winner === 'Match Tied' ? 'Match Tied!' : `${winner} Wins!`}</p>
            <p className="win-by">{winBy}</p>
          </div>
          <div className="final-scores">
            <div className="final-score">
              <h3>{firstInnings.battingTeam}</h3>
              <p>{firstInnings.totalRuns}/{firstInnings.wickets} ({Math.floor(firstInnings.overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</p>
            </div>
            <div className="final-score">
              <h3>{currentInnings.battingTeam}</h3>
              <p>{currentInnings.totalRuns}/{currentInnings.wickets} ({Math.floor(legalBallsCount / 6)} overs)</p>
            </div>
          </div>
          <div className="match-complete-actions">
            <button onClick={onMatchComplete} className="complete-btn">View Full Scorecard</button>
            <button onClick={() => {
              onMatchComplete()
              onViewScorecard()
            }} className="save-btn">Save Match Data</button>
          </div>
        </div>
      </div>
    )
  }

  if (showInningsComplete) {
    return (
      <div className="live-scoring">
        <div className="innings-complete-screen">
          <h2>First Innings Complete!</h2>
          <div className="innings-summary">
            <h3>{firstInnings.battingTeam}</h3>
            <p className="score">{firstInnings.totalRuns}/{firstInnings.wickets}</p>
            <p className="overs">({Math.floor(firstInnings.overs.reduce((sum, over) => sum + over.balls.filter(b => !b.extras || (b.extras.type !== 'wide' && b.extras.type !== 'noBall' && b.extras.type !== 'bye' && b.extras.type !== 'legBye')).length, 0) / 6)} overs)</p>
            <p className="target">Target: {firstInnings.totalRuns + 1} runs</p>
          </div>
          <button onClick={() => {
            setShowSecondInningsSetup(true)
            setShowInningsComplete(false)
          }} className="start-second-btn">Start Second Innings</button>
        </div>
      </div>
    )
  }

  if (showSuperOverSetup) {
    const firstInnings = match.innings[0]
    const secondInnings = match.innings[1]
    const isFirstSuperOver = match.innings.length === 2
    
    // Second innings batting team bats first in super over
    const superOverBattingTeam = isFirstSuperOver ? 
      (match.team1.name === secondInnings.battingTeam ? match.team1 : match.team2) :
      (match.team1.name === match.innings[2].bowlingTeam ? match.team1 : match.team2)
    const superOverBowlingTeam = isFirstSuperOver ?
      (match.team1.name === secondInnings.bowlingTeam ? match.team1 : match.team2) :
      (match.team1.name === match.innings[2].battingTeam ? match.team1 : match.team2)

    return (
      <div className="live-scoring">
        <div className="second-innings-setup">
          <h2>Super Over - Select Players</h2>
          <div className="super-over-info">
            <p><strong>Match Tied!</strong> Both teams scored {firstInnings.totalRuns} runs.</p>
            <p>Super Over: {isFirstSuperOver ? `${superOverBattingTeam.name} bats first` : `${superOverBattingTeam.name} bats second`}</p>
            <p className="super-over-rules">Rules: 1 over (6 balls), 2 wickets maximum per side</p>
          </div>
          <div className="setup-players">
            <div className="batsmen-setup">
              <h3>Batsmen ({superOverBattingTeam.name})</h3>
              <label>
                Batsman 1:
                <select value={superOverBatsman1} onChange={(e) => setSuperOverBatsman1(e.target.value)}>
                  <option value="">Select</option>
                  {superOverBattingTeam.players.map((p, idx) => (
                    <option key={idx} value={p} disabled={p === superOverBatsman2}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Batsman 2:
                <select value={superOverBatsman2} onChange={(e) => setSuperOverBatsman2(e.target.value)}>
                  <option value="">Select</option>
                  {superOverBattingTeam.players.map((p, idx) => (
                    <option key={idx} value={p} disabled={p === superOverBatsman1}>{p}</option>
                  ))}
                </select>
              </label>
              {superOverBatsman1 && superOverBatsman2 && (
                <label>
                  On Strike:
                  <select value={superOverOnStrike} onChange={(e) => setSuperOverOnStrike(e.target.value)}>
                    <option value="">Select</option>
                    <option value={superOverBatsman1}>{superOverBatsman1}</option>
                    <option value={superOverBatsman2}>{superOverBatsman2}</option>
                  </select>
                </label>
              )}
            </div>
            <div className="bowler-setup">
              <h3>Bowler ({superOverBowlingTeam.name})</h3>
              <label>
                Bowler:
                <select value={superOverBowler} onChange={(e) => setSuperOverBowler(e.target.value)}>
                  <option value="">Select</option>
                  {superOverBowlingTeam.players.map((p, idx) => (
                    <option key={idx} value={p}>{p}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <button onClick={handleStartSuperOver} className="start-btn">Start Super Over</button>
        </div>
      </div>
    )
  }

  if (showSecondInningsSetup) {
    return (
      <div className="live-scoring">
        <div className="second-innings-setup">
          <h2>Second Innings - Select Opening Players</h2>
          <div className="setup-players">
            <div className="batsmen-setup">
              <h3>Opening Batsmen ({secondInningsBattingTeam.name})</h3>
              <label>
                Batsman 1:
                <select value={secondInningsBatsman1} onChange={(e) => setSecondInningsBatsman1(e.target.value)}>
                  <option value="">Select</option>
                  {secondInningsBattingTeam.players.map((p, idx) => (
                    <option key={idx} value={p} disabled={p === secondInningsBatsman2}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Batsman 2:
                <select value={secondInningsBatsman2} onChange={(e) => setSecondInningsBatsman2(e.target.value)}>
                  <option value="">Select</option>
                  {secondInningsBattingTeam.players.map((p, idx) => (
                    <option key={idx} value={p} disabled={p === secondInningsBatsman1}>{p}</option>
                  ))}
                </select>
              </label>
              {secondInningsBatsman1 && secondInningsBatsman2 && (
                <label>
                  On Strike:
                  <select value={secondInningsOnStrike} onChange={(e) => setSecondInningsOnStrike(e.target.value)}>
                    <option value="">Select</option>
                    <option value={secondInningsBatsman1}>{secondInningsBatsman1}</option>
                    <option value={secondInningsBatsman2}>{secondInningsBatsman2}</option>
                  </select>
                </label>
              )}
            </div>
            <div className="bowler-setup">
              <h3>Opening Bowler ({secondInningsBowlingTeam.name})</h3>
              <label>
                Bowler:
                <select value={secondInningsBowler} onChange={(e) => setSecondInningsBowler(e.target.value)}>
                  <option value="">Select</option>
                  {secondInningsBowlingTeam.players.map((p, idx) => (
                    <option key={idx} value={p}>{p}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <button onClick={handleStartSecondInnings} className="start-btn">Start Second Innings</button>
        </div>
      </div>
    )
  }

  return (
    <div className="live-scoring">
      <div className="score-header">
        <div className="match-info">
          <h2>{match.team1.name} vs {match.team2.name}</h2>
          <p>{match.format} • {match.venue} • {new Date(match.date).toLocaleDateString()}</p>
          {isSuperOver && (
            <p className="super-over-badge">⚡ SUPER OVER ⚡</p>
          )}
          {target && !isSuperOver && (
            <p className="target-info">Target: {target} runs | Required: {requiredRuns} runs in {remainingBalls} balls</p>
          )}
          {isSuperOver && match.innings.length === 3 && (
            <p className="target-info">Super Over Target: {match.innings[2].totalRuns + 1} runs</p>
          )}
        </div>
        <div className="current-score">
          <div className="score-display">
            <span className="runs">{currentInnings.totalRuns}</span>
            <span className="separator">/</span>
            <span className="wickets">{currentInnings.wickets}</span>
          </div>
          <div className="overs-info">
            {isSuperOver ? (
              <>
                <span>Balls: {oversDisplay}</span>
                {requiredRuns !== null && <span>Required: {requiredRuns} runs in {remainingBalls} balls</span>}
              </>
            ) : (
              <>
                <span>Overs: {oversDisplay} / {currentInnings.maxOvers === 1000 ? '∞' : currentInnings.maxOvers}</span>
                <span>Run Rate: {runRate}</span>
                {requiredRunRate && <span>Req. RR: {requiredRunRate}</span>}
              </>
            )}
          </div>
        </div>
      </div>

      {showExtraRunsPrompt && (
        <div className="extra-runs-modal">
          <div className="modal-content">
            <h3>Extra Runs ({pendingExtra?.type})</h3>
            <p>Select runs scored between wickets:</p>
            <div className="extra-runs-buttons">
              {[0, 1, 2, 3, 4, 5, 6].map(runs => (
                <button key={runs} onClick={() => handleExtraRunsSelected(runs)} className="extra-run-btn">
                  {runs}
                </button>
              ))}
            </div>
            <button onClick={() => { setShowExtraRunsPrompt(false); setPendingExtra(null) }} className="cancel-extra-btn">Cancel</button>
          </div>
        </div>
      )}

      {showBatsmanSelect && (() => {
        // Get all batsmen who have already batted (appeared in any ball)
        const battedBatsmen = new Set()
        currentInnings.overs.forEach(over => {
          over.balls.forEach(ball => {
            if (ball.batsman) {
              battedBatsmen.add(ball.batsman)
            }
          })
        })
        // Also include current batsmen
        batsmen.forEach(b => battedBatsmen.add(b.name))
        
        return (
          <div className="bowler-select-modal">
            <div className="modal-content">
              <h3>Select Next Batsman</h3>
              <div className="bowler-list">
                {battingTeam.players.map((player, idx) => {
                  const hasBatted = battedBatsmen.has(player)
                  return (
                    <button
                      key={idx}
                      onClick={() => handleBatsmanSelect(player)}
                      className={`bowler-option-btn ${hasBatted ? 'disabled' : ''}`}
                      disabled={hasBatted}
                    >
                      {player} {hasBatted && '(Already batted)'}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })()}

      {showBowlerSelect && (
        <div className="bowler-select-modal">
          <div className="modal-content">
            <h3>Select New Bowler</h3>
            <div className="bowler-list">
              {bowlingTeam.players.map((player, idx) => (
                <button
                  key={idx}
                  onClick={() => handleBowlerSelect(player)}
                  className="bowler-option-btn"
                  disabled={player === bowler.name}
                >
                  {player}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="scoring-layout">
        <div className="left-panel">
          <div className="batsmen-section">
            <h3>Batting</h3>
            {batsmen.map((batsman, idx) => (
              <div key={idx} className={`batsman-card ${batsman.onStrike ? 'on-strike' : ''}`}>
                <div className="batsman-name">
                  {batsman.name} {batsman.onStrike && '⚡'}
                </div>
                <div className="batsman-stats">
                  <span>{batsman.runs}({batsman.balls})</span>
                  <span>SR: {batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(1) : '0.0'}</span>
                  <span>{batsman.fours}×4, {batsman.sixes}×6</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bowler-section">
            <h3>Bowling</h3>
            <div className="bowler-card">
              <div className="bowler-name">{bowler.name}</div>
              <div className="bowler-stats">
                {(() => {
                  // Calculate overs and balls from current innings by checking balls bowled by this bowler
                  let totalLegalBalls = 0
                  currentInnings.overs.forEach(over => {
                    over.balls.forEach(ball => {
                      if (ball.bowler === bowler.name) {
                        // Count only legal balls (excluding wide, no ball, bye, leg bye)
                        if (!ball.extras || (ball.extras.type !== 'wide' && ball.extras.type !== 'noBall' && ball.extras.type !== 'bye' && ball.extras.type !== 'legBye')) {
                          totalLegalBalls++
                        }
                      }
                    })
                  })
                  const oversBowled = Math.floor(totalLegalBalls / 6)
                  const ballsBowled = totalLegalBalls % 6
                  
                  return (
                    <div className="bowler-stats-line">
                      <span className="overs-bowled">{oversBowled}.{ballsBowled} overs bowled</span>
                      <span className="runs-conceded">R - {bowler.runs}</span>
                      <span className="wickets">W - {bowler.wickets}</span>
                      <span className="economy">Econ: {oversBowled > 0 ? (bowler.runs / oversBowled).toFixed(2) : '0.00'}</span>
                    </div>
                  )
                })()}
              </div>
              {bowler.ballWiseRuns && bowler.ballWiseRuns.length > 0 && (
                <div className="ball-wise-runs">
                  <h4>Ball-wise runs:</h4>
                  <div className="runs-display">
                    {bowler.ballWiseRuns.map((runs, idx) => (
                      <span key={idx} className={`run-ball ${typeof runs === 'string' ? 'extra-code' : ''}`}>{runs}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="center-panel">
          <div className="scoring-buttons">
            <h3>Runs</h3>
            <div className="runs-buttons">
              {[0, 1, 2, 3, 4, 6].map(runs => (
                <button
                  key={runs}
                  onClick={() => addBall(runs)}
                  className={`run-btn runs-${runs}`}
                >
                  {runs}
                </button>
              ))}
            </div>

            <h3>Extras</h3>
            <div className="extras-buttons">
              <button onClick={() => handleExtraRuns('wide')} className="extra-btn wide">
                Wide
              </button>
              <button onClick={() => handleExtraRuns('noBall')} className="extra-btn no-ball">
                No Ball
              </button>
              <button onClick={() => handleExtraRuns('bye')} className="extra-btn bye">
                Bye
              </button>
              <button onClick={() => handleExtraRuns('legBye')} className="extra-btn leg-bye">
                Leg Bye
              </button>
            </div>

            <h3>Wickets</h3>
            <div className="wicket-buttons">
              <button onClick={() => addBall(0, true, 'bowled')} className="wicket-btn">Bowled</button>
              <button onClick={() => addBall(0, true, 'caught')} className="wicket-btn">Caught</button>
              <button onClick={() => addBall(0, true, 'lbw')} className="wicket-btn">LBW</button>
              <button onClick={() => addBall(0, true, 'runOut')} className="wicket-btn">Run Out</button>
              <button onClick={() => addBall(0, true, 'stumped')} className="wicket-btn">Stumped</button>
              <button onClick={() => addBall(0, true, 'hitWicket')} className="wicket-btn">Hit Wicket</button>
            </div>
          </div>
        </div>

        <div className="right-panel">
          <div className="actions-panel">
            <button onClick={handleUndo} className="action-btn undo">Undo</button>
            <button onClick={onViewScorecard} className="action-btn scorecard">View Scorecard</button>
          </div>

          <div className="extras-summary">
            <h3>Extras</h3>
            <div className="extras-list">
              <span>Wides: {currentInnings.extras.wides}</span>
              <span>No Balls: {currentInnings.extras.noBalls}</span>
              <span>Byes: {currentInnings.extras.byes}</span>
              <span>Leg Byes: {currentInnings.extras.legByes}</span>
              <span className="total">Total: {Object.values(currentInnings.extras).reduce((a, b) => a + b, 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LiveScoring

