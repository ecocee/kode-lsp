# Developing the Kode extension

This folder is a VS Code language extension for `.kode` files. It contributes a
TextMate grammar, snippets, a language configuration, a dark theme and file
icons. It does not ship the Kode compiler or a language server.

## Files

- `package.json` — the manifest: language id, `.kode` extension, grammar,
  snippets, theme and icon contributions.
- `syntaxes/kode.tmLanguage.json` — the TextMate grammar.
- `snippets/kode.json` — the snippet set.
- `language-configuration.json` — comments, brackets, indentation and folding.
- `themes/kode-style.json` — the dark “Kode Style” theme.

## Run it

1. Open this folder in VS Code.
2. Press `F5` to launch an Extension Development Host.
3. Create a file ending in `.kode` and check highlighting, snippets and
   indentation.

Changes to the grammar or snippets are picked up after reloading the
development window (`Ctrl+R` / `Cmd+R`).

## Package it

```bash
npm install
npx vsce package
```

That writes a `.vsix` you can install with
`code --install-extension kode-0.1.6.vsix`.

## Keep the syntax honest

The source of truth is the compiler in
[ecocee/Kode](https://github.com/ecocee/Kode): `docs/cheatsheet.md`,
`docs/spec/` and `examples/tour.kode`. When the language changes, update the
grammar, the snippets and this extension's README in the same change.

`kode fmt` is the formatter. This extension intentionally does not provide one.
