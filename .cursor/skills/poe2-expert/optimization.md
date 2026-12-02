# Character optimization

1. Import the original PoB2 export and record the patch/tree, class/ascendancy,
   level, active skill and delivery mode, weapon set, enemy settings, buffs,
   ailments, charges and resource availability. Check actual skill uptime,
   Spirit reservation and weapon-set requirements when relevant. Do not assume
   the export's configuration represents sustainable combat.
2. Measure a baseline: applicable damage, life/ES, defenses, resistances,
   recovery, resource costs and requirements. Missing or unsupported metrics
   remain unknown. EHP and maximum hit are conditional, not universal survival scores.
3. Find peers on [poe.ninja PoE2 Builds](https://poe.ninja/poe2/builds) in the
   same league/mode and comparable progression. Match exact main skill and
   delivery mode, plus build-enabling uniques and their functional variants.
   Compare ascendancies explicitly; an alternate archetype is not a direct upgrade.
4. Inspect the peer's gems/supports, passive paths, jewels, gear, defenses and
   configuration. Verify mechanics and prerequisites on exact PoE2DB pages.
   Keep source profile URLs and observation dates. Do not translate leaderboard
   DPS into the player's expected gain; rankings are a selected sample.
5. Test transferable changes one at a time in the player's baseline using
   `lua_calc_with` or a reloaded copy. For tree changes, check connectivity,
   point budget and actual resulting allocation. For gems, check current
   support compatibility and limits rather than importing PoE1 rules.
6. Confirm candidate items exist in the selected league and fit the budget.
   Include conversion rates with dates when comparing different currencies.
   Measure the combined recommendation separately: individual gains do not add.
7. State the next action, measured benefit, defense/resource losses, cost and
   evidence limits. Link the PoE2DB mechanic, ninja peer and trade listing as
   applicable. If there are no comparable peers, say so and continue the local audit.

Avoid modifying the only copy of a player's build. Generated/synthesized builds
may contain placeholder equipment: label them as theorycraft and verify
obtainability before calling them budget, league-start or endgame ready.
