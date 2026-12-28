// Version: 1.5.3
// HookAnchor Default JavaScript Configuration
//
// This file contains JavaScript functions used by HookAnchor actions.
// It ships verbatim in the app bundle as default_config.js.
//
// Copy this to ~/.config/hookanchor/config.js and customize as needed.
//
// All JavaScript functions have access to these built-in functions:
// - shell(command): Execute shell command asynchronously
// - shellSync(command): Execute shell command synchronously
// - log(...parts): Log message to HookAnchor logs (parts joined by a space)
//
// ⚠️  IMPORTANT: DO NOT CREATE NEW ACTION TYPES WITHOUT EXPLICIT APPROVAL
// ⚠️  The existing action types (cmd, js, popup, template) should be sufficient.
// ⚠️  If you think you need a new action type, discuss with the developer FIRST.
// ⚠️  The "cmd" action type can handle ANY command that JavaScript can execute.
//

// HookAnchor Configuration Functions
// This file contains JavaScript action implementations that were previously embedded in config.yaml
// Each function receives a context object with the following structure:
// {
//   arg: string,              // The primary argument passed to the action
//   input: string,            // User's search input
//   previous: {               // Previous command information
//     name: string,
//     folder: string,
//     anchor: string
//   },
//   grabbed: {                // Grabber information
//     action: string,
//     arg: string
//   },
//   date: {                   // Date components
//     YYYY: string,
//     MM: string,
//     DD: string
//   },
//   builtins: {               // All builtin functions
//     log, openFolder, shell, shellSync, launchApp, changeDirectory,
//     readFile, expandHome, getConfigString, getConfigString,
//     getConfigString, joinPath, file_exists, spawnDetached,
//     shellWithExitCode, encodeURIComponent, commandExists, etc.
//   }
// }


// Resolve a tool the way the Rust side does (P19): PATH first, then the
// usual Homebrew / MacPorts / system locations. Hard-coding
// /opt/homebrew/bin breaks on an Intel Mac, a MacPorts box, or a
// pipx/conda install.
function resolveTool(ctx, name) {
  const { shellWithExitCode, file_exists } = ctx.builtins;
  try {
    const r = JSON.parse(shellWithExitCode(`command -v ${name} 2>/dev/null`));
    const hit = (r.stdout || '').trim().split('\n')[0];
    if (r.exitCode === 0 && hit) return hit;
  } catch (e) { /* fall through to the fixed locations */ }
  for (const dir of ['/opt/homebrew/bin', '/usr/local/bin', '/opt/local/bin', '/usr/bin']) {
    const candidate = `${dir}/${name}`;
    if (file_exists(candidate)) return candidate;
  }
  return null;
}

// POSIX single-quote `s` for a `sh -c` command line: every byte is literal,
// including `$`, backquotes, `"` and `'`. Use it for any value
// that is not a constant — a path, a session name, a command name.
function shq(s) {
  return "'" + String(s).replace(/'/g, "'\\''") + "'";
}

// Escape `s` for the inside of an AppleScript "…" literal.
// Hand the script to runAppleScript (argv, no shell), never to shell().
function asq(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

module.exports = {


  // Open folder - handles relative and absolute paths
  action_folder: function(ctx) {
    const { log, openFolder, joinPath } = ctx.builtins;
    const folderPath = ctx.arg;
    
    log("FOLDER", `Starting with path: '${folderPath}'`);

    // Check if path is already absolute (starts with / or ~)
    if (folderPath.startsWith('/') || folderPath.startsWith('~')) {
      // Already absolute, use as-is
      log("FOLDER", `Using absolute path: '${folderPath}'`);
      try {
        openFolder(folderPath);
        log("FOLDER", `Successfully called openFolder for: '${folderPath}'`);
      } catch (error) {
        log("FOLDER", `Error opening folder: ${error}`);
      }
    } else {
      // Relative path - HookAnchor resolved it against the deep scan roots
      const absolutePath = ctx.folder_abs || '';
      if (!absolutePath) {
        log("FOLDER", `Relative path '${folderPath}' exists under no deep scan root`);
        return `Folder not found: ${folderPath}`;
      }
      log("FOLDER", `Converting relative path '${folderPath}' to absolute: '${absolutePath}'`);
      try {
        openFolder(absolutePath);
        log("FOLDER", `Successfully called openFolder for: '${absolutePath}'`);
      } catch (error) {
        log("FOLDER", `Error opening folder: ${error}`);
      }
    }
    return "Folder opened successfully";
  },


  // Execute command - handles windowed (W flag) execution
  action_cmd: function(ctx) {
    const { log, detailedLog, shell, shellSync } = ctx.builtins;
    const fullCmd = ctx.arg;

    // Check if command starts with 'W ' flag (handle different separations)
    if (fullCmd.startsWith('W ')) {
      // Remove 'W ' and get actual command  
      const command = fullCmd.substring(2);
      log("CMD", `Executing in Terminal window (W flag): '${command}'`);
      
      // Use osascript to open Terminal window with command
      // Escape both single and double quotes for AppleScript
      const escapedCmd = command.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "'\"'\"'");
      shell(`osascript -e 'tell application "Terminal" to do script "${escapedCmd}"'`);
      
      // Brief delay to ensure Terminal has time to start
      shellSync("/bin/sleep 0.2");
      
      log("CMD", `Terminal window opened with command`);
    } else if (fullCmd.startsWith('W; ')) {
      // Handle 'W; ' format (semicolon with space)
      const command = fullCmd.substring(3);
      log("CMD", `Executing in Terminal window (W; flag): '${command}'`);
      
      // Use osascript to open Terminal window with command
      const escapedCmd = command.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "'\"'\"'");
      shell(`osascript -e 'tell application "Terminal" to do script "${escapedCmd}"'`);
      
      // Brief delay to ensure Terminal has time to start  
      shellSync("/bin/sleep 0.2");
      
      log("CMD", `Terminal window opened with command`);
    } else if (fullCmd.startsWith('W;')) {
      // Handle 'W;' format (semicolon no space)
      const command = fullCmd.substring(2);
      log("CMD", `Executing in Terminal window (W; flag): '${command}'`);
      
      // Use osascript to open Terminal window with command
      const escapedCmd = command.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "'\"'\"'");
      shell(`osascript -e 'tell application "Terminal" to do script "${escapedCmd}"'`);
      
      // Brief delay to ensure Terminal has time to start  
      shellSync("/bin/sleep 0.2");
      
      log("CMD", `Terminal window opened with command`);
    } else {
      // Normal background execution
      log("CMD", `Executing in background: '${fullCmd}'`);
      shell(fullCmd);
    }
  },

  // Execute command with different modes based on flags:
  // No flags: Background execution (like CMD)
  // I flag: Interactive terminal that stays open
  // C flag: Interactive terminal that auto-closes when command exits
  action_console: function(ctx) {
    const { log, detailedLog, shell, shellSync } = ctx.builtins;
    const command = ctx.arg;
    const hasInteractiveFlag = ctx.flags && ctx.flags.includes('I');
    const hasCloseFlag = ctx.flags && ctx.flags.includes('C');
    
    // Determine execution mode
    if (!hasInteractiveFlag && !hasCloseFlag) {
      // Mode 1: No flags - background execution (like CMD action)
      log(`Console action: Executing in background: '${command}'`);
      shell(command);
      return `Background execution: ${command}`;
    } else {
      // Mode 2 & 3: Interactive terminal execution
      const willAutoClose = hasCloseFlag;
      
      log(`Console action: Opening new terminal window with command: '${command}' (interactive: true, auto-close: ${willAutoClose})`);
      
      // Append exit command if C flag is present (auto-close mode)
      let finalCommand = command;
      if (willAutoClose) {
        finalCommand = `${command}; exit`;
        log(`Console action: Auto-close enabled - final command: '${finalCommand}'`);
      }
      
      // Escape both single and double quotes for AppleScript
      const escapedCmd = finalCommand.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, "'\"'\"'");
      
      // Use AppleScript to create new Terminal window and run the command
      shell(`osascript -e 'tell application "Terminal" to do script "${escapedCmd}"'`);
      
      // Brief delay to ensure Terminal has time to start
      shellSync("/bin/sleep 0.2");
      
      // Activate Terminal to bring it to foreground
      shell(`osascript -e 'tell application "Terminal" to activate'`);
      
      log(`Console action: New terminal window opened and activated`);
      
      if (willAutoClose) {
        return `Console opened with: ${command} (auto-close)`;
      } else {
        return `Console opened with: ${command} (stays open)`;
      }
    }
  },


  // Open markdown file in the Obsidian vault that holds it, else the default editor.
  // HookAnchor looks the vault up in Obsidian's own registry and passes
  // ctx.vault (the vault's name) and ctx.vault_rel (the path in it, no extension);
  // both are empty when no registered vault holds the file.
  // The URL names the file by absolute `path`, not by `vault=<name>&file=`: every
  // repo anchor's vault is a folder called `doc`, so the name is ambiguous.
  // Obsidian resolves `path` to the vault that holds it.
  action_markdown: function(ctx) {
    const { log, openFolder, launchApp, getConfigString, encodeURIComponent } = ctx.builtins;
    const filePath = ctx.arg;
    const vault = ctx.vault || '';
    const vaultRel = ctx.vault_rel || '';

    log("MARKDOWN", `Processing file: '${filePath}' (vault: '${vault}', in vault: '${vaultRel}')`);

    if (vault) {
      const app = getConfigString("launcher_settings.obsidian_app_name");
      // `fragment` (`^block` or a heading) rides inside `path`, which
      // Obsidian turns into its `file` parameter, the form that takes `#`.
      const target = ctx.fragment ? `${filePath}#${ctx.fragment}` : filePath;
      const url = `obsidian://open?path=${encodeURIComponent(target)}`;
      log("MARKDOWN", `Opening Obsidian with URL: ${url}`);
      launchApp(app, url);
    } else {
      // No registered vault holds the file - open with the default markdown editor
      log("MARKDOWN", `File is in no Obsidian vault, opening with default app`);
      // openFolder is `open <path>` with the path as one argv element — any
      // file, not only a folder. Never `shell(\`open "${filePath}"\`)`: a
      // `$(…)` in the path ran.
      openFolder(filePath);
    }
  },


  // Insert action - just calls action_text with direct flag set
  action_insert: function(ctx) {
    // Set the direct flag to indicate we want to use arg as text, not as a file path
    ctx.direct = true;
    return module.exports.action_text(ctx);
  },

  // Type text - either from file (default) or directly from arg (if direct flag set)
  action_text: function(ctx) {
    const { log, readFile, shell, shellSync, runAppleScript } = ctx.builtins;

    // Check if we're in direct mode (arg is the text itself, not a file path)
    // Action keys from config.yaml are merged straight onto ctx (ctx.direct,
    // ctx.delay); there is no ctx.params object.
    const isDirect = ctx.direct || false;

    // Get delay parameter from action config, default to 1.0 seconds. It
    // reaches `/bin/sleep`, so it must be a plain number (otherwise
    // `delay=0;cmd` ran `cmd`).
    const delay = (ctx.delay === undefined || ctx.delay === '') ? 1.0 : Number(ctx.delay);
    if (!Number.isFinite(delay) || delay < 0 || delay > 30) {
      throw new Error(`text action: delay must be a number of seconds from 0 to 30, got '${ctx.delay}'`);
    }

    // Get the content - either directly from arg or by reading the file
    let content;
    if (isDirect) {
      content = ctx.arg;
      log("TEXT", `Using text directly: '${content.substring(0, 50)}${content.length > 50 ? '...' : ''}'`);
    } else {
      const filePath = ctx.arg;
      log("TEXT", `Reading file: '${filePath}'`);
      try {
        content = readFile(filePath);
        log("TEXT", `Successfully read ${content.length} characters from file`);
      } catch (error) {
        log("TEXT", `Error reading file: ${error}`);
        throw new Error(`Failed to read text file: ${error}`);
      }
    }

    log("TEXT", `Using delay of ${delay} seconds before typing`);

    // Give focus back to the previous application (the one that was active before popup)
    log("TEXT", `Switching focus to previous application`);
    shell("osascript -e 'tell application \"System Events\" to key code 48 using command down'");
    shellSync(`/bin/sleep ${delay}`); // Wait for focus switch with configurable delay

    // Type the content using a simpler approach
    log("TEXT", `Typing content into focused application after ${delay}s delay`);

    // Type through AppleScript keystroke. runAppleScript passes the script as
    // argv — no shell — so only the AppleScript literal needs escaping.
    // runAppleScript is bounded at 60 s and RETURNS an error
    // string rather than throwing, so each call's result is checked, and long
    // content goes in chunks so no single call nears the bound. Chunks split
    // on code points (Array.from), never inside a surrogate pair.
    const TEXT_CHUNK_CHARS = 500;
    const chars = Array.from(content);
    for (let i = 0; i < chars.length; i += TEXT_CHUNK_CHARS) {
      const chunk = chars.slice(i, i + TEXT_CHUNK_CHARS).join('');
      const result = String(runAppleScript(`tell application "System Events" to keystroke "${asq(chunk)}"`));
      if (result.startsWith("AppleScript error:") || result.startsWith("Failed to execute AppleScript:")) {
        log("TEXT", `Error typing content at character ${i} of ${chars.length}: ${result}`);
        throw new Error(`Failed to type text: ${result}`);
      }
    }
    log("TEXT", `Successfully typed ${chars.length} characters`);
  },








  // Search and fill from 1Password
  // Uses native CGEvent APIs for keystrokes (no osascript or cliclick dependency)
  action_1pass: function(ctx) {
    const { shell, shellSync, log, sendKeystroke, typeString, pressKey, testAccessibility } = ctx.builtins;
    const searchTerm = ctx.arg;

    log("1PASS", `Opening 1Password Quick Access for: ${searchTerm}`);

    // Check if we have Accessibility permission
    if (!testAccessibility()) {
      log("1PASS", "ERROR: No Accessibility permission - add HookAnchor to System Settings > Privacy & Security > Accessibility");
      return "Error: No Accessibility permission";
    }

    // Use native CGEvent APIs for keystrokes
    // Cmd+Shift+Space opens 1Password Quick Access
    try {
      sendKeystroke("space", ["cmd", "shift"]);

      shellSync("/bin/sleep 2.0");  // Quick Access is a floating panel: it takes keyboard
                                    // focus without becoming the frontmost app, so wait on time

      // Type the search term
      typeString(searchTerm);

      shellSync("/bin/sleep 1.0");  // Wait for 1Password popup to populate

      // Press Enter to select and fill
      pressKey("return");
      shellSync("/bin/sleep 0.5");  // Wait for action to complete

      log("1PASS", "1Password Quick Access triggered successfully");
    } catch (e) {
      log("1PASS", `Error: ${e}`);
      // Fallback: Try opening 1Password app directly
      try {
        shell("open -a '1Password'");
        shellSync("/bin/sleep 0.5");
        sendKeystroke("f", ["cmd"]);  // Cmd+F for search
        shellSync("/bin/sleep 0.2");
        typeString(searchTerm);
        shellSync("/bin/sleep 0.5");
        pressKey("return");
      } catch (e2) {
        log("1PASS", `Fallback also failed: ${e2}`);
      }
    }
    return "1Password search initiated";
  },



  // Edit file with text editor
  action_edit: function(ctx) {
    const { log, shell, shellSync, expandHome } = ctx.builtins;
    const filePath = expandHome(ctx.arg);

    log("EDIT", `Opening file in editor: ${filePath}`);

    // Check for EDITOR environment variable using shell
    let editor = "";
    try {
      const editorOutput = shellSync("echo $EDITOR");
      // shellSync wraps output with "Command executed: " prefix, strip it
      let cleanOutput = editorOutput.trim();
      if (cleanOutput.startsWith("Command executed: ")) {
        cleanOutput = cleanOutput.substring("Command executed: ".length).trim();
      }
      editor = cleanOutput;
    } catch (e) {
      log("EDIT", `Could not read EDITOR variable: ${e}`);
    }

    let editorCmd;
    if (editor && editor.length > 0) {
      // Use user's preferred editor
      editorCmd = `${editor} "${filePath}"`;
      log("EDIT", `Using EDITOR environment variable: ${editor}`);
    } else {
      // Fall back to macOS default text editor via 'open -t'
      editorCmd = `open -t "${filePath}"`;
      log("EDIT", `No EDITOR set, using macOS default text editor`);
    }

    log("EDIT", `Executing: ${editorCmd}`);
    shell(editorCmd);

    return `Opened in editor: ${filePath}`;
  },

  // Search for contact in Contacts app
  action_contact: function(ctx) {
    const { log, shell, runAppleScript } = ctx.builtins;
    
    // Use the search parameter from config (e.g., "{{command}}") 
    // This allows users to control what gets searched for
    const searchTerm = ctx.search || ctx.arg;
    
    // Strip @ prefix if present
    const contactName = searchTerm.startsWith('@') ? searchTerm.substring(1) : searchTerm;
    
    log("CONTACT", `Starting search for contact: '${contactName}' (from search: '${searchTerm}')`);
    
    // Use AppleScript to open Contacts and search for the contact. The script
    // goes to runAppleScript as argv (no shell), so only the AppleScript
    // literal is escaped — `\` included (a trailing `\` escaped
    // the closing quote).
    const escapedName = asq(contactName);
    
    // AppleScript to open Contacts, search, and select the contact
    const script = `
      tell application "Contacts"
        -- First, make sure the app is running and visible
        activate
        delay 0.5
        
        -- If minimized, bring it back
        tell application "System Events"
          tell process "Contacts"
            set visible to true
            if (count of windows) > 0 then
              perform action "AXRaise" of window 1
            end if
          end tell
          set frontmost of process "Contacts" to true
        end tell
        delay 1
        
        -- Search for the contact
        set searchResults to every person whose name contains "${escapedName}"
        
        if (count of searchResults) > 0 then
          -- Select the contact using built-in selection
          set selection to item 1 of searchResults
          delay 0.5
          
          set contactCount to count of searchResults
          set selectedName to name of item 1 of searchResults
          return "FOUND_DIRECT:" & contactCount & " matches - Selected: " & selectedName
        else
          -- If no exact match, try searching in the search field
          tell application "System Events"
            tell process "Contacts"
              -- Use Cmd+F to focus search field
              keystroke "f" using command down
              delay 0.2
              -- Clear existing search
              keystroke "a" using command down
              delay 0.1
              keystroke "${escapedName}"
            end tell
          end tell
          return "SEARCH_FIELD:No direct match, using search field"
        end if
      end tell
    `;
    
    try {
      // runAppleScript returns the script's result, or "AppleScript error: …"
      // / "Failed to execute AppleScript: …".
      const output = runAppleScript(script);
      const failed = output.startsWith("AppleScript error:") || output.startsWith("Failed to execute AppleScript:");

      if (!failed) {
        if (output.startsWith("FOUND_DIRECT:")) {
          log("CONTACT", `✓ Found directly in database - ${output.substring(13)}`);
          return `Found contact directly: ${contactName}`;
        } else if (output.startsWith("SEARCH_FIELD:")) {
          log("CONTACT", `⚠ No direct match found - falling back to search field for: ${contactName}`);
          return `Searching via search field: ${contactName}`;
        } else {
          log("CONTACT", `Unexpected response: ${output}`);
        }
      } else {
        log("CONTACT", `✗ AppleScript failed: ${output}`);
        // Fallback: just open Contacts app and let user search manually
        log("CONTACT", `Falling back to opening Contacts app for manual search`);
        shell('open -a Contacts');
      }
    } catch (error) {
      log("CONTACT", `✗ Error executing contact search: ${error}`);
      // Fallback: just open Contacts app and let user search manually
      log("CONTACT", `Falling back to opening Contacts app for manual search`);
      shell('open -a Contacts');
    }
    
    return `Contact search completed: ${contactName}`;
  },


  // Navigate to Slack channel
  action_slack: function(ctx) {
    const { shell, shellSync, runAppleScript } = ctx.builtins;
    const channel = ctx.arg;
    
    // Use AppleScript to activate Slack and navigate to channel
    shell(`osascript -e 'tell application "Slack" to activate'`);
    shellSync("/bin/sleep 0.5");
    // Open quick switcher with Cmd+K
    shell(`osascript -e 'tell application "System Events" to keystroke "k" using {command down}'`);
    shellSync("/bin/sleep 0.5");
    // Type the channel name — argv to osascript, escaped for the AppleScript
    // literal (it went into a sh single-quoted string raw).
    runAppleScript(`tell application "System Events" to keystroke "${asq(channel)}"`);
    shellSync("/bin/sleep 0.5");
    // Press Enter to navigate
    shell(`osascript -e 'tell application "System Events" to keystroke return'`);
  },







  
  // Anchor action - behaves exactly like markdown action
  // Anchors and markdown files are both just documents that open the same way
  action_anchor: function(ctx) {
    const { log, error, file_exists, isDirectory, saveAnchor } = ctx.builtins;

    // Debug: Log everything available in the context
    log("=== ANCHOR ACTION DEBUG ===");
    log(`Full ctx object: ${JSON.stringify(ctx, null, 2)}`);
    log("Available in ctx:");
    for (const key in ctx) {
      if (ctx.hasOwnProperty(key)) {
        log(`  ${key}: '${ctx[key]}'`);
      }
    }
    log("=== END ANCHOR DEBUG ===");

    const { command_name, arg, input, last_anchor_input } = ctx;

    // 1. Save last anchor (this is what makes anchor special)
    // Priority: last_anchor_input (from template expansion) > input > command_name (fallback)
    const anchor_text = (last_anchor_input && last_anchor_input.trim() !== '') ? last_anchor_input :
                        (input && input.trim() !== '') ? input : command_name;
    const source = (last_anchor_input && last_anchor_input.trim() !== '') ? 'last_anchor_input parameter' :
                   (input && input.trim() !== '') ? 'input parameter' : 'command_name';
    log(`ANCHOR: Saving last anchor: '${anchor_text}' (source: ${source})`);
    if (anchor_text) {
      saveAnchor(anchor_text);
    }

    // If no argument, silently do nothing (virtual anchors like "Notion Root")
    if (!arg) {
      log("ANCHOR", "No argument provided, doing nothing (virtual anchor)");
      return "Virtual anchor processed";
    }

    log("ANCHOR", `Processing argument: '${arg}'`);

    // 2. Dynamically determine action type (equivalent to get_action_for_arg)
    let actionType;

    // Check URLs first
    if (arg.startsWith('http://') || arg.startsWith('https://')) {
      if (arg.includes('notion.so')) {
        actionType = 'notion';
      } else {
        actionType = 'url';
      }
    } else if (arg.startsWith('obsidian://')) {
      actionType = 'obs_url';
    } else {
      // File/folder path - check if it's a directory
      if (fileExists(arg) && isDirectory(arg)) {
        actionType = 'folder';
      } else {
        // File path - check extension
        const argLower = arg.toLowerCase();
        if (argLower.endsWith('.md')) {
          // Check if it's an anchor file (simple heuristic)
          if (arg.includes('/') && argLower.includes('.md')) {
            actionType = 'markdown';  // For now, treat all .md as markdown
          } else {
            actionType = 'markdown';
          }
        } else if (argLower.endsWith('.txt') || argLower.endsWith('.text')) {
          actionType = 'text';
        } else if (argLower.endsWith('.pdf') || argLower.endsWith('.doc') || argLower.endsWith('.docx')) {
          actionType = 'doc';
        } else if (argLower.endsWith('.app')) {
          actionType = 'app';
        } else if (argLower.endsWith('.html') || argLower.endsWith('.htm')) {
          actionType = 'url';
        } else {
          actionType = 'doc';  // Default for unknown files
        }
      }
    }

    log("ANCHOR", `Inferred action type: '${actionType}' for argument: '${arg}'`);

    // 3. Dynamically call the appropriate sub-action
    const functionName = `action_${actionType}`;
    if (typeof globalThis[functionName] === 'function') {
      log("ANCHOR", `Delegating to ${functionName}`);
      return globalThis[functionName](arg, ctx.input, ctx.previous, ctx.grabbed, ctx.date);
    } else {
      const errorMsg = `No handler found for action type '${actionType}' (function: ${functionName})`;
      error(errorMsg);
      log("ANCHOR", `ERROR: ${errorMsg}`);
      return errorMsg;
    }
  },

  
  // NEW: TMUX activation using only the shell commands available to JavaScript
  // This reimplements the Rust version using shellWithExitCode, shell, and error
  action_activate_tmux: function(ctx) {
    const { log, shell, shellWithExitCode, error, file_exists, dirname, shellSync, saveAnchor } = ctx.builtins;
    const fullPath = ctx.arg;
    const { command_name, last_anchor_input, input } = ctx;
    const TMUX = resolveTool(ctx, 'tmux');
    const TMUXP = resolveTool(ctx, 'tmuxp');
    if (!TMUX) {
      error("tmux was not found on your PATH.\n\nInstall tmux (e.g. `brew install tmux`) and make sure it is on PATH.");
      return;
    }

    try {
      log("🚀 TMUX_DEBUG: ==================== TMUX ACTIVATION START ====================");
      log(`🚀 TMUX_DEBUG: Received arg: '${fullPath}'`);
      log(`🚀 TMUX_DEBUG: Type of arg: ${typeof fullPath}`);

      // Save last anchor first
      const anchor_text = (last_anchor_input && last_anchor_input.trim() !== '') ? last_anchor_input :
                          (input && input.trim() !== '') ? input : command_name;
      log("TMUX_ACTIVATE", `Saving last anchor: '${anchor_text}'`);
      if (anchor_text) {
        saveAnchor(anchor_text);
      }

      if (!fullPath) {
        log("🚀 TMUX_DEBUG: ERROR - No path provided");
        error("No path provided for TMUX activation");
        return;
      }
    
      // Extract folder path from the full path (might be a .md file or folder)
    let folder_path;
    if (fullPath.endsWith('.md')) {
      log("TMUX_DEBUG", "Path ends with .md, extracting parent directory");
      // It's a markdown file, get the parent directory using dirname built-in
      folder_path = dirname(fullPath);
      log("TMUX_DEBUG", `Extracted folder_path using dirname: '${folder_path}'`);
    } else {
      log("TMUX_DEBUG", "Path is already a folder");
      // It's already a folder
      folder_path = fullPath;
    }
    
    log("ACTIVATE_TMUX_JS", `Starting activation for folder: ${folder_path}`);
    log("TMUX_DEBUG", `Line 703: folder_path = '${folder_path}'`);

    // 1. Open folder in Finder (matching Rust implementation)
    // COMMENTED OUT - User has separate commands for folder/markdown actions
    // log("TMUX_DEBUG", `Line 715: Opening folder in Finder: '${folder_path}');
    // try {
    //   shell(`open "${folder_path}"`);
    //   log("TMUX_DEBUG", "Line 716: Finder open command executed successfully");
    // } catch (e) {
    //   log("TMUX_DEBUG", `Line 716: ERROR opening Finder: ${e}`);
    // }
    
    // 2. Get session name from folder name and sanitize it
    const folder_name = folder_path.split('/').pop() || 'session';
    let session_name = folder_name
      .replace(/ /g, '_')
      .replace(/@/g, '_')
      .replace(/:/g, '_')
      .replace(/\./g, '_')
      .replace(/\[/g, '_')
      .replace(/\]/g, '_')
      .replace(/\(/g, '_')
      .replace(/\)/g, '_')
      .replace(/\$/g, '_')
      .replace(/#/g, '_')
      .replace(/&/g, '_')
      .replace(/\*/g, '_')
      .replace(/!/g, '_')
      .replace(/\?/g, '_')
      .replace(/\//g, '_')
      .replace(/\\/g, '_')
      .replace(/'/g, '_')
      .replace(/"/g, '_');

    log("ACTIVATE_TMUX_JS", `Folder name: '${folder_name}', Session name: '${session_name}'`);

    // 3. Check for .tmuxp.yaml
    const tmuxp_path = `${folder_path}/.tmuxp.yaml`;
    // Without the tmuxp binary the .tmuxp.yaml cannot be loaded; fall back to
    // a basic session rather than running the string "null".
    const has_tmuxp = fileExists(tmuxp_path) && !!TMUXP;
    if (fileExists(tmuxp_path) && !TMUXP) {
      log("ACTIVATE_TMUX_JS", `Found ${tmuxp_path} but tmuxp is not installed — creating a basic session instead`);
    }
    log("TMUX_DEBUG", `Checking for .tmuxp.yaml at: '${tmuxp_path}' - ${has_tmuxp ? 'FOUND' : 'NOT FOUND'}`);

    if (has_tmuxp) {
      log("ACTIVATE_TMUX_JS", `Found .tmuxp.yaml at ${tmuxp_path}`);
      // tmuxp names the session from the file's own `session_name:`, which need
      // not match the folder. Use the declared name, or every later has-session
      // / switch-client targets a session tmuxp never created (a folder
      // `my-app` may declare `session_name: app`).
      const declared = shellWithExitCode(`/usr/bin/grep -m1 '^session_name:' ${shq(tmuxp_path)}`);
      try {
        const d = JSON.parse(declared);
        if (d.exitCode === 0) {
          const name = d.stdout.replace(/^session_name:\s*/, '').trim().replace(/^['"]|['"]$/g, '');
          if (name) {
            log("ACTIVATE_TMUX_JS", `.tmuxp.yaml declares session_name '${name}' (folder is '${folder_name}')`);
            session_name = name;
          }
        }
      } catch (e) {
        log("ACTIVATE_TMUX_JS", `Could not read session_name from ${tmuxp_path}: ${e}`);
      }
    } else {
      log("ACTIVATE_TMUX_JS", `No .tmuxp.yaml found, will create basic session '${session_name}'`);
    }

    // 4. Check if session exists
    log("TMUX_DEBUG", `Line 738: Checking if session '${session_name}' exists`);
    const checkCmd = `${shq(TMUX)} has-session -t ${shq(session_name)} 2>/dev/null`;
    log("TMUX_DEBUG", `Line 739: Running command: '${checkCmd}'`);
    
    const checkResult = shellWithExitCode(checkCmd);
    log("TMUX_DEBUG", `Line 740: Raw checkResult: '${checkResult}'`);
    
    let checkData;
    try {
      checkData = JSON.parse(checkResult);
      log("TMUX_DEBUG", `Line 742: Parsed checkData - exitCode: ${checkData.exitCode}, stdout: '${checkData.stdout}', stderr: '${checkData.stderr}'`);
    } catch (e) {
      log("TMUX_DEBUG", `Line 743: ERROR - Failed to parse check result: ${e}`);
      log("TMUX_DEBUG", `Line 743: Raw result was: '${checkResult}'`);
      log("ACTIVATE_TMUX_JS", `Failed to parse check result: ${e}`);
      error("Failed to check TMUX session status");
      return;
    }
    
    const session_exists = checkData.exitCode === 0;
    log("TMUX_DEBUG", `Line 748: Session exists: ${session_exists}`);
    
    if (!session_exists) {
      log("TMUX_DEBUG", `Session does not exist, creating new session '${session_name}'`);
      log("ACTIVATE_TMUX_JS", `Creating new tmux session '${session_name}'`);

      if (has_tmuxp) {
        // Create session with tmuxp
        log("ACTIVATE_TMUX_JS", `Using tmuxp to create session from ${tmuxp_path}`);
        const createCmd = `cd ${shq(folder_path)} && ${shq(TMUXP)} load .tmuxp.yaml -d 2>&1`;
        log("TMUX_DEBUG", `Running tmuxp command: '${createCmd}'`);

        const createResult = shellWithExitCode(createCmd);
        log("TMUX_DEBUG", `Raw createResult: '${createResult}'`);

        let createData;
        try {
          createData = JSON.parse(createResult);
          log("TMUX_DEBUG", `Parsed createData - exitCode: ${createData.exitCode}`);
        } catch (e) {
          log("ACTIVATE_TMUX_JS", `Failed to parse create result: ${e}`);
          error("Failed to create TMUX session");
          return;
        }

        if (createData.exitCode !== 0) {
          log("ACTIVATE_TMUX_JS", `tmuxp failed with exit code ${createData.exitCode}: ${createData.stderr}`);
          error(`Failed to create TMUX session: ${createData.stderr || createData.stdout}`);
          return;
        }

        log("ACTIVATE_TMUX_JS", "tmuxp completed successfully");
        shellSync("/bin/sleep 0.5");
      } else {
        // Create basic session without tmuxp
        log("ACTIVATE_TMUX_JS", `Creating basic tmux session '${session_name}' in ${folder_path}`);
        const basicCmd = `${shq(TMUX)} new-session -d -s ${shq(session_name)} -c ${shq(folder_path)} 2>&1`;
        log("TMUX_DEBUG", `Running basic tmux command: '${basicCmd}'`);

        const basicResult = shellWithExitCode(basicCmd);
        let basicData;
        try {
          basicData = JSON.parse(basicResult);
          if (basicData.exitCode !== 0) {
            log("ACTIVATE_TMUX_JS", `Basic tmux failed: ${basicData.stderr}`);
            error(`Failed to create TMUX session: ${basicData.stderr}`);
            return;
          }
          log("ACTIVATE_TMUX_JS", `Basic session '${session_name}' created successfully`);
        } catch (e) {
          log("ACTIVATE_TMUX_JS", `Failed to parse basic session result: ${e}`);
        }
        shellSync("/bin/sleep 0.3");
      }
    } else {
      log("TMUX_DEBUG", `Line 794: Session '${session_name}' already exists, skipping creation`);
      log("ACTIVATE_TMUX_JS", `Session '${session_name}' already exists`);
    }
    
    // Longer delay to ensure session is fully ready
    log("TMUX_DEBUG", "Line 798: Sleeping for 1 second to ensure session is ready");
    try {
      shellSync("/bin/sleep 1.0");
      log("TMUX_DEBUG", "Line 799: Sleep completed");
    } catch (e) {
      log("TMUX_DEBUG", `Line 799: ERROR during sleep: ${e}`);
    }
    
    // 5. Check if there are existing TMUX clients and switch/attach accordingly
    log(`ACTIVATE_TMUX_JS: Checking for existing TMUX clients`);
    const clientsResult = shellWithExitCode(`${shq(TMUX)} list-clients 2>/dev/null`);
    let has_clients = false;
    try {
      const clientsData = JSON.parse(clientsResult);
      has_clients = clientsData.exitCode === 0 && clientsData.stdout.trim().length > 0;
      if (has_clients) {
        log("ACTIVATE_TMUX_JS", `Found TMUX clients: ${clientsData.stdout.trim()}`);
      } else {
        log(`ACTIVATE_TMUX_JS: No TMUX clients found`);
      }
    } catch (e) {
      log("ACTIVATE_TMUX_JS", `Failed to check clients: ${e}`);
    }
    
    // Different approach based on whether clients exist
    if (has_clients) {
      // There are existing TMUX clients - use switch-client
      // When called from outside TMUX, this switches the most recently used client
      log(`ACTIVATE_TMUX_JS: Using switch-client for existing TMUX clients`);
      const switchResult = shellWithExitCode(`${shq(TMUX)} switch-client -t ${shq(session_name)} 2>&1`);
      
      try {
        const switchData = JSON.parse(switchResult);
        if (switchData.exitCode === 0) {
          log("ACTIVATE_TMUX_JS", `Successfully switched to session '${session_name}'`);

          // Send directory change to tmux session
          log("TMUX_ACTIVATE", `Sending directory change to tmux session '${session_name}'`);
          // Two shells read this: ours (sh -c) and the pane's. The inner
          // shq quotes the path for the pane, the outer one the keys for us
          // (`cd '${folder_path}'` went in raw).
          shellSync(`${shq(TMUX)} send-keys -t ${shq(session_name)} ${shq('cd ' + shq(folder_path))} C-m`);

          // Wait a moment for cd to complete before running startup command
          shellSync("/bin/sleep 0.3");

          // Get startup command from config and run it if configured
          const startupCommand = getConfigString("launcher_settings.tmux_startup_command");
          if (startupCommand && startupCommand.trim() !== '') {
            log("TMUX_ACTIVATE", `Running startup command in tmux session: ${startupCommand}`);
            shellSync(`${shq(TMUX)} send-keys -t ${shq(session_name)} ${shq(startupCommand)} C-m`);
          }

          // Activate Terminal to bring it to foreground
          shell(`osascript -e 'tell application "Terminal" to activate'`);
        } else {
          log("ACTIVATE_TMUX_JS", `Failed to switch: ${switchData.stderr || switchData.stdout}`);
          error(`Failed to switch to TMUX session: ${switchData.stderr || switchData.stdout}`);
        }
      } catch (e) {
        log("ACTIVATE_TMUX_JS", `Failed to parse switch result: ${e}`);
      }
    } else {
      // No existing clients - show error (matching Rust behavior)
      log(`ACTIVATE_TMUX_JS: No TMUX clients found - showing error to user`);
      error(
        `Cannot switch to TMUX session '${session_name}': No TMUX client is running.\n\n` +
        `Please open a terminal and run:\n` +
        `tmux attach-session -t '${session_name}'`
      );
    }
    
    // Request exit after successful activation
    log("TMUX_DEBUG", "Line 908: Function completed successfully, returning exit:true");
    log("TMUX_DEBUG", "==================== TMUX ACTIVATION END ====================");
    return { exit: true };
    } catch (e) {
      log("TMUX_DEBUG", `ERROR in action_activate_tmux: ${e}`);
      error(`TMUX activation failed: ${e}`);
    }
  },



  // WRAP: Wrap a file into a folder with the same base name and make it an anchor
  // Example: /path/to/MyNote.md -> /path/to/MyNote/MyNote.md
  // Uses ctx.selected object (same as template system): name, path/arg, action, anchor, flags, folder
  action_wrap: function(ctx) {
    const { log, error, shellWithExitCode, expandHome, dirname, updateCommand } = ctx.builtins;

    // Access selected command via ctx.selected object (unified with template system)
    const selectedArg = ctx.selected.arg || "";
    const selectedName = ctx.selected.name || "";
    const selectedAction = ctx.selected.action || "markdown";
    const selectedPatch = ctx.selected.anchor || "";
    const selectedFlags = ctx.selected.flags || "";

    log(`WRAP: Starting wrap operation`);
    log(`WRAP: Selected name: '${selectedName}'`);
    log(`WRAP: Selected arg: '${selectedArg}'`);
    log(`WRAP: Selected action: '${selectedAction}'`);
    log(`WRAP: Selected anchor: '${selectedPatch}'`);
    log(`WRAP: Selected flags: '${selectedFlags}'`);

    if (!selectedArg) {
      error("WRAP: No file selected. Please select a command with a file path.");
      return;
    }

    // Expand the path
    const filePath = expandHome(selectedArg);
    log(`WRAP: Expanded file path: '${filePath}'`);

    // Verify the file exists
    if (!fileExists(filePath)) {
      error(`WRAP: File does not exist: ${filePath}`);
      return;
    }

    // Get the directory and filename
    const parentDir = dirname(filePath);
    const fileName = filePath.split('/').pop();

    // Get the base name (without extension)
    const lastDot = fileName.lastIndexOf('.');
    const baseName = lastDot > 0 ? fileName.substring(0, lastDot) : fileName;

    // Get the parent folder's name (last component of parentDir)
    const parentFolderName = parentDir.split('/').pop();

    log(`WRAP: Parent dir: '${parentDir}'`);
    log(`WRAP: Parent folder name: '${parentFolderName}'`);
    log(`WRAP: File name: '${fileName}'`);
    log(`WRAP: Base name: '${baseName}'`);

    // Check if already wrapped (file is an anchor file - basename matches parent folder name)
    if (baseName.toLowerCase() === parentFolderName.toLowerCase()) {
      error(`WRAP: Command is already wrapped - '${fileName}' is already in folder '${parentFolderName}/'`);
      return;
    }

    // New folder path
    const newFolderPath = `${parentDir}/${baseName}`;

    // Check if folder already exists
    if (fileExists(newFolderPath)) {
      error(`WRAP: Cannot wrap - folder already exists: ${newFolderPath}`);
      return;
    }

    // New file path inside the folder
    const newFilePath = `${newFolderPath}/${fileName}`;

    log(`WRAP: Creating folder: '${newFolderPath}'`);
    log(`WRAP: Moving file to: '${newFilePath}'`);

    // Create the folder
    const mkdirResult = shellWithExitCode(`mkdir ${shq(newFolderPath)}`);
    let mkdirData;
    try {
      mkdirData = JSON.parse(mkdirResult);
    } catch (e) {
      error(`WRAP: Failed to create folder: ${e}`);
      return;
    }

    if (mkdirData.exitCode !== 0) {
      error(`WRAP: Failed to create folder: ${mkdirData.stderr}`);
      return;
    }

    // Move the file into the folder
    const mvResult = shellWithExitCode(`mv ${shq(filePath)} ${shq(newFilePath)}`);
    let mvData;
    try {
      mvData = JSON.parse(mvResult);
    } catch (e) {
      error(`WRAP: Failed to move file: ${e}`);
      return;
    }

    if (mvData.exitCode !== 0) {
      error(`WRAP: Failed to move file: ${mvData.stderr}`);
      return;
    }

    log(`WRAP: Successfully wrapped file`);

    // Add 'A' to flags if not already present
    let newFlags = selectedFlags;
    if (!newFlags.includes('A')) {
      newFlags = newFlags + 'A';
    }

    // Update the command in the database using the builtin
    const result = updateCommand(selectedName, selectedName, selectedAction, newFilePath, selectedPatch, newFlags);
    log(`WRAP: Update command result: ${result}`);

    return `Wrapped ${fileName} into ${baseName}/ folder`;
  },

};
