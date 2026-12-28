# Changelog

All notable changes to HookAnchor will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.5.4] - 2026-12-28

### Fixed
- **Grab**: the command editor that opens after a grab has the keyboard, so Return saves; it went to the app you had clicked
- **Rename**: a rename confirmed with OK runs at once; it waited until you next touched the HookAnchor window

### Changed
- **Anchors**: a `parents:` key in an anchor lists all of its parents and replaces the folder above it; `parents: []` is no parent; the `!fs` token is retired

## [1.5.3] - 2026-12-28

### Fixed
- **Hotkey**: a press is no longer lost now and then, leaving the window closed until the next press
- **`ha --diagnose`** reports the permissions HookAnchor holds, not those of the terminal it runs in, which made a healthy install look broken
- **`ha --diagnose`** and **`ha --restart`** recognize a downloaded copy that macOS runs from a temporary path

## [1.5.2] - 2026-12-27

### Changed
- The DMG's README is written for people installing HookAnchor
- The app declares macOS 14.0 as its minimum, the version it has always needed
- Release binaries and the build stamp no longer carry the build machine's paths and name
- Messages no longer end in internal ticket numbers

## [1.5.1] - 2026-12-26

### Fixed
- **Rename**: a rename started in the popup, by `ha --rename` or in Finder rewrites every link to the page; links it had to leave alone, and files it could not write (a read-only folder, a full disk), are named in the result instead of passing silently
- **Rename**: a page or folder renamed outside HookAnchor is followed to its new name, its links with it; a name already taken is skipped alone and reported while the rest proceeds
- **Popup**: a confirmed rename no longer freezes the window while it plans; what you typed meanwhile is kept
- **Popup**: *Move to Trash* then delete succeeds when the scanner removed the command first
- **`ha://` links**: a link to an alias keeps its `#heading` or `#!block`
- **Dispatch tables**: text you wrote between machine-written links stays yours; a link whose name holds brackets is recognized as one link
- **`ha --diagnose`** no longer reports a working `ha://` scheme as broken: a link's log lines are written before the process exits
- Two processes reclaiming a stale lock can no longer both take it
- **First run**: the first press of the hotkey on a new Mac no longer opens a "no scan baseline" health warning over the popup
- **Uninstall**: a downloaded copy that macOS runs from a temporary path is stopped too; it used to keep running after the app was removed

## [1.5.0] - 2026-12-16

Everything since 1.3.0 (2026-02-06): 635 commits. The URL scheme, the store's field names and the dispatch-table format all changed incompatibly. 1.1.0 and 1.3.0 were changelog-only versions: no DMG or tag was produced for either.

### Added
- **One scan set, in the anchor config**: the folders HookAnchor scans, watches and polls are the ordered `scan:` glob list of `~/.config/anchor/config.yaml` (shared with every anchor tool; `!` excludes, the last match wins, unmatched is out). An entry ending in `/**` is a deep root — recursed and watched by FSEvents; any other entry is a shallow root — its own entries only, polled every `scanner_settings.shallow_poll_seconds` (default 60), so a repo root is indexed without a stream over its `target/`. The poll also notices a deep root appearing or vanishing (a new `doc/`), reopens the streams over the new set and runs a catch-up rescan. A config that fails to load or lists nothing stops the scanner and watcher with a visible error instead of scanning nothing; the installer seeds the file (`dist_anchor_config.yaml`) and points its first entry at the chosen folder
- **`page:` in `.anchor` names the anchor's page** wherever it sits below the anchor (a repo anchor's `doc/X.md`): it carries the anchor flag, its breadcrumb and masthead are the anchor's, a bare `.anchor` folder command appears only while that file is missing, and page seeding writes it there; without `page:` the folder-named / slug-named rule is unchanged
- **Per-file Obsidian vault**: a markdown file opens in the vault Obsidian's own registry (`obsidian.json`) says holds it — the longest registered path — and in the default app when none does; `action_markdown` receives `vault` / `vault_rel`. Page seeding refuses folders in no registered vault
- `scanner_settings.anchor_page_depth` (default `0`, off): each daemon rescan seeds a dispatch-table page into every page-less folder up to N levels below each `.anchor` root (the root included), honoring `skip_patterns` and never dot-folders, so the folder shows on its parent's page instead of being transparent; the first pass at a new value lists the folders in a dialog and writes nothing until *Create*, and *Cancel* resets the value to 0
- `scanner_settings.probe_tcc_folders` (default `false`): whether paths under the macOS consent-gated folders are ever stat'ed or canonicalized; off, they are used as written and the daemon never raises a Documents / Desktop / Downloads prompt for a command that merely points there
- **`.anchor` files carry anchor identity** — `slug:` (and optional `root: true`) in a folder's `.anchor` names the anchor; the scanner, breadcrumbs and dispatch tables resolve through the shared `anchorage` crate, and anchor identity is byte-exact
- **Electric dispatch v2** — the table splits into a user zone and a machine zone at a separator marker: `...` catch-all, `ooo` page-scoped catch-all, `---`, `+++`, `^^^`, `!!!`, and `.` (empty zone); a marker-less table receives `dispatch.default_marker`; `catchall_scope` sets how far "already linked" reaches; a body link to any page inside a child anchor's folder counts as a link to that child, so the catch-all drops it; `|!!|` recompute kick and `|!X|` compact self-dispatch initiators; `= = [[Name]] = =` bare initiator; multi-column tables; bidirectional description sync between a page's frontmatter and the rows that mention it
- **Breadcrumbs and dispatch tables in any markdown file**, not only anchor pages; breadcrumbs walk the anchorage DAG and stop at the nearest declared slug
- **Declared hooks** — an anchor's non-file hooks (URLs, apps, 1Password items, aliases, files elsewhere) live in the `hooks:` key of its `.anchor`, the source of truth the store caches; `electric.hooks.enabled` turns it on (replaces the interim `{slug} Hooks.md` files)
- **`ha://` URL scheme** (replaces `hook://`); `ha://f/<anchor>/code` reveals an anchor's code folder; a literal `~` or `/` path opens without a command; file-browser URLs can target a subfolder; a separate background `URLHandler.app` owns the scheme
- **CLI**: `--rename <old> <new> [--dry-run]`, `--delete`, `--diagnose` (store consistency plus an `ha://` round trip), `--rebuild [--force]` from the installed binary, `--resync-frontmatter`, `--dump --format=collisions`, `--popup --action` delivered to the live popup; exact-name matches sort first across `-m/-f/-p/-F/-P`; a flag that would be silently dropped is rejected
- **Daemon architecture**: one serial main worker for every store mutation; the daemon is the single writer of `commands.txt` (popup, CLI and JS builtins route through it); one daemon per config dir, held by a flock; the rescan runs on its own worker, the periodic rescan on the daemon
- **File watching**: a workerless process (`ha --watch-debug`) never persists the FSEvents cursor and no longer panics its watcher and watchdog threads on the first tick; a stream whose run loop runs out of sources exits instead of spinning
- **File watching**: HookAnchor's own FSEvents binding (the `notify` crate is gone) opens every stream since a persisted journal cursor (`fsevents_cursor.yaml`, per volume UUID), so a daemon start or a restart after sleep replays the changes made while no stream was listening instead of walking the vault to find them; the cursor advances only at a quiet point, so a crash never skips an unprocessed change; two-tier quiescence (2 s for a trigger-surface edit, 30 s for prose); pending rebuilds persist across a daemon restart; an FSEvents watchdog and `MustScanSubDirs` handling; event-batch coalescing under storms; case-only renames followed
- **Rescan miss ledger** — every rescan add, update and remove logs the file and the branch that explains it, with one `MISS_LEDGER: summary` line per rescan
- **Health**: system-health alerts for silent degradation; `BOOT` / `SHUTDOWN` / `PANIC` session markers in all three processes; wedge detection with rebuild coalescing; `just doctor`
- **Logging**: two dated JSONL logs, `hookanchor-<date>.jsonl` and `hookanchor-trace-<date>.jsonl`, with `log_retention_days`
- **Scanner**: anchor-name aliases (folder name ↔ slug); Unicode-folded command-name identity; a name collision renames the loser with an ancestor-folder prefix; `doc_file_extensions` honored; TCC-protected folders (`~/Documents`, `~/Desktop`, …) never probed; a bare `skip_patterns` name matches any path segment; Office lock files skipped
- **Link striking**: a broken link is struck only when the filesystem confirms it; non-local links, `[[Page#Heading]]` references and template placeholders are never struck; a strike ledger makes heal the exact inverse of strike; dead `ha://` links are struck like wiki links
- **URL scheme**: `ha://Anchor/Name` runs the command `Name` under `Anchor` — the form every `<slug> Hooks.md` index row has carried since the hooks file shipped; the reader searched the literal and opened nothing
- **Anchor map**: when two anchor rows claim one folder (a slug page beside the folder-named page, a markdown page beside an `.svg` namesake — 37 folders on the reference vault), the children's parent is fixed by rank (slug page, markdown namesake, any markdown, bare folder, the rest) instead of by row order, which flipped 19 parents on a daemon restart and back on the next rescan
- **Miss ledger**: a row whose file cannot be stat'ed when the ledger looks (mid-replace by an atomic save) is counted as `unstat`, not `miss`; the summary line carries the count
- **Watcher**: `ha --watch-debug` no longer writes `pending_rebuilds.yaml` or `quiescence_hashes.yaml` beside the daemon; only a process with a command worker persists any watcher sidecar. An `anchor_page_depth` seed on a `.anchor` root whose slug differs from its folder is `<slug>.md` with the slug as trigger
- **Store**: the folder walk that fills derived parents on every `commands.txt` load memoises `realpath` per folder instead of asking the kernel for every ancestor of every row (2,400 calls instead of ~150,000 on a 20,600-row store); the popup's reload on each daemon flush fell from 2–5 s (46 s under a rescan) to ~0.3 s, the daemon's to 85 ms
- **Store**: a process that loads the command cache learns the store's anchorless count from it, so its first save is measured against the real shape
- **Store**: the anchor-stripping guard measures a *jump* in anchorless rows (more than 200 over what the process last loaded or saved), not a flat count — a vault with 213 apps and roots is big, not stripped, and `ha --rescan` saves again; `ha --infer-*` no longer holds the bulk lock while asking the daemon to apply, which the daemon refused
- **Store**: a lossless `commands.txt` codec (delimiters and newlines escaped); deterministic row order; the command cache rewritten at the daemon's adopt; `history.db` retention (90 days, 100k rows, WAL); tiered backup retention
- **Popup**: multi-monitor position memory; an always-on show/focus latency instrument; a user-edited row whose file is gone is greyed and adoptable
- **Testing**: an invariant framework over golden vault fixtures, property-based parser fuzzing, a structural fingerprinter CLI; `just test-storm`; `just rig-*` for an isolated daemon on another machine
- **Build and release**: `just cargo <args>` runs any cargo command the tracked, re-signed way; `just lint` (clippy with `-D warnings`) gates `just build`; Developer-ID signing is verified on every build; versioning and the DMG → notarize → publish pipeline come from the shared OBU recipes (`VERSION` file, `just bump-version`, `just build-dmg`, `just publish`)
- **Installer asks for the folder to index** — a *Folder to index* field with a native chooser; written as the first `scan:` entry of `~/.config/anchor/config.yaml` (with `/Applications/**`) whenever the installer writes `config.yaml`, never into an existing one

### Changed
- Electric zones list a page's immediate entries only: a command inside a page-less subfolder no longer floods the parent; the subfolder appears once as `Name/`, a Finder link on the folder, in `...`/`ooo`/`---`/`^^^`, and `+++` lists that folder's own entries after it
- Every self-dispatch seed — the watcher's `|!|` and the compact `|!.|`, `|!-|`, `|!^|`, `|!+|` — now writes the masthead header cell as `→`, the breadcrumb marker: the compact seeds left it empty (so a page seeded that way never got its breadcrumb) and `|!|` wrote `:<br>→`, which also asked for a description line nobody had written
- `commands.txt` no longer carries the `ANCHOR! ` prefix on a row whose parent the folder walk derives from its path; the prefix is written only where it is the datum (URLs, aliases, shell commands, files under no anchor folder, user-set parents, `orphans`) and every load fills the rest back from the folder walk — an older file with every prefix loads unchanged
- `patch` → `anchor` everywhere: the store field, config keys, CLI flags and log channels
- Inline description syntax `desc::` → `description::`; frontmatter is the sole description home (`.anchor` no longer carries one, and frontmatter wins when both exist)
- A path-backed command's `anchor` is derived from the folder walk alone; word-prefix inference remains only for rows no anchor folder encloses
- `+` (grandchildren) expansion, link-block membership and the already-linked check use DAG containment, not the anchor name
- Dispatch tables are written in Obsidian's own column-padded form
- The popup no longer writes `commands.txt` directly; electric CLI commands refuse to run while the daemon is up
- The full electric sweep runs through the daemon and memoizes DAG walks (8m37s → 3m35s on the reference vault)
- Dispatch separator is configurable (default `,  `)

### Removed
- `scanner_settings.file_roots`, `scanner_settings.skip_patterns`, `launcher_settings.obsidian_vault_name` and `launcher_settings.obsidian_vault_path`: each is now a load error naming its new home — `~/.config/anchor/config.yaml` `scan:` for the first two, Obsidian's vault registry for the pair
- Legacy anchor delegation (`(See anchor ~~[[NAME]]~~)`), `.anchor/config.yaml` and the `rid:` key
- `COMMANDS_LOCK` and the per-connection server thread
- `anchor.log`; `hook://` on release builds (dev builds keep it as a read alias); the `breadcrumb_children` config key
- Dead code: the Rust tmux path, `hotkey.rs`, the Obsidian strategy module, the render memo, the suffix-reclaim passes, the JS sample scripts, the 2025 `OLD/` tree

### Fixed

- **First launch on a clean Mac** (measured on a fresh macOS 26 VM): the installer hand-off was a crash loop — popup_server exited after spawning the installer, the supervisor respawned it five times, and a new user got six installer windows and a "popup server keeps crashing" alert. The supervisor now runs the installer itself while `~/.config/hookanchor/config.yaml` is absent and starts the popup once it exists. The `Resources/install_pending` marker is gone: it sat inside the code seal, so deleting it after install broke the signature, and under app translocation it could not be deleted at all.
- **Installer: Accessibility reported "Installed" on the dialog's OK alone**. The step now checks the grant after every OK, repeats with Check / Skip until it is real, and shows Skip as a failure.
- **Installer: Launch at Login is a LaunchAgent** (`~/Library/LaunchAgents/com.hookanchor.app.plist`), not a System Events login item: the AppleScript form raised a "HookAnchor wants access to control System Events" prompt on a clean Mac and stored a denial when it went unanswered. The uninstaller removes it.
- **Installer: "Force overwrite" renamed `config.yaml` to `.backup` before finding the shipped copy**; a bundle without one left no config at all. The copy is located first; nothing is renamed when it is missing.
- The macOS Documents / Desktop / Downloads prompt on every freshly built daemon: a user-declared folder command under a TCC-gated folder reached the anchorage disk walk during every electric rebuild; such a path is now never probed. The JS `log()` builtin takes any number of arguments (a two-argument call used to drop the message); action keys reach `config.js` as `ctx.<key>` (the shipped `text` action read a `ctx.params` that never existed, so `delay` was ignored); `clear_log` truncates the live `hookanchor-<date>.jsonl` instead of the retired `anchor.log`
- Command loss: the cross-process write race; the installer relaunch loop that clobbered the store from a stale cache; a single-file save keyed on a stem overwriting an unrelated command; the daemon never restarting after reboot (stale-socket false positive)
- Dispatch tables: the `+` grandchildren balloon; user prose deleted by the parser; a child duplicated when the user had pinned it; member rows silently lost on rebuild; a description edit reverting 30 s later; rename double-splice; a half-typed marker cell wiping the table; a deleted marker row recovered from the rows it left behind
- Crashes: UTF-8 panics on em-dashes and multibyte input in the popup; watcher death from a mutex-poison cascade; a Notion API key with a control character panicking the rescan worker; a `.tmuxp.yaml` with its own `session_name` breaking activation
- Latent-bug audits across ten subsystems: roughly two hundred fixes with regression tests, from frontmatter-writer corruption to zombie-pid liveness
- Intermittent 300–900 ms popup latency; popup position clobbered by an auto-center; the file-watcher stall from recompiling skip-pattern globs per event
- A clean-machine install no longer fails on a missing config dir; `ha --restart` survives the dying shell's SIGHUP

### Security
- `hook://` template injection: URL and CLI variable values are inserted after template expansion, closing a remote-code-execution path
- Keystroke injection checks Accessibility first and fails loudly instead of typing blind

## [1.3.0] - 2026-02-06

### Added
- **Targeted patch re-inference CLI**: `--infer-path <path>` and `--infer-children <command>` for re-inferring patches on a filtered subset of commands
- **Inline broken link marking**: `mark_broken_links` config field marks broken links with ~~strikethrough~~ directly in anchor file text
- **Filtered link lists**: `match` field on anchor file triggers for dated/non-dated partitioning (6 filtered triggers: `. -- .`, `. == .`, `:->`, `:=>` in bullet, table, and inline formats)
- **Cross-process bulk operation lock**: Prevents concurrent rescans and other bulk operations (`process_lock.rs`)
- **Unconditional file watcher event logging**: All watcher events now logged to anchor.log for diagnostics
- **Comprehensive test suite**: 356 unit tests + 4 end-to-end system tests
  - 54 new unit tests: inference engine (29), config parsing (19), rename operations (6)
  - 4 e2e tests behind `e2e` feature flag: server restart, popup startup time, full scan, command create/verify
  - Fixed 9 pre-existing broken tests (command parse format, upsert expectations, JS init)

### Changed
- **Config reorganization**: Moved scanner/file-discovery fields to `scanner_settings`, renamed `template_settings` to `action_settings`, moved `cloud_scan_roots` to `scanner_settings`
- **Documentation restructuring**: Consolidated into 4 user docs (User Guide, Config Reference, Config by Example, Programmer's Reference)
- **Command action migration**: Migrated JS action handlers to Rust built-ins and config.yaml wrappers (three-tier dispatch: Rust → config.yaml → config.js)
- **Popup settings reorganized** with sub-section comments (Display, Behavior, Rename, System)
- **Folder-to-patch map** now rebuilt on command updates so running server uses current paths

### Fixed
- Ghost command bug — `upsert_file()` no longer creates commands for deleted files (`path.exists()` guard)
- `ha -d` command redefine now updates existing command instead of creating duplicate

### Removed
- 444 lines of dead code: unused functions, fields, imports, `descriptions.rs` module
- 7 dead JS functions from config.js
- Inappropriate `print()` calls from background services
- Revoked Notion API key from config template

## [1.1.0] - 2026-01-31

### Added
- **Electric Anchor System**: Automatic anchor file management in `src/systems/anchor_tracking/`
  - Breadcrumb generation from patch hierarchy (`:>> [[Root]] > [[Projects]] > [[HA]]`)
  - Managed link list sections with configurable item templates
  - Broken links detection with ~~strikethrough~~ formatting
  - Trigger-based section scanning (breadcrumb, link_block, link_list, broken_links, terminator)
  - Reverse-order replacement engine with no-op detection
  - YAML front matter description sync (stub for Phase 5)
  - 174+ unit tests across 6 modules
- **CLI `--update-anchors`**: Process anchor files from command line
  - `ha --update-anchors` processes all anchor files
  - `ha --update-anchors <name>` processes a single anchor
- **Shared `is_member_of_anchor` function**: DRY membership logic used by both popup menu and Electric Anchor

### Changed
- **Popup menu membership**: Refactored `build_prefix_menu_commands()` to use shared `is_member_of_anchor`
- **Scanner integration**: Anchor file processing runs automatically after filesystem rescan

## [1.0.0] - 2026-01-26

### Added
- **GUI Installer**: Complete installation wizard with accessibility setup dialogs
  - Dialog-based accessibility permission guidance
  - Automatic Karabiner-Elements configuration
  - Login item setup for auto-start
  - URL handler registration
- **Comprehensive Uninstaller**: Two-phase uninstall with config preservation option
  - Phase 1: Remove app, Karabiner config, login items, processes
  - Phase 2: Optional config removal with DELETE confirmation
- **Beta Build System**: Separate beta builds for testing
  - `just build-beta` and `just deploy-beta` commands
  - Beta uses `~/.config/hookanchor-beta/` (isolated from production)
  - Separate app bundle: `HookAnchor Beta.app`
  - Separate URL scheme: `hookbeta://`
- **Development Environment Protection**:
  - `dev-setup.sh --check`: Verifies symlinks are correct (fails build if corrupted)
  - `dev-setup.sh --build`: Repairs/creates development environment
  - Automatic daily backup of history.db to `~/.hookanchor-backups/`
  - 30-day rolling backup retention with auto-pruning
  - Config files now version controlled in git
- **CLI Enhancements**:
  - `--define (-d)`: Create commands from command line
  - `--dump`: Export command data
  - `-a/--action` with keyword arguments
  - Improved `-p/-P/-f/-F` path/folder options
- **Swift Supervisor Improvements**:
  - Native global hotkey registration (Option+Space)
  - Configurable hotkey via config.yaml
  - Full letter key code support for custom hotkeys

### Changed
- **App Identity Constants**: `APP_NAME`, `APP_BUNDLE_NAME`, `CONFIG_DIR_NAME` used throughout
  - Enables proper beta vs production naming in all UI and messages
- **Architecture Refactoring** (R3: Thin UI Layers):
  - Extracted business logic from popup.rs to capabilities layer
  - Moved CLI command handlers to focused modules
  - Extracted window positioning utilities
  - Moved search helpers to command_ops
- **Build Process**:
  - Environment check runs before every build (fails fast if corrupted)
  - Auto-signing for headless command server operation
  - Symlink-based development (no binary copying)

### Fixed
- Native global hotkey registration in Swift supervisor
- Beta installer title and hotkey configuration
- Accessibility check using AXIsProcessTrusted
- Grabber output parsing including RULE: in URL
- Error handling when server is not running
- Flaky integration tests

### Removed
- Legacy comparison module (unused debug tool)

## [0.21.0] - 2026-01-12

### Added
- Lookup anchor template for config-driven child creation
- Unit tests for --define command

### Changed
- Refactored CLI action execution to use unified ActionExecutionContext
- Extracted PopupWithControl to popup_server_wrapper.rs
- Extracted setup_log_redirection to utils/logging.rs

## [0.20.1] - 2025-11-10

### Changed
- Improved data layer architecture for better reliability
  - Added single source of truth for config directory path (`get_config_dir()`)
  - Complete encapsulation of commands.txt and cache file paths within data layer
  - Removed duplicate path construction logic across modules
  - Enhanced data integrity by making it impossible to bypass singleton for data file access

## [0.17.0] - 2025-10-27

### Fixed
- **MAJOR FIX**: Virtual anchor creation now reuses existing commands instead of creating orphans
  - When a patch needs an anchor, the system now searches for ANY command (not just anchors) with the patch name
  - If found, sets the anchor flag on the existing command (e.g., folder entry becomes both folder and anchor)
  - Only creates new orphan anchor entry if no command exists with that name
  - Reduces orphan creation dramatically (from 430 to 0 in legacy import testing)
  - Example: `Doc! Manuals:folder` now becomes `Doc! Manuals:folder; F:=A` instead of creating `orphans! Manuals:; F:=A`
- Improved patch validation logic in `validate_and_repair_patches()` Phase 3

## [0.16.0] - 2025-10-21

### Added
- Added anchor flag ('a') support to mark commands as anchors independent of action type
- Added `is_anchor()` and `set_anchor()` accessor methods to Command struct
- Added anchor checkbox in command editor for toggling anchor status
- Added `--help vars`, `--help config`, and `--help fns` subcommands for detailed help

### Changed
- **BREAKING**: Commands now deduplicated by name only (not name+action+arg)
  - Only one command per name allowed in system
  - Keeps version with best metadata (patches > flags > newer)
- **BREAKING**: Deduplication now happens in `flush()` before saving
  - Both commands.txt and cache files always deduplicated
  - In-memory command list also deduplicated
- Changed all anchor action type checks to use `is_anchor()` method
  - Supports both legacy `action="anchor"` and new 'a' flag
  - Enables gradual migration from action type to flag-based anchors
- Updated all config templates to use `action: markdown` with `flags: a` instead of `action: anchor`
- Converted 885 anchor commands in commands.txt:
  - 682 → `markdown a` (.md files)
  - 196 → `notion a` (Notion URLs)
  - 7 → no action, just 'a' flag (empty args)
- Improved help system formatting to match actual YAML structure
- Made help subsections discoverable in main help message

### Fixed
- Fixed command editor anchor checkbox to check 'a' flag specifically (not action type)
- Fixed anchor flag being displayed in flags text field (now hidden and managed separately)
- Removed "Priority" checkbox from command editor (unused feature)

## [0.15.0] - 2025-10-20

### Added
- **NEW**: History viewer application with tree navigation and peek-on-hover functionality
  - Browse command history organized by patch hierarchy
  - Hover over folders to preview their history without changing filter
  - Execute historical commands directly from viewer
  - Navigate with arrow keys and Enter
- **NEW**: Anchor tree navigator widget for hierarchical navigation
  - Reusable tree navigation component
  - Returns both clicked and hovered patches for flexible UI
- Added centralized `get_binary_dir()` function with symlink resolution
  - Ensures binaries can be found reliably when CLI invoked via symlink
  - Consolidated binary path resolution across codebase
- Added '/' key binding in history viewer to open folders in Finder
  - Matches main popup behavior for consistency

### Changed
- **BREAKING**: Refactored CLI command structure
  - `ha` (no arguments) now shows help instead of launching popup
  - `ha --popup` explicitly launches popup interface
  - `ha --search` launches history viewer
  - Removed broken popup control commands that couldn't work from CLI
- **BREAKING**: Refactored rescan workflow to prevent stale entries
  - Now loads cache first, then merges commands.txt, then scans
  - Properly removes commands for deleted files
  - Prevents stale entries from being re-added after cleanup

### Fixed
- **CRITICAL**: Fixed duplicate history entry bug
  - Added database-level duplicate checking for "created" entries
  - Added duplicate checking for "modified" entries (60-second window)
  - Prevented 6,442 duplicate entries during testing
- **CRITICAL**: Fixed rescan to remove stale file entries
  - Files that no longer exist are now properly removed from commands
  - Reordered scan steps to prevent re-adding cleaned entries
  - Tested: Successfully removed 61 stale entries for renamed folder
- Fixed bogus modification entries in rescan
  - Only records modifications when file size actually changes
  - No longer creates modification entry when first setting file_size

## [0.14.0] - 2025-09-22

### Changed
- **BREAKING**: Refactored template variable creation to eliminate duplication
  - Simplified variable creation pipeline for better maintainability
  - Unified template context handling across actions
- Updated terminology from "submenu" to "prefix menu" throughout codebase for clarity

### Fixed
- Fixed ghost input to preserve original user input for anchor commands
- Fixed command server logging to show executed commands in anchor.log
- Improved JavaScript action function resolution for clear_log functionality

### Added
- Enhanced event logging and clear_log functionality
- Comprehensive Notion grabber diagnostics
- Better patch inference logging and debugging capabilities

## [0.13.0] - 2025-01-20

### Added
- **NEW**: GUI installer with automatic first-run trigger
- **NEW**: Global hotkey support and shell integration
- Robust uninstaller with preservation scripts in config folder
- Automatic deployment system building from personal configs

### Changed
- **BREAKING**: Removed embedded config fallback - now uses repo configs only
- Updated installer to use `config.yaml-latest-default.yaml` filename convention
- Improved anchor detection and template error handling

### Fixed
- **CRITICAL**: Installer now never overwrites files without force flag
- Fixed config system to eliminate legacy config file creation paths
- Fixed notion command execution by removing hardcoded bypass routes

### Removed
- Removed legacy config file creation paths
- Removed spawnDetached function (not needed with existing shell functions)

## [0.12.1] - 2025-01-20

### Fixed
- Fixed DOC command persistence issues
- Fixed submenu filtering and command editor rename feedback
- Fixed Command Editor window sizing and input field widths
- Fixed dialog window sizing by preventing competing resize commands

### Changed
- **BREAKING**: Removed `orphans_path` config option
- Improved command editor Enter key behavior and anchor matching
- Enhanced window position handling to prevent drift

### Removed
- Removed legacy orphans_path configuration

## [0.12.0] - 2025-01-20

### Added
- Square bracket navigation for popup hierarchy
- Comprehensive display logic with new build_submenu approach
- Multiple anchors per patch with preferred anchor selection
- Comprehensive rename system with confirmation dialogs

### Changed
- **BREAKING**: Refactored display logic with unified approach
- Implemented unified resolve_alias method for Command
- Added core/display module for display and filtering logic

### Fixed
- Fixed popup position drift by re-anchoring after resize
- Fixed scanner anchor recreation and removed orphan creation
- Fixed dialog box sizing to prevent button cutoff

### Removed
- Removed legacy keybindings and templates code paths

## [0.11.0] - 2025-01-20

### Added
- Comprehensive Notion scanning with limit and incremental updates
- Enhanced console output handling for command server
- Better timeout and iteration limits for Notion scanning

### Changed
- **BREAKING**: Implemented println! vs logging rules throughout system
  - CLI commands use println! for user output
  - Library code uses logging functions only
  - Popup/GUI code has no console output
- Converted high-volume logs to detailed_log system
- Simplified orphan processing to use anchor commands instead of file merging

### Fixed
- Fixed popup focus handling and rebuild improvements
- Fixed Notion scanning hang with proper timeout handling
- Fixed Notion logging visibility during verbose rescan

### Removed
- Removed incorrect println! usage throughout codebase

## [0.10.0] - 2025-01-20

### Changed
- **BREAKING**: Refactored template variable system from flat variables to object-based access
  - Changed from `{{previous_name}}` to `{{last_executed.name}}`
  - Changed from `{{YYYY}}` to `{{date.year}}`
  - All variables now use clean object notation for better organization
- Replaced volatile "previous" command tracking with stable "last_executed" from persistent state
- Converted JavaScript-based actions to first-class action types
  - Changed from `type: javascript` with `code: action_doc` to simply `type: doc`
  - Actions now have cleaner definitions with just `description` and `type`
- Removed redundant `tmux_activate` and `activate_anchor` action types
  - Their functionality can be achieved through regular `cmd` actions

### Added
- JavaScript evaluation support for template variable expansion
- `use_existing` flag for templates to edit existing commands vs creating new ones
- Better error messages including file paths for template operations

### Fixed
- Fixed alias template to use reliable `{{last_executed.name}}` instead of volatile `{{previous.name}}`
- Popup window position persistence improvements

### Removed
- Removed legacy flat variable names (last_executed_name, selected_name, etc.)
- Removed backward compatibility variables
- Removed duplicate action handlers (1password, slack, tmux, type_text)

## [0.9.0] - 2025-01-20

### Changed
- Complete Actions-based architecture refactor
  - All functionality now routes through unified Action system
  - Consistent action handling between CLI and GUI
  - Template system integration with actions

### Added
- Unified actions system with centralized configuration in config.yaml
- Template actions for creating new commands and files
- Execute method to server for action routing consistency
- JavaScript evaluation in templates

### Fixed
- Command editor cursor position bug
- Auto-add U flag to user-edited scanner commands

## [0.8.0] - 2025-01-10

### Changed
- Implemented safe URL handling architecture
  - URL schemes now handled via Apple Events, not command line arguments
  - Prevents system lockups from incorrect URL handling

### Added
- Comprehensive URL handling documentation
- Safety checks for URL processing

## [0.7.0] - 2025-01-07

### Changed
- Major supervisor architecture improvements
- Dispatcher architecture implementation
- Refactored executor into eval-based dispatcher with JavaScript runtime

### Added
- Clean server output handling
- Improved tmux session management
- Better error handling and logging

### Fixed
- tmux PATH issues in anchor action
- tmux session switching improvements

## [0.6.0] - 2025-01-06

### Added
- Comprehensive uninstall functionality with config preservation
- Automatic version archiving in build process
- Inverse file operation with perfect round-trip conversion

### Changed
- Improved build distribution script

## [0.5.0] - 2025-01-05

### Added
- Idle timeout to hide popup after inactivity
- Improved popup keyboard handlers

### Fixed
- Popup position issues
- tmux activation handling
