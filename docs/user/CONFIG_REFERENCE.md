# HookAnchor Configuration Reference
Complete reference for `~/.config/hookanchor/config.yaml`.

Each section below corresponds to a top-level key in the config file.

## Sections

1. [Popup Settings](#1-popup-settings) — Display layout, behavior, timeouts
2. [Launcher Settings](#2-launcher-settings) — Execution config, Obsidian integration, tmux
3. [History Viewer](#3-history-viewer) — History viewer display and key bindings
4. [Scanner Settings](#4-scanner-settings) — File discovery, scan roots, skip patterns
5. [Anchor File Settings](#5-anchor-file-settings) — Electric Anchor processing, triggers, link blocks
6. [Actions & Templates](#6-actions--templates) — Action settings, unified action system, template variables
7. [Grabber Rules](#7-grabber-rules) — Application context capture and suffix mapping

One key sits outside every section: `config_version`, written by the build script for distributed configs and compared against the binary at startup. Leave it alone.

---

## 1. Popup Settings

Controls the popup window appearance and behavior. Config key: `popup_settings`

### Popup Display

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `max_rows` | integer | 20 | Maximum rows displayed in the command list |
| `max_columns` | integer | 3 | Columns in multi-column grid layout |
| `max_characters` | integer | 30 | Maximum characters for command names before truncation |
| `max_window_size` | string | `"1700x1100"` | Maximum window dimensions (`"widthxheight"`) |
| `default_window_size` | string | `"600x400"` | Initial popup window size (`"widthxheight"`) |
| `show_popup_on_startup` | boolean | false | Show popup when app launches (false = run silently in background) |

### Popup Behavior

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `global_hotkey` | string | `"Option+Space"` | Global hotkey to show popup (e.g., `"Command+Shift+Space"`, `"Option+\``") |
| `run_in_background` | boolean | false | Keep popup_server running for instant activation |
| `idle_timeout_seconds` | integer | 60 | Seconds of inactivity before auto-hiding popup |
| `anchor_timeout_seconds` | integer | 180 | Seconds to remember last executed anchor |
| `countdown_seconds` | integer | 5 | Grabber countdown duration in seconds |
| `merge_similar` | boolean | true | Group commands with shared prefixes into submenus |
| `word_separators` | string | `" ._-"` | Characters that define word boundaries for merging |
| `preferred_anchor` | string | `"markdown"` | Preferred action type when multiple anchors exist for a anchor |
| `listed_actions` | string | `"app,url,folder,cmd,chrome"` | Comma-separated list of action types shown in the editor dropdown |

- **`global_hotkey`** — Read by the Swift supervisor process. Supports modifier+key combinations like `"Option+Space"`, `"Command+Shift+Space"`, `"Control+Option+Command+Space"`. Changes require app restart.
- **`listed_actions`** — Can use YAML block scalar for long lists: `listed_actions: > alias,app,console,...`

### Rename Behavior

Controls what gets renamed when a command name is edited in the popup.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `rename_doc` | boolean | false | Rename the document file when its command name changes |
| `rename_folder` | boolean | false | Rename anchor folder when its command name changes |
| `rename_anchor` | boolean | false | Update anchor name and all child commands when anchor is renamed |
| `rename_prefix` | boolean | false | Update commands sharing a prefix when the prefix command is renamed |

### Logging & Developer

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `verbose_logging` | boolean | false | Enable detailed debug logging to `~/.config/hookanchor/anchor.log` |
| `max_log_file_size` | integer | 1000000 | Log file size threshold (bytes) before clearing (default: 1MB) |
| `skip_permissions_check` | boolean | false | Skip macOS Accessibility permission check on startup |
| `show_command_server_terminal` | boolean | false | Show Terminal window for command server |
| `developer_mode` | string | *(null)* | `"true"`, `"false"`, or a hostname to enable on a specific machine |
| `log_retention_days` | integer | 7 | Days of main-log history to keep. Enforced at daemon start and on each day roll |

- **`developer_mode`** — When set to a hostname string (e.g., `"my-macbook.local"`), developer mode activates only on that machine. Controls build verification behavior.

---

## 2. Launcher Settings

Controls command execution, JavaScript runtime, and application integration. Config key: `launcher_settings`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `js_timeout_ms` | integer | 5000 | Maximum milliseconds for JavaScript action execution |
| `obsidian_app_name` | string | `"Obsidian"` | Obsidian application name |
| `flip_focus` | boolean | false | Flip focus to previous app and back during grabber countdown |
| `tmux_startup_command` | string | *(null)* | Command to run in tmux session after activation |

- **`flip_focus`** — When true, the grabber flips to the previous application and back during the countdown so it can capture that app's context. When false, the user manually switches focus during the countdown.
- **Which Obsidian vault opens a file** — Obsidian's own vault registry (`~/Library/Application Support/obsidian/obsidian.json`): the registered vault with the longest path containing the file, opened by its folder name; a file in no registered vault opens in the default app. `obsidian_vault_name` and `obsidian_vault_path` are retired — either key in `config.yaml` is a load error until removed.

---

## 3. History Viewer

Settings for the history viewer GUI. Config key: `history_viewer`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `viewable_history_limit` | integer | 50000 | Maximum history entries to load |
| `tree_sidebar_width` | float | 250.0 | Tree sidebar width in pixels |
| `tree_sidebar_min_width` | float | 50.0 | Minimum sidebar width in pixels |
| `tree_indent_pixels` | float | 10.0 | Indentation per tree level in pixels |
| `tree_show_guides` | boolean | true | Show tree indent guide lines |
| `peek_on_hover` | boolean | true | Show history details on tree item hover |
| `history_retention_days` | integer | 90 | Days of command history to keep before deletion — the knob that bounds `history.db` growth |
| `history_max_rows` | integer | 100000 | Row-count backstop. If the count still exceeds this after the time-window delete, the oldest rows are trimmed to it |

### Key Bindings

```yaml
history_viewer:
  key_bindings:
    edit_selection: ";"    # Key to edit the selected history item
```

---

## 4. Scanner Settings

Controls filesystem scanning for commands, anchors, and documents. Config key: `scanner_settings`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `scan_interval_seconds` | integer | 600 | Seconds between automatic filesystem rescans |
| `shallow_poll_seconds` | integer | 60 | Seconds between polls of each shallow scan root (a `scan:` entry not ending in `/**`). A shallow root has no FSEvents stream; each poll lists it once and feeds what changed to the watcher. The same poll notices a deep root appearing or vanishing (a new `doc/`) and reopens the watcher over it. `0` turns polling off |
| `anchor_page_depth` | integer | 0 | 0 = off. N seeds an anchor page into every page-less folder up to N levels below each `.anchor` root (1 = the root and its children). Honors the `scan:` set, never dot-folders, and only inside a registered Obsidian vault. The first pass at a new value lists the folders in a dialog; *Cancel* resets it to 0 |
| `doc_file_extensions` | string | `"pdf,doc,docx,xls,xlsx,ppt,pptx,` | Comma-separated file extensions that generate DOC-type commands |
| | | `txt,rtf,pages,numbers,key"` | |
| `display_file_extensions` | string | *(defaults to doc_file_extensions)* | Comma-separated file extensions shown in anchor doc `$ ls` listings |
| `anchor_tree_root` | string | `"~/anchors"` | Root path for the anchor tree (tilde-expanded) |
| `delete_broken_aliases` | boolean | true | Automatically remove aliases whose targets no longer exist |
| `realtime_watch` | boolean | true | Enable filesystem watcher for live `.md` change detection |
| `realtime_debounce_ms` | integer | 500 | Debounce interval (ms) for file watcher events |
| `auto_reanchor` | boolean | true | When a new anchor appears, re-parent commands under its folder that are currently attached to an ancestor anchor |
| `max_commands` | integer | 10000 | Reject a save that would exceed this many commands, as suspected corruption |
| `fsevents_silence_restart_secs` | integer | 600 | Restart the FSEvents watcher after this many seconds with no events — macOS can stop delivering silently |
| `periodic_rescan_startup_grace_secs` | integer | 60 | Ignore popup-triggered periodic rescans within this many seconds of daemon start |
| `probe_tcc_folders` | boolean | false | Stat and canonicalize paths under the macOS consent-gated folders (`~/Documents`, `~/Desktop`, `~/Downloads`, `~/Pictures`, `~/Movies`, `~/Music`, `/Volumes`). `false`: such a path is used as written and never probed, so a command pointing there never raises the consent prompt; a folder the `scan:` set lists is scanned either way. `true`: probe like any other path (symlinks resolve; macOS asks once per folder) |
| `front_matter_whitelist_extra` | string | *(none)* | Extra characters allowed unencoded when HookAnchor writes YAML front matter. Alphanumerics are always allowed; `:` and `%` always encoded |
| `deferred_validate` | map | *(defaults)* | Batch-validation retry policy — see below |
| `electric_throttle` | map | *(defaults)* | Cooperative-yield throttle for the electric rebuild loop — see below |

- **`realtime_watch`** — When true, HookAnchor watches the deep roots of the `scan:` set for `.md` file changes and processes anchor docs automatically. When false, anchor docs are only processed on manual rescan.
- **`display_file_extensions`** — If not set, falls back to `doc_file_extensions`. Controls which files appear in `$ ls` file list triggers.

### The scan set — `~/.config/anchor/config.yaml` `scan:`

The folders HookAnchor scans, watches and polls are not in `config.yaml`. They are the `scan:` list of the anchor config, `~/.config/anchor/config.yaml`, shared with every anchor tool (`scanner_settings.file_roots` and `skip_patterns` were retired — either key is a load error until removed). The installer seeds the file when absent. The list is ordered: a leading `!` excludes, the **last** matching entry decides, and a path no entry matches is out.

```yaml
scan:
  # deep: recursed and watched live (FSEvents)
  - ~/Documents/**
  - /Applications/**
  # shallow: each repo root's own entries, polled
  - ~/code/*/*
  # each repo's doc/ folder, deep
  - ~/code/*/doc/**
  # hidden folders (.git, .obsidian)
  - "!**/.*/**"
  - "!**/node_modules/**"
  - "!**/target/**"
  # .app internals; the .app itself stays a command
  - "!**/*.app/*/**"
```

`*` stays inside one folder, `**` crosses any number, and an entry ending in `/**` also covers the folder itself. Quote an entry that starts with `!` or `*`. Matching is case-sensitive. A file no entry matches is outside the scan: its commands are left alone; a file an exclude decides out loses its scanner-made command at the next rescan.

**Exclude a tool's cache when it writes inside a folder you anchor.** Files another program keeps under a scanned path are indexed as real children, and the anchor's page lists them. Exclude them with a precise glob: `!**/skills/synced/**`, not `!**/synced/**`, so one tool's cache is skipped and no ordinary folder of the same name is. `!**/*.app/*/**` in the shipped list is an example.

### Cloud Scan Roots

Optional cloud service scanning. Currently supports Notion.

```yaml
scanner_settings:
  cloud_scan_roots:
    - type: notion
      limit: 0                # Pages to scan (0 = disabled)
      incremental: false       # Only scan changes since last scan
      root: ""                 # Page/workspace ID (empty = all)
      api_key: ""              # Notion API key (ntn_ or secret_)
```

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Cloud service type (currently only `"notion"`) |
| `limit` | integer | Pages to scan per cycle (0 = disabled) |
| `incremental` | boolean | Only scan pages changed since last scan |
| `root` | string | Page or workspace ID to scope scanning (empty = all accessible) |
| `api_key` | string | API key for the service |

---

### Deferred validation retries

Config key: `scanner_settings.deferred_validate`. The batch validator re-derives every command's anchor; when the command set advances mid-pass the apply is fenced off and retried. These bound that retry loop.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `max_retries` | integer | 30 | Total retries before giving up and waiting for the next store write to restart validation |
| `burst_retries_before_throttle` | integer | 5 | First N retries fire immediately, so a single edit settles without delay |
| `throttle_delay_ms` | integer | 1000 | Delay between retries once the burst budget is spent |
| `log_canary_diffs` | boolean | false | Log one line per anchor field the deferred pass changes, not just the per-pass count. Verbose by design |

### Electric throttle

Config key: `scanner_settings.electric_throttle`. A full electric pass can write hundreds of files; yielding between writes keeps Obsidian's own watcher from choking.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `yield_warmup_anchors` | integer | 20 | First N writes run at full speed, so a small delta finishes without yielding at all |
| `yield_after_anchors` | integer | 10 | After warmup, yield every N writes |
| `yield_sleep_ms` | integer | 100 | Sleep per yield |
| `progress_log_interval` | integer | 100 | Log progress every N rebuilds |

---

## 5. Anchor File Settings

Controls Electric Anchor — automatic processing of anchor docs. Config key: `electric` (`anchor_file` is read as the legacy spelling)

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `page_width` | integer | 120 | Target line width for word-wrapping link blocks |
| `line_width_tolerance` | integer | 20 | Allow lines to exceed `page_width` by this many chars before reflowing |
| `prefer_wiki_links` | boolean | true | Use `wiki links` where the vault allows them: a root `.anchor` above the page declares `wikilinks: true`. Elsewhere a link inside the page's vault is a relative markdown link and a link across vaults is a `ha://` URL. `false` writes `ha://` everywhere |
| `heal_relative_links` | boolean | true | Re-point a relative markdown link whose target is gone at the one file in the page's vault that carries its basename, when HookAnchor saw that file move from the link's path; 0 or 2+ candidates leave it alone, logged as `HEAL:` |
| `description_sync` | boolean | false | Copy a page's frontmatter description into the dispatch-table cells that list it and harvest an edited cell back into the store and the frontmatter. Off: a dispatch cell is plain text owned by its page — never filled from the store, never written back |
| `breadcrumb_width` | integer | 0 | Line width for breadcrumb children wrapping (0 = no limit, all on one line) |
| `mark_broken_links` | boolean | false | Wrap broken `~~links~~` in `~~strikethrough~~` in user text |
| `direct_children_only` | boolean | false | List only direct children in breadcrumb children and link lists, excluding commands attached to a descendant anchor |
| `synthetic_root_name` | string | `"_top"` | Label for the synthetic root anchor used as the walk terminus when a file has no real enclosing anchor |
| `obsidian_wiki_extensions` | string | `"pdf,png,jpg,..."` | Comma-separated file extensions that Obsidian can open via `~~wiki links~~` |
| `redirect_indicator` | string | *(regex)* | Regex pattern to detect redirect/delegation files |

- **`breadcrumb_width`** — When non-zero, overrides `page_width` specifically for breadcrumb children lines. When 0, all children appear on one line.
- **`line_width_tolerance`** — Provides slack before reflowing to reduce git diff noise. A line won't be reflowed unless it exceeds `page_width + line_width_tolerance`.
- **`obsidian_wiki_extensions`** — Default: `"pdf,png,jpg,jpeg,gif,svg,mp3,mp4,webm,wav,ogv,webp,xlsx,xls,docx,doc,pptx,ppt,csv,txt"`. Files with these extensions use `~~wiki link~~` format; others use `ha://` URLs.

### Dispatch tables

Config key: `electric.dispatch`. Governs the masthead table on an anchor page — the marker row and the zone it computes.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `default_marker` | string | `"..."` | The marker row appended to a dispatch table that has none, so no table is frozen by omission. Any marker: `...`, `ooo`, `---`, `^^^`, `+++`, or `.` for a deliberately empty zone. Empty string disables the append |
| `exclude_extensions` | string | `""` | Comma-separated file types no electric zone lists (e.g. `"svg"`). A figure is linked from the prose that shows it, never from a spine, so without this it sits in `...` forever; a folder holding only such files gets no `Sub/` entry |
| `catchall_scope` | string | `"not-in-document"` | How far the `...` catch-all looks for an existing link before omitting a child: `all-links` (omit nothing), `not-in-dispatch` (only the table's own hand rows suppress), `not-in-document` (a link anywhere in the page suppresses) |
| `group_threshold` | integer | 8 | Minimum children before auto-grouping kicks in |
| `trailing_separator` | boolean | false | Append one more separator after the last entry in an emitted cell, leaving the cursor past a separator ready for a new entry |

### Hooks

Config key: `electric.hooks`. An anchor's **non-file hooks** — URL, app, 1Password and shell hooks, user aliases, any file hook whose file lives outside the anchor's own folder, and a second name for a file inside it — live in the `hooks:` key of the anchor's `.anchor`. The map is the source of truth; the command store is its cache. Off by default.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `enabled` | boolean | false | Master switch. Off: no `hooks:` key is read or written. |
| `delete_tripwire` | integer | 3 | A single load that would delete more than this many hooks is refused as a suspected truncation. |
| `fallback_anchor` | string | *(unset)* | Slug or name of the anchor that takes a new hook whose parent resolves to no anchor. Unset: such a save fails with an error naming the hook. |

```yaml
# <anchor>/.anchor
slug: FOO
hooks:
  FOO Site: https://foo.example          # short form: hook name → target
  FOO Vault:                             # map form: target plus action, flags, host keys
    target: FOO Login
    action: 1pass
    description: the team vault
```

The short form `Name: target` is used when the hook has no flags or other keys and its action is the one HookAnchor infers for a URL target; everything else is the map form. Edit or add an entry to change or create a hook; delete it to delete the hook. A hook belongs to the anchor whose `.anchor` declares it, so moving an entry between `.anchor` files moves the hook, and anchor inference never re-parents a declared hook by its name. A `.anchor` that does not parse changes nothing and raises an error.

HookAnchor rewrites only the `hooks:` block of a `.anchor` whenever one of its hooks changes in the store (the popup editor, `ha --define`, templates), keeping every other byte; its own writes never trigger a reload. An anchor declared only in its page's front matter gets a `.anchor` on its first hook. A new hook saved under a parent that is no anchor goes to the nearest anchor above the parent's folder, else to `fallback_anchor`.

> **Quiescence windows are not user-configurable.** HookAnchor uses a two-tier quiescence scheduler with fixed intervals (**2 s** fast / **30 s** slow) keyed on whether your save changed the dispatch-table trigger surface. The old `file_update_delay` / `trigger_update_delay` knobs were removed; delete them from any hand-written config.

### Triggers

Triggers define regex patterns that identify managed sections in anchor docs. Each trigger has a `type` and a `trigger` pattern.

| Trigger Type | Purpose |
|-------------|---------|
| `breadcrumb` | Ancestor path line (e.g., `:>>`) |
| `link_block` | Free-form block of wiki links |
| `link_list` | Formatted list of child links with templates |
| `file_list` | Auto-generated file listing from anchor folder |
| `broken_links` | Section listing broken links |
| `terminator` | Pattern that ends managed content (e.g., triple blank line) |

#### Trigger Fields

| Field | Type | Applies To | Description |
|-------|------|-----------|-------------|
| `type` | string | all | Trigger type (see table above) |
| `trigger` | string | all | Regex pattern matching the section header |
| `item` | string | link_list, file_list | Template for each item (e.g., `"{smart_link} - {description}"`) |
| `match` | string | link_list | Regex to filter which children appear by command name |
| `reverse` | boolean | link_list | Reverse sort order (e.g., for reverse-chronological dated entries) |
| `separator` | string | link_list | Separator between items (default: newline). Use `", "` for inline lists |
| `display_file_extensions` | string | file_list | Per-trigger extension filter (overrides global `display_file_extensions`) |

#### Link List Item Templates

Item templates use `{variable}` syntax (single braces, not `{{double}}`):

| Variable | Description |
|----------|-------------|
| `{smart_link}` | Wiki link or ha:// URL depending on `prefer_wiki_links` setting |
| `{description}` | Command's description from YAML front matter |
| `{name}` | File name (used in file_list triggers) |

#### Default Triggers

```yaml
anchor_file:
  triggers:
    - type: breadcrumb
      trigger: "^:>>"

    # . __ . — all children
    - type: link_list
      trigger: '^\.\s__\s\.'
      item: "{smart_link} - {description}"

    # . -- . — non-numeric children only
    - type: link_list
      trigger: '^\.\s--\s\.'
      item: "{smart_link} - {description}"
      match: "^[^0-9]"

    # . == . — numeric children only, reverse chronological
    - type: link_list
      trigger: '^\.\s==\s\.'
      item: "{smart_link} - {description}"
      match: "^[0-9]"
      reverse: true

    # :-> — compact comma-separated, non-numeric
    - type: link_list
      trigger: '^:->'
      item: "{smart_link}"
      match: "^[^0-9]"
      separator: ", "

    # :=> — compact comma-separated, numeric, reverse
    - type: link_list
      trigger: '^:=>'
      item: "{smart_link}"
      match: "^[0-9]"
      reverse: true
      separator: ", "

    # Table variants (. __ ., . -- ., . == . inside markdown tables)
    - type: link_list
      trigger: '^\|\s*\.\s__\s\.\s*\|.*\n\|[-| ]+\|'
      item: "| {smart_link} | {description} |"

    # $ ls — list files in anchor folder
    - type: file_list
      trigger: '^\$\sls'
      item: "{name}"

    - type: broken_links
      trigger: "^Broken links:"

    - type: terminator
      trigger: '^\s*\n\s*\n\s*\n'
```

---

### Dispatch Sections

A dispatch section starts at an initiator: a table row's first cell — `| -Name- |`, or `| -[Name](own-file.md)- |` on a page whose vault takes no wiki links — or the bare `= = Name = =` line for the list form. Each form is a `type: dispatch` trigger in the list above. What the table lists, and in what order, is set by its separator row (`...`, `ooo`, `---`, `+++`, `^^^`, `.`): see the [User Guide](USER_GUIDE.md#the-dispatch-table).

#### The header's right cell

Two markers are live in the cell beside the initiator. Join them with `<br>`; either may come first.

| Marker | What HookAnchor writes after it |
|--------|--------|
| `→` (or `->`, `>`) | The breadcrumb: the chain of anchors from the root down to this page, rewritten whenever the chain changes |
| `:` | The page's one-line description |

A header with neither marker is left exactly as you typed it.

---

## 6. Actions & Templates

The action system defines all behaviors in HookAnchor — templates for creating commands, keyboard shortcuts, and command actions. This section covers two config keys that work together: `action_settings` for defaults and `actions` for the action definitions themselves.

### Action Settings

Controls default template selection when creating new commands. Config key: `action_settings`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `default_anchor_template` | string | `"sub_markdown"` | Template used when an active anchor exists but no template is found in the hierarchy |
| `default_no_anchor_template` | string | `"sub_markdown"` | Template used when no active anchor is set |

### Actions

All action definitions. Config key: `actions`

Each action has a name (the YAML key) and a set of fields. Actions are stored internally as a flexible key-value map — any field can be added and accessed from JavaScript.

#### Common Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `description` | string | What this action does |
| `action_type` | string | Behavior type (see Action Types below) |
| `key` | string | Optional keyboard binding (triggers from popup) |
| `arg_type` | string | What the `arg` contains: `"file"`, `"folder"`, or `"url"` |
| `close_popup` | boolean | Whether to close the popup after executing |

#### Action Types

Every command has an action type that determines what happens when it runs. Types marked **JS** are implemented in `config.js` and can be customized (see [Programmer's Reference § 2](PROGRAMMERS_REFERENCE.md#2-action-types)). Any unrecognized type dispatches to `config.js` as `action_<type>()`.

| Type | JS | Description |
|------|----|-------------|
| `1pass` | ✓ | Open 1Password Quick Access with search term |
| `alias` | | Execute another command by name |
| `anchor` | ✓ | Smart dispatch: infers type from argument and saves last anchor |
| `app` | | Launch or activate application |
| `cmd` | | Execute shell command (`W` flag for Terminal window) |
| `console` | ✓ | Terminal modes: background, interactive (`I`), auto-close (`C`) |
| `contact` | ✓ | Search and open in Contacts app |
| `edit` | ✓ | Open file in `$EDITOR` or default text editor |
| `insert` | ✓ | Type text directly from argument |
| `markdown` | | Open markdown file (Obsidian if in vault, else default app) |
| `noop` | | No operation (virtual anchors) |
| `obsidian` | | Open file in Obsidian |
| `open_file` | | Open file with default application |
| `open_folder` | | Open folder in Finder (resolves relative paths against vault root) |
| `open_url` | | Open URL in browser (`browser` param for specific browser) |
| `popup` | | Control popup: show, hide, toggle, navigate, etc. |
| `shell` | | Execute shell command |
| `slack` | ✓ | Navigate to Slack channel |
| `template` | | Create commands from templates |
| `text` | ✓ | Type text via keyboard simulation (reads from file) |

**Config.yaml wrapper actions** — These are defined in the `actions:` section as wrappers around base types. You can modify or add your own:

| Name | Base Type | Parameters |
|------|-----------|------------|
| `brave` | `open_url` | `browser: "Brave Browser"` |
| `chrome` | `open_url` | `browser: "Google Chrome"` |
| `doc` | `open_file` | *(default application)* |
| `firefox` | `open_url` | `browser: "Firefox"` |
| `folder` | `open_folder` | *(resolves relative paths)* |
| `notion` | `open_url` | *(opens Notion URL)* |
| `obs_url` | `app` | `app: "Obsidian"` |
| `safari` | `open_url` | `browser: "Safari"` |
| `tmux` | `activate_tmux` | *(delegates to JS)* |
| `url` | `open_url` | *(default browser)* |
| `work` | `open_url` | `browser: "Google Chrome Beta"` |

#### Template Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `operations` | list | List of operations to perform (see Template Operations) |
| `edit` | boolean | Open editor dialog before saving |
| `use_existing` | boolean | Reference existing command if name matches |
| `grab` | integer | Grabber countdown seconds before capture |
| `file_rescan` | boolean | Rescan filesystem after creation |
| `validate_last_executed_folder` | boolean | Require the last executed command to have a folder |
| `lookup_anchor_template` | boolean | Look up template from anchor hierarchy instead of using this one |

#### Popup Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `popup_action` | string | Popup command: `execute_command`, `navigate`, `show_history_viewer`, `activate_anchor`, `navigate_up_hierarchy`, `navigate_down_hierarchy`, `show_folder`, `show_keys`, `exit`, `force_load`, `force_rebuild`, `toggle_show_files`, `tmux`, `show_contact` |
| `dx` | integer | Horizontal navigation offset (for `navigate` action) |
| `dy` | integer | Vertical navigation offset (for `navigate` action) |
| `search` | string | Search text template (for `show_contact` action) |

#### Open URL Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `url` | string | URL to open (supports `{{variables}}`) |
| `browser` | string | Browser application name (e.g., `"Google Chrome"`, `"Safari"`) |

#### Shell Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `command` | string | Shell command to execute |
| `windowed` | boolean | Execute in a Terminal window instead of headless |

#### Text Action Fields

| Field | Type | Description |
|-------|------|-------------|
| `delay` | float | Seconds to wait before typing (default: 1.0) |

### Template Operations

Templates use an `operations` list to define what to create. Each operation has a `type` field.

#### Operation Types

| Type | Purpose | Fields |
|------|---------|--------|
| `command` | Create a new command | `name`, `action`, `arg`, `anchor`, `flags`, `edit`, `use_existing` |
| `create` | Create a new file | `file`, `contents` |
| `append` | Append to existing file | `file`, `contents`, `after` |
| `clip` | Copy text to clipboard | `contents` |

- **`command`** — All string fields support `{{variable}}` expansion. The `flags` field can include `"A"` to mark the command as an anchor.
- **`create`** — Creates parent directories automatically. If the file already exists, it is overwritten.
- **`append`** — If `after` is specified, the content is inserted after the first line matching that text. If the `after` line isn't found, it is added first, then content appended below it.
- **`clip`** — Copies the expanded `contents` to the system clipboard.

#### Example: Multi-operation template

Three scalars below are folded across two lines. YAML turns the fold into a single space, so each value is exactly what one long line would give — written this way because a fenced line wider than the pane is soft-wrapped by Obsidian and loses its alignment.

```yaml
add_paper_markdown:
  action_type: template
  key: "Cmd+Shift+P"
  edit: true
  operations:
    - type: create
      file: "~/papers/{{date.year}}-{{date.month}}-{{date.day}}
        {{input}}.md"
      contents: ""
    - type: command
      name: "{{date.year}}-{{date.month}}-{{date.day}} {{input}}"
      action: "markdown"
      arg: "~/papers/{{date.year}}-{{date.month}}-{{date.day}}
        {{input}}.md"
      anchor: "Papers"
    - type: append
      file: "~/papers/Papers.md"
      after: "## Papers"
      contents: |
        - ~~[[{{date.year}}-{{date.month}}-{{date.day}} {{input}}]]~~
    - type: clip
      contents: '~~[[{{date.year}}-{{date.month}}-{{date.day}}
        {{input}}]]~~ '
```

### Template Variables

Templates use `{{expression}}` syntax with JavaScript evaluation. Variables are organized as objects:

#### `input` / `raw_input` (strings)

| Variable | Description |
|----------|-------------|
| `input` | User-typed text (with alias expansion in popup) |
| `raw_input` | Original text before alias expansion |

#### `selected` (command object)

The currently selected command in the popup.

| Property | Description |
|----------|-------------|
| `selected.name` | Command name |
| `selected.path` | File path (same as `arg`) |
| `selected.arg` | Alias for `path` |
| `selected.anchor` | Anchor/category name |
| `selected.action` | Action type (e.g., `"markdown"`, `"url"`) |
| `selected.flags` | Command flags (e.g., `"A"` for anchor) |
| `selected.folder` | Parent folder of path (throws error if empty) |

#### `last_executed` (command object)

The most recently executed command. Same properties as `selected`.

#### `last_anchor` (command object)

The most recently activated anchor. Same properties as `selected`. Persists for `anchor_timeout_seconds`.

#### `date` (date/time object)

| Property | Example | Description |
|----------|---------|-------------|
| `date.year` | `"2026"` | Four-digit year |
| `date.year2` | `"26"` | Two-digit year |
| `date.month` | `"02"` | Zero-padded month |
| `date.month_short` | `"2"` | Month without padding |
| `date.month_name` | `"February"` | Full month name |
| `date.month_abbr` | `"Feb"` | Abbreviated month name |
| `date.day` | `"04"` | Zero-padded day |
| `date.day_short` | `"4"` | Day without padding |
| `date.weekday` | `"Tuesday"` | Full weekday name |
| `date.weekday_abbr` | `"Tue"` | Abbreviated weekday |
| `date.hour` | `"14"` | 24-hour format, zero-padded |
| `date.hour12` | `"2"` | 12-hour format |
| `date.minute` | `"30"` | Zero-padded minute |
| `date.second` | `"05"` | Zero-padded second |
| `date.ampm` | `"PM"` | AM or PM |
| `date.timestamp` | `1738682400` | Unix timestamp (number) |
| `date.iso` | `"2026-02-04T14:30:05"` | ISO 8601 format |

#### `grabbed` (grabber context object)

Available after a grab operation (when template has `grab` field set).

| Property | Description |
|----------|-------------|
| `grabbed.action` | Captured action type (e.g., `"url"`, `"folder"`) |
| `grabbed.arg` | Captured argument (URL, path, etc.) |
| `grabbed.app` | Application name that was captured |
| `grabbed.title` | Window title of captured app |
| `grabbed.text` | Selected text (if available) |
| `grabbed.suffix` | Suffix from grabber_suffix_map match |

#### `env` (environment object)

| Property | Description |
|----------|-------------|
| `env.home` | Home directory path |
| `env.user` | Username |
| `env.hostname` | Machine hostname |
| `env.os` | Operating system (e.g., `"macos"`) |
| `env.config_dir` | HookAnchor config directory path |

#### JavaScript Expressions

Template expressions are full JavaScript. Examples:

```yaml
name: "{{input.toUpperCase()}}"
arg: "{{last_executed.folder}}/{{input}}.md"
name: "{{date.year}}-{{date.month}} {{input}}"
contents: "Created by {{env.user}} on {{date.iso}}"
```

### Key Format

Keys can be specified as:
- **Single characters**: `"a"`, `"1"`, `"/"`, `"="`, `"'"`, `"!"`, `"*"`, `">"`, `"+"`
- **Special keys**: `"Escape"`, `"Enter"`, `"Tab"`, `"Delete"`
- **Arrow keys**: `"ArrowUp"`, `"ArrowDown"`, `"ArrowLeft"`, `"ArrowRight"`
- **Named keys**: `"Backtick"`, `"Plus"`, `"Minus"`
- **With modifiers**: `"Cmd+D"`, `"Cmd+Shift+P"`, `"Cmd+F"`, `"Cmd+/"`, `"Cmd+Shift+2"`

---

## 7. Grabber Rules

Rules for capturing context from the active application to create new commands. Config key: `grabber_rules`

Each rule is evaluated in order. The first rule whose `matcher` returns a non-null value wins.

### Rule Fields

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Rule display name |
| `matcher` | string | JavaScript expression returning captured value or `null` |
| `action` | string | Action type for the created command |
| `group` | string | Anchor/group for the created command |

### Matcher Context

Variables available in matcher expressions:

| Variable | Description |
|----------|-------------|
| `bundleId` | Application bundle identifier (e.g., `"com.google.Chrome"`) |
| `app` | Application display name |
| `title` | Window title |
| `props.url` | Current URL (browsers) |
| `props.selection` | Selected file path (Finder) |
| `props.path` | Current directory path (Finder) |
| `props.recommendedAction` | Suggested action type based on selection (e.g., `"folder"`, `"anchor"`, `"markdown"`) |
| `props.channel` | Channel name (Slack) |

### Grabber Suffix Map

Optional mapping from regex patterns to command name suffixes. Config key: `grabber_suffix_map`

```yaml
grabber_suffix_map:
  "@github": "github\\.com"
  "@docs": "docs\\.google\\.com"
  "@stack": "stackoverflow\\.com"
```

When a grabbed URL matches a pattern, the corresponding suffix is appended to the command name.

---

## Configuration File Location

The config file is at `~/.config/hookanchor/config.yaml`. HookAnchor creates it with defaults on first run. A companion JavaScript file at `~/.config/hookanchor/config.js` defines custom action functions.

Environment variables can be used in config values with `${VAR_NAME}` syntax (e.g., `${HOME}`). Tilde (`~`) is expanded in path fields.
