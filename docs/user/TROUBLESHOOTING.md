# HookAnchor Troubleshooting
What to check when something does not work, and how to remove HookAnchor.

## Start here

Run the built-in check in Terminal:

```sh
/Applications/HookAnchor.app/Contents/MacOS/ha --diagnose
```

It tests the permissions, the background service, the configuration files and the `ha://` links, and prints ✅ or ❌ for each with the remedy. If you added the [shell integration](USER_GUIDE.md#the-command-line), plain `ha --diagnose` works; the commands below are written that way.

Many problems end with a restart of HookAnchor's own processes:

```sh
ha --restart
```

## Permissions

| Permission | What needs it | Without it |
| --- | --- | --- |
| **Accessibility** | the keyboard shortcut, and actions that type into other apps | Option+Space may do nothing, and typing actions fail |
| **Automation** | actions that control another app; macOS asks the first time one runs | that action fails, everything else works |
| **Files and Folders** | indexing a folder inside Documents, Desktop or Downloads; macOS may ask | the files in that folder are missing from the search window |

All three are in **System Settings → Privacy & Security**.

## Option+Space does nothing

1. Check that HookAnchor is running: open it from Applications. It has no Dock icon to look for.
2. Check **Privacy & Security → Accessibility**. If HookAnchor is listed and on but the shortcut still fails, select it, press **−**, add it again with **+**, and run `ha --restart`. macOS can keep a stale entry after an app is replaced.
3. Another app may own the shortcut. Change yours in `~/.config/hookanchor/config.yaml`, then run `ha --restart`:

   ```yaml
   popup_settings:
     global_hotkey: "Command+Shift+Space"
   ```

## The installer's Accessibility dialog keeps coming back

**Check** passes only when the switch beside HookAnchor is on; being in the list is not enough. **Skip** finishes the install without it. Run `ha --install` to return to the installer.

## A file is missing from the search window

- **Just installed?** The first scan starts about half a minute after HookAnchor does. `ha --rescan` scans now and prints what it found.
- **Is its folder scanned?** The folders are the `scan:` list in `~/.config/anchor/config.yaml`. An entry ending in `/**` covers everything below it; an entry starting with `!` excludes. When several match, the last one decides.
- **Is it excluded by default?** Hidden folders, and folders named `node_modules`, `target`, `dist`, `versions` or `__pycache__`, are skipped. Remove the line to include them.
- **Is it a kind HookAnchor lists?** Markdown always is. Other kinds are in `doc_file_extensions` ([Configuration Reference](CONFIG_REFERENCE.md)).

## HookAnchor reports an error in config.yaml

The message names the key. A key that has been retired is an error rather than being ignored, and the message says what replaced it. To begin again with the shipped settings, run `ha --install`, tick **Force overwrite config files** and press **Install**: your old files are kept beside the new ones, ending in `.backup`.

## A link I added to a page disappeared

It was below the marker row (`...`, `---` and the like) of the page's first table. HookAnchor writes that part. Put your link in a row above the marker. See [The dispatch table](USER_GUIDE.md#the-dispatch-table).

## `ha://` links do nothing

Run `ha --diagnose`; its *URL Scheme* line sends a real link and waits for it. If that fails, `ha --restart` registers the links with macOS again. If it passes, the link names something HookAnchor does not know: `ha -m "<name>"` shows what it would match.

## Report a problem

Open an issue at [https://github.com/oblinger/HookAnchor/issues](https://github.com/oblinger/HookAnchor/issues) with your macOS version, the HookAnchor version (select the app in Applications, then **File → Get Info**), the output of `ha --diagnose`, and what you did. The daily log is `~/.config/hookanchor/hookanchor-<date>.jsonl`; it contains the names and paths of your files, so read it before you share any of it.

## Uninstall

Run `ha --uninstall`, or open `Uninstaller.app` in `~/.config/hookanchor`. It lists what it will remove and waits for an answer:

- **`yes`** removes the app, its login item, the `ha://` registration and the Caps Lock rule file. Your settings and commands stay in `~/.config/hookanchor`.
- **`everything`** also deletes `~/.config/hookanchor`, after you type `DELETE ALL`.
- Anything else cancels.

Two things are left for you: the scan list `~/.config/anchor/config.yaml`, which other anchor tools share, and HookAnchor's entry in the Accessibility list. Your notes and files are never touched. If you turned on the Caps Lock rule, also remove it in Karabiner-Elements under *Complex Modifications*.
