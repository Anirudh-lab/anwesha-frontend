import qrcode from 'qrcode-generator'

/**
 * Draws the Anwesha 2027 pass on a canvas.
 * data: { name, id, qr, type: 'Individual' | 'Group' | 'Contingent', leader, team, college, days: [1, 2, 3], dates: { 1: '7 Feb' },
 *         pronite, payLater, stay: '' | 'Basic' | 'Pro', venue, time, look: 'light' | 'night' }
 * qr is the encrypted ticket from the server. Never draw the Anwesha ID as the QR: anyone could copy it, and the gate refuses it.
 */
const W = 1040, H = 420, X = 772;
// Extra-wide Archivo letters as outlines, so they look the same in every browser: [advance, outline]
const GLYPHS = {"1": [663, "M88 0V137H279V490H87V589Q136 593 189 606Q243 620 294 642Q346 663 387 688H453V137H631V0Z"], "2": [701, "M51 0V43Q51 89 71 128Q91 166 125 199Q159 232 200 261Q242 290 283 317Q330 348 372 375Q413 402 439 430Q465 459 465 493Q465 515 453 533Q441 552 416 563Q391 574 350 574Q308 574 280 561Q252 548 238 525Q224 503 224 473V447H57Q56 453 55 460Q55 466 55 474Q55 546 92 596Q129 646 198 673Q268 699 366 699Q433 699 485 684Q537 670 572 642Q608 615 626 578Q644 540 644 496Q644 448 624 409Q603 370 568 337Q533 304 489 276Q445 247 399 220Q373 206 350 193Q327 180 310 169Q293 158 284 148H652V0Z"], "3": [704, "M353 -12Q249 -12 180 14Q111 41 77 87Q43 132 43 189V208H210V190Q210 154 243 132Q276 111 341 111Q412 111 446 136Q479 162 479 209Q479 240 464 258Q449 276 424 284Q399 292 370 292H285V407H359Q387 407 410 416Q433 425 448 444Q462 462 462 491Q462 517 448 536Q434 556 407 566Q381 577 344 577Q312 577 285 567Q258 557 242 539Q226 522 226 499V485H66V511Q66 564 100 607Q135 649 201 674Q266 699 356 699Q445 699 508 675Q571 652 604 610Q638 568 638 512Q638 474 623 444Q608 413 581 392Q555 371 522 359V355Q584 340 621 298Q658 255 658 186Q658 129 623 84Q588 39 521 14Q453 -12 353 -12Z"], "B": [826, "M80 0V687H569Q624 687 668 666Q712 645 738 607Q764 569 764 518Q764 473 748 441Q732 409 706 389Q679 369 647 359V355Q685 347 715 327Q746 306 763 271Q781 236 781 186Q781 127 753 85Q725 44 678 22Q631 0 572 0ZM271 141H514Q546 141 566 159Q586 178 586 215Q586 235 577 251Q569 267 552 276Q535 284 511 284H271ZM271 415H498Q521 415 536 423Q552 432 560 448Q569 464 569 485Q569 516 549 533Q530 551 501 551H271Z"], "a": [693, "M238 -12Q198 -12 161 -5Q124 2 96 19Q67 36 51 65Q35 95 35 140Q35 200 64 236Q93 273 147 291Q200 310 275 316Q349 322 440 322V348Q440 374 428 391Q416 407 393 416Q370 424 333 424Q304 424 280 419Q256 413 241 402Q227 391 227 374V366H54Q53 370 53 373Q53 377 53 382Q53 429 86 464Q119 500 183 520Q247 539 339 539Q424 539 486 522Q547 504 581 466Q614 429 614 366V148Q614 131 623 120Q631 110 647 110H691V6Q678 1 651 -6Q624 -12 590 -12Q549 -12 521 -3Q493 7 478 23Q462 39 456 60H449Q425 39 394 22Q363 6 324 -3Q285 -12 238 -12ZM295 103Q318 103 343 109Q369 115 391 127Q413 139 427 157Q440 174 440 197V230Q363 230 312 222Q260 214 234 198Q208 181 208 154Q208 135 220 123Q232 112 252 108Q272 103 295 103Z"], "s": [642, "M320 -12Q264 -12 213 -2Q163 8 123 29Q83 49 60 80Q37 111 37 153Q37 157 37 161Q37 164 38 168H210Q209 165 209 163Q209 160 209 158Q210 137 225 123Q241 110 266 104Q291 97 321 97Q345 97 371 101Q397 104 415 114Q434 124 434 145Q434 166 410 177Q387 187 348 193Q309 199 263 207Q223 214 185 224Q148 235 117 252Q87 270 69 298Q51 327 51 369Q51 416 72 449Q94 481 132 501Q170 521 220 530Q270 539 327 539Q378 539 425 530Q472 521 509 503Q546 485 568 456Q589 428 589 389Q589 385 589 380Q589 375 588 373H418V380Q418 397 405 408Q392 419 370 424Q349 430 324 430Q311 430 294 428Q277 427 260 423Q244 418 233 410Q222 402 222 389Q222 372 241 363Q260 354 291 349Q321 344 358 338Q400 331 444 322Q488 314 524 297Q561 280 583 250Q605 219 605 168Q605 117 583 82Q562 47 523 27Q484 6 432 -3Q380 -12 320 -12Z"], "i": [301, "M64 599V724H237V599ZM64 0V527H237V0Z"], "c": [688, "M350 -12Q254 -12 185 18Q116 49 78 110Q41 171 41 264Q41 357 78 418Q116 479 185 509Q255 540 350 540Q413 540 466 526Q520 513 560 485Q601 458 623 417Q645 375 645 320H472Q472 351 457 373Q441 395 414 406Q387 417 349 417Q305 417 276 401Q247 384 232 353Q218 322 218 278V249Q218 206 233 175Q247 143 278 127Q308 110 355 110Q392 110 420 122Q448 134 463 156Q479 178 479 209H645Q645 153 623 111Q601 69 561 42Q521 15 467 1Q413 -12 350 -12Z"], "P": [776, "M80 0V687H531Q599 687 650 658Q700 629 727 578Q755 526 755 457Q755 388 727 336Q699 283 648 255Q597 226 528 226H271V0ZM271 370H479Q522 370 545 392Q568 415 568 456Q568 484 558 503Q548 522 528 532Q509 542 479 542H271Z"], "r": [442, "M64 0V527H206L218 442H226Q239 472 260 494Q281 516 309 528Q337 540 370 540Q389 540 406 537Q422 534 433 529V384H365Q331 384 307 375Q283 365 268 346Q252 328 245 303Q237 278 237 248V0Z"], "o": [705, "M352 -12Q256 -12 186 18Q116 49 78 110Q40 171 40 264Q40 357 78 418Q116 479 186 509Q256 539 352 539Q449 539 519 509Q589 479 627 418Q665 357 665 264Q665 171 627 110Q589 49 519 18Q449 -12 352 -12ZM352 110Q399 110 429 127Q459 144 473 175Q488 206 488 249V278Q488 322 473 353Q459 384 429 401Q399 417 352 417Q306 417 276 401Q246 384 232 353Q218 322 218 278V249Q218 206 232 175Q246 144 276 127Q306 110 352 110Z"]};
const CARD = "M22 1H756A16 16 0 0 0 788 1H1018A21 21 0 0 1 1039 22V398A21 21 0 0 1 1018 419H788A16 16 0 0 0 756 419H22A21 21 0 0 1 1 398V22A21 21 0 0 1 22 1Z";
// Colours per day combination: [deep, from, to] for light, then for night
const COLOURS = {
  1: [["#D3F1E7", "#00735C", "#3B7400"], ["#031F1C", "#43F0C0", "#CFF85E"]],
  12: [["#FBDDD8", "#C21E2F", "#A85000"], ["#2A0510", "#FF7568", "#FFC84F"]],
  23: [["#D3E6FB", "#0D4FB5", "#006F80"], ["#041634", "#5CC6FF", "#8FF7E3"]],
  123: [["#E2DAFD", "#5127D6", "#B0187E"], ["#140938", "#AE94FF", "#FF85CB"]],
};
// Shown when the fest days are not set in the admin panel
const DATES = { 1: "7 Feb", 2: "8 Feb", 3: "9 Feb" };
// The artwork has four colours; every other choice of days borrows one of them
const artFor = (days) => ({ "123": "123", "12": "12", "13": "12", "23": "23" })[days] || "1";
const FILES = "/ticket/pass/";
const GOLD = [[0, "#B97C1E"], [0.28, "#FBE6A6"], [0.5, "#DDA741"], [0.74, "#FFF0BF"], [1, "#C58A2A"]];
const SILVER = [[0, "#8E99A6"], [0.28, "#F8FAFC"], [0.5, "#B7C1CC"], [0.74, "#FFFFFF"], [1, "#9BA6B3"]];

export const PASS_WIDTH = W;
export const PASS_HEIGHT = H;

const cache = {};
function image(name) {
  return cache[name] || (cache[name] = new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im); im.onerror = () => { delete cache[name]; no(new Error("Could not load " + name)); };
    im.src = name;
  }));
}
let fontReady;
function font() {
  return fontReady || (fontReady = new FontFace("Archivo Pass", `url(${FILES}archivo.woff2)`, { weight: "100 900" }).load().then((f) => { document.fonts.add(f); }).catch((error) => { fontReady = null; throw error; }));
}

// Security-print lines for the Basic and Pro stubs. Each team, or person, gets their own.
function rosettePath(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const n = 8 + (h % 7), turn = ((h >>> 14) % 628) / 100, mix = 0.18 + ((h >>> 8) % 30) / 100;
    let d = '';
    // Four woven bands: [mid radius, swing, waves around the circle]
    [[62, 34, n], [156, 54, n * 2], [270, 58, n * 3], [396, 66, n * 4]].forEach(([mid, amp, w]) => {
      const steps = w * 16;
      for (let k = 0; k < 12; k++) {
        const ph = (k * Math.PI) / 6;
        for (let i = 0; i <= steps; i++) {
          const t = (i * 2 * Math.PI) / steps;
          const r = mid + amp * (Math.sin(w * t + ph) + mix * Math.sin(n * t + turn)) / (1 + mix);
          d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
        }
      }
    });
    return d;
  }

function qrCells(value) {
  const code = qrcode(0, "M"); // 0 picks the smallest size that fits
  code.addData(value);
  code.make();
  const all = Array.from({ length: code.getModuleCount() }, (_, i) => i);
  return all.map((r) => all.map((q) => code.isDark(r, q)));
}

export async function drawPass(canvas, data, options) {
  const d = Object.assign({ name: "", id: "", type: "Individual", leader: false, team: "", college: "", qr: "", days: [], dates: {}, pronite: false, payLater: false, stay: "", venue: "IIT Patna, Bihta", time: "", look: "light" }, data);
  const id = String(d.id).trim();
  const scale = (options && options.scale) || 2, light = d.look !== "night", solo = d.type === "Individual";
  const days = [1, 2, 3].filter((day) => d.days.includes(day)), art = artFor(days.join(""));
  const [bg, logo] = await Promise.all([image(FILES + (light ? "light-" : "night-") + art + ".jpg"), image("/ticket/anwesha-logo.png"), font()]);
  const [deep, from, to] = COLOURS[art][light ? 0 : 1], ink = light ? "#120E1C" : "#FFFFFF";
  const pro = d.stay === "Pro", foil = pro || d.stay === "Basic";
  // Draw off screen, so a slow pass never overwrites a newer one half way
  const out = document.createElement("canvas"); out.width = W * scale; out.height = H * scale;
  const c = out.getContext("2d"); c.scale(scale, scale); c.imageSmoothingQuality = "high";

  const grad = (x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, v]) => g.addColorStop(o, v)); return g; };
  const line = (path, colour, width, alpha) => { c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.strokeStyle = colour; c.lineWidth = width; c.stroke(new Path2D(path)); c.restore(); };
  const setFont = (size, weight) => { c.font = `${weight} ${size}px "Archivo Pass", Archivo, sans-serif`; };
  const width = (t, size, weight) => { setFont(size, weight); return c.measureText(t).width; };
  const fit = (t, size, weight, max) => { while (size > 9 && width(t, size, weight) > max) size -= 0.5; return size; };
  // top and lineHeight are a CSS line box
  const text = (t, x, top, size, lineHeight, weight, colour, align, shadow) => {
    c.save(); setFont(size, weight); c.fillStyle = colour; c.textAlign = align || "left";
    if (shadow && !light) { c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 14 * scale; c.shadowOffsetY = 2 * scale; }
    c.fillText(t, x, top + (lineHeight - 1.088 * size) / 2 + 0.878 * size); c.restore();
  };
  const wide = (word, x, baseline, size, paint) => {
    const k = size / 1000, total = [...word].reduce((s, ch) => s + GLYPHS[ch][0], 0) * k;
    c.save(); c.translate(x - total / 2, baseline); c.scale(k, -k);
    for (const ch of word) { paint(new Path2D(GLYPHS[ch][1]), k); c.translate(GLYPHS[ch][0], 0); }
    c.restore();
  };

  // Card, picture, bottom band, stub
  c.save(); c.clip(new Path2D(CARD));
  c.fillStyle = deep; c.fillRect(0, 0, W, H); c.drawImage(bg, 0, 0, W, H);
  const band = solo ? (light ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.62)") : d.type === "Group" ? grad(0, 0, X, 0, [[0, from], [1, to]]) : ink;
  const bandInk = solo ? ink : light ? "#FFFFFF" : deep;
  c.fillStyle = band; c.fillRect(0, 340, X, 80);
  c.save(); c.translate(X, 0); c.scale(W - X, H);
  c.fillStyle = foil ? grad(0, 0, 1, 1, pro ? GOLD : SILVER) : light ? "rgba(255,255,255,0.62)" : "rgba(0,0,0,0.5)";
  c.fillRect(0, 0, 1, 1); c.restore();
  if (foil) {
    c.beginPath(); c.rect(X, 0, W - X, H); c.clip(); c.translate(906, 350);
    line(rosettePath(solo ? id : d.college + d.team), pro ? "#8A5510" : "#4F5C6B", 0.8, 0.3);
  }
  c.restore();

  // Days: solid if paid, outline if not
  [436, 562, 688].forEach((x, i) => {
    const n = String(i + 1), paid = days.includes(i + 1);
    if (paid) {
      wide(n, x, 250, 186, (p) => { c.globalAlpha = light ? 0.12 : 0.42; c.fillStyle = "#05020C"; c.fill(p); });
      const g = grad(376, 110, 750, 250, [[0, light ? from : "#FFFFFF"], [1, to]]);
      wide(n, x, 244, 186, (p) => { c.save(); c.clip(p); c.setTransform(scale, 0, 0, scale, 0, 0); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); });
      text((d.dates[i + 1] || DATES[i + 1]) + (i === 2 && d.pronite ? ", Pronite" : ""), x, 262, 18, 23, 700, ink, "center", true);
    } else wide(n, x, 244, 186, (p, k) => { c.globalAlpha = 0.8; c.strokeStyle = ink; c.lineWidth = 2 / k; c.stroke(p); });
  });

  // Frames
  const frame = pro ? "#F7D88A" : foil ? "#E6ECF2" : light ? from : "#FFE2A6";
  line("M26 9H751.8A21.5 21.5 0 0 0 761 21.6V398.4A21.5 21.5 0 0 0 751.8 411H26A17 17 0 0 1 9 394V26A17 17 0 0 1 26 9Z", frame, 1.2, 0.6);
  line("M792.2 9H1014A17 17 0 0 1 1031 26V394A17 17 0 0 1 1014 411H792.2A21.5 21.5 0 0 0 783 398.4V21.6A21.5 21.5 0 0 0 792.2 9Z", foil ? "#4A3510" : light ? from : "#FFE2A6", 1.2, 0.6);
  line("M10 340H761", frame, 1.2, 0.75);
  c.save(); c.lineCap = "round"; c.setLineDash([0, 7]); line("M772 26V396", foil ? "#1B1206" : from, 2); c.restore();
  line(CARD, pro ? "#F3CF7C" : foil ? "#D5DCE4" : from, 2);

  // Logo
  const tint = document.createElement("canvas"); tint.width = logo.naturalWidth; tint.height = logo.naturalHeight;
  const t = tint.getContext("2d"); t.drawImage(logo, 0, 0);
  if (light) { t.globalCompositeOperation = "source-in"; t.fillStyle = "#000000"; t.fillRect(0, 0, tint.width, tint.height); }
  const lk = Math.min(178 / tint.width, 66 / tint.height), lw = tint.width * lk, lh = tint.height * lk;
  c.drawImage(tint, 574 + (178 - lw) / 2, 22 + (66 - lh) / 2, lw, lh);
  if (d.payLater) {
    c.fillStyle = "#FBBF24"; c.beginPath(); c.roundRect(386, 42, 98, 26, 13); c.fill();
    text("Pay later", 435, 42, 15, 26, 800, "#2A1700", "center");
  }

  // Name, up to two lines, then team and college
  const wrap = (str, size, weight, max) => {
    const words = String(str).trim().split(/\s+/), all = words.join(" ");
    if (width(all, size, weight) <= max) return [all];
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")], w = Math.max(...two.map((v) => width(v, size, weight)));
      if (!best || w < best.w) best = { two, w };
    }
    return best && best.w <= max ? best.two : null;
  };
  const block = (str, size, weight, max) => { let r; while (!(r = wrap(str, size, weight, max)) && size > 10) size -= 1; return { rows: r || [String(str)], size }; };
  const place = block(solo || !d.team ? d.college : d.team + ", " + d.college, 20, 700, 326), who = block(d.name, 42, 800, 326);
  let y = 316 - 26 * place.rows.length;
  place.rows.forEach((v, i) => text(v, 40, y + 26 * i, place.size, 26, 700, ink, "left", true));
  y -= 6 + (who.size * 45 / 42) * who.rows.length;
  who.rows.forEach((v, i) => text(v, 40, y + (who.size * 45 / 42) * i, who.size, who.size * 45 / 42, 800, ink, "left", true));

  // Band: symbol and role, then venue and time
  if (d.type === "Group") line("M80 368A14 14 0 1 1 52 368A14 14 0 1 1 80 368ZM69 387A14 14 0 1 1 41 387A14 14 0 1 1 69 387ZM91 387A14 14 0 1 1 63 387A14 14 0 1 1 91 387Z", bandInk, 5);
  if (d.type === "Contingent") {
    c.save(); c.lineJoin = "round"; c.fillStyle = bandInk; c.fill(new Path2D("M66 352L94 380L66 408L38 380Z"));
    line("M66 352L94 380L66 408L38 380Z", bandInk, 3); line("M66 364L82 380L66 396L50 380ZM66 352V364M94 380H82M66 408V396M38 380H50", band, 2.5); c.restore();
  }
  if (!solo) text(d.type + (d.leader ? " leader" : " member"), 110, 340, 30, 80, 800, bandInk);
  const left = solo ? 40 : 426, room = solo ? 560 : 320, time = d.time;
  let size = solo ? 30 : 18;
  while (size > 9 && width(d.venue, size, 800) + width(time, size, 800) + 20 > room) size -= 0.5;
  const top = 380 - (19 + size * 1.25) / 2, right = left + room - Math.max(width(time, size, 800), 19 + width("Time", 15, 600));
  [["Venue", d.venue, left], ...(time ? [["Time", time, right]] : [])].forEach(([label, value, x]) => {
    text(label, x + 19, top, 15, 19, 600, bandInk); text(value, x, top + 19, size, size * 1.25, 800, bandInk);
    c.save(); c.translate(x, top + 1.3); c.lineCap = "round";
    if (label === "Venue") { line("M6.5 14C3 10 1 7.7 1 5.6A5.5 5.5 0 0 1 12 5.6C12 7.7 10 10 6.5 14Z", bandInk, 1.6); c.fillStyle = bandInk; c.beginPath(); c.arc(6.5, 5.6, 1.7, 0, 7); c.fill(); }
    else { line("M12.1 8A5.6 5.6 0 1 1 0.9 8A5.6 5.6 0 1 1 12.1 8Z", bandInk, 1.6); line("M6.5 4.8V8L8.8 9.5", bandInk, 1.5); }
    c.restore();
  });

  // Stub: QR, ID, Basic or Pro
  const stubInk = foil ? "#1B1206" : ink, st = 26 + (366 - (foil ? 330 : 256)) / 2;
  const box = (x, y0, s, r) => { c.beginPath(); c.moveTo(x + r, y0); c.arcTo(x + s, y0, x + s, y0 + s, r); c.arcTo(x + s, y0 + s, x, y0 + s, r); c.arcTo(x, y0 + s, x, y0, r); c.arcTo(x, y0, x + s, y0, r); c.closePath(); };
  c.save(); c.shadowColor = "rgba(0,0,0,0.28)"; c.shadowBlur = 18 * scale; c.shadowOffsetY = 6 * scale; c.fillStyle = pro ? "#8A5A12" : foil ? "#6B7785" : from; box(794, st, 224, 12); c.fill(); c.restore();
  c.fillStyle = "#FFFFFF"; box(796, st + 2, 220, 10); c.fill();
  if (d.qr) {
    const rows = qrCells(d.qr), cells = new Path2D();
    rows.forEach((row, r) => row.forEach((on, q) => { if (on) cells.rect(q, r, 1, 1); }));
    // White space of at least 4 squares around it, or scanners miss it
    const unit = 220 / (rows.length + 8);
    c.save(); c.translate(796 + 4 * unit, st + 2 + 4 * unit); c.scale(unit, unit); c.fillStyle = "#0B0B10"; c.fill(cells); c.restore();
  }
  text(id, 906, st + 230, fit(id, 20, 700, 236), 26, 700, stubInk, "center");
  if (foil) wide(d.stay, 906, st + 264 + (64 - 1.088 * 64) / 2 + 0.878 * 64, 64, (p) => { c.fillStyle = stubInk; c.fill(p); });

  if (options && options.current && !options.current()) return canvas;
  canvas.width = out.width; canvas.height = out.height; canvas.getContext("2d").drawImage(out, 0, 0);
  return canvas;
}
