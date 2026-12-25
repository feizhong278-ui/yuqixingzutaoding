interface TaodingFormDiagramProps {
  src: string;
  caption?: string;
}

/**
 * An original reading overlay on the supplied artifact photograph. It marks the
 * round belly, the fin-shaped feet and the ceramic crack/repair texture. It is
 * an interpretation diagram, not an archaeological survey drawing.
 */
export function TaodingFormDiagram({ src, caption = '圆腹、三足与鱼鳍形足' }: TaodingFormDiagramProps) {
  return (
    <figure className="form-diagram gui-diagram taoding-diagram taoding-form-diagram">
      <div className="form-diagram__frame gui-diagram__frame">
        <div className="gui-diagram__stage gui-diagram__stage--taoding">
          <img className="gui-diagram__image" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <svg className="gui-diagram__overlay" viewBox="0 0 759 746" fill="none" aria-hidden="true">
            <g className="taoding-diagram__belly">
              <circle cx="380" cy="330" r="168" />
              <path d="M 250 286 C 300 220 430 210 494 278" opacity=".8" />
            </g>
            <g className="taoding-diagram__legs">
              <path d="M 122 516 C 152 642 144 706 148 726" />
              <path d="M 626 516 C 604 630 606 698 612 724" />
              <path d="M 344 676 C 344 700 346 716 348 730" opacity=".55" />
            </g>
            <g className="taoding-diagram__cracks">
              <path d="M 446 242 L 496 298 L 468 340 L 514 392 L 474 436" />
              <path d="M 438 246 L 408 290 L 442 334" opacity=".65" />
              <path d="M 278 412 L 322 446 L 296 490 L 332 522" opacity=".65" />
            </g>
            <g className="gui-diagram__marker">
              <circle cx="380" cy="300" r="17" />
              <text x="380" y="307">1</text>
              <circle cx="135" cy="610" r="17" />
              <text x="135" y="617">2</text>
              <circle cx="565" cy="405" r="17" />
              <text x="565" y="412">3</text>
            </g>
          </svg>
        </div>
      </div>
      <figcaption>
        <span>{caption}</span>
        <span>形态示意 · 非考古测绘</span>
        <div className="gui-diagram__legend">
          <span><em>1</em> 圆腹</span>
          <span><em>2</em> 鱼鳍形足</span>
          <span><em>3</em> 陶裂与修复</span>
        </div>
      </figcaption>
    </figure>
  );
}
