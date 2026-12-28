# HookAnchor Quick Start
From the download to opening a page by name, in about five minutes.

You need macOS 14 or later, and one folder of notes, documents or projects.

## 1. Install

1. Open the DMG and drag **HookAnchor** to **Applications**.
2. Open HookAnchor from Applications. macOS asks whether to open an app downloaded from the internet; press **Open**.
3. The installer window appears. In **Folder to index**, choose the folder that holds your notes or projects. `/Applications` is added for you, so your apps can be opened by name too.
4. Press **Install**.

## 2. Allow Accessibility

A dialog asks you to add HookAnchor to the Accessibility list. The keyboard shortcut needs it.

1. In **System Settings → Privacy & Security → Accessibility**, press **+**, pick HookAnchor in Applications, and turn its switch on.
2. Return to the dialog and press **Check**. If it comes back, the switch is still off.
3. When the window says **Installation complete!**, press **Close**.

A red ✗ beside *shell integration* or *Karabiner-Elements* is fine: both are optional.

## 3. Open something by name

1. Press **Option+Space**. A small search window opens over whatever you are doing.
2. Type part of an app's name, such as `saf`, and press **Enter**. Safari opens.
3. Press **Option+Space** again and type part of the name of a file in your folder. **Enter** opens it.

The first scan of your folder starts about half a minute after HookAnchor does, and a large folder takes longer. If a file is not listed yet, wait a minute and try again.

That is the whole habit: **Option+Space**, a few letters, **Enter**. What you use most rises to the top.

## 4. Give something your own name

Names need not come from files. To open a web page by name, define it once in Terminal:

```sh
/Applications/HookAnchor.app/Contents/MacOS/ha -d "n:=Team Calendar a:=url r:=https://calendar.google.com"
```

Now **Option+Space**, `team cal`, **Enter** opens it.

## Next

- [User Guide](USER_GUIDE.md) — every key in the search window, anchors, and the index pages HookAnchor keeps for you
- [Configuration by Example](CONFIG_BY_EXAMPLE.md) — more folders, another shortcut, your own actions
- [Troubleshooting](TROUBLESHOOTING.md) — if something above did not happen
