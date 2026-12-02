# Playgama gameplay telemetry

This build uses the already initialized Playgama Bridge. It does not load the
Cloudflare telemetry client in the Playgama package, create a second session ID,
change save keys, or change advertisement behavior.

## Event contract

All custom data is flat and contains only strings, finite numbers, or booleans.
Every event has `game_version`, `balance_version`, and `device_type`
(`mobile`, `tablet`, `desktop`, `tv`, or `unknown`). The balance version
comes from the existing balance report build marker. Internal training and
modified QA runs are excluded.

| Event | When | Main fields |
| --- | --- | --- |
| `progression_started` | Actual run start | `step_id=run`, `player_level`, `threat` |
| `run_checkpoint` | At 60, 180, 360, 600, 900, 1800 active game seconds | `duration_sec`, `player_level`, `threat` |
| `run_interrupted` | Best effort on pagehide, only before an explicit finish | `duration_sec`, `player_level`, `end_reason=page_exit` |
| `run_finished` | Win, defeat, or explicit quit | `duration_sec`, `end_reason`, `player_level`, `threat` |
| `weapon_acquired` | New base or fusion weapon | `weapon_id`, `acquired_sec`, `weapon_level`, `player_level` |
| `upgrade_selected` | Applied level-up choice | `choice_kind`, `choice_id`, `choice_key`, `player_level`, `weapon_level` |
| `fusion_selected` | Applied synthesis | `fusion_id`, `source_a`, `source_b`, `player_level` |
| `weapon_<catalog_id>_summary` | At explicit run finish | `hits`, owned/active seconds, direct/indirect and boss/regular damage, stage damage and active seconds, freeze count and seconds, selected mod counts |
| `ad_request_failed` | Observed SDK failure or local display rejection | `ad_kind`, bounded `reason` |
| `performance_sample` | About every 30 seconds of active visible play | Canonical FPS, frame-time and slow-frame fields, per-window error counts |

Weapon summary event names are a fixed, bounded catalog derived from `DRONES`.
This deliberate exception to a single generic event is needed because the
current MCP event analytics exposes numeric summaries **per event**, but cannot
filter a numeric field by another field such as `weapon_id`. It allows a query
for `weapon_saw_summary` and its `direct_boss` field without exporting raw
sessions. A weapon summary is one event per acquired weapon at run finish,
never one event per hit or frame.

Damage is counted only after game modifiers and boss caps and is limited to the
target's remaining HP. Direct damage means primary contact, projectile, beam,
or explosion. Indirect damage means burn ticks, chain jumps, persistent fields,
gravity well ticks, or frozen-target shatter. Tactical module damage is kept out
of weapon totals. A weapon's stage is determined at the time of each hit:
early 0–5 min, middle 5–10 min, late 10+ min. Active use seconds count time
while the weapon is owned and it has attacked or hit within the preceding
second. Ownership seconds run from acquisition to fusion/release or run end.
`frozen_enemies` counts distinct ordinary enemies frozen by that weapon in
a run; the weapon completing the chill threshold gets credit. `freeze_sec`
counts observed freeze time, capped by the applied freeze duration or death.
Bosses are slowed, not counted as frozen enemies.

## MCP verification after a test release

1. Read `get_game_telemetry_analytics` for a bounded date range. Confirm the
   custom event inventory and inspect freshness and unique sessions/users.
2. Read `get_game_telemetry_event_analytics` for `run_finished`: numeric
   `duration_sec` and `player_level`, categorical `end_reason`.
3. Read the same tool for `weapon_saw_summary` and
   `weapon_cryo_summary`, then other catalog IDs. Numeric fields permit
   damage, hits, ownership, active use, stage efficiency, and freeze analysis
   for each weapon. `weapon_acquired`, `upgrade_selected`, and
   `fusion_selected` show bounded choice distributions.
4. Read `performance_sample` field summaries, including the conditional
   `fps_avg_mobile` / `fps_avg_pc` and frame-time fields, to compare
   mobile and desktop samples without a cross-field filter.
5. For incomplete-run sequences, use bounded
   `get_game_telemetry_session_facts` filtered by `run_checkpoint` or
   `run_interrupted`. Do not treat a missing final event as proof of a quit.

MCP cannot show these events until the build is published and real traffic has
been processed. This test branch is intentionally not published. Browser
`pagehide` and a burst of final summary events are best effort; closing the
page or losing network may prevent delivery. Checkpoints give a lower bound
for an unfinished run, not an exact exit time. The SDK supplies the session;
this code never invents or transmits a custom session ID.

The Playgama telemetry guide specifies approximately one performance sample
per 30 seconds of active visible gameplay, bounded progression events, no
per-frame or per-hit sends, and no PII, URLs, stack traces, or exception text.
The Bridge Analytics API accepts flat primitive data. Playgama itself already
records initialization, game-ready, ads, purchases, and session lifecycle, so
these are not duplicated by this module.
