export function buildRoom(THREE, sceneId, cfg, stoneMat, helpers) {
  const group = new THREE.Group();
  const cabinetMat = helpers.pbr ? helpers.pbr(cfg.cabinet, 'wood', 2, 1.4) : new THREE.MeshStandardMaterial({ map: helpers.tex(cfg.cabinet, 'wood'), roughness: cfg.cabinetRoughness });
  const metalMat = new THREE.MeshStandardMaterial({ color: cfg.metal, metalness: 0.85, roughness: 0.28 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x17191a, roughness: 0.4 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb08a50, metalness: 0.9, roughness: 0.22 });
  const upholsteryMat = new THREE.MeshStandardMaterial({ color: 0x8a857c, roughness: 0.95 });
  const linenMat = new THREE.MeshStandardMaterial({ color: 0xd9cfbd, roughness: 0.95 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.8 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: 0.18 });
  const EVE = cfg.time === 'evening';
  const GOLD = cfg.time === 'golden';
  const lampK = EVE ? 2.6 : GOLD ? 0.85 : 0.4;
  const emissiveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: cfg.lightTemp, emissiveIntensity: 1.7 * lampK });
  const rbox = helpers.rbox || helpers.box;

  function addBox(w, h, d, mat, x, y, z) {
    const mesh = helpers.box(w, h, d, mat, x, y, z);
    group.add(mesh);
    return mesh;
  }
  function addCyl(r1, r2, h, mat, x, y, z) {
    const mesh = helpers.cyl(r1, r2, h, mat, x, y, z);
    group.add(mesh);
    return mesh;
  }
  function addPlane(w, h, mat, x, y, z, ry = 0) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    group.add(mesh);
    return mesh;
  }
  function addLight(type, color, intensity, distance, x, y, z) {
    const light = type === 'point' ? new THREE.PointLight(color, intensity, distance) : new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    group.add(light);
    return light;
  }

  function chair(x, z, rotation = 0) {
    const mc = helpers.furn && helpers.furn('chair', x, 0, z, rotation, 0.9);
    if (mc) { group.add(mc); return; }
    const g = new THREE.Group();
    g.add(rbox(0.46, 0.05, 0.44, 0.025, upholsteryMat, 0, 0.46, 0));
    const back = rbox(0.44, 0.34, 0.05, 0.024, upholsteryMat, 0, 0.67, -0.2);
    back.rotation.x = -0.12; g.add(back);
    for (const dx of [-0.19, 0.19]) for (const dz of [-0.18, 0.18]) {
      const leg = addCyl(0.014, 0.011, 0.45, metalMat, 0, 0.225, 0);
      leg.position.set(dx * 1.05, 0.225, dz * 1.05);
      group.remove(leg); g.add(leg);
    }
    g.position.set(x, 0, z); g.rotation.y = rotation;
    group.add(g);
  }

  function stool(x, z, rotation = 0) {
    const m = helpers.furn && helpers.furn('stool', x, 0, z, rotation, 0.78);
    if (m) { group.add(m); return; }
    addBox(0.43, 0.09, 0.43, upholsteryMat, x, 0.68, z);
    for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) addBox(0.04, 0.66, 0.04, metalMat, x + dx, 0.33, z + dz);
    addBox(0.35, 0.035, 0.035, metalMat, x, 0.3, z);
  }

  function pendant(x, z, y = 2.45) {
    const top = 2.98;
    const cord = Math.max(0.05, top - y);
    addCyl(0.006, 0.006, cord, darkMat, x, y + cord / 2, z);
    addCyl(0.05, 0.068, 0.03, metalMat, x, top + 0.005, z);
    const shadeOut = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.19, 0.17, 40, 1, true),
      new THREE.MeshStandardMaterial({ color: cfg.metal, metalness: 0.82, roughness: 0.3, side: THREE.DoubleSide }));
    shadeOut.position.set(x, y, z); group.add(shadeOut);
    const innerMat = emissiveMat.clone(); innerMat.side = THREE.BackSide; innerMat.emissiveIntensity = 1.0 * lampK;
    const shadeIn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.185, 0.165, 40, 1, true), innerMat);
    shadeIn.position.set(x, y, z); group.add(shadeIn);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff4e2, emissive: cfg.lightTemp, emissiveIntensity: 3.2 * lampK, roughness: 0.4 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 20, 14), bulbMat);
    bulb.position.set(x, y - 0.045, z); group.add(bulb);
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 20), darkMat);
    socket.position.set(x, y + 0.075, z); group.add(socket);
    addLight('point', cfg.lightTemp, EVE ? 6.0 : GOLD ? 0.9 : 0.4, EVE ? 4.5 : 4, x, y - 0.1, z);
  }


  function pottedPlant(x, z, ry = 0, scale = 1, baseY = 0) {
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc7bcab, roughness: 0.72 });
    addCyl(0.18 * scale, 0.14 * scale, 0.34 * scale, potMat, x, baseY + 0.17 * scale, z);
    addCyl(0.165 * scale, 0.165 * scale, 0.02, new THREE.MeshStandardMaterial({ color: 0x2b241d, roughness: 1 }), x, baseY + 0.33 * scale, z);
    if (helpers.furn) { const pl = helpers.furn('plant', x, baseY + 0.32 * scale, z, ry, 0.9 * scale); if (pl) group.add(pl); }
  }

  function booksOn(x, y, z, ry = 0.2) {
    addBox(0.28, 0.035, 0.2, new THREE.MeshStandardMaterial({ color: 0x2f3a3d, roughness: 0.8 }), x, y + 0.018, z);
    const b2 = addBox(0.25, 0.03, 0.18, new THREE.MeshStandardMaterial({ color: 0x9c8a70, roughness: 0.85 }), x, y + 0.05, z);
    b2.rotation.y = ry;
  }

  function baseRoom() {
    const floorMat = helpers.pbr ? helpers.pbr(cfg.floor, 'plank', 6, 4.2) : new THREE.MeshStandardMaterial({ map: helpers.tex(cfg.floor, 'plank'), roughness: 0.82 });
    const floorMesh = addBox(8.4, 0.08, 5.8, floorMat, 0, -0.04, 0);
    floorMesh.userData.floor = true;
    const wallMat = helpers.pbr ? helpers.pbr(cfg.wall, 'plaster', 3, 1.4) : new THREE.MeshStandardMaterial({ map: helpers.tex(cfg.wall, 'plaster'), roughness: 0.9 });
    addBox(8.4, 3, 0.12, wallMat, 0, 1.5, -2.9);
    addBox(0.12, 3, 5.8, wallMat, -4.2, 1.5, 0);
    addBox(8.4, 0.1, 0.03, trimMat, 0, 0.05, -2.83);
    addBox(0.03, 0.1, 5.8, trimMat, -4.13, 0.05, 0);
    const wc = document.createElement('canvas'); wc.width = 256; wc.height = 256;
    const wx = wc.getContext('2d');
    const wgrad = wx.createLinearGradient(0, 0, 0, 256);
    const skyTop = EVE ? '#0d1524' : GOLD ? '#e08d4c' : '#7fb2e2';
    const skyMid = EVE ? '#1c2940' : GOLD ? '#f4bd7f' : '#c9e0f2';
    const skyBot = EVE ? '#3a3440' : GOLD ? '#f0d4ad' : '#e7e5d6';
    const leafA = EVE ? 'rgba(8,12,16,0.94)' : GOLD ? 'rgba(48,58,38,0.85)' : 'rgba(68,98,64,0.78)';
    const leafB = EVE ? 'rgba(14,19,23,0.9)' : GOLD ? 'rgba(76,82,52,0.8)' : 'rgba(96,124,86,0.7)';
    wgrad.addColorStop(0, skyTop); wgrad.addColorStop(0.55, skyMid); wgrad.addColorStop(1, skyBot);
    wx.fillStyle = wgrad; wx.fillRect(0, 0, 256, 256);
    if (EVE || GOLD) {
      wx.fillStyle = EVE ? 'rgba(255,222,170,0.85)' : 'rgba(255,236,190,0.95)';
      wx.beginPath(); wx.arc(EVE ? 196 : 72, EVE ? 54 : 120, EVE ? 4 : 9, 0, Math.PI * 2); wx.fill();
      if (GOLD) { const gg = wx.createRadialGradient(72, 120, 4, 72, 120, 70); gg.addColorStop(0, 'rgba(255,226,170,0.55)'); gg.addColorStop(1, 'rgba(255,226,170,0)'); wx.fillStyle = gg; wx.fillRect(0, 40, 180, 160); }
    }
    wx.fillStyle = leafA;
    for (let i = 0; i < 46; i++) { wx.beginPath(); wx.arc(Math.random() * 256, 162 + Math.random() * 40, 14 + Math.random() * 22, 0, Math.PI * 2); wx.fill(); }
    wx.fillStyle = leafB;
    for (let i = 0; i < 34; i++) { wx.beginPath(); wx.arc(Math.random() * 256, 186 + Math.random() * 36, 10 + Math.random() * 16, 0, Math.PI * 2); wx.fill(); }
    const skyTex = new THREE.CanvasTexture(wc); skyTex.colorSpace = THREE.SRGBColorSpace;
    const winTex = helpers.windowTex ? helpers.windowTex(cfg.time) : null;
    addPlane(2.2, 1.9, new THREE.MeshBasicMaterial({ map: winTex || skyTex, toneMapped: false }), -4.12, 1.75, 0.25, Math.PI / 2);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.10, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false });
    addPlane(2.2, 1.9, glassMat, -4.115, 1.75, 0.25, Math.PI / 2);
    addBox(0.06, 0.06, 2.3, darkMat, -4.1, 2.7, 0.25);
    addBox(0.06, 0.06, 2.3, darkMat, -4.1, 0.8, 0.25);
    addBox(0.06, 1.96, 0.05, darkMat, -4.1, 1.75, -0.9);
    addBox(0.06, 1.96, 0.05, darkMat, -4.1, 1.75, 1.4);
    addBox(0.05, 1.9, 0.035, darkMat, -4.08, 1.75, 0.25);
    addBox(0.16, 0.04, 2.4, trimMat, -4.06, 0.77, 0.25);
    addBox(2.8, 0.05, 0.06, emissiveMat, 0, 2.94, -0.2);
    addLight('point', cfg.lightTemp, EVE ? 1.0 : GOLD ? 0.7 : 0.35, 9, 0, 2.6, 0.5);
  }

  function kitchen() {
    // Gen Stone showroom kitchen (Cranbourne West): stone monolith island with a cut-out hob,
    // white wall cabinetry with a screen, slab display wall and a linear pendant.
    const IW = 3.05, ID = 1.16, IH = 0.90;
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.45 });
    const blackGloss = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, metalness: 0.35, roughness: 0.08 });
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xfff4e2, emissive: cfg.lightTemp, emissiveIntensity: EVE ? 1.5 : 0.7, roughness: 0.4 });
    const brass = brassMat;

    // recessed plinth and waterfall ends
    addBox(IW - 0.16, 0.10, ID - 0.18, darkMat, 0, 0.05, 0);
    addBox(0.045, IH - 0.06, ID, stoneMat, -IW / 2 + 0.022, 0.50, 0);
    addBox(0.045, IH - 0.06, ID, stoneMat, IW / 2 - 0.022, 0.50, 0);
    addBox(IW - 0.07, 0.78, 0.045, stoneMat, 0, 0.51, -ID / 2 + 0.022);
    // brass shadow reveal under the top
    addBox(IW - 0.05, 0.012, 0.012, brass, 0, IH - 0.006, ID / 2 - 0.006);
    addBox(IW - 0.05, 0.012, 0.012, brass, 0, IH - 0.006, -ID / 2 + 0.006);

    // stone top laid as four boards around the hob cut-out (top overhangs the stool side)
    const hx0 = 0.02, hx1 = 0.90, hz0 = -0.30, hz1 = 0.20;
    const ty = IH + 0.03, TZ0 = -ID / 2, TZ1 = ID / 2 + 0.14;
    const TD = TZ1 - TZ0, TZ = (TZ0 + TZ1) / 2;
    addBox(hx0 + IW / 2, 0.06, TD, stoneMat, (hx0 - IW / 2) / 2, ty, TZ);
    addBox(IW / 2 - hx1, 0.06, TD, stoneMat, (hx1 + IW / 2) / 2, ty, TZ);
    addBox(hx1 - hx0, 0.06, hz0 - TZ0, stoneMat, (hx0 + hx1) / 2, ty, (hz0 + TZ0) / 2);
    addBox(hx1 - hx0, 0.06, TZ1 - hz1, stoneMat, (hx0 + hx1) / 2, ty, (hz1 + TZ1) / 2);
    // flush black induction hob recessed inside the opening
    addBox(hx1 - hx0 - 0.02, 0.014, hz1 - hz0 - 0.02, blackGloss, (hx0 + hx1) / 2, ty - 0.006, (hz0 + hz1) / 2);
    const burnerMat = new THREE.MeshStandardMaterial({ color: 0x24262a, metalness: 0.5, roughness: 0.3 });
    for (const [bx, bz] of [[-0.20, -0.12], [0.20, -0.12], [-0.20, 0.12], [0.20, 0.12]]) {
      addCyl(0.085, 0.085, 0.005, burnerMat, (hx0 + hx1) / 2 + bx, ty + 0.002, (hz0 + hz1) / 2 + bz);
      addCyl(0.032, 0.032, 0.006, new THREE.MeshStandardMaterial({ color: 0x4a4d52, metalness: 0.5, roughness: 0.35 }), (hx0 + hx1) / 2 + bx, ty + 0.003, (hz0 + hz1) / 2 + bz);
    }
    // brass edge trim framing the opening + LED strip under it (the hollowed reveal)
    addBox(hx1 - hx0 + 0.02, 0.008, 0.010, brass, (hx0 + hx1) / 2, ty + 0.034, hz0 - 0.005);
    addBox(hx1 - hx0 + 0.02, 0.008, 0.010, brass, (hx0 + hx1) / 2, ty + 0.034, hz1 + 0.005);
    addBox(0.010, 0.008, hz1 - hz0 + 0.02, brass, hx0 - 0.005, ty + 0.034, (hz0 + hz1) / 2);
    addBox(0.010, 0.008, hz1 - hz0 + 0.02, brass, hx1 + 0.005, ty + 0.034, (hz0 + hz1) / 2);
    addBox(hx1 - hx0 - 0.06, 0.008, 0.008, ledMat, (hx0 + hx1) / 2, ty - 0.030, hz0 + 0.03);
    addBox(hx1 - hx0 - 0.06, 0.008, 0.008, ledMat, (hx0 + hx1) / 2, ty - 0.030, hz1 - 0.03);
    addBox(0.26, 0.05, 0.008, blackGloss, (hx0 + hx1) / 2, 0.74, ID / 2 - 0.024);

    // undermount sink (left of the hob) + brass gooseneck tap
    const skx = -0.62;
    addBox(0.72, 0.014, 0.42, darkMat, skx, ty + 0.01 + 0.014, 0.02);
    addBox(0.66, 0.008, 0.36, new THREE.MeshStandardMaterial({ color: 0x0d0f10, metalness: 0.45, roughness: 0.22 }), skx, ty + 0.01 + 0.0215, 0.02);
    addBox(0.76, 0.008, 0.022, metalMat, skx, ty + 0.01 + 0.0255, -0.192);
    addBox(0.76, 0.008, 0.022, metalMat, skx, ty + 0.01 + 0.0255, 0.232);
    addBox(0.022, 0.008, 0.446, metalMat, skx - 0.369, ty + 0.01 + 0.0255, 0.02);
    addBox(0.022, 0.008, 0.446, metalMat, skx + 0.369, ty + 0.01 + 0.0255, 0.02);
    addCyl(0.034, 0.038, 0.018, brass, skx, ty + 0.01 + 0.031, 0.255);
    addCyl(0.015, 0.015, 0.13, brass, skx, ty + 0.01 + 0.10, 0.255);
    const tapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(skx, ty + 0.01 + 0.165, 0.255), new THREE.Vector3(skx, ty + 0.01 + 0.38, 0.255),
      new THREE.Vector3(skx, ty + 0.01 + 0.46, 0.19), new THREE.Vector3(skx, ty + 0.01 + 0.415, 0.07), new THREE.Vector3(skx, ty + 0.01 + 0.30, 0.025)
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(tapCurve, 36, 0.0125, 12, false), brass);
    group.add(spout);
    addCyl(0.0125, 0.0135, 0.035, brass, skx, ty + 0.01 + 0.28, 0.025);
    const lever = addBox(0.016, 0.016, 0.1, brass, skx - 0.078, ty + 0.01 + 0.10, 0.235);
    lever.rotation.y = -0.5;

    // four bar stools in the showroom's muted colours
    const stoolCols = [0xd3ccc0, 0x38534a, 0xb79c98, 0x2f3d55];
    const stoolXs = [-1.08, -0.36, 0.36, 1.08];
    for (let i = 0; i < 4; i++) {
      const sx = stoolXs[i], sz = 0.98;
      const sm = new THREE.MeshStandardMaterial({ color: stoolCols[i], roughness: 0.86 });
      addBox(0.40, 0.075, 0.40, sm, sx, 0.66, sz);
      addBox(0.38, 0.30, 0.055, sm, sx, 0.85, sz + 0.175);
      for (const dx of [-0.16, 0.16]) for (const dz of [-0.16, 0.16]) addBox(0.022, 0.64, 0.022, brass, sx + dx, 0.32, sz + dz);
      addBox(0.34, 0.022, 0.022, brass, sx, 0.22, sz);
    }

    // back wall: white cabinetry, stone splashback and a screen
    const CW = 3.3, cx = 0.3;
    addBox(CW, 0.80, 0.55, whiteMat, cx, 0.40, -2.42);
    addBox(CW + 0.04, 0.04, 0.6, stoneMat, cx, 0.82, -2.42);
    for (const gx of [-1.05, -0.35, 0.35, 1.05]) addBox(0.012, 0.72, 0.02, darkMat, cx + gx, 0.42, -2.138);
    for (const gx of [-0.7, 0, 0.7]) addBox(0.22, 0.014, 0.02, brass, cx + gx, 0.66, -2.125);
    addBox(CW, 0.72, 0.02, stoneMat, cx, 1.22, -2.70);
    addBox(0.42, 2.55, 0.5, whiteMat, cx - CW / 2 - 0.22, 1.275, -2.55);
    addBox(0.42, 2.55, 0.5, whiteMat, cx + CW / 2 + 0.22, 1.275, -2.55);
    addBox(0.012, 2.45, 0.02, darkMat, cx - CW / 2 - 0.22, 1.3, -2.29);
    addBox(0.012, 2.45, 0.02, darkMat, cx + CW / 2 + 0.22, 1.3, -2.29);
    addBox(CW, 0.68, 0.34, whiteMat, cx, 2.42, -2.68);
    for (const gx of [-1.05, -0.35, 0.35, 1.05]) addBox(0.012, 0.64, 0.02, darkMat, cx + gx, 2.42, -2.50);
    addBox(1.22, 0.70, 0.03, darkMat, cx, 1.66, -2.685);
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 288;
    const sg = sc.getContext('2d');
    sg.fillStyle = '#efece4'; sg.fillRect(0, 0, 512, 288);
    sg.fillStyle = '#d5cfc2'; sg.fillRect(0, 0, 512, 150);
    sg.fillStyle = '#b8b1a1'; sg.fillRect(70, 40, 372, 86);
    sg.fillStyle = '#8d8477'; sg.fillRect(70, 190, 372, 80);
    sg.fillStyle = '#f7f4ea'; sg.fillRect(108, 120, 296, 66);
    sg.fillStyle = '#2c3338'; sg.fillRect(214, 96, 84, 8);
    sg.fillStyle = '#ffffff'; sg.font = '600 30px sans-serif'; sg.textAlign = 'center';
    sg.fillStyle = '#1d2327'; sg.fillText('Gen Stone', 256, 168);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
    addPlane(1.16, 0.65, new THREE.MeshBasicMaterial({ map: st, toneMapped: false }), cx, 1.66, -2.667);
    addBox(0.30, 0.16, 0.02, stoneMat, cx + 0.75, 0.92, -2.40);
    addBox(0.30, 0.13, 0.02, stoneMat, cx + 0.92, 0.905, -2.35);
    addBox(0.22, 0.26, 0.03, darkMat, cx - 0.55, 0.97, -2.40);
    if (helpers.furn) {
      const c1 = helpers.furn('cvase', cx + 0.1, 0.845, -2.45, 0.3, 0.2); if (c1) group.add(c1);
    } else {
      addCyl(0.06, 0.05, 0.18, ceramicMat, cx + 0.1, 0.93, -2.45);
    }
    pottedPlant(cx - CW / 2 + 0.2, -2.55, 0.5, 0.46, 0.845);

    // slab display wall left of the cabinetry
    addBox(1.24, 2.42, 0.05, stoneMat, -3.45, 1.25, -2.79);
    addBox(1.24, 2.42, 0.05, stoneMat, -2.05, 1.25, -2.79);
    addBox(2.9, 0.1, 0.09, darkMat, -2.75, 0.055, -2.74);
    addBox(2.9, 0.04, 0.06, ledMat, -2.75, 2.56, -2.44);
    addLight('point', cfg.lightTemp, EVE ? 3.0 : GOLD ? 1.2 : 0.9, 3.6, -2.75, 2.45, -2.25);

    // linear pendant over the island
    addBox(1.85, 0.03, 0.05, emissiveMat, 0, 2.46, 0);
    addCyl(0.006, 0.006, 0.46, darkMat, -0.78, 2.71, 0);
    addCyl(0.006, 0.006, 0.46, darkMat, 0.78, 2.71, 0);
    addLight('point', cfg.lightTemp, EVE ? 5.5 : GOLD ? 1.0 : 0.5, 4.6, 0, 2.32, 0);
    addLight('point', cfg.lightTemp, EVE ? 5.5 : GOLD ? 1.0 : 0.5, 4.6, -0.9, 2.32, 0);
    addLight('point', cfg.lightTemp, EVE ? 5.5 : GOLD ? 1.0 : 0.5, 4.6, 0.9, 2.32, 0);

    if (helpers.furn) {
      const bw = helpers.furn('bowl', -0.15, 0.941, 0.30, 0, 0.09); if (bw) group.add(bw);
    }
  }

  function dining() {
    addBox(3.1, 0.012, 2.3, new THREE.MeshStandardMaterial({ color: 0x6d6257, roughness: 0.98 }), 0, 0.008, 0);
    addBox(2.4, 0.04, 1.1, stoneMat, 0, 0.76, 0);
    for (const x of [-0.7, 0.7]) {
      addCyl(0.24, 0.17, 0.68, metalMat, x, 0.38, 0);
      addCyl(0.33, 0.33, 0.04, metalMat, x, 0.03, 0);
      addCyl(0.3, 0.3, 0.05, metalMat, x, 0.72, 0);
    }
    for (const x of [-0.8, 0, 0.8]) {
      chair(x, 0.84, Math.PI);
      chair(x, -0.84, 0);
    }
    pendant(0, 0, 2.3);
    addCyl(0.018, 0.022, 0.13, ceramicMat, -0.3, 0.846, 0.06);
    addCyl(0.018, 0.022, 0.18, ceramicMat, -0.36, 0.871, 0.32);
    const glassMat2 = new THREE.MeshStandardMaterial({ color: 0xdfe7e6, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.4 });
    for (const [gx, gz] of [[0.55, 0.32], [0.72, 0.18], [0.58, 0.02]]) addCyl(0.035, 0.028, 0.11, glassMat2, gx, 0.835, gz);
    addCyl(0.16, 0.11, 0.07, ceramicMat, 0.05, 0.81, 0.12);
    addBox(2.3, 0.72, 0.42, cabinetMat, 0, 0.38, -2.42);
    addBox(2.4, 0.05, 0.5, stoneMat, 0, 0.77, -2.42);
    for (const x of [-0.72, 0, 0.72]) {
      addBox(0.68, 0.64, 0.025, cabinetMat, x, 0.4, -2.19);
      addBox(0.025, 0.11, 0.035, metalMat, x + 0.25, 0.4, -2.16);
    }
    addBox(1.35, 0.86, 0.045, darkMat, 0, 2.05, -2.78);
    addBox(1.22, 0.73, 0.02, upholsteryMat, 0, 2.05, -2.75);
    addBox(0.08, 0.73, 0.03, brassMat, -0.61, 2.05, -2.72);
    addBox(0.08, 0.73, 0.03, brassMat, 0.61, 2.05, -2.72);
    if (helpers.furn) {
      const vs = helpers.furn('vase', 0.78, 0.8, -2.42, 0.3, 0.34); if (vs) group.add(vs);
    }
    pottedPlant(-0.86, -2.42, 0.4, 0.45, 0.795);
    if (helpers.furn) {
      const wb = helpers.furn('wine', 0.13, 0.781, -0.28, 0.32, 0.3); if (wb) group.add(wb);
      const bw2 = helpers.furn('bowl', -0.62, 0.781, 0.14, 0.2, 0.1); if (bw2) group.add(bw2);
    }
  }

  function bathroom() {
    const z0 = -2.52;
    // far wall behind camera + framed print, so the mirror reflects a room instead of empty fog
    const farWallMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cfg.wall).multiplyScalar(0.74) });
    addBox(8.4, 3, 0.12, farWallMat, 0, 1.5, 2.94).castShadow = false;
    addBox(1.3, 1.5, 0.04, new THREE.MeshBasicMaterial({ color: 0x9c7c58 }), -2.9, 2.02, 2.86).castShadow = false;
    addBox(1.14, 1.34, 0.02, new THREE.MeshBasicMaterial({ color: 0xe8dfcc }), -2.9, 2.02, 2.83).castShadow = false;
    addBox(0.72, 0.44, 0.014, new THREE.MeshBasicMaterial({ color: 0x7f8c78 }), -2.9, 2.12, 2.82).castShadow = false;
    addBox(0.94, 0.2, 0.014, new THREE.MeshBasicMaterial({ color: 0x3d3428 }), -2.9, 1.72, 2.82).castShadow = false;
    addBox(0.5, 0.06, 0.04, new THREE.MeshBasicMaterial({ color: 0x2b2620 }), -1.9, 1.5, 2.86).castShadow = false;
    addBox(0.42, 0.72, 0.03, new THREE.MeshBasicMaterial({ color: 0xa9a08f }), -1.9, 1.12, 2.84).castShadow = false;
    addBox(2.2, 0.06, 0.62, stoneMat, 0, 0.86, z0);
    addBox(2.05, 0.82, 0.55, cabinetMat, 0, 0.41, z0);
    for (const x of [-0.35, 0.35]) addBox(0.012, 0.74, 0.02, darkMat, x, 0.42, z0 + 0.285);
    addBox(2.0, 0.55, 0.03, stoneMat, 0, 1.16, -2.82);
    // vessel basin: lathed bowl with an open cavity, wall thickness and rim
    const bp = [[0.001, 0.0], [0.155, 0.0], [0.19, 0.018], [0.235, 0.075], [0.262, 0.132], [0.262, 0.148], [0.243, 0.148], [0.224, 0.085], [0.18, 0.03], [0.15, 0.022], [0.001, 0.022]].map(([r, y]) => new THREE.Vector2(r, y));
    const basin = new THREE.Mesh(new THREE.LatheGeometry(bp, 48), new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: 0.14, side: THREE.DoubleSide }));
    basin.position.set(0, 0.89, z0 + 0.03);
    group.add(basin);
    addCyl(0.022, 0.022, 0.006, brassMat, 0, 0.913, z0 + 0.03);
    addCyl(0.006, 0.006, 0.004, darkMat, 0, 0.918, z0 + 0.03);
    addCyl(0.045, 0.045, 0.025, brassMat, 0, 0.9, z0 - 0.16);
    addCyl(0.024, 0.024, 0.3, brassMat, 0, 1.04, z0 - 0.16);
    addBox(0.042, 0.04, 0.22, brassMat, 0, 1.19, z0 - 0.06);
    addCyl(0.02, 0.02, 0.06, brassMat, 0, 1.16, z0 + 0.04);
    addBox(0.012, 0.07, 0.012, brassMat, 0.07, 1.15, z0 - 0.16);
    addBox(1.4, 1.14, 0.05, cabinetMat, 0, 1.92, -2.78);
    const mirror = addPlane(1.26, 1.0, new THREE.MeshStandardMaterial({ color: 0xdfe7e6, metalness: 1, roughness: 0.02, envMapIntensity: 1.4 }), 0, 1.92, -2.74); mirror.userData.mirror = true;
    addBox(0.9, 0.035, 0.13, cabinetMat, 0, 1.28, -2.74);
    addBox(0.04, 0.1, 0.1, metalMat, -0.38, 1.23, -2.74);
    addBox(0.04, 0.1, 0.1, metalMat, 0.38, 1.23, -2.74);
    addBox(0.26, 0.02, 0.16, darkMat, 0.82, 0.9, z0 - 0.05);
    addCyl(0.035, 0.035, 0.14, new THREE.MeshStandardMaterial({ color: 0xb98a52, roughness: 0.35 }), 0.82, 0.98, z0 - 0.05);
    addCyl(0.012, 0.012, 0.05, brassMat, 0.82, 1.07, z0 - 0.05);
    addBox(0.72, 1.7, 0.42, cabinetMat, 2.7, 0.9, -2.55);
    for (const y of [0.45, 0.9, 1.35, 1.8]) addBox(0.68, 0.025, 0.38, metalMat, 2.7, y, -2.53);
    addCyl(0.014, 0.014, 0.72, brassMat, -1.7, 1.1, -2.55);
    addBox(0.05, 0.1, 0.05, metalMat, -2.03, 1.1, -2.55);
    addBox(0.05, 0.1, 0.05, metalMat, -1.37, 1.1, -2.55);
    addBox(0.34, 0.5, 0.06, linenMat, -1.75, 0.9, -2.53);
    if (EVE) addLight('point', cfg.lightTemp, 5.0, 4.0, 0, 2.15, -2.15);
    if (helpers.furn) {
      const cp = helpers.furn('cpot', -0.78, 0.891, -2.44, 0.2, 0.15); if (cp) group.add(cp);
      const cvs = helpers.furn('cvase', 0.78, 0.891, -2.46, 0.2, 0.19); if (cvs) group.add(cvs);
    }
  }

  function shower() {
    const fixMat = new THREE.MeshStandardMaterial({ color: cfg.metal, metalness: 0.9, roughness: 0.26 });
    // large-format tile floor over the dry area
    const shFloorMesh = addBox(8.28, 0.02, 5.68, new THREE.MeshStandardMaterial({ color: cfg.floor, roughness: 0.68 }), 0, 0.011, 0);
    shFloorMesh.userData.floor = true;
    const grout = new THREE.MeshStandardMaterial({ color: 0x4f4b44, roughness: 0.95 });
    for (const gx of [-2.76, -1.38, 0, 1.38, 2.76]) addBox(0.014, 0.004, 5.68, grout, gx, 0.0225, 0);
    for (const gz of [-1.4, 0.1]) addBox(8.28, 0.004, 0.014, grout, 0, 0.0225, gz);
    // full-height slab feature wall behind the enclosure
    addBox(2.5, 2.78, 0.06, stoneMat, 0, 1.39, -2.82);
    // slab shower floor with a linear drain at the glass line
    addBox(1.9, 0.06, 1.5, stoneMat, 0, 0.03, -2.07);
    addBox(1.62, 0.014, 0.045, darkMat, 0, 0.066, -1.4);
    // slab bench: floating top on two slab legs
    addBox(1.5, 0.08, 0.42, stoneMat, 0, 0.46, -2.56);
    for (const bx of [-0.62, 0.62]) addBox(0.1, 0.42, 0.36, stoneMat, bx, 0.27, -2.58);
    // wall niche: stone shelf, brass trim, warm shadowed back
    const nicheMat = new THREE.MeshStandardMaterial({ color: 0x9a958a, roughness: 0.85 });
    addBox(0.64, 0.44, 0.012, nicheMat, 0.62, 1.44, -2.783);
    addBox(0.68, 0.03, 0.1, stoneMat, 0.62, 1.21, -2.755);
    addBox(0.66, 0.014, 0.02, fixMat, 0.62, 1.667, -2.775);
    addBox(0.66, 0.014, 0.02, fixMat, 0.62, 1.213, -2.775);
    for (const tx of [0.29, 0.95]) addBox(0.014, 0.47, 0.02, fixMat, tx, 1.44, -2.775);
    addCyl(0.03, 0.03, 0.16, new THREE.MeshStandardMaterial({ color: 0x3d4d44, roughness: 0.35 }), 0.5, 1.3, -2.755);
    addCyl(0.025, 0.025, 0.12, new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.3 }), 0.62, 1.28, -2.75);
    addCyl(0.022, 0.022, 0.1, new THREE.MeshStandardMaterial({ color: 0x8a6a4e, roughness: 0.35 }), 0.74, 1.27, -2.75);
    // glass screen: fixed panel plus hinged door, slim brass channels
    const glassMat2 = new THREE.MeshPhysicalMaterial({ color: 0xd6e8e5, roughness: 0.02, metalness: 0.18, transparent: true, opacity: 0.24, envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false });
    addPlane(1.86, 2.24, glassMat2, 0, 1.18, -1.32);
    addBox(1.9, 0.03, 0.03, fixMat, 0, 2.3, -1.32);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x9dc0ba, roughness: 0.2, metalness: 0, transparent: true, opacity: 0.8 });
    addBox(1.86, 0.012, 0.012, edgeMat, 0, 0.062, -1.32);
    addBox(0.012, 2.24, 0.012, edgeMat, 0.3, 1.18, -1.32);
    addBox(0.012, 2.24, 0.012, edgeMat, -0.92, 1.18, -1.32);
    addBox(0.028, 2.24, 0.028, fixMat, -0.92, 1.18, -1.32);
    addBox(0.022, 2.22, 0.022, fixMat, 0.3, 1.18, -1.32);
    addCyl(0.011, 0.011, 0.42, fixMat, 0.38, 1.2, -1.295);
    addBox(0.02, 0.02, 0.06, fixMat, 0.38, 1.4, -1.3);
    addBox(0.02, 0.02, 0.06, fixMat, 0.38, 1.0, -1.3);
    // rain head on a wall arm
    const arm = addCyl(0.016, 0.016, 0.32, fixMat, 0.02, 2.2, -2.66);
    arm.rotation.x = Math.PI / 2;
    addCyl(0.14, 0.14, 0.022, fixMat, 0.02, 2.2, -2.5);
    addCyl(0.028, 0.028, 0.1, fixMat, 0.02, 2.15, -2.5);
    // round mixer with lever
    const mix = addCyl(0.085, 0.085, 0.028, fixMat, 0.72, 1.12, -2.765);
    mix.rotation.x = Math.PI / 2;
    addBox(0.026, 0.11, 0.03, fixMat, 0.72, 1.12, -2.735);
    addCyl(0.05, 0.05, 0.02, fixMat, 0.72, 0.9, -2.765).rotation.x = Math.PI / 2;
    // hand shower on a riser rail
    addCyl(0.011, 0.011, 0.6, fixMat, -0.72, 1.66, -2.765);
    addCyl(0.032, 0.032, 0.13, fixMat, -0.72, 1.74, -2.72);
    // towel bar with a linen towel outside the screen
    const bar = addCyl(0.011, 0.011, 0.62, metalMat, -1.62, 1.28, -2.74);
    bar.rotation.z = Math.PI / 2;
    addBox(0.36, 0.5, 0.035, linenMat, -1.62, 1.03, -2.71);
    addBox(0.36, 0.05, 0.05, linenMat, -1.62, 1.29, -2.7);
    // robe hooks on the right of the feature wall
    addBox(0.03, 0.09, 0.05, fixMat, 1.72, 1.55, -2.84);
    addBox(0.03, 0.09, 0.05, fixMat, 1.86, 1.55, -2.84);
    addBox(0.26, 0.78, 0.06, linenMat, 1.79, 1.08, -2.78);
    if (EVE) addLight('point', cfg.lightTemp, 4.2, 4.5, 0, 2.55, -1.9);
    pottedPlant(-2.05, -1.6, 0.4, 0.52);
    if (helpers.furn) {
      const cp = helpers.furn('cpot', -0.52, 0.5, -2.56, 0.2, 0.14); if (cp) group.add(cp);
    }
  }

  function living() {
    addBox(3.4, 0.012, 2.4, new THREE.MeshStandardMaterial({ color: 0x7a6f63, roughness: 0.98 }), 0, 0.008, 0.2);
    addBox(3.2, 1.75, 0.05, stoneMat, 0, 1.55, -2.84);
    let usedArm = false;
    if (helpers.furn) {
      const a1 = helpers.furn('armchair', -0.6, 0, 0.86, Math.PI, 0.76);
      const a2 = helpers.furn('armchair', 0.6, 0, 0.86, Math.PI, 0.76);
      if (a1 && a2) { group.add(a1); group.add(a2); usedArm = true; }
    }
    if (!usedArm) {
      const sofa = new THREE.Group();
      sofa.add(rbox(2.35, 0.26, 0.95, 0.05, upholsteryMat, 0, 0.3, 0));
      for (const x of [-0.78, 0, 0.78]) {
        sofa.add(rbox(0.74, 0.18, 0.9, 0.06, upholsteryMat, x, 0.5, 0.02));
        sofa.add(rbox(0.72, 0.44, 0.2, 0.06, upholsteryMat, x, 0.72, 0.34));
      }
      for (const x of [-1.2, 1.2]) sofa.add(rbox(0.2, 0.5, 0.95, 0.06, upholsteryMat, x, 0.52, 0));
      sofa.add(rbox(0.42, 0.32, 0.12, 0.05, linenMat, -0.78, 0.68, 0.12));
      sofa.add(rbox(0.42, 0.32, 0.12, 0.05, new THREE.MeshStandardMaterial({ color: 0x5c5850, roughness: 0.95 }), 0.78, 0.68, 0.12));
      for (const lx of [-1.05, 1.05]) for (const lz of [-0.38, 0.38]) sofa.add(helpers.cyl(0.025, 0.02, 0.14, darkMat, lx, -0.02, lz));
      sofa.position.set(0, 0, 0.78); group.add(sofa);
    }
    addBox(1.25, 0.05, 0.72, stoneMat, 0, 0.38, -0.55);
    addBox(0.9, 0.34, 0.5, cabinetMat, 0, 0.19, -0.55);
    addBox(1.7, 0.38, 0.42, cabinetMat, 0, 0.22, -2.48);
    addBox(1.8, 0.06, 0.48, stoneMat, 0, 0.44, -2.48);
    addCyl(0.012, 0.012, 1.55, brassMat, -2.0, 0.78, 0.6);
    addCyl(0.16, 0.16, 0.02, brassMat, -2.0, 0.01, 0.6);
    if (EVE) addLight('point', cfg.lightTemp, 3.4, 4.0, -2.0, 1.62, 0.6);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.26, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8dcc6, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2a1f10 }));
    shade.position.set(-2.0, 1.62, 0.6); group.add(shade);
    pottedPlant(-3.15, -1.7, 0.5, 0.78);
    booksOn(-0.28, 0.405, -0.62, 0.25);
    addCyl(0.11, 0.08, 0.07, ceramicMat, 0.28, 0.44, -0.52);
    addBox(1.4, 0.8, 0.04, darkMat, 0, 1.5, -2.78);
    addBox(1.28, 0.68, 0.02, new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: 0.35 }), 0, 1.5, -2.75);
    if (helpers.furn) { const cv = helpers.furn('cvase', -0.5, 0.406, -0.55, 0.3, 0.2); if (cv) group.add(cv); }
  }

  function commercial() {
    addBox(3.6, 1.02, 0.06, stoneMat, 0, 0.58, -0.55);
    addBox(3.7, 0.06, 0.72, stoneMat, 0, 1.05, -0.55);
    addBox(3.5, 0.87, 0.42, cabinetMat, 0, 0.49, -0.98);
    for (const x of [-1.2, -0.4, 0.4, 1.2]) addBox(0.018, 0.78, 0.03, darkMat, x, 0.5, -0.75);
    const bottleMats = [0x536c55, 0x7a4a2e, 0x3d4d63, 0x8a7a55];
    for (const y of [1.2, 1.75, 2.3]) {
      addBox(3.3, 0.06, 0.42, cabinetMat, 0, y, -2.55);
      if (helpers.furn) {
        for (const x of [-1.45, -0.5, 0.5, 1.45]) {
          const wb = helpers.furn('wine', x, y + 0.03, -2.55, 0.3, 0.3); if (wb) group.add(wb);
        }
      } else {
        let i = 0;
        for (const x of [-1.45, -0.5, 0.5, 1.45]) {
          addCyl(0.085, 0.085, 0.3, new THREE.MeshStandardMaterial({ color: bottleMats[i % 4], roughness: 0.25 }), x, y + 0.18, -2.55);
          addCyl(0.04, 0.04, 0.1, brassMat, x, y + 0.38, -2.55);
          i++;
        }
      }
    }
    for (const x of [-1, 0, 1]) pendant(x, -0.55, 2.38);
    for (const x of [-1.2, 0, 1.2]) stool(x, 0.35, Math.PI);
    pottedPlant(-3.2, -1.35, 0.7, 0.8);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xdfe7e6, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.45 });
    for (const x of [-1.0, -0.75, -0.5]) addCyl(0.035, 0.028, 0.12, glassMat, x, 1.14, -0.35);
    if (helpers.furn) {
      const cp = helpers.furn('cpot', 0.65, 1.081, -0.38, -0.2, 0.17); if (cp) group.add(cp);
      const bw = helpers.furn('bowl', -0.1, 1.081, -0.45, 0, 0.1); if (bw) group.add(bw);
    }
  }

  baseRoom();
  if (sceneId === 'kitchen') kitchen();
  else if (sceneId === 'dining') dining();
  else if (sceneId === 'bathroom') bathroom();
  else if (sceneId === 'shower') shower();
  else if (sceneId === 'living') living();
  else if (sceneId === 'commercial') commercial();

  group.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  return group;
}
