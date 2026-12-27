import { atlas, type Part } from './surfaceAtlas';

// The two benches each use one sheet. Only paint the instruments present on that bench.
type Bench =
  | { kind: 'power'; source: Part; panel: Part; receiver: Part; rack: Part }
  | { kind: 'immunity'; generator: Part; panel: Part; load: Part };

export function finishBench(bench: Bench) {
  const { tile, coat, rect, disc, label, screw, socket } = atlas(384, 224);
  const ac = bench.kind === 'power';
  const accent = ac ? '#4fdfaa' : '#56d3df';
  const vents = (x: number, y: number, w: number, count: number, step = 5) => {
    for (let i = 0; i < count; i++) {
      rect(x, y + i * step, w, 3, '#0e1a24', '#142532', '#9aacb6');
    }
  };
  const keys = (x: number, y: number, cols: number, rows: number, w: number, h: number) => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u = x + i * (w + 2);
      const v = y + j * (h + 2);
      rect(u, v + 1, w, h, '#152a37');
      rect(u, v, w, h, '#e3ebee', '#869ba7');
      rect(u + 2, v + h / 2, w - 4, 1, '#455b69');
    }
  };
  const dial = (x: number, y: number, r: number) => {
    disc(x, y + 1, r + 2, '#091522');
    disc(x, y, r, '#91a3ae');
    for (let i = 0; i < 28; i++) {
      const t = i * Math.PI / 14;
      disc(x + Math.sin(t) * r, y + Math.cos(t) * r, 0.8, '#243847');
    }
    disc(x, y, r * 0.83, '#354958');
    disc(x, y - 1, r * 0.67, '#506473');
    rect(x - 1, y - r, 2, r * 0.6, '#f3f7fa');
  };

  const front = tile([0, 0, 208, 160], () => {
    rect(0, 0, 208, 160, '#6e8190', '#243544', '#121f2b');
    rect(5, 5, 198, 147, '#dce5ea', '#aabdc9');
    for (const x of [11, 197]) {
      for (const y of [10, 146]) screw(x, y, 3);
      rect(x - 3, 65, 6, 65, '#253643', '#71818a', '#24333e');
    }
    rect(19, 9, 170, 9, '#263b4b');
    rect(19, 9, 5, 9, accent);
    label(ac ? 'AC SOURCE' : 'IMMUNITY GENERATOR', 29, 16, 8);
    rect(19, 57, 170, 43, '#4d6270', '#263a47');
    keys(28, 65, 4, 3, 10, 7);
    keys(85, 65, 2, 3, 13, 7);
    dial(138, 78, 14);
    if (ac) {
      rect(163, 66, 17, 24, '#111c24');
      rect(166, 69, 11, 18, '#63808c', '#172934');
      rect(170, 71, 2, 6, '#fff');
    } else {
      disc(172, 78, 13, '#e2ac3c');
      disc(172, 78, 10, '#83261e');
      disc(172, 76, 8, '#d8493a');
    }
    rect(19, 106, 170, 35, '#354a56', '#20333f');
    for (let i = 0; i < (ac ? 4 : 2); i++) vents(24 + i * 32, 110, 27, 6);
    if (!ac) {
      socket(105, 123, 11);
      socket(135, 123, 11);
    }
    disc(170, 123, 11, '#8299a6');
    disc(170, 123, 9, '#152733');
    disc(170, 123, 5, accent);
    disc(170, 123, 3, '#152733');
  });
  const display = tile([0, 160, 208, 32], () => {
    rect(0, 0, 208, 32, '#78909d', '#10212c');
    rect(3, 3, 202, 26, '#10283a', '#081725');
    rect(6, 6, 3, 20, accent);
    // Static iconography, independent of test levels and active simulation mode.
    label(ac ? 'AC' : 'GEN', 15, 22, 15, accent);
    if (ac) {
      for (let i = 0; i < 118; i++) rect(54 + i, 15 - 7 * Math.sin(i * Math.PI / 25), 1, 2, accent);
    } else {
      // Keep the menu independent of the waveform for each test.
      for (const x of [55, 95, 135]) {
        rect(x, 7, 31, 18, '#274556');
        rect(x + 4, 11, 23, 2, accent);
        rect(x + 4, 16, 16, 2, '#92b1bd');
        rect(x + 4, 20, 21, 1, '#92b1bd');
      }
    }
    for (let i = 0; i < 3; i++) disc(189, 9 + i * 7, 2, i ? '#577581' : accent);
  });
  const trim = tile([0, 192, 32, 32], () => rect(0, 0, 32, 32, '#596e7d', '#223440'));
  const lid = tile([208, 104, 88, 64], () => {
    rect(0, 0, 88, 64, '#627989', '#344959');
    for (const x of [6, 81]) {
      rect(x, 0, 1, 64, '#243847');
      for (const y of [6, 57]) screw(x, y, 2);
    }
    for (const x of [15, 46]) vents(x, 10, 26, 5, 4);
    rect(14, 50, 58, 1, '#91a5af');
  });
  const side = tile([296, 104, 88, 64], () => {
    rect(0, 0, 88, 64, '#455c6c', '#24323e');
    for (const x of [7, 80]) for (const y of [7, 57]) screw(x, y, 2);
    for (const x of [14, 46]) vents(x, 12, 28, 10, 4);
  });
  const output = tile([208, 168, 88, 56], () => {
    rect(0, 0, 88, 56, '#586e7e', '#213340');
    vents(10, 6, 68, 4, 4);
    socket(44, 37, 13);
    for (const x of [10, 78]) screw(x, 46, 2);
  });
  const body = ac ? bench.source : bench.generator;
  coat(body, [ac ? side : output, ac ? output : side, lid, trim, front, side], 0.26, 0.43);
  coat(bench.panel, [trim, trim, trim, trim, display, trim], 0.12, 0.29);
  bench.panel.material.emissiveIntensity = 0.06;

  if (ac) {
    const bezel = tile([208, 0, 176, 104], () => {
      rect(0, 0, 176, 104, '#acbdc6', '#788f9e');
      rect(3, 3, 170, 98, '#344854', '#152733');
      // Clear the full area of the separate, mode-switched spectrum plane.
      rect(12, 9, 152, 86, '#08131b');
      for (let i = 0; i < 7; i++) rect(166, 16 + 8 * i, 5, 5, '#b2c3cb');
      dial(168, 82, 4);
      for (let i = 0; i < 4; i++) rect(5, 17 + 10 * i, 5, 6, '#8b9fac');
      disc(8, 87, 3, '#64dfbf');
      rect(16, 5, 37, 2, '#40c7cf');
      keys(58, 96, 6, 1, 8, 3);
    });
    const rack = tile([296, 168, 88, 56], () => {
      rect(0, 0, 88, 56, '#6e828f', '#394d5a');
      for (const y of [3, 20, 37]) {
        rect(7, y, 74, 16, '#152737');
        rect(8, y, 72, 15, '#dce5e9', '#98aab6');
        rect(30, y + 3, 28, 4, '#31404c', '#718594');
        rect(31, y + 3, 26, 1, '#f8fcff');
        for (const x of [12, 76]) disc(x, y + 7, 1.3, '#526978');
      }
    });
    const wall = tile([32, 192, 176, 32], () => {
      rect(0, 0, 176, 32, '#a1b1bc', '#758896');
      for (const x of [5, 169]) rect(x, 0, 2, 32, '#445764');
    });
    coat(bench.receiver, [side, side, lid, trim, bezel, side], 0.23);
    coat(bench.rack, [wall, wall, trim, trim, rack, wall], 0.28, 0.52);
  } else {
    function heatSink() {
      rect(0, 0, 176, 104, '#0e222b');
      for (let i = 0; i < 12; i++) {
        rect(5 + i * 14, 2, 9, 100, '#6a858a', '#29545b', '#15323b');
        rect(5 + i * 14, 2, 2, 100, '#92a4a7');
      }
    }
    const top = tile([32, 192, 176, 32], heatSink);
    const fins = tile([208, 0, 176, 104], () => {
      heatSink();
      rect(37, 31, 102, 42, '#c7d3d4', '#829599');
      rect(40, 34, 96, 36, '#15363c');
      label('50 Ω', 58, 61, 25);
    });
    const end = tile([296, 168, 88, 56], () => {
      rect(0, 0, 88, 56, '#348284', '#163740');
      for (const x of [8, 80]) for (const y of [8, 48]) screw(x, y, 3);
      socket(44, 19, 14);
      vents(21, 38, 46, 3, 4);
    });
    coat(bench.load, [side, end, top, trim, fins, top], 0.48, 0.4);
  }
}
