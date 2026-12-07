# Kode Language Support for VS Code

Syntax highlighting, snippets, bracket matching, folding and smart indentation
for the [Kode programming language](https://github.com/ecocee/Kode) — a small,
statically typed language that compiles to one native binary.

This extension is **editor support only**. The compiler and the language server
are part of the Kode repository; install `kode` with the one-line setup and run
`kode lsp` if you want diagnostics and completion in an editor that speaks LSP.
See [Editors and the LSP](https://github.com/ecocee/Kode/blob/main/docs/editors.md).

## Features

- Syntax highlighting for the whole language: `fn`, `class`, `interface`,
  `enum`, `match`, optionals (`T?`), errors (`throw` / `try` / `catch` /
  `finally`), generics, tasks and channels.
- Snippets for functions, classes, interfaces, enums, control flow, imports,
  error handling, tasks, channels and common collection operations.
- Bracket matching and auto-closing for `()`, `[]` and `{}`.
- Smart indentation for blocks and `match` arms.
- Code folding for `//region` markers and block comments.
- A dark “Kode Style” theme and file icons for `.kode` files.

There is no formatter provider in this extension. Format with the compiler:

```bash
kode fmt .
```

## Install

### From the VS Code Marketplace

1. Open the Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`).
2. Search for **Kode**.
3. Install and reload the window.

### From a VSIX

```bash
code --install-extension kode-0.1.6.vsix
```

### From this folder (development)

```bash
npm install
npx vsce package
code --install-extension kode-0.1.6.vsix
```

## Quick start

Create `hello.kode`:

```kode
fn greet(name: string) {
    print("hello, ${name}!")
}

greet("world")
```

Run it with the Kode compiler:

```console
$ kode run hello.kode
hello, world
```

A Kode program starts at its top-level code. There is no `fn main()`.

## The language in one screen

### Variables and constants

```kode
const GREETING = "Hello"

count: int = 3
ratio = 0.5              # inferred float
name = "Asha"            # inferred string
items: [int] = []        # an empty list needs a type
scores = {"asha": 90}    # {string: T}
```

`int` is 64-bit signed. There are no `i32`, `u8` or numeric suffixes, and
numbers do not convert implicitly: use `int(x)` or `float(x)`.

### Functions

```kode
fn add(a: int, b: int) -> int {
    return a + b
}

fn double(n: int) -> int => n * 2

print(add(2, 3))
```

Parameters have types, the return type follows `->`, and `=>` gives a
one-line body. Every parameter needs a type and there are no default values.
Named arguments work at call sites: `add(a: 2, b: 3)`.

### Classes and interfaces

```kode
interface Greeter {
    fn greet() -> string
}

class User implements Greeter {
    name: string
    tags: [string] = []

    fn greet() -> string => "hi ${name}"
}

u = User(name: "Asha")
print(u.greet())
```

Classes are reference types and there is no inheritance. A field without a
default must be passed to the constructor.

### Enums and match

```kode
enum Color { Red, Green, Blue }

c = Color.Green
match c {
    Color.Red => print("red")
    Color.Green => print("green")
    _ => print("other")
}
```

`match` is a statement. It must cover every case or end with `_ =>`.

### Optionals

```kode
nickname: string? = none
print(nickname ?? "anonymous")

if nickname != none {
    print(nickname)      # narrowed to string here
}
```

### Errors

```kode
try {
    throw Error(message: "the disk is full", code: 507)
} catch e {
    print(e.message, e.code)
} finally {
    print("cleanup")
}
```

`Error` is a built-in class with `message: string` and `code: int = 0`.
`assert(cond)` throws an error when the condition is false.

### Tasks and channels

```kode
jobs: Channel<int> = channel()

fn produce(out: Channel<int>) {
    for i in 0..3 {
        send(out, i)
    }
    close(out)
}

t = spawn produce(jobs)
for i in 0..3 {
    print(recv(jobs))
}
await t
```

`spawn` runs one of your functions on its own thread, `await` waits for the
result, and channels carry values between tasks.

### Imports

```kode
import "lib/util" as util
from "lib/words" import shout

print(util.area(2.0))
print(shout("hello"))
```

Use `pub` on a declaration to make it visible to another module.

## Snippets

Type a prefix and press `Ctrl+Space` (or `Cmd+Space` on macOS).

| Prefix | What it inserts |
| --- | --- |
| `fn` | a function with a return type |
| `fnexpr` | a one-line function |
| `pubfn` | a public function |
| `fng` | a generic function |
| `class` | a class with a field and method |
| `classfull` | a class plus a constructor call |
| `interface` | an interface |
| `implements` | a class that implements an interface |
| `enum` | a tag-only enum |
| `enumpayload` | an enum whose variants carry fields |
| `match` | a `match` with a default arm |
| `if`, `ifelse`, `while`, `for`, `forin` | control flow |
| `trycatch`, `throw` | error handling |
| `const`, `var`, `varinfer`, `optional` | declarations |
| `list`, `map` | collection literals |
| `print`, `println` | output |
| `import`, `fromimport` | module imports |
| `test` | a `test` block |
| `spawn`, `await`, `channel`, `send`, `recv`, `close` | tasks and channels |
| `closure`, `listmap`, `listfilter` | closures and list methods |
| `assert` | an assertion |

## Settings

```json
{
  "[kode]": {
    "editor.tabSize": 4,
    "editor.insertSpaces": true
  }
}
```

The compiler is the source of truth for formatting:

```bash
kode fmt .
kode check . --format=json
```

## Resources

- [Kode repository](https://github.com/ecocee/Kode)
- [Documentation map](https://github.com/ecocee/Kode/blob/main/docs/README.md)
- [Cheat sheet](https://github.com/ecocee/Kode/blob/main/docs/cheatsheet.md)
- [Language specification](https://github.com/ecocee/Kode/tree/main/docs/spec)
- [Examples](https://github.com/ecocee/Kode/tree/main/examples)
- [Editor and LSP setup](https://github.com/ecocee/Kode/blob/main/docs/editors.md)
- [Status and limitations](https://github.com/ecocee/Kode/blob/main/docs/STATUS.md)

## Troubleshooting

**Highlighting does not start.** Check that the file ends in `.kode`, then run
“Change Language Mode” and choose **Kode**.

**Snippets do not appear.** Press `Ctrl+Space` inside a `.kode` file and make
sure IntelliSense is enabled.

**Indentation looks wrong.** Set `editor.insertSpaces` to `true` and
`editor.tabSize` to `4`. Kode uses four spaces in the repository’s own code.

**I need diagnostics or completion.** Those come from `kode lsp`, not from this
extension. See the editor setup guide linked above.

## Contributing

Issues and pull requests are welcome in the
[Kode repository](https://github.com/ecocee/Kode/issues). Keep a change small,
and update this README and `CHANGELOG.md` when behavior changes.

## License

MIT. See [LICENSE](LICENSE).
