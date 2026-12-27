# Whitespace Squeezer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mingyi0724/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/mingyi0724/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Normalize spaces and tabs in a UTF-8 file with Node.js 22. The entry uses
JavaScript syntax in `main.ts` and only Node's standard library.

## Usage

```sh
node main.ts input.txt > output.txt
```

Pass one file path. The input can be empty or up to 50 MB, with LF line
endings. Use a separate output path so the shell leaves the input intact.

On each line the program trims ASCII spaces and tabs and replaces each
interior run with one space. It copies every LF and all other bytes unchanged,
including Unicode spaces. A whitespace-only line becomes empty.

For example, using escapes to show tabs and line breaks, `"  a\t b \n\t\n c  "`
becomes `"a b\n\nc"`.

## Performance

The program reads one `Buffer` and compacts it in a single forward pass.
The write position never overtakes the read position. A run produces a space
only if it has text on both sides within the same line. One call writes the
resulting buffer view to stdout. Processing takes O(n) time and O(1) extra
space beyond the input buffer.

## Tests

```sh
node test.mjs
```

The tests run the CLI and compare output bytes. The 50 MB test reports elapsed
time and throughput, including Node startup, file input, and stdout redirected
to a temporary file. It generates the input and verifies the output outside
the timed interval.

## License

[MIT](LICENSE)
