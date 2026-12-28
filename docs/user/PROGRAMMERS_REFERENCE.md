# Programmer's Reference
Advanced configuration guide for extending HookAnchor with scripting.

---

---

Covers the template variable system, action type catalog, JavaScript built-in functions, custom action authoring, and grabber rule writing.

For config field definitions, see [CONFIG_REFERENCE.md](CONFIG_REFERENCE.md). For practical examples, see [CONFIG_BY_EXAMPLE.md](CONFIG_BY_EXAMPLE.md).

**Contents**

**Part I — [Scripting in config.yaml](#part-i--scripting-in-configyaml)**

Template expressions and the action type catalog — everything you configure directly in `config.yaml`.

1. [Template Variables and Expressions](#1-template-variables-and-expressions) 
2. [Action Types](#2-action-types) 

**Part II — [Extending HookAnchor via config.js](#part-ii--extending-hookanchor-via-configjs)**

Custom behavior authored in `~/.config/hookanchor/config.js` — the ctx object, built-in function library, custom actions, grabber rules, and cloud integrations.

3. [The ctx Object](#3-the-ctx-object) 
4. [Built-in Functions](#4-built-in-functions) 
5. [Writing Custom Actions](#5-writing-custom-actions) 
6. [Writing Grabber Rules](#6-writing-grabber-rules) 
7. [Cloud Scan Roots](#7-cloud-scan-roots) 

## Part I — Scripting in config.yaml

Template fields in `config.yaml` use `{{...}}` expressions with full JavaScript evaluation. This section covers the available variables and the catalog of action types you can reference.

### 1 Template Variables and Expressions

Templates use JavaScript evaluation inside `{{...}}` expressions. Any valid JavaScript expression that returns a string can be used. Fragments below are fields inside an `operations:` entry unless shown otherwise.

#### Variable Objects

##### `input` (String)

The text the user typed, after alias-prefix expansion (`TC x` → `team calendar x`).

```yaml
name: "{{input}}"
name: "{{input.trim()}}"
name: "{{input.replace(/ /g, '_')}}"
name: "{{input.toUpperCase()}}"
name: "{{input || 'Untitled'}}"
```

##### `raw_input` (String)

The text exactly as typed, before alias-prefix expansion. In the CLI, identical to `input`.

##### `arg` (String)

The argument of the action being expanded — e.g. an action wrapper's `url: "{{arg}}"`.

##### `last_executed` (Object)

The last command that was actually executed (launched). This is the command the user ran before triggering the template.

| Property | Description |
|----------|-------------|
| `last_executed.name` | Command name |
| `last_executed.action` | Action type (e.g., `anchor`, `markdown`, `app`) |
| `last_executed.arg` | Command argument / path |
| `last_executed.anchor` | Command group/anchor |
| `last_executed.folder` | Extracted folder path (throws if empty) |
| `last_executed.flags` | Command flags string |
| `last_executed.path` | Alias for `arg` |

```yaml
# Inside an operations: entry — child under the last command's folder
arg: "{{last_executed.folder}}/{{input}}/{{input}}.md"
anchor: "{{last_executed.anchor}}"
```

##### `selected` (Object)

The currently highlighted command in the popup (may differ from `last_executed` if the user moved the selection without launching).

Same properties as `last_executed`: `name`, `action`, `arg`, `anchor`, `folder`, `flags`, `path`.

```yaml
# Inside an operations: entry — modify the selected command
name: "{{selected.name}}"
arg: "{{selected.arg}}"
```

##### `last_anchor` (Object)

The last anchor command that was executed. In the popup only `last_anchor.name` and `last_anchor.folder` are populated; the other `last_executed` properties are empty unless supplied through the `ha` CLI `--anchor` path. Useful for creating siblings — items at the same level as the last anchor rather than children under it.

```yaml
# Create a sibling alongside the last anchor
arg: "{{last_anchor.folder}}/{{input}}/{{input}}.md"
```

> **Sibling vs Child**: `last_executed.folder` creates children *under* the last command. `last_anchor.folder` creates siblings *alongside* the last anchor. Choose based on your hierarchy intent.

##### `date` (Object)

Current date and time components.

| Property | Example | Description |
|----------|---------|-------------|
| `date.year` | `"2025"` | 4-digit year |
| `date.year2` | `"25"` | 2-digit year |
| `date.month` | `"03"` | Month, zero-padded |
| `date.month_short` | `"3"` | Month, no padding |
| `date.month_name` | `"March"` | Full month name |
| `date.month_abbr` | `"Mar"` | 3-letter abbreviation |
| `date.day` | `"05"` | Day, zero-padded |
| `date.day_short` | `"5"` | Day, no padding |
| `date.weekday` | `"Monday"` | Full weekday name |
| `date.weekday_abbr` | `"Mon"` | 3-letter abbreviation |
| `date.hour` | `"14"` | Hour, 24h, zero-padded |
| `date.hour12` | `"2"` | Hour, 12h |
| `date.minute` | `"30"` | Minute, zero-padded |
| `date.second` | `"45"` | Second, zero-padded |
| `date.ampm` | `"PM"` | AM/PM indicator |
| `date.timestamp` | `1640995200` | Unix timestamp (number) |
| `date.iso` | `"2025-03-05T14:30:45"` | ISO 8601 format |

```yaml
name: "{{date.year}}-{{date.month}}-{{date.day}} {{input}}"
```

##### `grabbed` (Object)

Context captured by the grabber when the template uses `grab: <seconds>`.

| Property | Description |
|----------|-------------|
| `grabbed.action` | Detected action type (e.g., `open_url`, `app`) |
| `grabbed.arg` | Captured argument (URL, file path, etc.) |
| `grabbed.suffix` | Suffix from `grabber_suffix_map`, with a leading space (`" @github"`) |

```yaml
grab: 3
operations:
  - type: command
    name: "{{input}}"
    action: "{{grabbed.action}}"
    arg: "{{grabbed.arg}}"
```

##### `env` (Object)

System environment information.

| Property | Description |
|----------|-------------|
| `env.home` | User home directory |
| `env.user` | Current username |
| `env.hostname` | The machine's local host name (`scutil --get LocalHostName`); `undefined` when it cannot be read and `$HOST`/`$HOSTNAME` are unset |
| `env.os` | Operating system |
| `env.config_dir` | HookAnchor config directory |

#### JavaScript Expressions in Templates

Templates are evaluated in the full JS runtime: standard string methods and operators work, and every [§ 4](#4-built-in-functions) builtin and every `config.js` export is callable inside `{{…}}`.

```yaml
# String methods
name: "{{input.toLowerCase().replace(/[^a-z0-9]+/g, '-')}}"

# Conditional / default values
name: "{{input || 'Untitled'}}"
anchor: "{{last_executed.anchor || 'MISC'}}"

# Ternary operator
name: "{{input.length > 20 ? input.slice(0,20) + '...' : input}}"

# Chained fallback
arg: >-
  {{last_executed.folder || selected.folder
  || env.home + '/Documents'}}/{{input}}.md
```

#### Migration from Old Variable Format

If you have templates using the old `{{YYYY}}` style variables, update them:

| Old | New |
|-----|-----|
| `{{YYYY}}` | `{{date.year}}` |
| `{{MM}}` | `{{date.month}}` |
| `{{DD}}` | `{{date.day}}` |
| `{{hh}}` | `{{date.hour}}` |
| `{{mm}}` | `{{date.minute}}` |
| `{{ss}}` | `{{date.second}}` |
| `{{previous_name}}` | `{{last_executed.name}}` |
| `{{previous_folder}}` | `{{last_executed.folder}}` |
| `{{previous_anchor}}` | `{{last_executed.anchor}}` |
| `{{previous_action}}` | `{{last_executed.action}}` |
| `{{previous_arg}}` | `{{last_executed.arg}}` |
| `{{selected_anchor}}` | `{{selected.anchor}}` |
| `{{grabbed_action}}` | `{{grabbed.action}}` |
| `{{grabbed_arg}}` | `{{grabbed.arg}}` |
| `{{grabbed_app}}` | removed (never populated) |
| `{{grabbed_text}}` | removed (never populated) |

---

### 2 Action Types

Every command has an action type that determines what happens when it runs. Resolution order:

1. **config.yaml lookup** — the action name is looked up in the `actions:` section; its entry supplies the resolved `action_type` plus static parameters. `chrome` resolves to `action_type: open_url` with `browser: "Google Chrome"`.
2. **Rust built-in** — if the resolved `action_type` names a built-in, the compiled handler runs with those parameters.
3. **config.js** — otherwise `action_<type>()` in `config.js` is called.

A YAML entry is consulted first, so it can shadow a built-in name.

#### Built-in Action Types (Tier 1)

Compiled Rust handlers.

| Type | Description |
|------|-------------|
| `alias` | Execute another command by name |
| `app` | Launch or activate application |
| `grab` | Trigger the grabber |
| `noop` | No operation |
| `obsidian` | Open a file in Obsidian via `obsidian://`; requires `file`, `vault` optional |
| `open_file` | Open file with default application |
| `open_folder` | Open the `~`-expanded path in Finder; no relative-path resolution |
| `open_url` | Open URL in browser (use `browser` param for specific browser) |
| `popup` | Control the popup via `popup_action` (values below) |
| `shell` | Execute shell command |
| `template` | Create commands from templates |
| `watcher` | Trigger file watcher |

`popup_action` values: `navigate`, `exit`, `execute_command`, `force_rebuild`, `force_load`, `show_folder`, `show_keys`, `show_history_viewer`, `show_contact`, `toggle_show_files`, `activate_anchor`, `navigate_up_hierarchy`, `navigate_down_hierarchy`, `tmux`, `open_editor`, `add_alias`, `edit_active_command`, `edit_input_command`, `link_to_clipboard`, `template_create`.

#### Config.yaml Wrapper Actions (Tier 2)

These are defined in the `actions:` section of config.yaml. Each maps an action name to a built-in type with parameters. Users can modify these or add their own without writing JavaScript.

| Name | Base Type | Key Parameters |
|------|-----------|----------------|
| `alias` | `alias` | `target: "{{arg}}"` |
| `app` | `app` | `app: "{{arg}}"` |
| `brave` | `open_url` | `browser: "Brave Browser"` |
| `chrome` | `open_url` | `browser: "Google Chrome"` |
| `clear_log` | `shell` | truncates today's `hookanchor-<UTC date>.jsonl` |
| `doc` | `open_file` | *(default application)* |
| `firefox` | `open_url` | `browser: "Firefox"` |
| `notion` | `open_url` | `url: "{{arg}}"` |
| `obs_url` | `app` | `app: "Obsidian"` |
| `rescan` | `popup` | `popup_action: force_rebuild` |
| `safari` | `open_url` | `browser: "Safari"` |
| `text_fast` | `text` | `delay: 0.5` |
| `text_slow` | `text` | `delay: 2.0` |
| `tmux` | `activate_tmux` | *(JS)* |
| `url` | `open_url` | *(default browser)* |
| `work` | `open_url` | `browser: "Google Chrome Beta"` |

`contact`, `console`, `cmd`, `markdown`, `text`, `1pass`, `slack` and `folder` have entries that pass straight through to the same-named JS action.

#### JavaScript Actions (Tier 3)

These are implemented in `config.js` and handle complex interaction logic. See [§ 5](#5-writing-custom-actions) for how to write your own.

| Type | Description |
|------|-------------|
| `1pass` | Open 1Password Quick Access with search term |
| `activate_tmux` | Create/attach tmux session for a project folder |
| `anchor` | Smart dispatch: infers type from argument and saves last anchor |
| `cmd` | Execute shell command (`W` flag runs it in a Terminal window) |
| `console` | Terminal modes: background (no flags), interactive (`I`), auto-close (`C`) |
| `contact` | Search and open in Contacts app |
| `edit` | Open file in `$EDITOR` or default text editor |
| `folder` | Open folder; relative paths resolve against the deep `scan:` roots |
| `insert` | Type the argument itself: sets `ctx.direct = true`, calls `action_text` |
| `markdown` | Open markdown file (in Obsidian if in vault, else default app) |
| `slack` | Navigate to Slack channel |
| `text` | Type text via keyboard simulation (reads from file); typed in 500-code-point `runAppleScript` keystroke chunks, each result checked — an `AppleScript error:` / `Failed to execute AppleScript:` result throws naming the character offset |
| `wrap` | Wrap a file into a same-named folder and add `A` flag |

#### How Commands Reference Actions

Each `commands.txt` line has the form `ANCHOR! NAME:ACTION; F:=flags A:=arg key:=value…`:

```
MyGroup! CommandName:markdown; F:=A A:=/path/to/file.md
```

The `ANCHOR! ` prefix is written only when the parent cannot be derived from the path — a URL or alias, a file outside every anchor folder, or a parent you set yourself. A file under an anchor folder is listed without it; HookAnchor derives its parent from the folder on every load.

The `ACTION` field is resolved as above: config.yaml lookup → Rust built-in → `config.js`.

---

## Part II — Extending HookAnchor via config.js

Custom actions, grabber rules, and cloud integrations are authored in `~/.config/hookanchor/config.js`. Functions in this file receive a `ctx` object; every built-in function is a global, and also reachable through `ctx.builtins`.

### 3 The ctx Object

Actions defined in `config.js` receive a `ctx` object with full command context.

#### ctx Properties

| Property | Type | Description |
|----------|------|-------------|
| `ctx.arg` | `string` | Primary argument (file path, URL, etc.) |
| `ctx.input` | `string` | User's search input |
| `ctx.user_input` | `string` | User's input text |
| `ctx.command_name` | `string` | Name of the command being executed |
| `ctx.selected` | `object` | Selected command — `{name, arg, action, anchor, flags, folder, path}` |
| `ctx.previous` | `object` | Always empty — `{name:'', folder:'', anchor:''}` |
| `ctx.grabbed` | `object` | Always `{action:'', arg:''}`; grabbed values arrive as template variables |
| `ctx.date` | `object` | Always empty; use the merged `ctx.YYYY`, `ctx.MM`, `ctx.DD`, … |
| `ctx.last_anchor_input` | `string` | Last anchor input text |
| `ctx.builtins` | `object` | All built-in functions (see [§ 4](#4-built-in-functions)) |

#### Merged Keys

Every key of the action definition and of the command row (`flags`, `anchor`, `action_type`, `description`, `delay`, `direct`, …) is merged straight onto `ctx`, as is every template variable. There is no `ctx.params`. Last-executed data arrives as `ctx._last_executed_name`, `_folder`, `_anchor`, `_action`, `_flags`, `_path` when template variables are passed.

#### Accessing Builtins

Builtins are globals; destructuring `ctx.builtins` is optional:

```javascript
action_example: function(ctx) {
    const { log, shell, expandHome, fileExists } = ctx.builtins;

    log("EXAMPLE", `Processing: ${ctx.arg}`);
    const path = expandHome(ctx.arg);

    if (fileExists(path)) {
        shell(`open "${path}"`);
    }
}
```

#### Return Values

- Return a string (or number) for status messages; any other value becomes `"undefined"`
- Return nothing (or `undefined`) for no-op
- Throw an error to trigger the error dialog

---

### 4 Built-in Functions

Each is a global and a key of `ctx.builtins`, in `config.js` and inside template `{{…}}`.

#### Logging

| Function | Description |
|----------|-------------|
| `log(...parts)` | Main log (`hookanchor-<date>.jsonl`); parts joined with a space — `log("TAG", msg)` |
| `detailedLog(category, message)` | Categorized trace log |
| `debug(message)` | Trace log `hookanchor-trace-<date>.jsonl`; `verbose_logging` also copies it to the main log |
| `print(message)` | Print a message |
| `error(message)` | Error log + shows error dialog to user |

#### File Operations

| Function | Returns | Description |
|----------|---------|-------------|
| `readFile(path)` | `string` | Read file contents |
| `writeFile(path, content)` | — | Write content to file |
| `fileExists(path)` | `boolean` | Check if file exists (alias `file_exists`) |
| `isDirectory(path)` | `boolean` | Check if path is a directory |
| `listFiles(dir, pattern)` | `string[]` | `pattern` required: substring filter, `""` = all, `"recursive"` = full tree; not a glob |

#### Path Utilities

| Function | Returns | Description |
|----------|---------|-------------|
| `joinPath(a, b)` | `string` | Join path components |
| `dirname(path)` | `string` | Get parent directory |
| `basename(path)` | `string` | Get filename component |
| `expandHome(path)` | `string` | Expand `~` to home directory |
| `getExtension(path)` | `string` | Get file extension |

#### Launcher Functions

| Function | Returns | Description |
|----------|---------|-------------|
| `launchApp(name, arg?)` | — | Launch macOS application |
| `openFolder(path)` | — | Open folder in Finder |
| `openUrl(url, browser?)` | — | Open URL in browser |
| `launch("<action> [arg]")` | — | Run a config.yaml action by name, optional arg |

#### Shell Execution

| Function | Returns | Description |
|----------|---------|-------------|
| `shell(command)` | `string` | Execute command asynchronously; background with `shell("cmd &")` |
| `shellSync(command)` | `string` | `"Command executed: <stdout>"` or `"Command executed with stderr: <stderr>"` |
| `shellWithExitCode(cmd)` | `string` | JSON `{exitCode, stdout, stderr}` — use for parsable output |
| `commandExists(name)` | `boolean` | Check if command is in PATH |
| `changeDirectory(path)` | — | Change working directory |

#### Application Control

| Function | Returns | Description |
|----------|---------|-------------|
| `activateApp(name)` | — | Bring application to foreground |
| `appIsRunning(name)` | `boolean` | Check if application is running |
| `runAppleScript(script)` | `string` | Execute AppleScript (60 s bound); returns stdout, or an `AppleScript error: …` / `Failed to execute AppleScript: …` string — it never throws, so test the prefix |

#### Keyboard Simulation

| Function | Description |
|----------|-------------|
| `sendKeystroke(key, modifiers[])` | Send keystroke with modifiers (`"cmd"`, `"shift"`, `"ctrl"`, `"alt"`); throws without Accessibility permission |
| `typeString(text, expectedApp?)` | Type text via keyboard simulation; with `expectedApp` it throws unless that app is frontmost — pass the app a keystroke chain targets so a missed shortcut never types into a terminal |
| `pressKey(key)` | Press a single key (e.g., `"return"`, `"escape"`); throws on an unknown key or without Accessibility |
| `frontmostApp()` | Name of the frontmost application (`""` when unknown) |
| `testAccessibility()` | Check if Accessibility permission is granted |

#### Configuration Access

| Function | Returns | Description |
|----------|---------|-------------|
| `getConfigString(key)` | `string` | Read config value by dotted path |

Obsidian's app name: `getConfigString("launcher_settings.obsidian_app_name")`. The vault that holds a markdown file arrives as `ctx.vault` and `ctx.vault_rel`.

#### Data Processing

| Function | Returns | Description |
|----------|---------|-------------|
| `testRegex(text, pattern)` | `boolean` | Rust `regex` syntax; invalid pattern → `false` |
| `parseYaml(text)` | `string` | Parse YAML to JSON string |
| `encodeURIComponent(text)` | `string` | URL-encode a string |

#### HookAnchor Integration

| Function | Description |
|----------|-------------|
| `saveAnchor(name, folder?)` | Set the active ("last") anchor |
| `updateCommand(oldName, newName, action, arg, anchor, flags)` | Upsert: updates `oldName`, adds when absent |

---

### 5 Writing Custom Actions

#### In config.js

Create a new JavaScript action by adding a function to `~/.config/hookanchor/config.js`:

```javascript
module.exports = {
    // ... existing actions ...

    action_myaction: function(ctx) {
        const { log, shell, expandHome, fileExists } = ctx.builtins;
        const path = expandHome(ctx.arg);

        log("MYACTION", `Processing: ${path}`);

        if (!fileExists(path)) {
            ctx.builtins.error(`File not found: ${path}`);
            return;
        }

        // Your logic here
        shell(`open "${path}"`);
        return "Done";
    }
};
```

Then reference it in config.yaml actions:

```yaml
actions:
  my_custom_action:
    action_type: myaction
    key: "Cmd+M"
    description: "My custom action"
```

Or use it as a command action type in `commands.txt`.

#### Action Parameters

Static parameters are keys placed beside `action_type`:

```yaml
actions:
  slow_text:
    action_type: text
    key: "Cmd+T"
    description: "Type text with slow delay"
    delay: 2.0
    direct: true
```

They are merged onto `ctx`: `ctx.delay`, `ctx.direct`.

#### Accessing the Selected Command

Actions that operate on the currently selected command use `ctx.selected`:

```javascript
action_inspect: function(ctx) {
    const { log } = ctx.builtins;
    log("INSPECT", `Name: ${ctx.selected.name}`);
    log("INSPECT", `Action: ${ctx.selected.action}`);
    log("INSPECT", `Arg: ${ctx.selected.arg}`);
    log("INSPECT", `Anchor: ${ctx.selected.anchor}`);
    log("INSPECT", `Flags: ${ctx.selected.flags}`);
}
```

#### Updating Commands Programmatically

The `updateCommand` builtin upserts a command in the database:

```javascript
action_retag: function(ctx) {
    const { updateCommand, log } = ctx.builtins;
    const name = ctx.selected.name;
    const newAnchor = "NewAnchor";

    updateCommand(name, name, ctx.selected.action, ctx.selected.arg,
                  newAnchor, ctx.selected.flags);
    log("RETAG", `Moved '${name}' to anchor '${newAnchor}'`);
}
```

---

### 6 Writing Grabber Rules

Grabber rules detect what application the user is in and extract context (URL, file path, etc.) for command creation.

#### Rule Structure

Each rule in the `grabber_rules` array has:

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Display name for the rule |
| `matcher` | `string` | JavaScript expression returning the captured argument, an object, or `null` |
| `action` | `string` | Default action type (e.g., `open_url`, `app`, `doc`) |
| `group` | `string` | Anchor to assign (alias: `anchor`) |

#### Matcher Expressions

The matcher returns:

- a **string** — the captured argument; the rule matches;
- an **object** `{action, arg, group}` — matches, and may override the rule's `action`;
- **`null`** — no match. A boolean never matches.

Top-level variables:

| Variable | Description |
|----------|-------------|
| `bundleId` | Application bundle identifier (e.g., `"com.google.Chrome"`) |
| `title` | Window title |
| `app` | Application name |
| `appPath` | Application bundle path |
| `context` | The raw capture object |
| `props` | Enrichment only (below) |

| `props` key | Source |
|-------------|--------|
| `url` | Chrome, Safari, Brave, Firefox, Obsidian, Notion |
| `path`, `selection`, `selectionIsDirectory` | Finder |
| `recommendedAction` | Finder, with a selection: `folder`, `markdown`, `text`, `doc`, `app`, `url` |
| `channel` | Slack |

#### Step-by-Step: Writing a New Rule

**1. Identify the bundleId.**

Trigger the grabber (the `*` key) while the target app is focused, then read the trace log:

```
tail -f ~/.config/hookanchor/hookanchor-trace-$(date -u +%F).jsonl
```

Look for lines `bundleId = "…"` and `props.<key> = "…"`.

**2. Write the matcher.**

Test `bundleId` and return the argument to capture:

```yaml
grabber_rules:
  - name: "Figma"
    matcher: >-
      bundleId === 'com.figma.Desktop' && title
      ? title.split(' – ')[0] : null
    action: "app"
    group: "Design"
```

For browsers, return the URL:

```yaml
  - name: "GitHub"
    matcher: >-
      bundleId === 'com.google.Chrome' && props.url
      && props.url.includes('github.com') ? props.url : null
    action: "open_url"
    group: "Dev"
```

**3. Choose the action type.**

- `open_url` — URLs (browser context)
- `app` — applications (activate the app)
- `doc` — files opened in their default app
- `markdown` — markdown files
- `folder` — directories
- `tmux` — tmux session for a folder

Shipped Finder rules use `markdown`, `folder`, `doc` and `tmux`.

**4. Test the rule.**

Trigger the grabber from the target app and check that the correct action type and argument are captured.

#### Suffix Mapping

`grabber_suffix_map` keys are suffixes, values regex patterns matched against the grabbed URL; the first declared match wins:

```yaml
grabber_suffix_map:
  '@github': 'github\.com'
  '@gdocs': 'docs\.google\.com'
  '@stack': 'stackoverflow\.com'
```

The matched suffix becomes `grabbed.suffix` (`" @github"`).

#### Example: IDE File Capture

The matcher does the extraction; the grabber extracts nothing by itself:

```yaml
  - name: "VS Code File"
    matcher: >-
      bundleId === 'com.microsoft.VSCode' && title
      && !title.includes('Welcome') ? title.split(' — ')[0] : null
    action: "doc"
    group: "Code"
```

#### Example: Finder Context

```yaml
  - name: "Finder Selected Folder"
    matcher: >-
      bundleId === 'com.apple.finder' && props.selection
      && props.recommendedAction === 'folder'
      ? props.selection : null
    action: "folder"
    group: "Dir"

  - name: "Finder Selected File"
    matcher: >-
      bundleId === 'com.apple.finder' && props.selection
      && props.recommendedAction !== 'folder'
      ? props.selection : null
    action: "doc"
    group: "Doc"
```

---

### 7 Cloud Scan Roots

Cloud scan roots allow HookAnchor to discover commands from cloud services like Notion.

#### Configuration

Cloud scan roots are defined in `scanner_settings.cloud_scan_roots`:

```yaml
scanner_settings:
  cloud_scan_roots:
    - type: notion
      limit: 500
      incremental: true
      api_key: "${NOTION_API_KEY}"
```

#### Fields

| Field | Type | Description |
|-------|------|-------------|
| `type` | `string` | `notion`; `google_drive` is recognized but logs "not yet implemented" |
| `root` | `string` | Accepted, unused |
| `limit` | `number` | Max pages; default `0` = disabled, cap 1000 |
| `incremental` | `boolean` | Incremental scan |
| `api_key` | `string` | API key; `${VAR}` is expanded from the environment |

Unknown keys are ignored.

#### Notion Setup

1. Create a Notion integration at https://www.notion.so/my-integrations
2. Copy the API key (starts with `ntn_` or `secret_`)
3. Share the desired Notion pages/databases with your integration
4. Add the cloud scan root to your config, with a non-zero `limit`
5. Pages become commands under the anchor `Notion Root`

---

### See Also

- [USER_GUIDE.md](USER_GUIDE.md) — Getting started and basic usage
- [CONFIG_REFERENCE.md](CONFIG_REFERENCE.md) — Complete configuration field reference
- [CONFIG_BY_EXAMPLE.md](CONFIG_BY_EXAMPLE.md) — Practical configuration examples
