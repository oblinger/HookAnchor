# HookAnchor User Guide
HookAnchor is a keyboard-driven launcher for macOS that turns the folders and markdown notes you already keep into a searchable command set, and keeps the index pages inside those notes up to date for you.

New here? The [Quick Start](QUICK_START.md) takes about five minutes.

## Installation

### Requirements

- macOS 14 (Sonoma) or later, Apple silicon or Intel
- A folder tree of notes or projects you want indexed (Obsidian vaults work well, but any folders do)

### Install

1. **Download** the DMG from the [releases page](https://github.com/oblinger/HookAnchor/releases).
2. **Open the DMG** and drag `HookAnchor.app` to `/Applications`.
3. **Launch it once.** The app is signed with an Apple Developer ID and notarized, so macOS opens it after the usual "downloaded from the internet" confirmation. The installer window walks through four items:
   - **Accessibility** — needed for the global hotkey and for actions that type into other apps. macOS opens *System Settings → Privacy & Security → Accessibility*; add HookAnchor with **+** and switch it on, then press **Check** in the installer's dialog. The dialog comes back until the grant is real; **Skip** leaves the item failed and `ha --install` runs the installer again later.
   - **Launch at Login** — a LaunchAgent (`~/Library/LaunchAgents/com.hookanchor.app.plist`) that opens HookAnchor at every login; macOS lists it under *Login Items → Allow in the Background*.
   - **`ha://` links** — registers the small URL-handler app embedded in the bundle, so links like `ha://My%20Project` work from any app.
   - **Caps Lock trigger** (optional) — if Karabiner-Elements 16.0.0 or later is installed, HookAnchor can add a rule that opens the popup on Caps Lock (or F12).
4. **Point it at your files.** The field at the top of the installer window, *Folder to index*, is the one folder HookAnchor scans; type a path or press *Choose…*. The installer writes it, with `/Applications`, into the `scan:` list of `~/.config/anchor/config.yaml`; add more folders there later. An existing `config.yaml` is never changed. Then press the hotkey.

### The command line

The `ha` command lives inside the app bundle. The installer also copies a shell file you can source from `~/.zshrc`:

```sh
source ~/.config/hookanchor/hook_anchor_zshrc
```

That puts `ha` on your `PATH` and adds a few shell helpers. See [The ha command](#the-ha-command).

## The hotkey

**Option+Space** opens the popup from any application. The key is `global_hotkey` in `config.yaml`:

```yaml
popup_settings:
  global_hotkey: "Option+Space"
```

Any combination of `Option`, `Command`, `Control`, `Shift` plus a key works, for example `"Command+Shift+Space"` or `"Option+\`"`. After changing it, run `ha --restart`.

**Caps Lock or F12.** With [Karabiner-Elements](https://karabiner-elements.pqrs.org/) 16.0.0 or later installed, the installer's optional step adds a rule from the app's own Karabiner files, so the popup opens on Caps Lock without turning on caps. The F12 variant is the same rule on a different key. The rule sends a message straight to the running popup, so it starts no process on a press, and it needs HookAnchor running.

**Other launchers.** Anything that can run a command can open the popup: `ha --popup`.

## Searching

Press the hotkey, type, and the list narrows as you go. **Arrow keys** move, **Enter** runs the selection, **Escape** closes.

- Matching is case-insensitive and fuzzy: `prj` finds `Project`, and the characters may spread across words.
- An **exact name wins**: if what you typed is a command's full name, it sorts first.
- **Recently used** commands rank higher.
- Typing an **anchor's name followed by a space** shows that anchor's members as a menu — `HA ` lists everything under the `HA` anchor. Similar commands are also grouped into submenus automatically.

### Keys inside the popup

| Key | What it does |
| --- | --- |
| **Enter** | Run the selected command |
| **Escape** | Close |
| **`,`** | Activate the selected anchor (open its folder and tools) |
| **`\`** or **`[`** | Go up one level in the anchor hierarchy |
| **`]`** | Go down into the selected anchor |
| **`` ` ``** | History viewer |
| **`'`** | Edit the selected command |
| **`=`** | Edit the command named by what you typed |
| **`+`** | Create a child note under the selected anchor |
| **`!`** | Create a child under the last-used anchor (the default template) |
| **`>`** | Create an alias to the last command run |
| **`*`** | Grab: name a command, then click the window or app it should open |
| **Cmd+F** | Create a sub-anchor |
| **Cmd+D** / **Cmd+Shift+D** | Create a dated note / dated folder |
| **Cmd+Y** / **Cmd+Shift+Y** | Create a year folder / a sibling year note |
| **Cmd+W** | Wrap the selected file in its own folder |

**Deleting a command can delete its file.** Delete in the command editor removes the command; when the command names a note, a document or an empty folder, a dialog titled *Delete Files From Disk?* lists every file and folder that would go. **Move to Trash** sends them to the Trash and removes the command. **Delete Command Only** leaves the disk alone, though the next scan recreates a command for a file still there. An anchor's folder is offered only when its page is the last thing in it; apps and anything under `/Applications`, `/System` or `/Library` are never offered.

Every key here is a template or action in `config.yaml`, so each can be rebound or extended; see [CONFIG_REFERENCE](CONFIG_REFERENCE.md) and [CONFIG_BY_EXAMPLE](CONFIG_BY_EXAMPLE.md).

## Anchors and electric zones

### What an anchor is

An **anchor** is a folder that stands for a project, a topic, a person — anything you organise. HookAnchor recognises it by a `.anchor` file at the folder root:

```yaml
slug: HA
```

The **slug** is the anchor's short name and the prefix of everything inside it. The folder's namesake page (`Hook Anchor/Hook Anchor.md`, or whatever the folder is called) is the **anchor page**. Files and subfolders inside the anchor become commands; a subfolder with its own `.anchor` is a **child anchor**.

HookAnchor derives every command's parent from where its file sits, so moving a file moves its command. A command with no file (a URL, an alias, a Notion page) keeps the parent you gave it.

A subfolder with no namesake page is not an anchor. Its parent's electric zones show it once, as `Name/` linked to the folder in Finder, and its files are listed nowhere until it has a page. To give every such folder a page of its own, set `anchor_page_depth` under `scanner_settings` to how many levels below each `.anchor` root to seed (default 0, off). On the next rescan after the change (`ha --rescan` runs one now) HookAnchor shows the list of folders it will seed and waits for *Create*; *Cancel* puts the value back to 0. From then on every rescan seeds a page into any new page-less folder at that depth without asking. Each new page is a one-row dispatch table that fills itself.

### Descriptions

A page's one-line description lives in its frontmatter:

```yaml
---
description: What this page is for, in one sentence.
---
```

HookAnchor reads it into the command store, where the popup and `ha -m` show it. It is not copied into dispatch tables: the right cell of a dispatch row is text owned by the page it sits on, kept as you typed it and never written back to the page it names (`electric.description_sync`, off by default).

### The breadcrumb

The line that starts with `:>>` at the top of an anchor page is maintained by HookAnchor. It walks the anchor chain from the root down to the page, and ends with a link that opens the page in the popup. Do not edit it; it is rewritten whenever the chain changes.

### The dispatch table

An anchor page's first table is its **dispatch table**: one row per thing worth reaching from here, the name in the left cell, a description or related links on the right. The rows you write are yours.

Below a **marker row** the table becomes an **electric zone**: HookAnchor rewrites those rows from the command store about 30 seconds after the page stops changing. Anything you type below the marker is replaced on the next rebuild. The marker is the left cell of its row:

| Marker | The zone it produces |
| --- | --- |
| `...` | A catch-all: every immediate child not already linked by a row above the marker, listed in the marker's own right cell |
| `ooo` | The same catch-all, but a link anywhere on the page counts as already linked |
| `---` | One row per immediate child; a right cell you fill in is kept |
| `+++` | One row per immediate child, with that child's own entries appended |
| `^^^` | One row per child, reverse-alphabetical |
| `!!!` | Clip: delete everything from here down, once, then remove the marker |
| `.` | An empty zone — the table is yours alone |

A child is a file directly in the page's folder, a child anchor, or a page-less subfolder shown as `Name/`; nothing deeper is listed, so every file is reachable through the folder it sits in. A table with no marker gets `...` appended, so no page is frozen by omission; type `.` to keep the zone empty. To change what appears below the marker, change the source: move the file, rename it, or give it a row above the marker.

### Hooks

Commands that are not files — URLs, aliases, app launchers that belong to an anchor — are kept in the `hooks:` key of the anchor's `.anchor`, one entry per hook (`Name: target`, or a map with `target`, `action` and other keys). The entries are the source of those commands: edit, add or delete one and the command follows; HookAnchor rewrites only that key when a hook changes elsewhere. Settings: [Configuration Reference § Hooks](CONFIG_REFERENCE.md#hooks).

## `ha://` links

Any app that opens URLs can drive HookAnchor:

<!-- begin example ha-forms -->

| Form | Effect |
| --- | --- |
| `ha://Name` | Run the command called `Name` (the top match if there is no exact one) |
| `ha://pop/Name` | Open the popup with `Name` typed in. Not for linking to a page |
| `ha://Name#!434` | Open the page at block `^434` |
| `ha://Name#My~Heading` | Open the page at a heading |
| `ha://x/query` | Run the top match for a free-text query |
| `ha://f/Anchor` | Reveal the anchor's folder in Finder; `ha://f/Anchor/sub` a subfolder |
| `ha://f/~/path` | Reveal a literal path |
| `ha://~/path/file.md` | Open a literal path in its default app |
| `ha://a/action/arg?key=value` | Run a named action from `config.yaml` on `arg`; each `key` fills a `{{key}}` the action's config writes, and nothing else. A shell-running action (`cmd`, `console`, `shell`) is refused from a link; run it from the popup or `ha` |

A space is written `~` and a literal tilde `~~`: `ha://My~Project`. Older `%20` links still work. Links HookAnchor writes into your pages use these forms.
<!-- end example ha-forms -->

## The `ha` command

```sh
ha -m <query>          # list matches
ha -p <query>          # path of the first match that has one (exit 3 when no command has that name)
ha -f <query>          # folder of the first match (likewise)
ha -x <query>          # run the top match
ha -d "n:=Name a:=url r:=https://example.com"   # define a command
ha --rename <old> <new> [--dry-run]
ha --delete <name>
ha --rescan            # walk the scan set now
ha --namespace-census [DIR]  # preview a root's namespace renames
ha --restart           # restart the supervisor, popup and daemon
ha --diagnose          # permissions, signing, daemon, ha:// round trip
ha --help vars         # template variables; also: config, fns
```

## Where things live

| Path | What it is |
| --- | --- |
| `~/.config/hookanchor/config.yaml` | Your configuration |
| `~/.config/anchor/config.yaml` | The `scan:` list — the folders scanned, watched and polled — shared with every anchor tool; an edit reaches the running daemon |
| `~/.config/hookanchor/config.js` | JavaScript actions and grabber rules |
| `~/.config/hookanchor/commands.txt` | The command store, one line per command |
| `~/.config/hookanchor/hookanchor-<date>.jsonl` | The daily log |
| `~/.config/hookanchor/hookanchor-trace-<date>.jsonl` | The verbose trace log |
| `~/.config/hookanchor/backups/` | Rolling backups of the store |

## Troubleshooting

See [Troubleshooting](TROUBLESHOOTING.md): permissions, the first failures, and how to report one. `ha --diagnose` checks the usual causes.

## Uninstall

Run `ha --uninstall`, or open `Uninstaller.app` in `~/.config/hookanchor`; [Troubleshooting](TROUBLESHOOTING.md#uninstall) lists what is removed and what stays.

## Getting help

- `ha --help`, `ha --help config`, `ha --help vars`, `ha --help fns`
- [CONFIG_REFERENCE](CONFIG_REFERENCE.md) — every setting; [CONFIG_BY_EXAMPLE](CONFIG_BY_EXAMPLE.md) — recipes; [PROGRAMMERS_REFERENCE](PROGRAMMERS_REFERENCE.md) — templates, JavaScript, grabber rules
- Issues: https://github.com/oblinger/HookAnchor/issues
