import { panelTools } from './surfaceAtlas';

// The monitor and floor cabinet share the same local panel motifs. Keep all
// controls clear of the screen, discharge bezel and real plastic push-buttons.
export function paintDevicePanel(ctx: CanvasRenderingContext2D, cabinet: boolean, tile: number) {
  const { rect, round, disc, screw, socket, vent, dial, badge } = panelTools(ctx);
  const grille = (x: number, y: number, cols: number, rows: number, width: number) => {
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows; row++) vent(x + col * (width + 5), y + row * 6, width, 3);
    }
  };
  // Two-piece pearl shell with a soft slate back and an inset face.
  rect(0, 0, 256, 256, '#c2d2e1', '#f6faff', '#b5c7d9');
  round(2, 2, 252, 252, 16, '#ffffff', '#f1f6fc', '#dfebf6');
  if (tile === 2) {
    if (cabinet) {
      round(11, 12, 234, 232, 10, '#bbcadb');
      round(13, 15, 230, 227, 9, '#eaf1f9');
      return;
    }
    // Fold-flat carry handle. The status light and mounting envelope stay clear.
    round(38, 40, 180, 105, 23, '#ffffff');
    round(39, 37, 178, 103, 23, '#a6bdd2', '#e0ebf5');
    round(51, 54, 154, 76, 19, '#203850', '#a5b9cd');
    for (const x of [43, 191]) {
      round(x, 49, 22, 76, 9, '#fefeff', '#a5b6c8');
      screw(x + 11, 104, 5);
    }
    round(44, 62, 168, 40, 12, '#6c849d');
    round(44, 55, 168, 35, 11, '#ffffff', '#f9fcff', '#d8e4f0');
    rect(0, 166, 256, 2, '#96adc3');
    rect(0, 168, 256, 3, '#ffffff');
    return;
  }
  if (tile === 3) {
    round(9, 9, 238, 238, 14, '#94acbf');
    round(11, 11, 234, 234, 13, '#ecf3fa', '#c2d2e2');
    grille(43, 37, 3, 8, 53);
    for (const x of [24, 232]) for (const y of [24, 232]) screw(x, y, 4);
    round(84, 105, 88, 57, 8, '#95a9bd', '#f7fcff');
    round(86, 107, 84, 53, 6, '#c6d4e1');
    for (const x of [96, 160]) for (const y of [118, 150]) screw(x, y);
    round(32, 180, 192, 41, 8, '#31495f', '#536d86');
    round(44, 188, 46, 25, 3, '#132637');
    for (const x of [55, 66, 77]) rect(x, 196, 3, 10, '#ddd8ba');
    badge('EUT', 103, 191, 38, 19);
    socket(168, 201, 13);
    socket(204, 201, 13);
    return;
  }
  if (tile === 1) {
    round(9, 12, 238, 231, 14, '#b0c4d6');
    round(11, 14, 234, 227, 13, '#f8fcff', '#d6e3f0');
    for (const x of [24, 232]) for (const y of [27, 226]) screw(x, y, 3.7);
    badge('EUT', 35, 38, 61, 27);
    grille(110, 38, 2, cabinet ? 10 : 5, 53);
    round(33, 87, 61, 6, 3, '#1caaa9');
    if (cabinet) {
      round(30, 144, 196, 66, 7, '#bacdde', '#f5f9ff');
      grille(43, 153, 3, 8, 53);
    } else {
      for (let i = 0; i < 12; i++) vent(38 + i * 16, 110, 6.5, 42);
      // The final socket meets the chamber patient lead.
      round(31, 178, 178, 53, 12, '#263b50', '#506983');
      for (let i = 0; i < 4; i++) {
        disc(59 + 39 * i, 209, 14, ['#75e1cf', '#96cfff', '#ffdb9f', '#dce5ef'][i]);
        socket(59 + 39 * i, 209, 12);
      }
    }
    return;
  }
  if (!cabinet) {
    round(9, 12, 238, 207, 16, '#ffffff');
    round(9, 9, 238, 207, 16, '#99adbf');
    round(10, 11, 236, 202, 15, '#294156', '#12273c', '#253c52');
    round(22, 20, 201, 187, 9, '#071a2b');
    for (let i = 0; i < 4; i++) {
      const y = 54 + i * 26;
      ctx.save();
      ctx.translate(233, y);
      ctx.scale(1, 1.38);
      disc(0, 0, 5.8, '#102233');
      disc(0, -1, 4.9, i === 0 ? '#65d6cf' : '#758da5');
      ctx.restore();
    }
    // Short, embossed status bar, not a second row of drawn ESD targets.
    round(22, 228, 28, 7, 3, '#0e9594');
    for (let i = 0; i < 4; i++) vent(150 + i * 5, 228, 2.2, 10);
    badge('EUT', 178, 222, 35, 19);
    ctx.save();
    ctx.translate(229, 232);
    ctx.scale(1, 1.4);
    dial(0, 0, 10.5);
    ctx.restore();
    return;
  }

  round(10, 9, 236, 51, 9, '#314a64', '#152c45');
  round(24, 57, 208, 4, 2, '#1cb4aa');
  ctx.save();
  ctx.translate(0, 35);
  ctx.scale(1, 0.58);
  for (const x of [41, 93]) socket(x, 0, 19);
  dial(211, 0, 21);
  ctx.restore();
  badge('EUT', 128, 24, 47, 21, '#136e79');
  for (const y of [72, 120]) {
    round(12, y, 232, 45, 6, '#9eb5c9');
    round(14, y + 1, 228, 42, 5, '#fcfeff', '#dce6f2');
    vent(59, y + 7, 138, 12);
    round(63, y + 5, 130, 8, 3, '#ffffff', '#acbdd0');
  }
  round(13, 172, 230, 59, 6, '#c3d2e0', '#f0f6fd');
  grille(37, 181, 3, 7, 57);
  for (const x of [24, 232]) for (const y of [182, 221]) screw(x, y);
  round(5, 238, 246, 12, 4, '#526c84', '#243e56');
}
