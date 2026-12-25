interface TaodingCrackDiagramProps {
  caption?: string;
}

/**
 * Research diagram: the project's D13 ceramic-crack motif is extracted from
 * irregular cracks and reconstructed as a line texture for IP detail. It is a
 * design-research diagram, not a reconstruction of the object surface.
 */
export function TaodingCrackDiagram({ caption = '陶裂 · 从器物肌理到 IP 细节' }: TaodingCrackDiagramProps) {
  return (
    <figure className="form-diagram gui-diagram taoding-diagram taoding-crack-diagram">
      <div className="form-diagram__frame gui-diagram__frame">
        <div className="gui-diagram__stage gui-diagram__stage--crack">
          <svg className="taoding-crack-diagram__stage" viewBox="0 0 640 480" fill="none" aria-hidden="true">
            <g className="taoding-crack-diagram__panel">
              <rect x="38" y="74" width="196" height="318" />
              <g className="taoding-crack-diagram__clay">
                <path d="M 62 150 L 122 100 L 184 152 L 214 230 L 178 312 L 196 378 L 104 356 L 58 282 Z" />
                <path d="M 98 126 L 128 190 L 112 242 L 154 278 L 136 342" />
                <path d="M 166 148 L 154 206 L 184 240 L 170 294" />
                <path d="M 112 188 L 150 164M 118 246 L 176 226M 114 300 L 162 286" opacity=".55" />
              </g>
              <text x="136" y="360">器物陶裂</text>
            </g>
            <g className="taoding-crack-diagram__arrow">
              <path d="M 252 222H 314" />
              <path d="M 307 216L 316 222L 307 228" />
              <text x="286" y="204">提取</text>
            </g>
            <g className="taoding-crack-diagram__panel">
              <rect x="332" y="74" width="270" height="318" />
              <g className="taoding-crack-diagram__pattern">
                <path d="M 362 148 L 408 112 L 448 158 L 432 210 L 470 252 L 448 310 L 400 292 L 366 246 Z" />
                <path d="M 388 134 L 406 186 L 386 222 L 424 260 L 408 300" />
                <path d="M 438 146 L 424 184 L 454 218 L 440 264" />
                <path d="M 474 138 L 510 112 L 552 152 L 540 204 L 566 246 L 532 300 L 492 278 L 468 230 Z" />
                <path d="M 504 124 L 520 176 L 498 212 L 536 252 L 520 292" />
                <path d="M 556 154 L 544 196 L 568 236 L 552 278" opacity=".7" />
              </g>
              <text x="467" y="360">线条提炼 · 纹理重构</text>
            </g>
            <text className="taoding-crack-diagram__caption" x="320" y="442">D13 陶裂 → IP 局部肌理与装饰细节</text>
          </svg>
        </div>
      </div>
      <figcaption>
        <span>{caption}</span>
        <span>研究示意 · 非考古测绘</span>
        <div className="gui-diagram__legend">
          <span><em>1</em> 器表不规则裂纹</span>
          <span><em>2</em> 线条提炼与纹理重构</span>
          <span><em>3</em> 鼎禾头部与服饰细节</span>
        </div>
      </figcaption>
    </figure>
  );
}
