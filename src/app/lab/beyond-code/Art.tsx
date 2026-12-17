import { useId } from "react";

const scenes = [
  [
    "#396987",
    "#f8cc87",
    "#122e40",
    "M211 222H394L358 252H248ZM297 92H302V223H297ZM291 107Q267 171 220 201H291ZM307 118Q361 149 373 203Q335 188 307 205ZM300 91L342 99L300 110Z",
  ],
  [
    "#8c5544",
    "#f3c783",
    "#33221f",
    "M0 260V140L284 194V270H316V194L600 140V280H0ZM250 201V142H275V201ZM325 201V142H350V201ZM237 141L262 111L287 141ZM313 141L338 111L363 141Z",
  ],
  [
    "#3b3447",
    "#d28a92",
    "#1b1722",
    "M290 88L293 118Q270 119 271 149C232 152 257 232 291 216Q327 231 340 179Q351 143 306 147L298 147L295 121Q329 125 330 97Q301 95 295 115Z",
  ],
  [
    "#ac5337",
    "#ffd49b",
    "#402739",
    "M227 130Q300 149 373 130L364 145H236ZM237 158H363V167H237ZM258 144H268L261 268H247ZM332 144H342L353 268H339ZM294 142H306V164H294Z",
  ],
  [
    "#54677f",
    "#eddcbd",
    "#1e2433",
    "M294 78H304L305 147H342V156H305L301 270L294 251V156H262V147H294Z",
  ],
  [
    "#803c33",
    "#ebc99b",
    "#221c20",
    "M260 249H340V203L373 194L323 177V158L350 152L311 128V112L300 86L289 112V128L250 152L277 158V177L227 194L260 203ZM278 221H321V230H278Z",
  ],
  [
    "#3e7681",
    "#ebe5a4",
    "#163a32",
    "M270 250V172H240V125H265V100H348V165H300V250ZM190 258V209H246V258ZM340 260V223H376V260Z",
  ],
  [
    "#9a2522",
    "#ffa85a",
    "#291319",
    "M190 265V198H237V152H264V119H276V177H311V222H337V161H351V141H365V195H391V263Z",
  ],
  [
    "#31565e",
    "#ded398",
    "#152c31",
    "M289 269L296 171L226 101L289 148L261 74L300 135L348 64L317 139L393 95L311 177L319 269Z",
  ],
];

export default function Art({ id }: { id: number }) {
  const uid = useId();
  const [sky, glow, ink, motif] = scenes[id];
  return (
    <svg
      className="bc-art"
      aria-hidden="true"
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".68" stopColor={glow} />
        </linearGradient>
      </defs>
      <rect width="600" height="340" fill={`url(#${uid})`} />
      <circle
        cx="300"
        cy="155"
        r={id === 2 ? 85 : 66}
        fill="#fff2cb"
        opacity=".85"
      />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={`M${(i * 139) % 590} ${((i * 23) % 155) + 18}l${20 + ((i * 17) % 95)} -2 -12 3z`}
          fill="white"
          opacity=".25"
        />
      ))}
      <g fill={ink}>
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            opacity={0.17 + n * 0.14}
            d={
              `M0 340 ` +
              Array.from(
                { length: 101 },
                (_, i) =>
                  `L${i * 6} ${Math.round(225 + n * 25 - Math.abs(50 - i) * 1.9 + Math.sin(i * 0.24 + id + n) * 16 + Math.cos(i * 31 + n) * 6)}`,
              ).join(" ") +
              "V340Z"
            }
          />
        ))}
        <path d={motif} fillRule="evenodd" />
        <path d="M0 300L103 258L210 276L268 249L322 246L410 275L600 219V340H0Z" />
        {id === 0 && <rect y="246" width="600" height="94" />}
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${180 + i * 47} ${35 + ((i * 17) % 42)}) scale(${0.5 + (i % 3) * 0.27})`}
            d="M0 0Q6 0 10 5Q14 0 20 1Q14 2 10 8Z"
          />
        ))}
      </g>
      {id === 0 &&
        Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            stroke={glow}
            opacity=".55"
            d={`M${207 + ((i * 49) % 165)} ${250 + i * 3}h${12 + ((i * 7) % 44)}`}
          />
        ))}
    </svg>
  );
}
