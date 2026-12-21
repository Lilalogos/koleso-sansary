import Diorama from "./diorama.js";

const THEME = {
  base: "print",
  accent: "#c6a15a",
  bg: "transparent",
  halo: 0.18,
  palette: {
    ground: "#f3ead6",
    base: "#e4d3b0",
    paper: "#f7f1e4",
    cloud: "#efe4cc",
    ink: "#1c1712",
    wood: "#8a6232",
    terracotta: "#9e2b24",
    teal: "#1f6f68",
    mustard: "#c4842e",
    cobalt: "#34508f",
    leaf: "#3d7a4a",
    leafDark: "#2a5534",
    leafLight: "#6a9a62",
    flame: "#9e2b24",
    lampGlow: "#e4c57a",
    skin: "#e7d7b0",
  },
};

function liftHot(ctx) {
  const parts = ctx.parts;
  parts.hot.forEach(function (group) {
    const spring = parts.lift[group.id] || (parts.lift[group.id] = ctx.D.spring(120, 18));
    spring.t = ctx.hover === group || ctx.active === group ? 0.28 : 0;
    spring.step(ctx.dt);
    group.position.y = spring.x;
  });
}

function base(D, pal, ground) {
  D.slab(10, 8, ground || pal.ground, 0, 0, 0, null, { h: 0.55, r: 1.05, side: pal.base });
}

function house(D, pal, x, z, parent) {
  const group = D.group(x, 0, z, parent);
  D.box(2.2, 1.5, 1.8, pal.paper, 0, 0.75, 0, group);
  D.wedge(2.5, 0.7, 2.05, pal.terracotta, 0, 1.85, 0, group);
  D.box(0.42, 0.7, 0.06, pal.wood, 0, 0.35, 0.93, group, { shadow: false, on: group });
  D.box(0.38, 0.32, 0.05, pal.sky, -0.62, 0.95, 0.93, group, { shadow: false });
  D.box(0.38, 0.32, 0.05, pal.sky, 0.62, 0.95, 0.93, group, { shadow: false });
  return group;
}

if (!Diorama.figures.some(function (figure) { return figure.name === "realm-human"; })) {
  Diorama.figure({
    name: "realm-human",
    size: "card",
    theme: THEME,
    title: "Люди",
    means: "Человек идёт по дороге к дому. Дым поднимается, фонарь отвечает на нажатие.",
    hint: "Наведите на дом или нажмите фонарь.",
    camera: { az: 38, el: 35.264, pad: 1.08 },
    still: 4,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal);
      D.box(7.2, 0.04, 1.3, pal.sand, 0.2, 0.04, 1.5, null, { shadow: false });
      const home = house(D, pal, -1.6, -1.3);
      home.name = "дом";
      D.props.tree(3.2, -2.1, null, { r: 0.72, kind: "round", yaw: 0.4 });
      D.props.tree(-3.4, 1.8, null, { r: 0.58, kind: "tall" });
      const lamp = D.props.lamp(2.4, 1.6, null, { h: 2.4 });
      lamp.name = "фонарь";
      const walker = D.props.person(0, 0, null, { shirt: pal.teal, hat: false });
      const walk = D.path([[-3.2, 1.5], [2.6, 1.5]]);
      const smoke = [0, 1, 2].map(function (k) {
        const ball = D.ball(0.08, pal.cloud, -1.2, 2.3, -1.3);
        ball.castShadow = false;
        return ball;
      });
      return { hot: [home, lamp], home: home, lamp: lamp, walker: walker, walk: walk, smoke: smoke, lift: {} };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      const span = p.walk.length;
      const cycle = D.phase(ctx.t, 12) * 12;
      let dist = 0;
      let back = false;
      if (cycle < 5) dist = D.inOut(cycle / 5) * span;
      else if (cycle < 6.2) dist = span;
      else if (cycle < 11.2) {
        dist = (1 - D.inOut((cycle - 6.2) / 5)) * span;
        back = true;
      }
      D.place(p.walker, p.walk, dist);
      if (back) p.walker.rotation.y += Math.PI;
      p.walker.position.y = cycle < 5 || (cycle >= 6.2 && cycle < 11.2) ? 0.05 * Math.abs(D.wave(ctx.t, 0.5)) : 0;
      p.smoke.forEach(function (ball, index) {
        const u = D.phase(ctx.t, 2.2, index * 0.28);
        ball.position.y = 2.3 + u * 0.8;
        ball.scale.setScalar((0.5 + u) * (1 - u) * 1.5);
      });
      const lit = ctx.active === p.lamp || ctx.hover === p.lamp;
      ctx.read = lit ? "фонарь · горит" : cycle < 6.2 ? "путник · к дому" : "путник · обратно";
      liftHot(ctx);
    },
  });

  Diorama.figure({
    name: "realm-hell",
    size: "card",
    theme: THEME,
    title: "Ад",
    means: "Яма с углями. Жар поднимается, у края стоит фигура. Нажатие раздувает угли.",
    hint: "Нажмите яму, чтобы жар поднялся.",
    camera: { az: 40, el: 35.264, pad: 1.08 },
    still: 3,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal, pal.terracotta);
      D.box(4.6, 0.18, 3.4, pal.ink, 0.2, 0.08, 0.2, null, { shadow: false });
      const pit = D.group(0.2, 0, 0.2);
      const coals = [];
      for (let i = 0; i < 7; i++) {
        const coal = D.box(0.55, 0.22, 0.42, i % 2 ? pal.flame : pal.mustard, -1.5 + (i % 4) * 0.9, 0.28, -0.8 + Math.floor(i / 4) * 1.1, pit);
        coals.push(coal);
      }
      pit.name = "яма";
      const watcher = D.props.person(-3.1, 2.2, null, { shirt: pal.ink, hat: false, yaw: 0.6 });
      D.props.rock(3.3, -2.2, null, { r: 0.45, h: 0.4 });
      D.props.rock(3.6, 1.8, null, { r: 0.32, h: 0.28, yaw: 1 });
      const heat = [0, 1, 2].map(function () {
        const ball = D.ball(0.12, pal.flame, 0.2, 0.6, 0.2);
        ball.castShadow = false;
        return ball;
      });
      return { hot: [pit], pit: pit, coals: coals, heat: heat, watcher: watcher, lift: {}, flare: 0 };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      if (ctx.pressed === p.pit && ctx.pressedAt !== p.lastPress) {
        p.lastPress = ctx.pressedAt;
        p.flare = ctx.t;
      }
      const burst = p.flare ? Math.max(0, 1 - (ctx.t - p.flare) / 1.4) : 0;
      p.coals.forEach(function (coal, index) {
        coal.position.y = 0.28 + 0.04 * D.wave(ctx.t, 1.4, index * 0.2) + burst * 0.08;
      });
      p.heat.forEach(function (ball, index) {
        const u = D.phase(ctx.t, 1.6, index * 0.3);
        ball.position.x = 0.2 + 0.35 * D.wave(ctx.t, 2.1, index * 0.4);
        ball.position.y = 0.55 + u * (0.9 + burst);
        ball.scale.setScalar((0.4 + u) * (1 - u) * (1.4 + burst));
      });
      p.watcher.position.y = 0.03 * Math.abs(D.wave(ctx.t, 2.8));
      ctx.read = burst > 0.2 ? "яма · жар поднялся" : "яма · угли тлеют";
      liftHot(ctx);
    },
  });

  Diorama.figure({
    name: "realm-ghost",
    size: "card",
    theme: THEME,
    title: "Духи",
    means: "Под редкой тенью стоит голодный дух. Плод появляется и снова пропадает.",
    hint: "Наведите на дерево или нажмите чашу.",
    camera: { az: 36, el: 35.264, pad: 1.08 },
    still: 5,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal, pal.sand);
      const tree = D.group(0.4, 0, -1.2);
      D.cyl(0.12, 0.16, 2.2, pal.wood, 0, 1.1, 0, tree, 8);
      D.ball(0.55, pal.leafDark, 0.1, 2.35, 0, tree);
      D.ball(0.38, pal.leaf, -0.35, 2.15, 0.15, tree);
      tree.name = "дерево";
      const fruit = D.ball(0.12, pal.accent, 0.15, 2.05, 0.2, tree);
      const ghost = D.props.person(-1.6, 1.3, null, { shirt: pal.teal, hat: false, yaw: 0.8 });
      ghost.scale.set(0.85, 1.15, 0.85);
      const bowl = D.group(0.6, 0, 1.8);
      D.cyl(0.28, 0.22, 0.16, pal.paper, 0, 0.1, 0, bowl, 12);
      D.cyl(0.18, 0.18, 0.04, pal.ink, 0, 0.16, 0, bowl, 12);
      bowl.name = "чаша";
      D.props.rock(-3.2, -2, null, { r: 0.4, h: 0.3 });
      D.props.bush(3.2, 1.6, null, { r: 0.35 });
      return { hot: [tree, bowl], tree: tree, fruit: fruit, ghost: ghost, bowl: bowl, lift: {} };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      const show = D.pulse(ctx.t, 7, 0.28);
      p.fruit.visible = show > 0.15;
      p.fruit.scale.setScalar(0.4 + show);
      p.ghost.position.y = 0.04 * Math.abs(D.wave(ctx.t, 1.8));
      p.tree.rotation.z = 0.04 * D.wave(ctx.t, 3.4);
      ctx.read = show > 0.15 ? "плод · на миг" : "чаша · пуста";
      liftHot(ctx);
    },
  });

  Diorama.figure({
    name: "realm-animal",
    size: "card",
    theme: THEME,
    title: "Звери",
    means: "На выгоне ходят два зверя. Один останавливается у ограды.",
    hint: "Наведите на зверя или нажмите ограду.",
    camera: { az: 40, el: 35.264, pad: 1.08 },
    still: 4,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal, pal.leafLight);
      function beast(shirt) {
        const group = D.group(0, 0, 0);
        D.box(1.15, 0.55, 0.55, shirt, 0, 0.48, 0, group);
        D.box(0.38, 0.32, 0.32, shirt, 0.62, 0.62, 0, group);
        D.box(0.12, 0.28, 0.1, pal.ink, -0.35, 0.16, 0.16, group);
        D.box(0.12, 0.28, 0.1, pal.ink, 0.28, 0.16, 0.16, group);
        D.box(0.12, 0.28, 0.1, pal.ink, -0.35, 0.16, -0.16, group);
        D.box(0.12, 0.28, 0.1, pal.ink, 0.28, 0.16, -0.16, group);
        return group;
      }
      const first = beast(pal.mustard);
      first.name = "зверь";
      const second = beast(pal.wood);
      const fence = D.group(0, 0, -2.4);
      for (let i = -3; i <= 3; i++) D.box(0.1, 0.9, 0.1, pal.wood, i * 0.9, 0.45, 0, fence);
      D.box(6.2, 0.08, 0.08, pal.wood, 0, 0.7, 0, fence);
      fence.name = "ограда";
      D.props.tree(-3.4, 2.1, null, { r: 0.6, kind: "pine" });
      D.props.bush(3.3, 1.8, null, { r: 0.4 });
      const path = D.path([[-2.8, 0.4], [2.4, 0.4], [2.4, 1.6], [-2.8, 1.6]], true, 0.6);
      return { hot: [first, fence], first: first, second: second, fence: fence, path: path, lift: {} };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      const cycle = D.phase(ctx.t, 14) * 14;
      const length = p.path.length;
      let dist = 0;
      if (cycle < 6) dist = D.inOut(cycle / 6) * length * 0.45;
      else if (cycle < 8) dist = length * 0.45;
      else dist = length * 0.45 + D.inOut((cycle - 8) / 6) * length * 0.55;
      D.place(p.first, p.path, dist);
      p.first.position.y = cycle < 6 || cycle >= 8 ? 0.04 * Math.abs(D.wave(ctx.t, 0.45)) : 0;
      p.second.position.x = 1.6 + 0.15 * D.wave(ctx.t, 3.2);
      p.second.position.z = -0.6;
      ctx.read = cycle >= 6 && cycle < 8 ? "зверь · у ограды" : "зверь · идёт";
      liftHot(ctx);
    },
  });

  Diorama.figure({
    name: "realm-asura",
    size: "card",
    theme: THEME,
    title: "Асуры",
    means: "Двое стоят друг против друга. Знамя качается, нажатие поднимает его выше.",
    hint: "Нажмите знамя.",
    camera: { az: 42, el: 35.264, pad: 1.08 },
    still: 3,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal, pal.cobalt);
      D.box(6.4, 0.06, 2.2, pal.slate, 0, 0.05, 0.2, null, { shadow: false });
      const left = D.props.person(-1.7, 0.3, null, { shirt: pal.terracotta, hat: pal.ink, yaw: 0.2 });
      const right = D.props.person(1.7, 0.3, null, { shirt: pal.mustard, hat: pal.ink, yaw: Math.PI });
      const banner = D.props.flag(0, -2.1, null, { h: 2.8, color: pal.accent });
      banner.group.name = "знамя";
      D.props.rock(-3.3, 2, null, { r: 0.38, h: 0.32 });
      D.props.rock(3.4, -1.8, null, { r: 0.3, h: 0.26, yaw: 0.7 });
      return { hot: [banner.group], left: left, right: right, banner: banner, lift: {} };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      const raised = ctx.active === p.banner.group ? 0.35 : 0;
      p.banner.cloth.rotation.y = 0.28 * D.wave(ctx.t, 2.2) + 0.1 * D.wave(ctx.t, 0.8);
      p.banner.group.position.y = raised;
      p.left.position.y = 0.03 * Math.abs(D.wave(ctx.t, 1.6));
      p.right.position.y = 0.03 * Math.abs(D.wave(ctx.t, 1.6, 0.4));
      ctx.read = raised ? "знамя · поднято" : "знамя · качается";
      liftHot(ctx);
    },
  });

  Diorama.figure({
    name: "realm-god",
    size: "card",
    theme: THEME,
    title: "Боги",
    means: "Дворец на возвышении. Лампы горят, нажатие зажигает верхний свет.",
    hint: "Нажмите дворец.",
    camera: { az: 36, el: 35.264, pad: 1.08 },
    still: 4,
    build: function (o) {
      const D = o.D;
      const pal = o.pal;
      base(D, pal);
      D.box(5.2, 0.35, 3.6, pal.paper, 0, 0.2, -0.4, null);
      const palace = D.group(0, 0.35, -0.4);
      D.box(3.4, 1.8, 2.4, pal.paper, 0, 0.9, 0, palace);
      D.box(3.7, 0.22, 2.7, pal.accent, 0, 1.9, 0, palace);
      D.box(2.2, 1.1, 1.6, pal.cloud, 0, 2.5, 0, palace);
      D.wedge(2.5, 0.55, 1.85, pal.mustard, 0, 3.3, 0, palace);
      D.box(0.4, 0.7, 0.06, pal.wood, 0, 0.35, 1.23, palace, { shadow: false });
      [[-1.1, 1.15], [1.1, 1.15], [-0.55, 2.45], [0.55, 2.45]].forEach(function (pair) {
        D.box(0.32, 0.38, 0.05, pal.sky, pair[0], pair[1], 1.23, palace, { shadow: false });
      });
      palace.name = "дворец";
      const lamp = D.props.lamp(-3.1, 1.8, null, { h: 2.2 });
      D.props.lamp(3.1, 1.8, null, { h: 2.2 });
      D.props.tree(-3.4, -2.2, null, { r: 0.55, kind: "tall" });
      D.props.bush(3.3, -2, null, { r: 0.36 });
      const glow = D.ball(0.16, pal.lampGlow, 0, 3.55, -0.4);
      glow.castShadow = false;
      return { hot: [palace], palace: palace, lamp: lamp, glow: glow, lift: {} };
    },
    tick: function (ctx) {
      const D = ctx.D;
      const p = ctx.parts;
      const lit = ctx.active === p.palace || ctx.hover === p.palace;
      p.glow.scale.setScalar(lit ? 1.3 + 0.15 * D.wave(ctx.t, 1.4) : 0.7 + 0.1 * D.wave(ctx.t, 2.2));
      p.glow.visible = true;
      ctx.read = lit ? "дворец · свет открыт" : "дворец · лампы горят";
      liftHot(ctx);
    },
  });
}
