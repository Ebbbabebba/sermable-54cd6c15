# Architecture rules

- Use standalone CSS in `src/styles-foundation.css` for migrated responsive/state primitives and `src/styles-app.css` for semantic app design; no utility-framework compilation is required, preserving established layouts without a styling runtime.
- New screens and controls use descriptive CSS classes and semantic color variables; the migrated `s-*` classes exist only for compatibility with existing screens.
- Compose migrated class overrides through `cn` and its directional conflict table so existing state-dependent styles retain their cascade behavior without Tailwind Merge.
- Retain the existing React, routing, speech-recognition, scheduling, and cloud integrations during visual redesigns so appearance changes cannot alter learning rules.
- Scope shared interface typography through the route wrapper and use dedicated reading-text classes for practice and presentation; this keeps text hierarchy consistent without changing word-state behavior.
- Use the shared `policy-document` class for legal articles with explicit heading, paragraph, and list styles; policy readability must not depend on a removed typography plugin.
- Home overview components consume read-only cloud progress through `useSpeechOverview`; keep visual milestones separate from actual review scheduling so redesigns never overwrite learning dates.
- Bundle the selected interface font locally via Fontsource imports; native offline app rendering must not depend on external font requests.
- Own native practice recognition through `nativeSpeechSession`: serialize restarts, detach listeners before stopping, and trim pre-reset utterance prefixes so audio races cannot replay words or reopen a healthy microphone; wait for the previous iOS task to settle before starting again.
- Patch the iOS speech plugin through `patches/` (applied by `patch-package` on install) so callbacks from an older recognition task cannot stop a newer microphone session.
- Classify browser speech retries through `webSpeechRecovery`: silence and normal session ends are not failures, so thinking pauses cannot exhaust microphone retries.
- Keep progressive word support in `progressiveWordSupport`; scope per-word history to the exact displayed text, and apply background AI advice only between rounds so delayed analysis cannot move words or disturb recognition.
- Keep audience success and hint ordering in `audiencePractice`: require recognized target words, pause hint time during speech, and hold successful recall for explicit continuation so silence never manufactures progress.
- Use SDK-backed speech generation and recorded-audio feedback with validated evidence; retain audio for explicit retries so recognition cursor states cannot become invented coaching metrics.
- Delete persisted recording drafts only after successful analysis, and detach recorder callbacks on exit; only unfinished analysis should offer recovery on reopening.
- Reuse support-restoring repetition reset for practice retries in every word-visibility phase; recovery must never synthesize recognition matches or advance mastery.
- Guard camera permission requests against view closure and stop every stale stream; native permission denials open app-specific settings so delayed permission responses cannot leave a camera active.
- Reuse the onboarding contour canvas on welcome, onboarding and auth screens with token colors, resize cleanup and reduced-motion/visibility guards so background motion cannot interfere with forms or continue offscreen.
