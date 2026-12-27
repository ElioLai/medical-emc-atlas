// Paint at atlas creation time only. Relief, seams and ports have no collision
// geometry, so the ESD targets, support surfaces and screen planes stay intact.
export function paintDevicePanel(
  ctx: CanvasRenderingContext2D,
  cabinet: boolean,
  tile: number
) {
  const rect = (x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const fade = (y: number, height: number, ...colors: string[]) => {
    const g = ctx.createLinearGradient(0, y, 0, y + height);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const slot = (x: number, y: number, w: number, h: number) => {
    rect(x, y + 1.5, w, h, h / 2, '#ffffff');
    rect(x, y, w, h, h / 2, fade(y, h, '#162a39', '#617582'));
  };
  const fastener = (x: number, y: number) => {
    rect(x - 3, y - 3, 6, 6, 3, fade(y - 3, 6, '#647784', '#fff'));
    rect(x - 1.6, y - 1.6, 3.2, 3.2, 1, '#536574');
  };
  const grille = (x: number, y: number, width: number, rows: number) => {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < 3; j++) slot(x + j * width / 3, y + i * 6, width / 3 - 4, 3.2);
    }
  };
  const dial = (x: number, y: number, r: number, trim: string, socket = false) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, cabinet ? 0.58 : 1.46);
    rect(-r, -r + 1, 2 * r, 2 * r, r, '#ffffff');
    rect(-r, -r, 2 * r, 2 * r, r, '#213847');
    rect(-r + 1, -r + 1, 2 * r - 2, 2 * r - 2, r, trim);
    const size = r * 0.77;
    const metal = fade(-size, 2 * size, '#fcffff', '#8d9eab', '#425766', '#c9d6de');
    rect(-size, -size, size * 2, size * 2, size, metal);
    const inner = r * 0.55;
    rect(-inner, -inner, inner * 2, inner * 2, inner, socket ? '#0c2233' : '#edf4f6');
    if (!socket) rect(-0.65, -inner, 1.3, inner * 0.72, 0.5, '#385366');
    ctx.restore();
  };

  if (tile === 3) {
    // Rear service panel, kept separate from the side sockets.
    rect(0, 0, 256, 256, 0, fade(0, 256, '#fbfdff', '#d2dfe6', '#a1b4be'));
    rect(12, 13, 232, 229, 7, '#879eac');
    rect(14, 15, 228, 225, 6, '#e4edf2');
    grille(40, 34, 180, 9);
    for (const x of [24, 232]) for (const y of [25, 230]) fastener(x, y);
    rect(85, 107, 86, 54, 5, '#8ba1af');
    rect(87, 109, 82, 50, 4, '#c2d0da');
    for (const x of [96, 160]) for (const y of [118, 150]) fastener(x, y);
    rect(37, 185, 182, 37, 4, '#3d5363');
    rect(46, 192, 44, 22, 4, '#11212d');
    for (const x of [56, 67, 78]) rect(x, 198, 3, 10, 1, '#c9d7de');
    rect(140, 199, 17, 8, 1, '#b5c4cd');
    if (cabinet) rect(166, 199, 17, 8, 1, '#b5c4cd');
    else dial(169, 195, 9, '#e9a24b', true);
    dial(201, 203, 10, '#a6b6c1', true);
    return;
  }
  rect(0, 0, 256, 256, 0, fade(0, 256, '#bdcdd5', '#fff', '#d9e3ea', '#9caeb9'));
  rect(3, 3, 250, 250, 7, fade(0, 256, '#ffffff', '#f2f6f8', '#d9e4eb'));
  if (tile === 2) {
    if (cabinet) {
      rect(9, 12, 238, 228, 6, '#c7d5dd');
      rect(12, 15, 232, 222, 5, '#eef3f5');
    } else {
      // Recessed carrying grip and a narrow moulding seam on the top cover.
      rect(0, 185, 256, 3, 0, '#95a9b4');
      rect(0, 188, 256, 2, 0, '#fff');
      rect(57, 47, 142, 52, 14, '#b3c4cf');
      rect(59, 49, 138, 49, 13, fade(49, 49, '#394c5c', '#9bafb9', '#e8f1f6'));
      slot(66, 55, 124, 19);
    }
  } else if (tile === 1) {
    rect(12, 14, 232, 226, 9, '#99adba');
    rect(14, 16, 228, 222, 8, fade(16, 222, '#f1f6f8', '#e0eaf0'));
    for (const x of [25, 231]) for (const y of [27, 227]) fastener(x, y);
    grille(42, 36, 176, cabinet ? 10 : 6);
    rect(0, 113, 256, 9, 0, fade(113, 9, '#1e4e5e', '#21949b', '#0b596a'));
    if (cabinet) {
      rect(36, 146, 184, 64, 5, '#a7bdca');
      rect(38, 148, 180, 60, 4, '#d6e3e9');
      grille(49, 156, 162, 8);
    } else {
      // Align the last socket with the chamber's existing patient lead.
      rect(34, 181, 176, 51, 8, fade(181, 51, '#253644', '#607783'));
      for (let i = 0; i < 4; i++) dial(59 + i * 39, 209, 12, ['#9cd8b4', '#64c7eb', '#e6d1a9', '#bbc9d2'][i], true);
    }
  } else if (!cabinet) {
    // Keep controls below the existing display plane and ESD bezel.
    rect(9, 10, 238, 215, 13, '#91a3ae');
    rect(10, 12, 236, 211, 12, fade(12, 211, '#415364', '#101e2b', '#25394a'));
    rect(14, 16, 228, 201, 10, fade(16, 201, '#112330', '#071520'));
    rect(23, 24, 14, 3, 1, '#4bc0be');
    for (let i = 0; i < 5; i++) {
      const x = 25 + i * 26;
      rect(x, 228, 20, 17, 4, '#657988');
      rect(x + 1, 229, 18, 14, 3, fade(229, 14, '#ffffff', '#b7cad3'));
      const ink = '#345366';
      if (i === 0) {
        for (const y of [232, 235, 238]) rect(x + 5, y, 10, 1.5, 0.5, ink);
      } else if (i < 3) {
        rect(x + 6, 235, 8, 2, 1, ink);
        if (i === 1) rect(x + 9, 232, 2, 8, 1, ink);
      } else if (i === 3) {
        for (const dx of [6, 11]) rect(x + dx, 232, 2.5, 8, 0.5, ink);
      } else {
        rect(x + 6, 232, 8, 8, 1, ink);
        rect(x + 8, 234, 4, 4, 1, '#c1d2db');
      }
    }
    for (let i = 0; i < 5; i++) slot(168 + i * 5, 231, 2.3, 10);
    dial(219, 235, 10, '#1c9699');
  } else {
    // Ventilator front module, recessed pull handles and lower intake.
    rect(4, 9, 248, 53, 6, fade(9, 53, '#203544', '#486171', '#152f3e'));
    rect(5, 60, 246, 5, 1, '#0b8b90');
    rect(15, 16, 114, 39, 5, '#182a37');
    dial(44, 35, 19, '#80c6e5', true);
    dial(98, 35, 19, '#f1f4f4', true);
    for (let i = 0; i < 5; i++) slot(143, 22 + 6 * i, 27, 3);
    for (let i = 0; i <= 12; i++) {
      const angle = (0.8 + i * 1.4 / 12) * Math.PI;
      rect(209 + 25 * Math.cos(angle), 35 + 15 * Math.sin(angle), 2, 1.4, 0.6, '#e5eef2');
    }
    dial(210, 36, 17, '#51c1bf');
    for (const y of [72, 120]) {
      rect(10, y, 236, 46, 4, '#8196a3');
      rect(12, y + 1, 232, 43, 3, fade(y, 44, '#fcffff', '#d7e3e9'));
      slot(60, y + 7, 136, 12);
      rect(64, y + 6, 128, 6, 2, fade(y + 6, 6, '#ffffff', '#8da0af'));
    }
    rect(11, 173, 234, 62, 5, '#97aebb');
    rect(13, 174, 230, 59, 4, '#e6eef2');
    grille(33, 182, 194, 8);
    for (const x of [23, 233]) for (const y of [182, 225]) fastener(x, y);
    rect(3, 240, 250, 12, 2, fade(240, 12, '#536d7e', '#233948'));
  }
}
