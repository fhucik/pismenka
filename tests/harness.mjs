// Mini test harness for jsc (no node, no console, no DOM).
globalThis.console = { log: print, warn: print };

const tests = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

export function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

export function assertEqual(a, b, msg) {
  const sa = JSON.stringify(a);
  const sb = JSON.stringify(b);
  if (sa !== sb) throw new Error((msg ? msg + ': ' : '') + 'expected ' + sb + ' but got ' + sa);
}

export function done() {
  let passed = 0;
  let failed = 0;
  for (const t of tests) {
    try {
      t.fn();
      passed++;
    } catch (e) {
      failed++;
      print('FAIL ' + t.name + ': ' + (e && e.message ? e.message : e));
    }
  }
  print('PASS ' + passed);
  if (failed > 0) throw new Error(failed + ' test(s) failed');
}
