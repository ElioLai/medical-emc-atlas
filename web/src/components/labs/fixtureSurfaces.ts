import { atlas, type Part } from './surfaceAtlas';

// Fine closed-cell texture with a matte cut edge. Keep all support sizes in the builders.
export function createSupportFinish() {
  const { tile, coat, rect } = atlas(96, 96);
  let seed = 107;
  const grain = (span: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed * span / 4294967296);
  };
  const top = tile([0, 0, 96, 76], () => {
    rect(0, 0, 96, 76, '#d4c6ab', '#f1e7cc', '#ddceb2');
    for (let i = 0; i < 720; i++) {
      const x = grain(96);
      const y = grain(76);
      rect(x, y, 1, 1, '#8a78551a');
      rect(x, y + 1, 1, 1, '#fffcdf55');
    }
    for (const x of [2, 93]) rect(x, 1, 1, 74, '#fff9dc80');
    for (const y of [2, 73]) rect(2, y, 92, 1, '#fff9dc80');
  });
  const side = tile([0, 76, 96, 20], () => {
    rect(0, 0, 96, 20, '#fff4dc', '#decfb2', '#cebd9f', '#ad9a80');
    rect(0, 3, 96, 1, '#b7a589');
    rect(0, 4, 96, 1, '#f6e8cc');
    rect(0, 16, 96, 1, '#96836d');
    for (let i = 0; i < 192; i++) rect(grain(96), 5 + grain(11), 1, 1, '#7e6d5015');
  });
  return (pad: Part) => coat(pad, [side, side, top, top, side, side], 0, 0.84);
}

export function finishCouplingPlates(horizontal: Part, vertical: Part, floor: Part, base: Part, stand: Part) {
  const { tile, coat, rect, disc, screw } = atlas(160, 128);
  const face = tile([0, 0, 128, 96], () => {
    rect(0, 0, 128, 96, '#97acbb', '#d3dfe6', '#b2c3cd', '#dce4e9', '#a0b4c2');
    for (let y = 0; y < 96; y++) {
      const x = (y * 47) % 119;
      rect(0, y, x, 1, '#354d6405');
      rect(x, y, 128 - x, 1, '#ffffff09');
    }
    for (const x of [2, 125]) rect(x, 1, 1, 94, '#eff8ff90');
    for (const y of [2, 93]) rect(1, y, 126, 1, '#5c748680');
  });
  const edge = tile([128, 0, 32, 32], () => rect(0, 0, 32, 32, '#ecf3f8', '#647a89', '#bbccd7'));
  const pedestal = tile([0, 96, 96, 32], () => {
    rect(0, 0, 96, 32, '#f5f6f1', '#bfccd1', '#e2e8e7');
    for (const x of [6, 86]) {
      rect(x, 0, 4, 32, '#a1b3bc');
      rect(x, 0, 1, 32, '#f7faf9');
    }
    for (const y of [3, 28]) rect(0, y, 96, 1, '#778e99');
  });
  const slot = tile([128, 32, 32, 96], () => {
    rect(0, 0, 32, 96, '#b9c8d2', '#e8eeee', '#c0ccd1');
    rect(12, 0, 8, 96, '#8296a1');
    rect(14, 0, 4, 96, '#344c5b');
    for (const x of [7, 25]) for (const y of [8, 88]) {
      disc(x, y, 3.5, '#94a6af');
      screw(x, y, 2.2);
    }
  });
  const end = tile([96, 96, 32, 32], () => rect(0, 0, 32, 32, '#f6f8fa', '#a0b0bc'));
  coat(horizontal, [edge, edge, face, face, edge, edge], 0.55, 0.39);
  for (const plate of [vertical, floor]) coat(plate, [face, face, edge, edge, edge, edge], 0.5, 0.41);
  for (const holder of [base, stand]) coat(holder, [pedestal, pedestal, slot, end, end, end], 0, 0.63);
}

// The nonconductive mast and its foot share the same material and atlas.
export function finishChamberFixtures(base: Part, pole: Part, simulator: Part) {
  const { tile, coat, rect, screw, socket, disc, label } = atlas(224, 160);
  const rail = tile([0, 0, 32, 160], () => {
    rect(0, 0, 32, 160, '#c2cdd2', '#f6f5e9', '#dce4e6');
    for (const x of [6, 21]) {
      rect(x, 0, 5, 160, '#93a6b0');
      rect(x + 1, 0, 2, 160, '#3c5562');
      rect(x + 4, 0, 1, 160, '#ffffff');
    }
    for (const y of [3, 153]) {
      rect(0, y, 32, 4, '#264c59', '#58838a', '#163540');
      rect(0, y + 3, 32, 1, '#123446');
    }
  });
  const foot = tile([32, 0, 80, 80], () => {
    rect(0, 0, 80, 80, '#9dafb7', '#e5ecea', '#b0c0c7');
    for (const x of [7, 72]) for (const y of [7, 72]) {
      disc(x, y, 5, '#869ba4');
      screw(x, y, 3.6);
    }
    for (const y of [19, 58]) {
      rect(9, y, 61, 3, '#9bafb9', '#eaf0f0');
      rect(9, y, 61, 1, '#758a96');
    }
    disc(80, 40, 14, '#375869');
    disc(80, 40, 11, '#97aeba');
    disc(80, 40, 9, '#223b46');
  });
  const rim = tile([32, 80, 80, 16], () => {
    rect(0, 0, 80, 16, '#e1e9eb', '#92a5b2', '#455e6d');
    rect(0, 11, 80, 4, '#204958');
  });
  coat(base, [rim, rim, foot, rim, rim, rim], 0.04, 0.51);
  coat(pole, [rail, rim, rim], 0.04, 0.51);

  const panel = tile([112, 0, 112, 88], () => {
    rect(0, 0, 112, 88, '#365165', '#132738');
    rect(5, 5, 102, 78, '#e3ecef', '#a4b9c5');
    rect(10, 10, 92, 12, '#1e4958');
    label('PATIENT SIM', 15, 19, 9);
    rect(11, 26, 57, 29, '#617886', '#0e2737');
    rect(13, 28, 53, 25, '#102d39');
    // Static identity graphic only, no invented patient values.
    label('ECG', 17, 44, 10, '#84e4ce');
    for (let i = 0; i < 4; i++) rect(45 + i * 5, 43 - 3 * i, 3, 4 + 3 * i, '#7cd9ca');
    for (let i = 0; i < 5; i++) {
      const x = 19 + 18 * i;
      disc(x, 68, 7, '#233c4b');
      disc(x, 68, 5.6, ['#943f39', '#e6c855', '#42866b', '#1b252b', '#ebefea'][i]);
      disc(x, 68, 2.8, '#15232c');
      disc(x, 68, 1.2, '#d7b163');
    }
    for (const x of [74, 89]) for (const y of [27, 42]) {
      rect(x, y, 12, 12, '#496370', '#10293b');
      rect(x + 2, y + 1, 8, 8, '#9fb4bc', '#4b6773');
    }
  });
  const rear = tile([32, 96, 80, 64], () => {
    rect(0, 0, 80, 64, '#405966', '#1c3143');
    socket(40, 32, 16);
    for (const x of [9, 71]) for (const y of [10, 54]) screw(x, y, 3);
  });
  const shell = tile([112, 88, 112, 72], () => {
    rect(0, 0, 112, 72, '#5b7280', '#203546', '#0f2130');
    rect(0, 16, 112, 4, '#087c84');
    rect(0, 21, 112, 2, '#10222d');
    for (const x of [9, 103]) screw(x, 54);
    for (let x = 27; x <= 85; x += 6) rect(x, 35, 3, 16, '#0e1f2a');
  });
  coat(simulator, [shell, shell, panel, shell, shell, rear], 0.08, 0.46);
}
