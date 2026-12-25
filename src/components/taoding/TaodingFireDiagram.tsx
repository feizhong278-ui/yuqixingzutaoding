interface TaodingFireDiagramProps {
  src: string;
  caption?: string;
}

/**
 * Original function diagram based on the supplied research note: the three
 * feet leave space for a fire beneath the belly. Not a measured thermal study.
 */
export function TaodingFireDiagram({ src, caption = '三足之间 · 生火加热' }: TaodingFireDiagramProps) {
  return (
    <figure className="form-diagram gui-diagram taoding-diagram taoding-fire-diagram">
      <div className="form-diagram__frame gui-diagram__frame">
        <div className="gui-diagram__stage gui-diagram__stage--fire">
          <img className="gui-diagram__image" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <svg className="gui-diagram__overlay" viewBox="0 0 640 480" fill="none" aria-hidden="true">
            <g className="taoding-fire-diagram__flames">
              <path d="M 310 454 C 286 420 302 394 326 368 C 330 400 354 410 346 444 C 340 466 322 470 310 454 Z" />
              <path d="M 360 452 C 344 430 354 410 370 390 C 376 416 394 422 386 448 C 380 466 368 470 360 452 Z" />
              <path d="M 266 452 C 250 434 260 416 274 398 C 280 422 296 428 288 448 C 282 462 272 466 266 452 Z" />
            </g>
            <g className="taoding-fire-diagram__waves">
              <path d="M 235 300 C 220 272 232 248 250 226" />
              <path d="M 405 304 C 422 272 412 246 392 224" />
              <path d="M 320 292 C 306 264 316 240 330 218" />
            </g>
            <g className="taoding-fire-diagram__legs">
              <path d="M 116 312 C 130 376 136 430 138 468" />
              <path d="M 602 314 C 590 378 588 430 590 468" />
              <path d="M 402 370 C 420 412 426 444 424 468" opacity=".6" />
            </g>
            <g className="gui-diagram__marker">
              <circle cx="320" cy="410" r="16" />
              <text x="320" y="416">1</text>
              <circle cx="155" cy="365" r="16" />
              <text x="155" y="371">2</text>
            </g>
          </svg>
        </div>
      </div>
      <figcaption>
        <span>{caption}</span>
        <span>功能示意 · 非考古测绘</span>
        <div className="gui-diagram__legend">
          <span><em>1</em> 三足间的火焰</span>
          <span><em>2</em> 支撑器身的陶足</span>
        </div>
      </figcaption>
    </figure>
  );
}
