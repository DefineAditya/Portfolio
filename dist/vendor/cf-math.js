/* CF Deep Practice scoring, copied from DefineAditya/cf-deep-practice under its LICENSE.
 * Copyright (c) 2024 Aditya. See cf-deep-practice-LICENSE.txt.
 * Source blob SHA: sqi.js 5fa1d69a66691933a10837dd12d8be3f318a768c; elo.js 9a414acfe72174c0e4618514e899765877bbbf07.
 * Changes: browser-global registration removed; named ES module exports added. */
function getPersonalBaseline(sessions, problemRating) {
  if (!problemRating) return { baseline: null, confidence: "none" };

  const targetRating = Math.round(problemRating / 100) * 100;
  const band = sessions.filter(s =>
    s.status === "ac" &&
    s.sqi >= 60 &&
    s.problemRating !== null &&
    Math.abs(s.problemRating - targetRating) <= 100
  );

  if (band.length < 5) {
    const allClean = sessions.filter(s => s.status === "ac" && s.sqi >= 60);
    if (allClean.length < 3) return { baseline: null, confidence: "none" };

    const sortedSessions = allClean.sort((a, b) => (a.endedAt - a.startedAt) - (b.endedAt - b.startedAt));
    const medianSession = sortedSessions[Math.floor(sortedSessions.length / 2)];
    const medianTime = medianSession.endedAt - medianSession.startedAt;
    const medianRating = medianSession.problemRating || problemRating;
    
    const ratingDiff = problemRating - medianRating;
    const normalizedBaseline = medianTime * Math.pow(2, ratingDiff / 400);

    return { baseline: normalizedBaseline, confidence: "low" };
  }

  const times = band.map(s => s.endedAt - s.startedAt).sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)];
  return { baseline: median, confidence: band.length >= 10 ? "high" : "medium" };
}

function computeSpeedScore(solveTime, baseline) {
  if (!baseline) return { score: 0, label: "no baseline" };
  const ratio = solveTime / baseline;
  const score = Math.max(0, Math.min(1, 1 - (ratio - 0.5) / 1.5));
  return { score, label: null };
}

function computeSQI(session, allPriorSessions) {
  if (session.status === "abandoned") {
    return {
      sqi: 0,
      speedConfidence: "none",
      components: { speedScore: 0, independenceScore: 0, logicScore: 0, implScore: 0 }
    };
  }

  const { baseline, confidence } = getPersonalBaseline(allPriorSessions, session.problemRating);
  const solveTime = session.endedAt - session.startedAt;
  const { score: speedScore } = computeSpeedScore(solveTime, baseline);

  const weights = session.mode === "contest" 
    ? { speed: 0.55, independence: 0, logic: 0.15, implementation: 0.30 }
    : { speed: 0.55, independence: 0.15, logic: 0.15, implementation: 0.15 };

  let independenceScore;
  if (session.status === "gave_up" && session.editorialOpened) {
    independenceScore = 0.0;
  } else if (session.editorialOpened) {
    independenceScore = 0.3;
  } else if (session.hintUsed) {
    independenceScore = 0.7;
  } else {
    independenceScore = 1.0;
  }

  const phase1Attempts = session.attempts.length;
  let logicScore = Math.max(0.1, 1 - (phase1Attempts - 1) * 0.3);

  const waCount = session.submissions ? session.submissions.filter(s => s.verdict !== "OK").length : 0;
  
  const phase1TotalDuration = session.attempts.reduce((acc, a) => acc + (a.phase1Duration || 0), 0);
  const phase2TotalDuration = session.attempts.reduce((acc, a) => acc + (a.phase2Duration || 0), 0);
  if (phase2TotalDuration > (2 * phase1TotalDuration) && waCount > 0 && phase1TotalDuration > 30) {
    logicScore *= 0.5;
    session.falseProof = true;
  }

  const implScore = Math.max(0, 1 - waCount * 0.2);

  const raw = (
    weights.speed          * speedScore +
    weights.independence   * independenceScore +
    weights.logic          * logicScore +
    weights.implementation * implScore
  ) * 100;

  if (session.status !== "ac") {
    return {
      sqi: Math.round(Math.min(raw, 20) * 10) / 10,
      speedConfidence: confidence,
      components: { speedScore, independenceScore, logicScore, implScore }
    };
  }

  return {
    sqi: Math.round(raw * 10) / 10,
    speedConfidence: confidence,
    components: { speedScore, independenceScore, logicScore, implScore }
  };
}

function getSQIGrade(sqi) {
  if (sqi >= 90) return { grade: "S",  label: "God Tier",      color: "#FFD700" };
  if (sqi >= 80) return { grade: "A",  label: "Sharp",         color: "#00FF88" };
  if (sqi >= 70) return { grade: "B",  label: "Solid",         color: "#00D4FF" };
  if (sqi >= 60) return { grade: "C",  label: "Functional",    color: "#A855F7" };
  if (sqi >= 40) return { grade: "D",  label: "Messy",         color: "#FF8C00" };
  return              { grade: "F",  label: "Loss",            color: "#FF4444" };
}


function computeProblemElo(cfRating, allPriorSessions, problemId) {
  if (!cfRating) return 1500;

  let problemElo = cfRating;
  const targetRating = Math.round(cfRating / 100) * 100;

  const band = allPriorSessions.filter(s =>
    s.status === "ac" &&
    s.problemRating !== null &&
    Math.abs(s.problemRating - targetRating) <= 100
  );

  if (band.length >= 5) {
    const avgSQI = band.reduce((sum, s) => sum + s.sqi, 0) / band.length;
    if (avgSQI < 60)  problemElo += 50;
    if (avgSQI > 80)  problemElo -= 100;
  }

  return problemElo;
}

function getActualScore(sqi) {
  // Continuous mapping for fair UX (no massive jumps for 0.1 SQI difference)
  if (sqi >= 90) return 1.0;
  if (sqi >= 75) return 0.75 + ((sqi - 75) / 15) * 0.25; // 0.75 to 1.0
  if (sqi >= 60) return 0.50 + ((sqi - 60) / 15) * 0.25; // 0.50 to 0.75
  if (sqi >= 40) return 0.25 + ((sqi - 40) / 20) * 0.25; // 0.25 to 0.50
  return (Math.max(0, sqi) / 40) * 0.25;                 // 0.00 to 0.25
}

function getKFactor(totalSessions, streakMultiplier, mode) {
  let K;
  if (mode === "contest") {
    K = 32;
  } else {
    K = 16;
  }
  return K * streakMultiplier;
}

function getStreakMultiplier(eloStreak) {
  if (eloStreak >= 10) return 1.50;
  if (eloStreak >= 6)  return 1.35;
  if (eloStreak >= 3)  return 1.20;
  return 1.0;
}

function computeEloDelta(userElo, problemElo, actualScore, K, sqi) {
  const expected = 1 / (1 + Math.pow(10, (problemElo - userElo) / 1200));
  let delta = K * (actualScore - expected);
  
  // Punish only actual failures (Messy/Gave up), not just "won, but by less than expected"
  if (delta < 0 && sqi < 60) {
    delta *= 1.4; // Thrilling & punishing death spiral for poor performance
  }
  
  return {
    delta: Math.round(delta),
    expected: Math.round(expected * 100) / 100
  };
}

function updateStreak(settings, session) {
  const sessionDate = new Date(session.startedAt).toISOString().split('T')[0];
  const lastDate = settings.eloStreakLastDate;
  const qualifies = session.actualScore >= 0.75;

  if (!qualifies) {
    return { ...settings, eloStreak: 0 };
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];

  if (lastDate === sessionDate) {
    return settings;
  } else if (lastDate === yesterday || lastDate === twoDaysAgo) {
    return { ...settings, eloStreak: (settings.eloStreak || 0) + 1, eloStreakLastDate: sessionDate };
  } else {
    return { ...settings, eloStreak: 1, eloStreakLastDate: sessionDate };
  }
}

async function processSessionElo(session, allPriorSessions) {
  // requires window.Storage or self.Storage
  const Storage = typeof window !== 'undefined' ? window.Storage : self.Storage;
  const settings = await Storage.getSettings();

  const userElo = settings.cpElo ?? 1500;
  const totalSessions = settings.totalSessions || 0;
  const streak = settings.eloStreak || 0;

  const problemElo = computeProblemElo(session.problemRating, allPriorSessions, session.problemId);
  const actualScore = getActualScore(session.sqi);
  const streakMultiplier = getStreakMultiplier(streak);
  const K = getKFactor(totalSessions, streakMultiplier, session.mode);
  const { delta: computedDelta, expected } = computeEloDelta(userElo, problemElo, actualScore, K, session.sqi);

  let delta = computedDelta;
  let newElo = Math.max(800, userElo + delta);

  // Placement Phase: First 10 games are unrated, just gathering baselines
  if (totalSessions < 10) {
    delta = 0;
    newElo = userElo;
  }

  session.eloBeforeSession = userElo;
  session.eloAfterSession = newElo;
  session.eloDelta = delta;
  session.problemElo = problemElo;
  session.expectedScore = expected;
  session.actualScore = actualScore;

  const updatedSettings = updateStreak(
    { ...settings, cpElo: newElo, totalSessions: totalSessions + 1 },
    session
  );
  await Storage.saveSettings(updatedSettings);

  return session;
}

const RANKS = [
  { name: "Iron",       minElo: 0,    maxElo: 1499, color: "#8B8B8B", glow: "#555555" },
  { name: "Bronze",     minElo: 1500, maxElo: 1599, color: "#CD7F32", glow: "#8B4500" },
  { name: "Silver",     minElo: 1600, maxElo: 1749, color: "#C0C0C0", glow: "#888888" },
  { name: "Gold",       minElo: 1750, maxElo: 1949, color: "#FFD700", glow: "#B8860B" },
  { name: "Platinum",   minElo: 1950, maxElo: 2199, color: "#4ECDC4", glow: "#00A99D" },
  { name: "Diamond",    minElo: 2200, maxElo: 2449, color: "#A855F7", glow: "#7C3AED" },
  { name: "Ascendant",  minElo: 2450, maxElo: 2699, color: "#22C55E", glow: "#15803D" },
  { name: "Immortal",   minElo: 2700, maxElo: 2999, color: "#EF4444", glow: "#B91C1C" },
  { name: "Radiant",    minElo: 3000, maxElo: Infinity, color: "#FFD700", glow: "#FF8C00", animated: true }
];

function getRank(elo) {
  return RANKS.find(r => elo >= r.minElo && elo <= r.maxElo);
}

function getRankProgress(elo) {
  const rank = getRank(elo);
  if (rank.name === "Radiant") return 100;
  const progress = ((elo - rank.minElo) / (rank.maxElo - rank.minElo + 1)) * 100;
  return Math.round(progress);
}


export {getPersonalBaseline,computeSpeedScore,computeSQI,getSQIGrade,computeProblemElo,getActualScore,getKFactor,getStreakMultiplier,computeEloDelta};

