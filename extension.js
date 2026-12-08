"use strict";

// Starts `kode lsp` and connects it to the editor, so a .kode file gets the
// compiler's own diagnostics, hover, completion, navigation and formatting.
// The grammar, snippets and theme in this extension work without it.

const fs = require("fs");
const path = require("path");
const vscode = require("vscode");
const { LanguageClient, TransportKind } = require("vscode-languageclient/node");

const INSTALL_DOCS = "https://github.com/ecocee/Kode/blob/main/docs/install.md";
const SETTING = "kode.server.path";

let client = null;
let missingReported = false;

// `kode.server.path` is either an absolute path, a path relative to the first
// workspace folder, or a bare command name to look up on PATH.
function resolveServerPath() {
  const configured = (vscode.workspace.getConfiguration("kode").get("server.path", "kode") || "").trim();
  if (configured === "") {
    return undefined;
  }

  const looksLikePath = path.isAbsolute(configured) || configured.includes("/") || configured.includes("\\");
  if (looksLikePath) {
    const candidates = [];
    if (path.isAbsolute(configured)) {
      candidates.push(configured);
    } else {
      for (const folder of vscode.workspace.workspaceFolders || []) {
        if (folder.uri.scheme === "file") {
          candidates.push(path.join(folder.uri.fsPath, configured));
        }
      }
    }
    return candidates.find(isExecutableFile);
  }

  return findOnPath(configured);
}

function isExecutableFile(candidate) {
  try {
    return fs.statSync(candidate).isFile();
  } catch {
    return false;
  }
}

function findOnPath(command) {
  const extensions = process.platform === "win32" ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";") : [""];
  for (const directory of (process.env.PATH || "").split(path.delimiter)) {
    if (!directory) {
      continue;
    }
    for (const extension of extensions) {
      const candidate = path.join(directory, command + extension);
      if (isExecutableFile(candidate)) {
        return candidate;
      }
    }
  }
  return undefined;
}

function reportMissingServer() {
  if (missingReported) {
    return;
  }
  missingReported = true;
  vscode.window
    .showErrorMessage(
      "The Kode language server was not found, so diagnostics, hover, completion and formatting are off. " +
        "Install the compiler so `kode` is on your PATH, or point \"kode.server.path\" at the binary.",
      "Install guide",
      "Open settings",
    )
    .then((choice) => {
      if (choice === "Install guide") {
        vscode.env.openExternal(vscode.Uri.parse(INSTALL_DOCS));
      } else if (choice === "Open settings") {
        vscode.commands.executeCommand("workbench.action.openSettings", SETTING);
      }
      // Let a later activation try again, for example after installing kode.
      missingReported = false;
    });
}

async function startClient() {
  const serverPath = resolveServerPath();
  if (!serverPath) {
    reportMissingServer();
    return;
  }

  client = new LanguageClient(
    "kode",
    "Kode Language Server",
    { command: serverPath, args: ["lsp"], transport: TransportKind.stdio },
    {
      documentSelector: [
        { scheme: "file", language: "kode" },
        { scheme: "untitled", language: "kode" },
      ],
      traceOutputChannel: vscode.window.createOutputChannel("Kode Language Server"),
    },
  );

  try {
    await client.start();
  } catch (error) {
    client = null;
    reportMissingServer();
    console.error("kode lsp failed to start:", error);
  }
}

async function restartClient() {
  if (client) {
    const running = client;
    client = null;
    await running.stop().catch(() => {});
  }
  missingReported = false;
  await startClient();
}

function activate(context) {
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(SETTING)) {
        restartClient();
      }
    }),
  );
  startClient();
}

async function deactivate() {
  const running = client;
  client = null;
  if (running) {
    await running.stop();
  }
}

module.exports = { activate, deactivate };
