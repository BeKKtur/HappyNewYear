'use client';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type Vars = CSSProperties & Record<`--${string}`, string | number>;
export const vars = (style: Vars) => style;

export function Snow({ intense = false, confined = false }: { intense?: boolean; confined?: boolean }) {
  return <div aria-hidden="true" className={'snow' + (confined ? ' confined' : '')}>{Array.from({length: intense ? 55 : 30}, (_, i) =>
    <i key={i} style={vars({'--x': (i * 37.13) % 100 + '%', '--size': (i % 5 + 1) * .95 + 'px', '--duration': (intense ? 3 : 8) + i % 9 + 's', '--delay': -(i * 1.67 % 13) + 's', '--alpha': .35 + i % 5 * .13})}/>
  )}</div>;
}

export function Sparks({ firework = false, delay = 0, rising = false }: { firework?: boolean; delay?: number; rising?: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return <span className={'sparks' + (firework ? ' fireworks' : '')} aria-hidden="true">{Array.from({length: firework ? 48 : 24}, (_, i) => {
    const angle = i * 2.39996;
    const radius = 65 + i * 23 % 185;
    return <motion.i key={i} initial={{x: 0, y: 0, scale: .3, opacity: 1}} animate={{x: Math.cos(angle) * radius, y: rising ? -65 - Math.abs(Math.sin(angle)) * radius : Math.sin(angle) * radius - (firework ? 20 : 65), scale: [0.3, 1.25, 0], opacity: [1, 1, 0]}} transition={{duration: 1.35 + i % 5 * .15, delay: delay + i % 6 * .045}}>{['✦','·','❄','✧'][i % 4]}</motion.i>;
  })}</span>;
}

export function Present({ opening = false, color = '#8b192d', small = false }: { opening?: boolean; color?: string; small?: boolean }) {
  return <span aria-hidden="true" className={`present ${small ? 'small' : ''} ${opening ? 'opening' : ''}`} style={vars({'--wrapping': color})}>
    <span className="gift-glow"/><span className="gift-body"/>
    <span className="gift-lid"><span className="bow"><i/><i/><b/><em/><em/></span></span>
    {opening && <Sparks delay={small ? 0 : .68} rising={!small}/>}
  </span>;
}

const boxSides = ['front', 'right', 'back', 'left'];

export function OpeningGift({ opening }: { opening: boolean }) {
  return <span className="gift-camera" aria-hidden="true">
    <span className="gift-depth">
      <span className="gift-volume">
        <span className="gift-floor"/>
        {boxSides.map(side => <span key={side} className={`gift-wall gift-wall-${side}`}/>)}
        <span className="gift-cover">
          <span className="gift-cover-top"/>
          {boxSides.map(side => <span key={side} className={`gift-wall gift-wall-${side}`}/>)}
          <span className="gift-cover-bow"><span className="bow"><i/><i/><b/><em/><em/></span></span>
        </span>
      </span>
    </span>
    {opening && <Sparks delay={.65} rising/>}
  </span>;
}

export function Fir({ lit = false, children }: { lit?: boolean; children?: React.ReactNode }) {
  return <div className={'fir' + (lit ? ' lit' : '')}>
    <div className="trunk"/><div className="fir-tier bottom"/><div className="fir-tier middle"/><div className="fir-tier top"/>
    {lit && <><span className="tree-top" aria-hidden="true">✦</span>{Array.from({length: 23}, (_, i) => {
      const y = 19 + i * 3.05;
      return <i className="tree-light" key={i} style={vars({'--left': 50 + Math.sin(i * 2.4) * (y * .41) + '%', '--top': y + '%', '--delay': i % 8 * -.31 + 's'})}/>;
    })}</>}
    {children}
  </div>;
}
