(() => {
  "use strict";

  const TARGET_EMAIL = "foundmyspace@gmail.com";
  const FORMSUBMIT_AJAX = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;

  /* =========================================================
     1. HEADER, SCROLL PROGRESS, MOBILE DRAWER & REVEAL
     ========================================================= */
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (siteHeader) siteHeader.classList.toggle("scrolled", scrollTop > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (hamburgerBtn && mobileDrawer) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        hamburgerBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  // Reveal on scroll
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("revealed"));
  }

  /* =========================================================
     2. 3D POINTER TILT CARDS
     ========================================================= */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt-3d, .tilt-3d-subtle").forEach((card) => {
      const maxTilt = card.classList.contains("tilt-3d-subtle") ? 3.5 : 7;
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg) translateZ(4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* =========================================================
     3. HERO ATMOSPHERE PARTICLES
     ========================================================= */
  (function initHeroParticles() {
    const canvas = document.getElementById("heroParticlesCanvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dots = [];
    const COUNT = 48;

    function resize() {
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < COUNT; i++) {
      dots.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.35,
        a: 0.2 + Math.random() * 0.55
      });
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(241, 217, 154, ${d.a})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  })();

  /* =========================================================
     4. INTERACTIVE 3D MASTERPLAN (THREE.JS)
     ========================================================= */
  (function initThreeMasterplan() {
    const stage = document.getElementById("threeStage");
    const canvas = document.getElementById("masterplanCanvas");
    const inspectorTag = document.getElementById("inspectorTag");
    const inspectorTitle = document.getElementById("inspectorTitle");
    const inspectorDesc = document.getElementById("inspectorDesc");
    const inspectorCta = document.getElementById("inspectorCta");

    if (!stage || !canvas || typeof window.THREE === "undefined") {
      if (stage) {
        stage.style.background = "radial-gradient(circle at center, #113026, #06100d)";
      }
      return;
    }

    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1915);
    scene.fog = new THREE.FogExp2(0x0b1915, 0.011);

    const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight, 0.5, 220);

    function resizeRenderer() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resizeRenderer();
    window.addEventListener("resize", resizeRenderer);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffe6b3, 0x102820, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcf87, 2.1);
    sunLight.position.set(28, 36, 22);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 110;
    sunLight.shadow.camera.left = -35;
    sunLight.shadow.camera.right = 35;
    sunLight.shadow.camera.top = 35;
    sunLight.shadow.camera.bottom = -35;
    scene.add(sunLight);

    const lakeBounce = new THREE.PointLight(0x38a8c7, 0.9, 45);
    lakeBounce.position.set(-16, 4, 2);
    scene.add(lakeBounce);

    // Ground Parcel (18.60 Acres stylized platform)
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x162b21, roughness: 0.9 });
    const ground = new THREE.Mesh(new THREE.BoxGeometry(58, 1.2, 46), groundMat);
    ground.position.y = -0.6;
    ground.receiveShadow = true;
    scene.add(ground);

    // Podium Base (70%+ open greens)
    const podiumMat = new THREE.MeshStandardMaterial({ color: 0x203b2c, roughness: 0.82 });
    const podium = new THREE.Mesh(new THREE.BoxGeometry(28, 0.55, 32), podiumMat);
    podium.position.set(1.5, 0.28, 0);
    podium.receiveShadow = true;
    scene.add(podium);

    // Western 16+ Acre Natural Lake (animated vertices)
    const lakeGeo = new THREE.PlaneGeometry(21, 42, 32, 40);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeBaseY = lakeGeo.attributes.position.array.slice();
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x155d73,
      emissive: 0x072631,
      roughness: 0.14,
      metalness: 0.72
    });
    const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
    lakeMesh.position.set(-18.5, 0.08, 0);
    lakeMesh.receiveShadow = true;
    scene.add(lakeMesh);

    // Lakeside Promenade Deck
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xc5a87a, roughness: 0.7 });
    const promenade = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 34), deckMat);
    promenade.position.set(-7.6, 0.25, 0);
    scene.add(promenade);

    // Eastern 4.65-Acre Miyawaki Forest (dense multi-tier foliage clusters)
    const forestGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });
    const leafColors = [0x1f5c3a, 0x2c784c, 0x3b8f57, 0x17472d];
    const leafMats = leafColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));

    for (let i = 0; i < 85; i++) {
      const tx = 14.5 + Math.random() * 12.5;
      const tz = -19 + Math.random() * 38;
      const scale = 0.75 + Math.random() * 1.1;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 1.3 * scale, 6), trunkMat);
      trunk.position.y = 0.65 * scale;
      tree.add(trunk);

      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.95 * scale, 1),
        leafMats[i % leafMats.length]
      );
      canopy.position.y = 1.65 * scale;
      canopy.castShadow = true;
      tree.add(canopy);

      tree.position.set(tx, 0, tz);
      forestGroup.add(tree);
    }
    scene.add(forestGroup);

    // Interactive Clickable Registry
    const clickableMeshes = [];

    // 45,000 Sq. Ft. Embassy Club (G+1) + Infinity Pool
    const clubGroup = new THREE.Group();
    const clubMat = new THREE.MeshStandardMaterial({
      color: 0xd9cbb1,
      roughness: 0.4,
      metalness: 0.12
    });
    const clubGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7fd4e6,
      emissive: 0x1d4d57,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.65
    });

    const clubLower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.2, 5.2), clubMat);
    clubLower.position.y = 1.15;
    clubLower.castShadow = true;
    clubLower.receiveShadow = true;
    clubGroup.add(clubLower);

    const clubUpper = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 4.0), clubGlassMat);
    clubUpper.position.set(0.3, 2.25, 0);
    clubUpper.castShadow = true;
    clubGroup.add(clubUpper);

    const clubRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 4.6), new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.6 }));
    clubRoof.position.set(0.3, 2.85, 0);
    clubGroup.add(clubRoof);

    // Infinity Pool beside Clubhouse
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.18, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x33c6e3, emissive: 0x125a6e, roughness: 0.1, metalness: 0.4 })
    );
    pool.position.set(-4.6, 0.62, 0);
    clubGroup.add(pool);

    clubGroup.position.set(-1.8, 0, 1.2);
    const clubMeta = {
      tag: "45,000+ SQ. FT. · G+1 CLUBHOUSE",
      title: "The Embassy Club & Infinity Pool Deck",
      desc: "Central waterfront clubhouse housing Banquet, Business Center, Indoor Squash & Badminton, CrossFit Gym, Kids Club, Retail, and Lake-Edge Infinity Pool.",
      config: "",
      intent: "Request Clubhouse & Amenity Details"
    };
    [clubLower, clubUpper, pool].forEach((m) => {
      m.userData = clubMeta;
      clickableMeshes.push(m);
    });
    scene.add(clubGroup);

    // 6 High-Rise Towers (2B + G + 36 Storeys)
    const towerSpecs = [
      { name: "Tower 1 · Lakefront West", x: -4.2, z: -11.5, h: 17.5, rot: 0.15, views: "Direct 16+ Acre Lake & Sunset Views · 2 BHK & 3 BHK Smart" },
      { name: "Tower 2 · Lakefront Central", x: -4.4, z: -4.2, h: 18.2, rot: 0.08, views: "Panoramic Lake & Infinity Pool Podium Views · 3 BHK Smart & Grand" },
      { name: "Tower 3 · Lakefront South", x: -4.0, z: 9.8, h: 17.8, rot: -0.1, views: "Waterfront & Clubhouse Plaza Views · 3 BHK Grand & 3 BHK + Staff" },
      { name: "Tower 4 · Forest Crest North", x: 6.2, z: -10.8, h: 18.0, rot: -0.12, views: "4.65-Acre Miyawaki Forest & Central Green Views · 2 BHK & 3 BHK" },
      { name: "Tower 5 · Forest Crest Central", x: 7.0, z: -0.5, h: 18.6, rot: 0.0, views: "Dual Aspect Forest Canopy & Podium Views · 3 BHK Grand & + Staff" },
      { name: "Tower 6 · Forest Crest South", x: 6.4, z: 10.2, h: 17.6, rot: 0.12, views: "Miyawaki Woodland & NH-648 Arrival Views · 2 BHK & 3 BHK Smart" }
    ];

    const towerGroups = [];
    const towerBodyMatBase = new THREE.MeshStandardMaterial({
      color: 0xd9d2c5,
      roughness: 0.45,
      metalness: 0.15
    });

    towerSpecs.forEach((t, idx) => {
      const grp = new THREE.Group();
      const bodyMat = towerBodyMatBase.clone();
      const glassBandMat = new THREE.MeshStandardMaterial({
        color: 0x3b6369,
        emissive: 0xffc977,
        emissiveIntensity: 0.24,
        roughness: 0.2,
        metalness: 0.72
      });

      const core = new THREE.Mesh(new THREE.BoxGeometry(3.8, t.h, 3.0), bodyMat);
      core.position.y = t.h / 2 + 0.55;
      core.castShadow = true;
      core.receiveShadow = true;
      grp.add(core);

      // Floor-plate horizontal architectural fins + glowing glazing bands
      const floors = 9;
      for (let f = 1; f <= floors; f++) {
        const y = 1.2 + (f / (floors + 0.4)) * (t.h - 1.4);
        const band = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.95, 3.12), glassBandMat);
        band.position.y = y;
        grp.add(band);
      }

      // Sky Crown Pergola
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(4.1, 0.45, 3.3),
        new THREE.MeshStandardMaterial({ color: 0xd4af63, roughness: 0.35, metalness: 0.65 })
      );
      crown.position.y = t.h + 0.75;
      grp.add(crown);

      grp.position.set(t.x, 0, t.z);
      grp.rotation.y = t.rot;

      const meta = {
        tag: `TOWER 0${idx + 1} · 2B + G + 36 STOREYS`,
        title: t.name,
        desc: `${t.views}. Low-density 4 to 5 apartments per floor with high-speed elevators & double-height lobby.`,
        config: idx % 2 === 0 ? "3B + 2T Smart (1,560* Sq. Ft. | ₹1.81 Cr*)" : "3B + 3T Grand (1,890* Sq. Ft. | ₹2.19 Cr*)",
        intent: `Availability & Floor Stack for ${t.name}`,
        coreMesh: core,
        bodyMat
      };
      core.userData = meta;
      clickableMeshes.push(core);
      towerGroups.push(meta);
      scene.add(grp);
    });

    // Camera Spherical State
    const camState = {
      theta: 0.62,
      phi: 0.94,
      radius: 44,
      targetTheta: 0.62,
      targetPhi: 0.94,
      targetRadius: 44,
      targetLook: new THREE.Vector3(0, 5, 0),
      look: new THREE.Vector3(0, 5, 0),
      autoRotate: !prefersReducedMotion
    };

    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPos = { x: 0, y: 0 };

    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      lastPos = { x: e.clientX, y: e.clientY };
      camState.targetTheta -= dx * 0.0065;
      camState.targetPhi = Math.max(0.32, Math.min(1.42, camState.targetPhi - dy * 0.0055));
    });

    window.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        handleCanvasClick(e);
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        camState.targetRadius = Math.max(20, Math.min(68, camState.targetRadius + e.deltaY * 0.025));
      },
      { passive: false }
    );

    // Raycaster for clicking Towers / Clubhouse
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function handleCanvasClick(e) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        towerGroups.forEach((tg) => tg.bodyMat.emissive.setHex(0x000000));
        if (data.bodyMat) data.bodyMat.emissive.setHex(0x3a2a0c);

        if (inspectorTag) inspectorTag.textContent = data.tag;
        if (inspectorTitle) inspectorTitle.textContent = data.title;
        if (inspectorDesc) inspectorDesc.textContent = data.desc;
        if (inspectorCta) {
          inspectorCta.dataset.intent = data.intent;
          inspectorCta.dataset.config = data.config || "";
        }
      }
    }

    // Camera Presets
    const camPresets = {
      aerial: { theta: 0.62, phi: 0.94, radius: 44, look: [0, 5, 0] },
      lakeside: { theta: -1.35, phi: 1.15, radius: 34, look: [-6, 6, 0] },
      forest: { theta: 1.55, phi: 1.05, radius: 35, look: [6, 5.5, 0] },
      club: { theta: -0.42, phi: 1.18, radius: 22, look: [-2, 2.2, 1.2] }
    };

    stage.querySelectorAll("[data-cam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stage.querySelectorAll("[data-cam]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const p = camPresets[btn.dataset.cam];
        if (!p) return;
        camState.targetTheta = p.theta;
        camState.targetPhi = p.phi;
        camState.targetRadius = p.radius;
        camState.targetLook.set(p.look[0], p.look[1], p.look[2]);
      });
    });

    // Lighting Modes
    const lightModes = {
      golden: { bg: 0x0b1915, sunColor: 0xffcf87, sunInt: 2.1, hemiInt: 0.9, sunPos: [28, 36, 22] },
      day: { bg: 0x162b2c, sunColor: 0xffffff, sunInt: 2.35, hemiInt: 1.25, sunPos: [14, 48, 16] },
      twilight: { bg: 0x050b12, sunColor: 0x6f96d6, sunInt: 0.95, hemiInt: 0.55, sunPos: [-25, 22, -18] }
    };

    stage.querySelectorAll("[data-light]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stage.querySelectorAll("[data-light]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const m = lightModes[btn.dataset.light];
        if (!m) return;
        scene.background.setHex(m.bg);
        scene.fog.color.setHex(m.bg);
        sunLight.color.setHex(m.sunColor);
        sunLight.intensity = m.sunInt;
        sunLight.position.set(m.sunPos[0], m.sunPos[1], m.sunPos[2]);
        hemiLight.intensity = m.hemiInt;
      });
    });

    // Auto-Orbit & Zoom Controls
    const autoBtn = document.getElementById("autoRotateBtn");
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        camState.autoRotate = !camState.autoRotate;
        autoBtn.textContent = `Auto-Orbit: ${camState.autoRotate ? "ON" : "OFF"}`;
        autoBtn.setAttribute("aria-pressed", String(camState.autoRotate));
      });
    }
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");
    if (zoomInBtn) zoomInBtn.addEventListener("click", () => { camState.targetRadius = Math.max(20, camState.targetRadius - 5); });
    if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => { camState.targetRadius = Math.min(68, camState.targetRadius + 5); });

    // Animation Loop
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (camState.autoRotate && !isDragging) {
        camState.targetTheta += 0.0018;
      }

      camState.theta += (camState.targetTheta - camState.theta) * 0.08;
      camState.phi += (camState.targetPhi - camState.phi) * 0.08;
      camState.radius += (camState.targetRadius - camState.radius) * 0.08;
      camState.look.lerp(camState.targetLook, 0.08);

      const sinPhi = Math.sin(camState.phi);
      camera.position.set(
        camState.look.x + camState.radius * sinPhi * Math.sin(camState.theta),
        camState.look.y + camState.radius * Math.cos(camState.phi),
        camState.look.z + camState.radius * sinPhi * Math.cos(camState.theta)
      );
      camera.lookAt(camState.look);

      // Gentle lake water ripple
      const posAttr = lakeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = lakeBaseY[i * 3];
        const bz = lakeBaseY[i * 3 + 2];
        posAttr.setY(i, Math.sin(bx * 0.55 + t * 1.6) * 0.07 + Math.cos(bz * 0.45 + t * 1.2) * 0.06);
      }
      posAttr.needsUpdate = true;
      lakeGeo.computeVertexNormals();

      renderer.render(scene, camera);
    }
    animate();
  })();

  /* =========================================================
     5. INTERACTIVE FLOOR PLAN SCHEMATICS & 3D ISOMETRIC VIEW
     ========================================================= */
  const PLANS = {
    "2b2t": {
      kicker: "TYPOLOGY 01 · 2B + 2T",
      title: "2 BHK Residence — 1,250* Sq. Ft.",
      price: "₹1.47 Cr Onwards* (~₹11,760/sq. ft. base)",
      configValue: "2B + 2T (1,250* Sq. Ft. | ₹1.47 Cr*)",
      desc: "Smartly zoned 2-bedroom plan with zero dead space, private entry foyer, kitchen with dedicated utility yard, and living-dining opening to a wide balcony.",
      zones: [
        "Private Entry Foyer",
        "Living & Dining Deck",
        "Kitchen + Utility",
        "Master Suite + Attached Bath",
        "Bedroom 02 + Common Bath",
        "Wide Sit-Out Balcony"
      ],
      svg: `
        <svg viewBox="0 0 520 360" width="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(212,175,99,0.09)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="520" height="360" rx="14" fill="#091511"/>
          <rect width="520" height="360" rx="14" fill="url(#grid)"/>
          <g stroke="#d4af63" stroke-width="2.2" fill="rgba(46,163,156,0.12)">
            <rect x="65" y="40" width="90" height="55" />
            <rect x="65" y="95" width="90" height="85" />
            <rect x="65" y="180" width="75" height="65" />
            <rect x="155" y="40" width="190" height="175" fill="rgba(212,175,99,0.11)" />
            <rect x="345" y="40" width="100" height="90" fill="rgba(56,168,199,0.18)" />
            <rect x="85" y="245" width="125" height="80" />
            <rect x="210" y="215" width="60" height="110" />
            <rect x="270" y="215" width="175" height="110" fill="rgba(212,175,99,0.14)" />
          </g>
          <g fill="#f1d99a" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" text-anchor="middle">
            <text x="110" y="72">FOYER</text>
            <text x="110" y="142">KITCHEN</text>
            <text x="102" y="217">UTILITY</text>
            <text x="250" y="132">LIVING &amp; DINING</text>
            <text x="395" y="88">BALCONY</text>
            <text x="147" y="289">BEDROOM 02</text>
            <text x="240" y="274">TOILETS</text>
            <text x="357" y="274">MASTER SUITE</text>
          </g>
          <text x="260" y="348" fill="#7b8d85" font-family="Plus Jakarta Sans, sans-serif" font-size="10" text-anchor="middle">INDICATIVE SCHEMATIC · 2B + 2T (1,250* SQ. FT.)</text>
        </svg>`
    },
    "3b2t": {
      kicker: "TYPOLOGY 02 · 3B + 2T SMART",
      title: "3 BHK Smart — 1,560* Sq. Ft.",
      price: "₹1.81 Cr Onwards* (~₹11,600–11,760/sq. ft. base)",
      configValue: "3B + 2T Smart (1,560* Sq. Ft. | ₹1.81 Cr*)",
      desc: "Designed for growing families seeking three full bedrooms with dual balconies—one off the living-dining room and a private deck attached to the master suite.",
      zones: [
        "Master Suite + Private Balcony",
        "Living & Dining + Deck",
        "Bedroom 02 + Bedroom 03",
        "2 Full Bathrooms",
        "Kitchen + Separate Utility",
        "Entry Foyer"
      ],
      svg: `
        <svg viewBox="0 0 520 360" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="520" height="360" rx="14" fill="#091511"/>
          <g stroke="#d4af63" stroke-width="2.2" fill="rgba(46,163,156,0.12)">
            <rect x="45" y="38" width="75" height="90" fill="rgba(56,168,199,0.18)" />
            <rect x="120" y="38" width="175" height="90" fill="rgba(212,175,99,0.14)" />
            <rect x="295" y="38" width="75" height="65" />
            <rect x="370" y="88" width="95" height="80" />
            <rect x="195" y="128" width="175" height="125" fill="rgba(212,175,99,0.11)" />
            <rect x="105" y="155" width="90" height="85" fill="rgba(56,168,199,0.18)" />
            <rect x="120" y="253" width="135" height="75" />
            <rect x="255" y="253" width="125" height="75" />
            <rect x="380" y="195" width="70" height="95" />
          </g>
          <g fill="#f1d99a" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" text-anchor="middle">
            <text x="82" y="87">BALCONY</text>
            <text x="207" y="87">MASTER SUITE</text>
            <text x="332" y="75">TOILET</text>
            <text x="417" y="132">KITCHEN + UTIL</text>
            <text x="282" y="195">LIVING &amp; DINING</text>
            <text x="150" y="201">BALCONY</text>
            <text x="187" y="294">BEDROOM 02</text>
            <text x="317" y="294">BEDROOM 03</text>
            <text x="415" y="246">FOYER/BATH</text>
          </g>
          <text x="260" y="348" fill="#7b8d85" font-family="Plus Jakarta Sans, sans-serif" font-size="10" text-anchor="middle">INDICATIVE SCHEMATIC · 3B + 2T SMART (1,560* SQ. FT.)</text>
        </svg>`
    },
    "3b3t": {
      kicker: "TYPOLOGY 03 · 3B + 3T GRAND",
      title: "3 BHK Grand — 1,890* Sq. Ft.",
      price: "₹2.19 Cr Onwards* (~₹11,590–11,760/sq. ft. base)",
      configValue: "3B + 3T Grand (1,890* Sq. Ft. | ₹2.19 Cr*)",
      desc: "Expansive horizontal frontage with three en-suite bedrooms, wide living-dining deck, dedicated kitchen utility, and dual viewing balconies.",
      zones: [
        "3 En-Suite Bedrooms",
        "Expansive Living & Dining",
        "2 Wide Viewing Balconies",
        "Private Entry Foyer",
        "Kitchen + Utility Courtyard",
        "Cross-Ventilated Orientation"
      ],
      svg: `
        <svg viewBox="0 0 520 360" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="520" height="360" rx="14" fill="#091511"/>
          <g stroke="#d4af63" stroke-width="2.2" fill="rgba(46,163,156,0.12)">
            <rect x="45" y="55" width="120" height="55" />
            <rect x="165" y="55" width="85" height="55" />
            <rect x="250" y="38" width="115" height="72" />
            <rect x="45" y="110" width="110" height="145" fill="rgba(212,175,99,0.14)" />
            <rect x="155" y="110" width="95" height="145" />
            <rect x="250" y="110" width="135" height="145" fill="rgba(212,175,99,0.11)" />
            <rect x="385" y="110" width="95" height="145" />
            <rect x="45" y="255" width="110" height="55" fill="rgba(56,168,199,0.18)" />
            <rect x="240" y="255" width="150" height="60" fill="rgba(56,168,199,0.18)" />
          </g>
          <g fill="#f1d99a" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" text-anchor="middle">
            <text x="105" y="87">MASTER BATH</text>
            <text x="207" y="87">TOILET 02</text>
            <text x="307" y="78">KITCHEN &amp; UTIL</text>
            <text x="100" y="186">MASTER SUITE</text>
            <text x="202" y="186">BEDROOM 03</text>
            <text x="317" y="186">LIVING &amp; DINING</text>
            <text x="432" y="186">BEDROOM 02</text>
            <text x="100" y="286">BALCONY</text>
            <text x="315" y="288">MAIN DECK</text>
          </g>
          <text x="260" y="348" fill="#7b8d85" font-family="Plus Jakarta Sans, sans-serif" font-size="10" text-anchor="middle">INDICATIVE SCHEMATIC · 3B + 3T GRAND (1,890* SQ. FT.)</text>
        </svg>`
    },
    "3b3tsr": {
      kicker: "TYPOLOGY 04 · 3B + 3T + STAFF ROOM",
      title: "3 BHK + Staff Room — 2,140* Sq. Ft.",
      price: "₹2.47 Cr Onwards* (~₹11,540–11,760/sq. ft. base)",
      configValue: "3B + 3T + Staff Room (2,140* Sq. Ft. | ₹2.47 Cr*)",
      desc: "Flagship residence featuring a self-contained staff room with attached washroom adjacent to the service utility, plus three generous en-suite bedrooms and dual sky decks.",
      zones: [
        "Dedicated Staff Room + Bath",
        "3 En-Suite Bedrooms",
        "Grand Living & Dining",
        "Dual Panoramic Decks",
        "Private Entry Foyer & Passage",
        "Kitchen + Service Utility"
      ],
      svg: `
        <svg viewBox="0 0 520 360" width="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="520" height="360" rx="14" fill="#091511"/>
          <g stroke="#d4af63" stroke-width="2.2" fill="rgba(46,163,156,0.12)">
            <rect x="42" y="110" width="95" height="145" />
            <rect x="137" y="110" width="145" height="145" fill="rgba(212,175,99,0.11)" />
            <rect x="180" y="42" width="102" height="68" fill="rgba(212,175,99,0.18)" />
            <rect x="282" y="42" width="98" height="78" />
            <rect x="282" y="120" width="98" height="135" />
            <rect x="380" y="90" width="100" height="165" fill="rgba(212,175,99,0.14)" />
            <rect x="137" y="255" width="145" height="58" fill="rgba(56,168,199,0.18)" />
            <rect x="380" y="255" width="100" height="58" fill="rgba(56,168,199,0.18)" />
          </g>
          <g fill="#f1d99a" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="600" text-anchor="middle">
            <text x="89" y="185">BEDROOM 02</text>
            <text x="209" y="185">LIVING &amp; DINING</text>
            <text x="231" y="80">STAFF + BATH</text>
            <text x="331" y="85">KITCHEN + UTIL</text>
            <text x="331" y="190">BEDROOM 03</text>
            <text x="430" y="176">MASTER SUITE</text>
            <text x="209" y="288">MAIN BALCONY</text>
            <text x="430" y="288">DECK</text>
          </g>
          <text x="260" y="348" fill="#7b8d85" font-family="Plus Jakarta Sans, sans-serif" font-size="10" text-anchor="middle">INDICATIVE SCHEMATIC · 3B + 3T + SR (2,140* SQ. FT.)</text>
        </svg>`
    }
  };

  const fpCard = document.getElementById("fpBlueprintCard");
  const fpStage3D = document.getElementById("fpStage3D");
  const fpKicker = document.getElementById("fpKicker");
  const fpTitle = document.getElementById("fpTitle");
  const fpPrice = document.getElementById("fpPrice");
  const fpDesc = document.getElementById("fpDesc");
  const fpZones = document.getElementById("fpZones");
  const fpLeadBtn = document.getElementById("fpLeadBtn");

  function renderPlan(key) {
    const plan = PLANS[key];
    if (!plan) return;
    if (fpCard) fpCard.innerHTML = plan.svg;
    if (fpKicker) fpKicker.textContent = plan.kicker;
    if (fpTitle) fpTitle.textContent = plan.title;
    if (fpPrice) fpPrice.textContent = plan.price;
    if (fpDesc) fpDesc.textContent = plan.desc;
    if (fpZones) {
      fpZones.innerHTML = plan.zones.map((z) => `<li>${z}</li>`).join("");
    }
    if (fpLeadBtn) {
      fpLeadBtn.dataset.config = plan.configValue;
      fpLeadBtn.dataset.intent = `Floor Plan & Cost Sheet — ${plan.title}`;
    }

    document.querySelectorAll(".fp-tab").forEach((t) => t.classList.toggle("active", t.dataset.plan === key));
    document.querySelectorAll(".config-card").forEach((c) => c.classList.toggle("active", c.dataset.plan === key));
  }

  document.querySelectorAll(".fp-tab").forEach((tab) => {
    tab.addEventListener("click", () => renderPlan(tab.dataset.plan));
  });

  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderPlan(btn.dataset.plan);
      const viewer = document.querySelector(".floorplan-viewer");
      if (viewer) viewer.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (fpStage3D) fpStage3D.classList.toggle("is-iso", btn.dataset.mode === "iso");
    });
  });

  renderPlan("2b2t");

  /* =========================================================
     6. INTERACTIVE EMI ESTIMATOR
     ========================================================= */
  const emiConfig = document.getElementById("emiConfig");
  const emiDown = document.getElementById("emiDown");
  const emiRate = document.getElementById("emiRate");
  const emiTenure = document.getElementById("emiTenure");

  function fmtINR(n) {
    return "₹" + Math.round(n).toLocaleString("en-IN");
  }
  function fmtCrL(n) {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
    return `₹${(n / 100000).toFixed(2)} L`;
  }

  function updateEMI() {
    if (!emiConfig || !emiDown || !emiRate || !emiTenure) return;
    const price = Number(emiConfig.value);
    const downPct = Number(emiDown.value);
    const annualRate = Number(emiRate.value);
    const years = Number(emiTenure.value);

    const downAmt = (price * downPct) / 100;
    const loan = price - downAmt;
    const r = annualRate / 12 / 100;
    const n = years * 12;
    const factor = Math.pow(1 + r, n);
    const emi = (loan * r * factor) / (factor - 1);
    const totalPay = emi * n;
    const interest = totalPay - loan;
    const principalPct = Math.round((loan / totalPay) * 100);

    document.getElementById("emiDownVal").textContent = `${downPct}% (${fmtCrL(downAmt)})`;
    document.getElementById("emiRateVal").textContent = `${annualRate.toFixed(2)}%`;
    document.getElementById("emiTenureVal").textContent = `${years} Years`;
    document.getElementById("emiMonthly").textContent = `${fmtINR(emi)} / mo`;
    document.getElementById("emiPrincipalBar").style.width = `${principalPct}%`;
    document.getElementById("emiPrincipalOut").textContent = fmtCrL(loan);
    document.getElementById("emiInterestOut").textContent = fmtCrL(interest);
    document.getElementById("emiBaseOut").textContent = `${fmtCrL(price)}*`;
    document.getElementById("emiLoanOut").textContent = fmtCrL(loan);
    document.getElementById("emiTotalOut").textContent = fmtCrL(totalPay);

    const emiBtn = document.getElementById("emiLeadBtn");
    if (emiBtn) {
      const selectedText = emiConfig.options[emiConfig.selectedIndex].text;
      emiBtn.dataset.config = selectedText;
      emiBtn.dataset.emi = `Price ${fmtCrL(price)} | Down ${downPct}% | Rate ${annualRate}% | ${years} yrs | EMI ${fmtINR(emi)}/mo`;
    }
  }

  [emiConfig, emiDown, emiRate, emiTenure].forEach((el) => {
    if (el) el.addEventListener("input", updateEMI);
  });
  updateEMI();

  /* =========================================================
     7. AMENITY & LOCATION FILTERS
     ========================================================= */
  const amenityTabs = document.getElementById("amenityTabs");
  if (amenityTabs) {
    amenityTabs.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        amenityTabs.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        document.querySelectorAll("#amenitiesGrid .amenity-card").forEach((card) => {
          card.classList.toggle("is-hidden", cat !== "all" && card.dataset.cat !== cat);
        });
      });
    });
  }

  const locTabs = document.getElementById("locTabs");
  if (locTabs) {
    locTabs.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        locTabs.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.loc;
        document.querySelectorAll("#locList .loc-row").forEach((row) => {
          row.classList.toggle("is-hidden", row.dataset.loc !== cat);
        });
      });
    });
  }

  /* =========================================================
     8. LEAD MODAL MANAGEMENT
     ========================================================= */
  const leadModal = document.getElementById("leadModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalIntentInput = document.getElementById("modalIntentInput");
  const modalSourceInput = document.getElementById("modalSourceInput");
  const modalEmiInput = document.getElementById("modalEmiInput");
  const modConfig = document.getElementById("modConfig");

  function openLeadModal({ intent, config, emi }) {
    if (!leadModal) return;
    if (modalTitle && intent) modalTitle.textContent = intent;
    if (modalIntentInput) modalIntentInput.value = intent || "Priority EOI / Brochure";
    if (modalSourceInput) modalSourceInput.value = `Popup Modal (${intent || "CTA"})`;
    if (modalEmiInput) modalEmiInput.value = emi || "";
    if (modConfig && config) {
      const match = Array.from(modConfig.options).find((o) =>
        config.toLowerCase().includes(o.value.slice(0, 6).toLowerCase())
      );
      if (match) modConfig.value = match.value;
    }
    const statusBox = leadModal.querySelector(".form-status");
    if (statusBox) {
      statusBox.className = "form-status";
      statusBox.innerHTML = "";
    }
    leadModal.classList.add("open");
    leadModal.setAttribute("aria-hidden", "false");
    const firstInput = leadModal.querySelector('input[name="Name"]');
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeLeadModal() {
    if (!leadModal) return;
    leadModal.classList.remove("open");
    leadModal.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".open-lead-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLeadModal({
        intent: btn.dataset.intent || "Priority EOI & Cost Sheet",
        config: btn.dataset.config || "",
        emi: btn.dataset.emi || ""
      });
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeLeadModal);
  if (leadModal) {
    leadModal.addEventListener("click", (e) => {
      if (e.target === leadModal) closeLeadModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && leadModal && leadModal.classList.contains("open")) {
      closeLeadModal();
    }
  });

  /* =========================================================
     9. LEAD SUBMISSION -> foundmyspace@gmail.com
     ========================================================= */
  function buildMailtoHref(payload) {
    const subject = encodeURIComponent(payload._subject || "New Lead — Embassy Millennium Whitefield");
    const lines = Object.entries(payload)
      .filter(([k, v]) => !k.startsWith("_") && String(v).trim() !== "")
      .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`);
    const body = encodeURIComponent(lines.join("\n"));
    return `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
  }

  document.querySelectorAll("form.lead-form").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const btnLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
      const statusBox = form.querySelector(".form-status");
      const origText = btnLabel ? btnLabel.textContent : "Submit";

      const fd = new FormData(form);
      const payload = {};
      fd.forEach((value, key) => {
        if (key !== "_honey") payload[key] = value;
      });
      payload.Project = "Embassy Millennium (Codename Millennium) — Bhodanahosahalli, Whitefield";
      payload.Submitted_At = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
      payload.Page_URL = window.location.href;

      const mailtoLink = buildMailtoHref(payload);

      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "Submitting Lead...";
      if (statusBox) {
        statusBox.className = "form-status info show";
        statusBox.textContent = `Sending your details to ${TARGET_EMAIL}...`;
      }

      // FormSubmit requires an http(s) origin; if opened directly as file://, offer instant mailto fallback
      if (window.location.protocol === "file:") {
        if (statusBox) {
          statusBox.className = "form-status info show";
          statusBox.innerHTML =
            `This page is opened from a local file (<code>file://</code>). Live web-form forwarding works automatically when served over <code>http://</code> or hosted online.<br><br>` +
            `<a href="${mailtoLink}" class="btn btn-gold btn-sm" style="margin-top:4px;">Send Lead via Email App (${TARGET_EMAIL})</a>`;
        }
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = origText;
        return;
      }

      try {
        const res = await fetch(FORMSUBMIT_AJAX, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && (data.success === "true" || data.success === true || res.status === 200)) {
          form.reset();
          if (statusBox) {
            statusBox.className = "form-status success show";
            statusBox.innerHTML =
              `<strong>Thank you!</strong> Your enquiry has been sent to <strong>${TARGET_EMAIL}</strong>. ` +
              `Our advisory desk will reach out with the cost sheet and priority EOI details shortly.`;
          }
        } else {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
      } catch (err) {
        if (statusBox) {
          statusBox.className = "form-status error show";
          statusBox.innerHTML =
            `Could not reach the instant email relay (${err.message || "network error"}). ` +
            `<a href="${mailtoLink}" style="text-decoration:underline;color:#fff;font-weight:600;">Click here to send directly via your email app to ${TARGET_EMAIL}</a>.`;
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = origText;
      }
    });
  });
})();
