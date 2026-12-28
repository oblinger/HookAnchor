# HookAnchor Release Notes
What each version changes for you. The complete list is the [changelog](https://github.com/oblinger/HookAnchor/blob/main/CHANGELOG.md).

## 1.5.4

- After you grab a window or a page, Return saves the new command. It used to go to the app you had clicked.
- A rename you confirm with OK happens at once.

## 1.5.3

- Every press of the shortcut opens the search window. Now and then one did nothing.
- `ha --diagnose` reports HookAnchor's own permissions. It used to report the terminal's, and called a healthy install broken.

## 1.5.2

A packaging release; nothing you use works differently.

- The README in the download explains how to install and start.
- macOS refuses to open the app on versions older than 14, which it never supported.
- Error messages no longer end in internal ticket numbers.

## 1.5.1

The first public release.

**What it does**

- **Open anything by name.** Option+Space, a few letters, Enter: a page, a document, a folder, an app or a web page.
- **Names of your own.** Give a web page, an app or a folder the name you already use for it, and an alias when you use two.
- **Index pages that keep themselves.** The first table on a project's page lists what is in its folder and follows as files come and go. The rows you write stay yours.
- **Links that survive a rename.** Rename a page in HookAnchor, with `ha --rename` or in Finder, and the links to it are rewritten. Any page that could not be updated is named.
- **`ha://` links.** Open a page, a heading on it or a folder from any app that opens links.
- **Obsidian or not.** Pages open in the Obsidian vault that holds them, or in your default editor.

**Fixed since the 1.5.0 test build**

- The first press of the shortcut on a new Mac no longer brings up a health warning over the search window.
- `ha --diagnose` no longer reports working `ha://` links as broken.
- Renaming a large page no longer freezes the search window.
- A rename says which pages it could not write instead of passing over them.
- Uninstalling stops HookAnchor every time; a freshly downloaded copy could keep running until you logged out.

**Coming from 1.3.0 or earlier**

- `hook://` links are now `ha://`.
- The folders to scan moved from `config.yaml` to the `scan:` list of `~/.config/anchor/config.yaml`. The old keys are reported as errors that name the new place.
- Settings that said `patch` now say `anchor`.

**Known limits**

- Tested on Apple silicon. The app includes an Intel build that has not been tested on an Intel Mac.
