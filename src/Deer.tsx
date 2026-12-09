import { useId } from 'react'

export type DeerProps = {
  x: number
  y: number
  s?: number
  flip?: boolean
  /** head rotation in degrees: + lowers the head (drinking), − raises it (looking up) */
  head?: number
  walking?: boolean
  antlers?: boolean
  aura?: number
  tone?: 'gold' | 'ink'
}

// Local space: origin at the hooves, facing right, ~290 units tall.
export function Deer({ x, y, s = 1, flip = false, head = 0, walking = false, antlers = false, aura = 1, tone = 'gold' }: DeerProps) {
  const id = useId().replace(/:/g, '')
  const gold = tone === 'gold'
  const body = gold ? `url(#db${id})` : '#3a2a1c'
  const far = gold ? '#b48552' : '#2c2015'
  const rim = gold ? 'rgba(255,246,214,.55)' : 'none'
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className={'deer' + (walking ? ' walking' : '')} style={{ pointerEvents: 'none' }}>
      <defs>
        <linearGradient id={`db${id}`} x1="0" y1="-290" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2cf" />
          <stop offset=".45" stopColor="#efc88f" />
          <stop offset="1" stopColor="#c08e5a" />
        </linearGradient>
        <radialGradient id={`da${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd88a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {gold && aura > 0 && <ellipse cx="10" cy="-160" rx="200" ry="190" fill={`url(#da${id})`} opacity={aura} className="deer-aura" />}
      <ellipse cx="0" cy="2" rx="105" ry="9" fill="#000" opacity={gold ? 0.35 : 0} />
      <g className="deer-body">
        {/* legs first: the torso sits on top and hides every leg top */}
        <g className="leg leg-b" style={{ transformOrigin: '24px -135px' }}>
          <path d="M16 -140 L32 -140 C33 -92 32 -52 30 -14 L31 0 L23 0 L23 -14 C22 -52 21 -92 16 -140Z" fill={far} />
        </g>
        <g className="leg leg-a" style={{ transformOrigin: '-48px -140px' }}>
          <path d="M-64 -152 C-70 -126 -64 -100 -56 -84 C-50 -66 -54 -38 -52 -12 L-54 0 L-44 0 L-42 -12 C-40 -34 -36 -60 -34 -76 C-28 -96 -28 -124 -30 -152Z" fill={far} />
        </g>
        <g className="leg leg-a" style={{ transformOrigin: '38px -135px' }}>
          <path d="M30 -140 L46 -140 C47 -92 46 -52 44 -14 L45 0 L37 0 L37 -14 C36 -52 35 -92 30 -140Z" fill={body} stroke={rim} strokeWidth="1.2" />
        </g>
        <g className="leg leg-b" style={{ transformOrigin: '-70px -140px' }}>
          <path d="M-86 -152 C-92 -126 -86 -100 -78 -84 C-72 -66 -76 -38 -74 -12 L-76 0 L-66 0 L-64 -12 C-62 -34 -58 -60 -56 -76 C-50 -96 -50 -124 -52 -152Z" fill={body} stroke={rim} strokeWidth="1.2" />
        </g>
        <g transform="translate(0 -30)">
          {/* torso */}
          <path d="M-96 -128 C-100 -152 -64 -162 -22 -160 C 20 -158 52 -156 64 -134 C 72 -112 54 -92 22 -88 C-20 -84 -62 -86 -82 -98 C-92 -106 -94 -118 -96 -128Z" fill={body} stroke={rim} strokeWidth="1.4" />
          <path d="M-70 -100 C-40 -90 0 -86 34 -92 C 8 -80 -40 -80 -70 -100Z" fill="#fff6dc" opacity=".35" />
          <g className="tail" style={{ transformOrigin: '-92px -134px' }}>
            <path d="M-92 -138 C-106 -144 -114 -154 -112 -164 C-102 -156 -94 -154 -86 -148Z" fill="#fff6dc" />
          </g>
          <g fill="#fffbe8" opacity=".8">
            {[[-70,-142,3.2],[-48,-150,2.6],[-26,-148,3.4],[-4,-152,2.8],[18,-148,3.2],[38,-144,2.4],[-58,-128,2.6],[-34,-130,3.4],[-10,-132,2.6],[14,-128,3],[34,-122,2.4],[-46,-112,2.4],[-20,-110,2.8],[4,-108,2.2]].map(([a,b,r],i)=> <circle key={i} cx={a} cy={b} r={r} />)}
          </g>
          {/* head + neck (rotates from the shoulders) */}
          <g className="deer-head" style={{ transform: `rotate(${head}deg)`, transformOrigin: '46px -148px', transition: 'transform 1.4s cubic-bezier(.4,0,.2,1)' }}>
            <path d="M20 -128 C34 -150 58 -204 70 -238 L102 -228 C98 -198 88 -160 66 -116 C50 -100 34 -104 20 -128Z" fill={body} />
            <path d="M70 -238 C58 -204 36 -168 24 -156" fill="none" stroke={rim} strokeWidth="1.2" />
            <path d="M102 -228 C98 -198 90 -166 72 -128" fill="none" stroke={rim} strokeWidth="1.2" />
            <g className="ear" style={{ transformOrigin: '86px -246px' }}>
              <path d="M90 -250 C 76 -268 62 -276 46 -278 C 52 -264 64 -252 82 -240Z" fill={far} />
            </g>
            <path d="M72 -238 C76 -254 96 -262 112 -256 C124 -252 138 -238 150 -228 C154 -224 152 -217 146 -217 C138 -215 124 -217 114 -215 C100 -213 86 -213 78 -220 C72 -224 70 -232 72 -238Z" fill={body} stroke={rim} strokeWidth="1.2" />
            <g className="ear" style={{ transformOrigin: '98px -254px' }}>
              <path d="M100 -256 C 90 -278 78 -290 62 -294 C 66 -278 78 -262 94 -248Z" fill={body} stroke={rim} strokeWidth="1.2" />
              <path d="M92 -258 C 84 -272 76 -280 68 -284 C 72 -272 80 -262 92 -252Z" fill="#f4b9a0" opacity=".45" />
            </g>
            <circle cx="116" cy="-240" r="3.2" fill="#2a1b12" />
            <circle cx="117" cy="-241" r="1" fill="#fff" />
            <ellipse cx="149" cy="-222" rx="3.6" ry="2.8" fill="#2a1b12" />
            <g className="antlers" style={{ opacity: antlers ? 1 : 0, transform: antlers ? 'scale(1)' : 'scale(.4)', transformOrigin: '96px -256px', transition: 'opacity 2s ease, transform 2.4s cubic-bezier(.2,.8,.2,1)' }}>
              <g stroke="#ffe3a0" strokeWidth="3.2" strokeLinecap="round" fill="none">
                <path d="M98 -258 C 104 -282 112 -304 128 -326" />
                <path d="M106 -284 L 90 -300" />
                <path d="M112 -300 L 132 -304" />
                <path d="M90 -258 C 82 -282 70 -302 54 -322" />
                <path d="M78 -286 L 60 -288" />
                <path d="M68 -304 L 80 -324" />
              </g>
              <g fill="#fffdf2">
                {[[128,-326],[90,-300],[132,-304],[54,-322],[60,-288],[80,-324]].map(([a,b],i)=> <circle key={i} cx={a} cy={b} r="4.6" className="antler-star" style={{ animationDelay: i * 0.35 + 's' }} />)}
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}
