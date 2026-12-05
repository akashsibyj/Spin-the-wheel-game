# Emergency Codes · Spin and Win

A responsive React spin-the-wheel game for practising hospital emergency codes at a booth.

## How a round works

1. **Spin.** The wheel shows colours only (10 colour codes) and pictograms only (Code White,
   Stroke, RRT, Trauma). Nothing on screen names the code.
2. **Player answers out loud.** Colour slice → "what does this colour mean?";
   pictogram → "which code is this?".
3. **Host taps VIEW ANSWER.** The correct answer appears (only inside this pop-up).
4. **Host taps CORRECT or INCORRECT** (can be changed). The score and history update; Correct
   triggers confetti and a chime.

The main screen is in full view of the next player, so it never shows a past answer, colour
or pictogram, and the wheel highlight clears when the round closes. Answers are only listed
in **History**. If a round is closed before it is revealed or marked, a neutral reminder
("Spin #n · Answer not revealed yet") lets the host reopen it. Reset and Clear History ask
for confirmation when there is something to lose.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # wheel maths (200k simulated spins) + game logic tests
npm run build    # production build in dist/
```

## Structure

```
src/
  data/codes.js            14 segments in wheel order with their answers
  lib/wheelMath.js         pure geometry: segment indexing, target rotation, easing, SVG paths
  lib/gameReducer.js       pure round logic: spun → revealed → judged; validates saved data
  lib/*.test.js            node:test suites
  lib/sound.js             Web Audio sounds (synthesised, no files; failures are ignored)
  hooks/useWheelSpin.js    rAF animation engine + spin lock (no React re-render per frame)
  hooks/useGameState.js    rounds, score, persistence
  hooks/useDialog.js       focus trap, Escape, scroll lock, focus restore
  hooks/usePreferences.js  persisted sound toggle, prefers-reduced-motion
  components/              Header, SpinWheel, WheelSegment, GameControls, SoundControl,
                           ResultModal, HistoryPanel, ConfirmDialog, OutcomePill, CodeBadge,
                           Confetti, ErrorBoundary
  components/icons/        poster-style pictograms for Code White / Stroke / RRT / Trauma
```

## How the pointer picks the winner

- Angles are measured clockwise from 12 o'clock. Segment `i` spans `[i·A, (i+1)·A)` where `A = 360/14`.
- The wheel is rotated by `R` degrees (CSS `rotate`, clockwise-positive), so the wheel angle under the
  fixed top pointer is `(−R) mod 360`, and the segment is `floor(((−R) mod 360) / A)`.
- A spin picks a winner with `crypto.getRandomValues` (unbiased), chooses a landing point inside the
  middle 70% of that slice (never on a divider), and computes the forward rotation needed plus 6–8 full turns.
- When the animation ends, the result is **read back from the final angle** with the same formula, so the
  reported code always matches what is under the pointer.

## Edge cases handled

- Rapid clicks: a synchronous ref lock means only one spin can start.
- Reset mid-spin: cancels the animation (no result recorded) and eases back home; spins are blocked while resetting.
- Spin Again: closes the modal and starts the next round in one action.
- Resizing: the wheel is a single SVG with a fixed viewBox, so rotation is size-independent; a circular clip
  stops the rotating square's corners from widening the page on mobile.
- Reduced motion: shorter spin, no confetti.
- Blocked localStorage: falls back to in-memory history. Corrupt or partly invalid saved data
  is cleaned on load (bad entries dropped, valid rounds kept).
- No answer leaks: no hover tooltips on slices, screen-reader text describes only the clue,
  and unrevealed rounds stay hidden in the round card and History.
- Judging is only possible after the reveal; double taps are harmless.
- A spin finishing while "Reset?" is open waits behind it and appears if the reset is cancelled.
- Short screens compact the answer view so the judging buttons fit without scrolling.
- Any rendering crash shows a recovery screen (Reload / Clear saved data & reload).
- A watchdog completes a spin at its planned landing spot if animation frames stop (device
  asleep, tab throttled), so the Spin button can never stay locked on "Spinning…".
