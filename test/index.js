"use strict";

// `npm test`: checks that the manifest and every contribution file it points at
// exist and are well-formed. It does not need VS Code or the Kode compiler.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const failures = [];
let count = 0;

function check(name, run) {
  count += 1;
  try {
    run();
    console.log(`ok ${count} - ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.log(`not ok ${count} - ${name}`);
  }
}

function read(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}

function readJson(relative) {
  try {
    return JSON.parse(read(relative));
  } catch (error) {
    throw new Error(`${relative} is not valid JSON: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const pkg = readJson("package.json");
const contributes = pkg.contributes || {};

check("package.json has the fields the marketplaces require", () => {
  for (const field of ["name", "displayName", "description", "version", "publisher", "license", "engines"]) {
    assert(pkg[field], `missing "${field}"`);
  }
  assert(/^\d+\.\d+\.\d+$/.test(pkg.version), `version "${pkg.version}" is not major.minor.patch`);
  assert(pkg.engines.vscode, "engines.vscode is missing");
  assert(pkg.icon && fs.existsSync(path.join(root, pkg.icon)), "the icon file is missing");
});

check("main points at a file that exists", () => {
  assert(pkg.main, 'missing "main", so the language client never starts');
  assert(fs.existsSync(path.join(root, pkg.main)), `${pkg.main} does not exist`);
});

check("every path in contributes exists", () => {
  const paths = [];
  for (const language of contributes.languages || []) {
    if (language.configuration) paths.push(language.configuration);
    if (language.icon && language.icon.light) paths.push(language.icon.light);
  }
  for (const grammar of contributes.grammars || []) paths.push(grammar.path);
  for (const snippets of contributes.snippets || []) paths.push(snippets.path);
  for (const theme of contributes.themes || []) paths.push(theme.path);
  for (const icons of contributes.iconThemes || []) paths.push(icons.path);
  assert(paths.length > 0, "contributes declares nothing");
  for (const relative of paths) {
    assert(fs.existsSync(path.join(root, relative)), `${relative} does not exist`);
  }
});

check("the grammar parses and its scopes are usable", () => {
  const grammar = readJson("syntaxes/kode.tmLanguage.json");
  assert(grammar.scopeName === "source.kode", `scopeName is "${grammar.scopeName}", expected "source.kode"`);
  const walk = (patterns, where) => {
    for (const pattern of patterns || []) {
      if (pattern.match) {
        try {
          new RegExp(pattern.match);
        } catch (error) {
          throw new Error(`${where}: /${pattern.match}/ does not compile: ${error.message}`);
        }
        const groups = countGroups(pattern.match);
        for (const capture of Object.keys(pattern.captures || {})) {
          const index = Number(capture);
          assert(index > 0, `${where}: capture "${capture}" is not a capture group index`);
          assert(index <= groups, `${where}: capture "${capture}" has no group ${index} in /${pattern.match}/`);
        }
      }
      walk(pattern.patterns, where);
    }
  };
  walk(grammar.patterns, "syntaxes/kode.tmLanguage.json");
});

check("every snippet has a prefix and a body, and prefixes are unique", () => {
  for (const file of ["snippets/kode.json", "snippets/alternative.json"]) {
    const snippets = readJson(file);
    const seen = new Set();
    for (const [name, snippet] of Object.entries(snippets)) {
      const prefix = Array.isArray(snippet.prefix) ? snippet.prefix[0] : snippet.prefix;
      assert(typeof prefix === "string" && prefix.length > 0, `${file}: "${name}" has no prefix`);
      assert(snippet.body, `${file}: "${name}" has no body`);
      assert(!seen.has(prefix), `${file}: prefix "${prefix}" is used twice`);
      seen.add(prefix);
    }
  }
});

check("the language configuration, theme and file icons parse", () => {
  readJson("language-configuration.json");
  readJson("themes/kode-style.json");
  readJson("icons/file-icons.json");
});

check("the README documents a compiler, not a packaged one", () => {
  const readme = read("README.md");
  for (const required of ["docs/install.md", "kode.server.path", "kode fmt"]) {
    assert(readme.includes(required), `README does not mention "${required}"`);
  }
});

function countGroups(pattern) {
  let groups = 0;
  let escaped = false;
  let inClass = false;
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern[i];
    if (escaped) {
      escaped = false;
    } else if (char === "\\") {
      escaped = true;
    } else if (char === "[") {
      inClass = true;
    } else if (char === "]") {
      inClass = false;
    } else if (char === "(" && !inClass && pattern[i + 1] !== "?") {
      groups += 1;
    } else if (char === "(" && !inClass && pattern[i + 1] === "?" && pattern[i + 2] === "<" && !/^\?<[=!]/.test(pattern.slice(i + 1))) {
      groups += 1;
    }
  }
  return groups;
}

if (failures.length > 0) {
  console.error(`\n${failures.length} of ${count} checks failed:`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`\n${count} checks passed`);
