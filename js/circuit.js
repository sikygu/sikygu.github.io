(() => {
  // Each route starts at a terminal. Only selected routes carry a moving signal.
  function draw(parent, name, size, routes, joints) {
    const tracks = routes.map(([x, y, line, color, period, phase]) => {
      const d = `M${x} ${y} ${line}`;
      const signal = period ? `
        <g style="--period:${period}s;--phase:-${phase}s">
          <path class="signal tail" pathLength="400" d="${d}"/>
          <path class="signal halo" pathLength="400" d="${d}"/>
          <path class="signal core" pathLength="400" d="${d}"/>
        </g>` : '';
      return `<g color="var(--${color})">
        <path class="trace" d="${d}"/>
        <circle class="terminal" cx="${x}" cy="${y}" r="3.1"/>
        ${signal}
      </g>`;
    }).join('');
    const pads = joints.map(([x,y]) =>
      `<circle class="joint" cx="${x}" cy="${y}" r="2.1"/>`).join('');
    document.querySelector(parent).insertAdjacentHTML('afterbegin', `
      <div class="circuit circuit-${name}" aria-hidden="true">
        <svg viewBox="0 0 ${size}" preserveAspectRatio="none" fill="none">
          ${tracks}${pads}
        </svg>
      </div>`);
  }

  draw('aside', 'profile', '400 210', [
    [98, 36, 'H60 L34 62 H-8', 'aqua'],
    [142, 85, 'H101 L76 60 H57 L38 79 H-8', 'blue', 6.6, 2.3],
    [120, 108, 'H65 L32 141 H-8', 'blue'],
    [89, 138, 'H70 L47 161 H-8', 'aqua'],
    [135, 50, 'L107 22 V-8', 'violet'],
    [222, 54, 'L254 22 H314 L344 -8', 'blue'],
    [239, 76, 'L277 38 H326 L348 16 H409', 'aqua', 6.8, 4.9],
    [256, 86, 'L286 56 H409', 'blue'],
    [244, 105, 'H296 L329 72 H409', 'blue', 7.5, 1.1],
    [280, 121, 'H313 L338 96 H409', 'violet'],
    [258, 142, 'H326 L349 119 H409', 'aqua', 8.5, 3.4],
    [304, 157, 'H356 L376 137 H409', 'blue']
  ], [[76,60],[57,116],[254,22],[303,38],[370,56],[320,81],[383,119]]);

  draw('aside', 'corner', '225 375', [
    [204, 4, 'V93 L173 124 V198 L233 258', 'blue'],
    [177, 63, 'V94 L155 116 V179', 'aqua'],
    [137, 125, 'V228 L190 281 V385', 'blue', 9.2, 3.7],
    [96, 158, 'L119 181 V239 L172 292 V385', 'aqua'],
    [92, 219, 'V241 L154 303 V385', 'violet'],
    [204, 158, 'V194 L233 223', 'blue'],
    [167, 220, 'L208 261 V385', 'aqua', 7.6, .8],
    [42, 257, 'H74 L131 314 V385', 'blue'],
    [60, 295, 'L111 346 V385', 'blue', 8.6, 6.8]
  ], [[173,152],[137,202],[155,179],[172,308],[208,329],[92,275]]);

  draw('#about', 'header', '770 142', [
    [34, 27, 'H132 L161 56 H302 L345 13 H432 L453 -8', 'blue'],
    [82, 88, 'H234 L249 73 H328 L369 32 H462 L502 -8', 'aqua', 10.5, 2.1],
    [187, 29, 'H285 L322 -8', 'violet'],
    [256, 103, 'H347 L399 51 H508 L543 16 H778', 'blue', 10.8, 5.3],
    [405, 75, 'H505 L545 35 H657 L700 -8', 'aqua'],
    [466, 95, 'H530 L569 56 H682 L702 36 H778', 'blue', 8.3, 1.8],
    [581, 76, 'H705 L726 55 H778', 'violet'],
    [549, 111, 'L567 93 H719 L738 74 H778', 'aqua', 9.2, 7.5]
  ], [[176,56],[318,73],[369,32],[413,51],[515,65],[579,16],[634,56],[708,73]]);

  const button = document.querySelector('.motion-control');
  let paused = false;
  function updateMotion() {
    document.body.classList.toggle('motion-paused', paused || document.hidden);
    button.title = paused ? 'Play background animation' : 'Pause background animation';
    button.setAttribute('aria-label', button.title);
  }
  button.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
  });
  document.addEventListener('visibilitychange', updateMotion);
  updateMotion();
  button.hidden = false;
})();
