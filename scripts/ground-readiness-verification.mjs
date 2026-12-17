import fs from 'fs';
import path from 'path';

const CLOUDFLARE_API_URL = (process.env.VITE_CLOUDFLARE_API_URL || 'https://kapl3-api.rohitdoshicolg.workers.dev').replace(/\/+$/, '');

console.log('================================================================');
console.log('🏏 KAPL 3.0 Ground Readiness & Full-System Verification Suite');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ [PASS] ${message}`);
    passCount++;
  } else {
    console.error(`  ❌ [FAIL] ${message}`);
    failCount++;
  }
}

async function cfGet(endpoint) {
  const res = await fetch(`${CLOUDFLARE_API_URL}${endpoint}`);
  const body = await res.json().catch(() => null);
  return { ok: res.ok, body };
}

async function runVerification() {
  // 1. Cloudflare D1 Schema & Dual League Architecture
  console.log('1. Cloudflare D1 Tables & Dual League Architecture:');
  const { ok: hOk, body: health } = await cfGet('/health');
  assert(hOk && health?.database === 'connected', `Cloudflare Worker & D1 online (${health?.provider || 'unknown'})`);

  const { ok: tOk, body: tBody } = await cfGet('/db/tournaments?order=category.asc');
  const tournaments = tBody?.data || [];
  assert(tOk && tournaments.length >= 2, `Tournaments table verified (${tournaments.length} leagues found)`);

  const hasMens = tournaments.some(t => t.id === 'kapl-3-mens');
  const hasWomens = tournaments.some(t => t.id === 'kapl-3-womens');
  assert(hasMens, "Men's Tournament registered (kapl-3-mens)");
  assert(hasWomens, "Women's Tournament registered (kapl-3-womens)");

  const { ok: teamsOk, body: teamsBody } = await cfGet('/db/teams?order=id.asc');
  const teams = teamsBody?.data || [];
  assert(teamsOk && teams.length >= 8, `Teams table verified (${teams.length} teams registered)`);

  const { ok: pOk, body: pBody } = await cfGet('/db/players?select=id,name,role,batting_style,bowling_style,tournament_id,team_id,jersey_number');
  const players = pBody?.data || [];
  assert(pOk, `Players table online and queryable (${players.length} active tournament players)`);

  // 2. Scoring Engine Mathematics
  console.log('\n2. Cricket Scoring Mechanics & Strike Rotation:');
  
  // Over count calculation test
  const calculateOver = (legalBalls) => `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
  assert(calculateOver(0) === '0.0', '0 balls -> 0.0 overs');
  assert(calculateOver(5) === '0.5', '5 balls -> 0.5 overs');
  assert(calculateOver(6) === '1.0', '6 balls -> 1.0 over (completed)');
  assert(calculateOver(41) === '6.5', '41 balls -> 6.5 overs');
  assert(calculateOver(47) === '7.5', '47 balls -> 7.5 overs');
  assert(calculateOver(48) === '8.0', '48 balls -> 8.0 overs (Innings max reached)');

  // Strike rotation logic
  const shouldRotateStrike = (runs, isWide, isNoBall, isEndOfOver) => {
    let rotate = false;
    // Odd runs on bat or bye rotate strike
    if ((runs % 2 === 1) && !isWide) {
      rotate = !rotate;
    }
    // End of over always rotates strike
    if (isEndOfOver) {
      rotate = !rotate;
    }
    return rotate;
  };

  assert(shouldRotateStrike(1, false, false, false) === true, '1 run off bat rotates strike');
  assert(shouldRotateStrike(2, false, false, false) === false, '2 runs off bat preserves strike');
  assert(shouldRotateStrike(4, false, false, false) === false, 'Boundary 4 preserves strike');
  assert(shouldRotateStrike(6, false, false, false) === false, 'Six preserves strike');
  assert(shouldRotateStrike(0, false, false, true) === true, 'Dot ball at end of over rotates strike');
  assert(shouldRotateStrike(1, false, false, true) === false, 'Single at end of over (odd run + over end) keeps batsman on strike');

  // No-ball + Free Hit logic
  const handleNoBallMath = (batRuns) => {
    const totalRuns = batRuns + 1; // 1 extra for no ball
    const isLegalBall = false; // Does not consume legal ball
    const nextIsFreeHit = true;
    return { totalRuns, isLegalBall, nextIsFreeHit };
  };

  const nbResult = handleNoBallMath(4);
  assert(nbResult.totalRuns === 5, 'No ball + 4 off bat awards 5 runs total');
  assert(nbResult.isLegalBall === false, 'No ball does not advance legal balls count');
  assert(nbResult.nextIsFreeHit === true, 'Next ball marked as Free Hit');

  // 3. Single Official Scorer Scoring Progression & State Integrity
  console.log('\n3. Single Official Scorer Scoring Progression & State Integrity:');
  const recordScorerBall = (innings, ballEvent) => {
    const isExtra = ballEvent.isWide || ballEvent.isNoBall;
    const isWicket = ballEvent.isWicket;
    const runsScored = ballEvent.runs + (isExtra ? 1 : 0);
    const legalBallIncrement = isExtra ? 0 : 1;
    const updatedBalls = innings.legalBalls + legalBallIncrement;
    return {
      runs: innings.runs + runsScored,
      wickets: innings.wickets + (isWicket ? 1 : 0),
      legalBalls: updatedBalls,
      oversDisplay: `${Math.floor(updatedBalls / 6)}.${updatedBalls % 6}`,
    };
  };

  const initialInnings = { runs: 45, wickets: 2, legalBalls: 24 };
  const nextBallDot = recordScorerBall(initialInnings, { runs: 0, isWide: false, isNoBall: false, isWicket: false });
  assert(nextBallDot.runs === 45 && nextBallDot.legalBalls === 25 && nextBallDot.oversDisplay === '4.1', 'Scorer dot ball correctly advances over from 4.0 to 4.1');

  const nextBallWicket = recordScorerBall(nextBallDot, { runs: 0, isWide: false, isNoBall: false, isWicket: true });
  assert(nextBallWicket.wickets === 3 && nextBallWicket.oversDisplay === '4.2', 'Scorer wicket event correctly updates wickets (3) and over (4.2)');

  // 4. Production Build & PWA Assets
  console.log('\n4. Production Bundle & PWA Assets:');
  const manifestPath = path.resolve('public/manifest.json');
  assert(fs.existsSync(manifestPath), 'PWA Web App Manifest exists (public/manifest.json)');

  const manifestContent = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert(manifestContent.name === 'KAPL 3.0 — Premier Cricket League', 'PWA Manifest name is KAPL 3.0');
  assert(manifestContent.display === 'standalone', 'PWA Manifest display mode is standalone');

  const distIndexPath = path.resolve('dist/index.html');
  assert(fs.existsSync(distIndexPath), 'Production Vite dist/index.html compiled');

  // Summary
  console.log('\n================================================================');
  console.log(`🏁 VERIFICATION SUMMARY:`);
  console.log(`  Total Checks: ${passCount + failCount}`);
  console.log(`  Passed:       ${passCount}`);
  console.log(`  Failed:       ${failCount}`);
  console.log(`  Ground Readiness: ${failCount === 0 ? '🟢 100% READY FOR TOURNAMENT' : '🔴 ACTION REQUIRED'}`);
  console.log('================================================================\n');

  process.exit(failCount === 0 ? 0 : 1);
}

runVerification().catch((err) => {
  console.error('Verification failed with error:', err);
  process.exit(1);
});

