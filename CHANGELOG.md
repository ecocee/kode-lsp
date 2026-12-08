# Change Log

All notable changes to the Kode Language Support extension are documented here.

## [0.1.7] - 2026-12-08

### Fixed

- The `println` snippet prefix suggested a function Kode does not have; it is
  now `printi`, and its description says what it inserts. The README snippet
  table matches.
- `npm test` pointed at a `test/index.js` that did not exist. It now checks the
  manifest, the paths it declares, the grammar's scopes, the snippets and the
  other contribution files, so `npm test` works in a fresh clone.

### Added

- The extension now starts `kode lsp` and speaks LSP, so `.kode` files get the
  compiler's own diagnostics, hover, completion, go to definition, references,
  rename and formatting. This uses `vscode-languageclient` and requires VS Code
  1.82 or newer.
- Settings `kode.server.path` (the compiler to run, default `kode`) and
  `kode.trace.server` (JSON-RPC tracing in the **Kode Language Server** output
  channel). Changing `kode.server.path` restarts the server.
- When `kode` cannot be found, an error message offers the install guide and the
  setting, instead of failing silently; highlighting, snippets and the theme keep
  working without the compiler.

## [0.1.6] - 2026-12-08

### Fixed

- Replaced the grammar’s keyword, type and operator sets with the syntax that
  Kode 0.3 actually accepts: `fn`, `class`, `interface`, `enum`, `match`,
  `const`, `pub`, `implements`, `throw`, `try`, `catch`, `finally`, `spawn`,
  `await`, `import` / `from` / `as`, optionals (`T?`), `??` and `?.`.
- Removed highlighting for syntax Kode does not have: `func`, `let`, `struct`,
  `trait`, `impl`, `async`, `await` as a modifier, `Result` / `Option`,
  attributes, decorators, macros, `::` paths, single-quoted and backtick
  strings, numeric type suffixes, and `do` / `yield` / `defer`.
- Updated `language-configuration.json` indentation rules from `func`/`let`/
  `struct` to the real declarations, and limited auto-closing quotes to `"`.
- Rewrote all snippets against the real language: functions, classes,
  interfaces, enums, `match`, loops, errors, optionals, lists and maps,
  imports, `test` blocks, tasks and channels.
- Rewrote the extension README so its examples compile, and linked the real
  Kode documentation instead of missing `docs/syntax.md` and `docs/wiki.md`.
- Updated `samples/real-kode.md`, `preview-theme.html`, `package.json` metadata
  and the quick-start guide for the current language.

### Removed

- The `.kbc` file extension; Kode source files are `.kode` only.

## [0.1.0] - 2026-02-27

### Added

- Initial VS Code language support: syntax highlighting, snippets, bracket
  matching, folding and indentation.
- Kode file icon and dark “Kode Style” theme.

## [0.0.1]

- Initial extension scaffold.
