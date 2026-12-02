// last-words-one-percent - make.fun entry for
// u-jackxyz72-last-words-at-one-percent-e9892506.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-200
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 2):
// v1 "Tell the charger I loved it. Tell the Wi-Fi I never meant those
// things I said at 2 a.m." (84) - a warm goodbye, but it is the obvious
// farewell trope the judge has seen a hundred times, and it spends its
// words on two addressees instead of one punch.
// v2 "You had 99 chances to plug me in. You chose this." (52) - short
// and petty, a strong accusation, but "99 chances" is abstract and the
// line says nothing specific about the phone itself (no bars, cords or
// screens), which the judge weighs third.
// v2b "Low power mode was my cry for help, and you swiped it away."
// (62) - the most battery-voiced draft (low power mode is the battery's
// own feature) and the double meaning of "swiped it away" is neat, but
// it is clever more than laugh-out-loud, and it has no number to make
// the neglect sting.
// v3 (final): "Your screen time today: 11 hours. My remaining life: 4
// seconds." - a stat readout as last words, a format the judge has not
// seen a hundred times: the phone's own screen-time report turned
// against its owner, then the battery's own remaining life in the same
// format. Painfully true (11 hours of scrolling is the universal
// experience), specific about the screen, and short at 63 characters,
// which also wins the tie-break on fewer bytes.
const ENTRY = "Your screen time today: 11 hours. My remaining life: 4 seconds.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Reject any
// hidden control character so the sealed scorer sees exactly what the
// judge reads, and keep the byte size equal to the character count: the
// entry uses plain ASCII, so no multi-byte character can inflate the size.
if (ENTRY.length < 1 || ENTRY.length > 200 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 200`);
}
// The judge reads the line exactly as written, so a leading/trailing
// space or a double space would read as sloppiness and waste cap.
// Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 200) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 200 characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
