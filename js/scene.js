/* Cây thông hạt vàng + tuyết rơi, vẽ bằng Three.js (bản UMD, chạy được cả khi mở file://) */
(function () {
  "use strict";

  var canvas = document.getElementById("scene");
  if (!canvas || !window.THREE) {
    document.body.classList.add("no-3d");
    return;
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (err) {
    document.body.classList.add("no-3d");
    return;
  }

  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
  camera.position.set(0, 0.35, 10.4);

  var group = new THREE.Group();
  group.position.y = -3.55;
  group.scale.setScalar(0.76);
  scene.add(group);

  /* ── sprite chấm tròn (không cần file ảnh) ── */
  function dotTexture() {
    var size = 64;
    var c = document.createElement("canvas");
    c.width = c.height = size;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.32, "rgba(255,255,255,0.78)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  var dot = dotTexture();

  function starTexture() {
    var size = 128;
    var c = document.createElement("canvas");
    c.width = c.height = size;
    var ctx = c.getContext("2d");
    var cx = size / 2;
    var glow = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    glow.addColorStop(0, "rgba(255,238,200,0.85)");
    glow.addColorStop(0.28, "rgba(255,214,150,0.28)");
    glow.addColorStop(1, "rgba(255,214,150,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.beginPath();
    var spikes = 4;
    var outer = cx * 0.92;
    var inner = cx * 0.16;
    for (var s = 0; s < spikes * 2; s++) {
      var r = s % 2 === 0 ? outer : inner;
      var a = (Math.PI * s) / spikes - Math.PI / 2;
      ctx.lineTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(255,246,225,0.95)";
    ctx.fill();
    return new THREE.CanvasTexture(c);
  }

  /* ── tuyết ── */
  var SNOW = 900;
  var snowPos = new Float32Array(SNOW * 3);
  var snowSpeed = new Float32Array(SNOW);
  var snowSway = new Float32Array(SNOW);
  for (var i = 0; i < SNOW; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 30;
    snowPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
    snowSpeed[i] = 0.5 + Math.random() * 1.5;
    snowSway[i] = Math.random() * Math.PI * 2;
  }
  var snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  var snowMat = new THREE.PointsMaterial({
    size: 0.115,
    map: dot,
    color: 0xe8eefc,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  var snow = new THREE.Points(snowGeo, snowMat);
  scene.add(snow);

  /* ── cây thông bằng hạt sáng ── */
  var TREE = 3200;
  var treePos = new Float32Array(TREE * 3);
  var treeCol = new Float32Array(TREE * 3);
  var warm = new THREE.Color(0xffcf8a);
  var bright = new THREE.Color(0xfff6e6);
  var amber = new THREE.Color(0xd98b3c);
  var tmp = new THREE.Color();

  for (var j = 0; j < TREE; j++) {
    var t = Math.pow(j / TREE, 0.86);
    var radius = (1 - t) * 1.62 * Math.pow(Math.random(), 0.42);
    var angle = Math.random() * Math.PI * 2;
    treePos[j * 3] = Math.cos(angle) * radius;
    treePos[j * 3 + 1] = -2.7 + t * 5.3 + (Math.random() - 0.5) * 0.1;
    treePos[j * 3 + 2] = Math.sin(angle) * radius;
    tmp.copy(warm).lerp(bright, Math.random() * 0.8).lerp(amber, Math.random() * 0.45);
    treeCol[j * 3] = tmp.r;
    treeCol[j * 3 + 1] = tmp.g;
    treeCol[j * 3 + 2] = tmp.b;
  }
  var treeGeo = new THREE.BufferGeometry();
  treeGeo.setAttribute("position", new THREE.BufferAttribute(treePos, 3));
  treeGeo.setAttribute("color", new THREE.BufferAttribute(treeCol, 3));
  var treeMat = new THREE.PointsMaterial({
    size: 0.046,
    map: dot,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  var tree = new THREE.Points(treeGeo, treeMat);
  group.add(tree);

  /* ── bóng trang trí trên cây ── */
  var ORN = 90;
  var ornPos = new Float32Array(ORN * 3);
  var ornCol = new Float32Array(ORN * 3);
  var rose = new THREE.Color(0xf4a48d);
  for (var o = 0; o < ORN; o++) {
    var ot = Math.pow(Math.random(), 0.8);
    var orad = (1 - ot) * 1.60;
    var oang = Math.random() * Math.PI * 2;
    ornPos[o * 3] = Math.cos(oang) * orad;
    ornPos[o * 3 + 1] = -2.7 + ot * 5.2;
    ornPos[o * 3 + 2] = Math.sin(oang) * orad;
    tmp.copy(rose).lerp(bright, Math.random()).lerp(amber, Math.random() * 0.5);
    ornCol[o * 3] = tmp.r;
    ornCol[o * 3 + 1] = tmp.g;
    ornCol[o * 3 + 2] = tmp.b;
  }
  var ornGeo = new THREE.BufferGeometry();
  ornGeo.setAttribute("position", new THREE.BufferAttribute(ornPos, 3));
  ornGeo.setAttribute("color", new THREE.BufferAttribute(ornCol, 3));
  var ornMat = new THREE.PointsMaterial({
    size: 0.14,
    map: dot,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  var ornaments = new THREE.Points(ornGeo, ornMat);
  group.add(ornaments);

  /* ── ngôi sao trên đỉnh ── */
  var starMat = new THREE.SpriteMaterial({
    map: starTexture(),
    color: 0xffe9c0,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  var star = new THREE.Sprite(starMat);
  star.position.set(0, 2.75, 0);
  star.scale.setScalar(1.15);
  group.add(star);

  /* ── vài đốm sáng nền ── */
  var BOKEH = 90;
  var bokehPos = new Float32Array(BOKEH * 3);
  for (var k = 0; k < BOKEH; k++) {
    bokehPos[k * 3] = (Math.random() - 0.5) * 26;
    bokehPos[k * 3 + 1] = (Math.random() - 0.5) * 20;
    bokehPos[k * 3 + 2] = -6 - Math.random() * 8;
  }
  var bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
  var bokehMat = new THREE.PointsMaterial({
    size: 0.34,
    map: dot,
    color: 0xf0c2b4,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  var bokeh = new THREE.Points(bokehGeo, bokehMat);
  scene.add(bokeh);

  /* ── resize ── */
  function resize() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position.z = w / h < 0.85 ? 13.2 : 10.4;
    group.scale.setScalar(w / h < 0.85 ? 0.7 : 0.76);
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  /* ── tương tác: con trỏ + cuộn ── */
  var pointer = { x: 0, y: 0 };
  var target = { x: 0, y: 0 };
  var scrollNorm = 0;

  window.addEventListener("pointermove", function (e) {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("scroll", function () {
    var h = window.innerHeight || 1;
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / h));
  }, { passive: true });

  /* ── vòng vẽ ── */
  var clock = new THREE.Clock();
  var running = true;
  var inView = true;

  function draw(delta) {
    var pos = snowGeo.attributes.position.array;
    for (var i = 0; i < SNOW; i++) {
      pos[i * 3 + 1] -= snowSpeed[i] * delta * 0.55;
      snowSway[i] += delta * 0.6;
      pos[i * 3] += Math.sin(snowSway[i]) * delta * 0.12;
      if (pos[i * 3 + 1] < -12) {
        pos[i * 3 + 1] = 12;
        pos[i * 3] = (Math.random() - 0.5) * 30;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;

    tree.rotation.y += delta * 0.16;
    bokeh.rotation.y -= delta * 0.03;

    pointer.x += (target.x - pointer.x) * Math.min(1, delta * 2.2);
    pointer.y += (target.y - pointer.y) * Math.min(1, delta * 2.2);

    camera.position.x = pointer.x * 0.62;
    camera.position.y = 0.35 - pointer.y * 0.34 - scrollNorm * 1.4;
    camera.lookAt(0, 0.2 - scrollNorm * 0.6, 0);

    var pulse = 1.15 + Math.sin(clock.elapsedTime * 1.7) * 0.18;
    star.scale.setScalar(pulse);
    treeMat.opacity = 0.86 + Math.sin(clock.elapsedTime * 0.9) * 0.08;

    renderer.render(scene, camera);
  }

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!inView || document.hidden) {
      clock.getDelta();
      return;
    }
    draw(Math.min(clock.getDelta(), 0.05));
  }

  var hero = document.querySelector(".hero");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(hero);
  }

  document.addEventListener("visibilitychange", function () {
    running = !document.hidden;
    if (running) {
      clock.getDelta();
      requestAnimationFrame(loop);
    }
  });

  if (reduce) {
    draw(0);
    return;
  }

  requestAnimationFrame(loop);
})();
