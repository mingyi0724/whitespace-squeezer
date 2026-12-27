const { readFileSync, writeFileSync } = require('node:fs');

const TAB = 9;
const LF = 10;
const SPACE = 32;

function squeeze(bytes) {
  const end = bytes.length;
  let write = 0;
  let lineStart = 0;

  for (let read = 0; read < end; read++) {
    let byte = bytes[read];

    // Copy ordinary text, including every byte of multibyte UTF-8.
    while (byte > SPACE) {
      bytes[write++] = byte;
      if (++read === end) return write;
      byte = bytes[read];
    }

    if (byte === SPACE || byte === TAB) {
      // Wait for the next byte before deciding if the run is interior.
      do {
        if (++read === end) return write;
        byte = bytes[read];
      } while (byte === SPACE || byte === TAB);
      if (write > lineStart && byte !== LF) bytes[write++] = SPACE;
    }

    bytes[write++] = byte;
    if (byte === LF) lineStart = write;
  }
  return write;
}

if (process.argv.length !== 3) {
  writeFileSync(2, 'Usage: node main.ts <file>\n');
  process.exitCode = 1;
} else {
  const bytes = readFileSync(process.argv[2]);
  const length = squeeze(bytes);
  writeFileSync(1, bytes.subarray(0, length));
}
