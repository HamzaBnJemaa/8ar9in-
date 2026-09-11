"use client";

export function Loader({ size = 260 }: { size?: number }) {
  return (
    <div className="loader-wrap" style={{ width: size, height: size }}>
      <svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid meet" className="loader-svg" aria-hidden>
        <g className="arm">
          <line className="segment" x1="250" y1="250" x2="300" y2="250"></line>
          <circle className="joint" cx="250" cy="250" r="64"></circle>
          <g className="arm1">
            <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
            <circle className="joint" cx="300" cy="250" r="30"></circle>
            <g className="arm2">
              <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
              <circle className="joint" cx="400" cy="250" r="24"></circle>
              <g className="arm3">
                <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                <circle className="joint" cx="490" cy="250" r="16"></circle>
              </g>
            </g>
            <g className="arm1">
              <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
              <circle className="joint" cx="300" cy="250" r="30"></circle>
              <g className="arm2">
                <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                <circle className="joint" cx="400" cy="250" r="8"></circle>
                <g className="arm3">
                  <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                  <circle className="joint" cx="490" cy="250" r="8"></circle>
                </g>
                <g className="arm2">
                  <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                  <circle className="joint" cx="400" cy="250" r="8"></circle>
                  <g className="arm3">
                    <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                    <circle className="joint" cx="490" cy="250" r="8"></circle>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        <g id="mir" className="arm">
          <line className="segment" x1="250" y1="250" x2="300" y2="250"></line>
          <circle className="joint" cx="250" cy="250" r="64"></circle>
          <g className="arm1">
            <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
            <circle className="joint" cx="300" cy="250" r="30"></circle>
            <g className="arm2">
              <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
              <circle className="joint" cx="400" cy="250" r="24"></circle>
              <g className="arm3">
                <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                <circle className="joint" cx="490" cy="250" r="16"></circle>
              </g>
            </g>
            <g className="arm1">
              <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
              <circle className="joint" cx="300" cy="250" r="30"></circle>
              <g className="arm2">
                <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                <circle className="joint" cx="400" cy="250" r="8"></circle>
                <g className="arm3">
                  <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                  <circle className="joint" cx="490" cy="250" r="8"></circle>
                </g>
                <g className="arm2">
                  <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                  <circle className="joint" cx="400" cy="250" r="8"></circle>
                  <g className="arm3">
                    <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                    <circle className="joint" cx="490" cy="250" r="8"></circle>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        <filter id="metaball">
          <feGaussianBlur in="SourceGraphic" stdDeviation="17" result="blur"></feGaussianBlur>
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 100 -7"
            result="fluid"
          ></feColorMatrix>
          <feComposite in="SourceGraphic" in2="fluid" operator="atop"></feComposite>
        </filter>
      </svg>

      <style jsx>{`
        .loader-wrap { display: grid; place-items: center; overflow: visible; }
        .loader-svg { width: 100%; height: 100%; color: var(--accent); display: block; overflow: visible; }

        /* visible segments help the metaball effect; low opacity so it feels soft */
        .segment { stroke: currentColor; stroke-opacity: 0.08; stroke-width: 12; stroke-linecap: round; }
        .joint { fill: currentColor; stroke: rgba(0,0,0,0.06); stroke-width: 3px; }

        /* mirror using scaleX and ensure transform origin applies inside SVG */
        #mir { transform: scaleX(-1); transform-origin: 300px 250px; transform-box: fill-box; }

        /* remove global scaling — use the component's container size to scale the SVG
           and rely on transform-box so rotations happen around the intended pivot */
        .arm { filter: url(#metaball); transform-origin: 300px 250px; transform-box: fill-box; animation: rotate 9s linear infinite; }

        @keyframes rotate {
          0% { transform: rotate(-30deg); }
          50% { transform: rotate(30deg); }
          100% { transform: rotate(-30deg); }
        }

        .arm1 { transform-origin: 320px 250px; transform-box: fill-box; animation: sway 6s ease-in-out infinite; }
        .arm2 { transform-origin: 420px 250px; transform-box: fill-box; animation: sway 4s ease-in-out infinite; }
        .arm3 { transform-origin: 510px 250px; transform-box: fill-box; animation: sway 2.5s ease-in-out infinite; }

        @keyframes sway {
          0% { transform: rotate(-12deg); }
          50% { transform: rotate(12deg); }
          100% { transform: rotate(-12deg); }
        }

        @media (prefers-reduced-motion: reduce) { .arm, .arm1, .arm2, .arm3 { animation: none; } }
      `}</style>
    </div>
  );
}
