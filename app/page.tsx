'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { config, readLocal, saveLocal } from './config';
import { Fir, OpeningGift, Present, Snow, Sparks } from './decoration';
import { Games } from './games';

function Countdown() {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    const target = new Date(config.year, 0, 1).getTime();
    const tick = () => setSeconds(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const units = [[86400, 'дней'], [3600, 'часов'], [60, 'минут'], [1, 'секунд']] as const;
  return seconds === 0 ? <div className="arrival"><Sparks firework/><p>{config.newYear}</p></div> : <div className="countdown" aria-label={`До Нового ${config.year} года`}>
    {units.map(([unit, label], i) => <div key={label}><strong>{seconds === null ? '–' : String(Math.floor(seconds / unit) % [Infinity, 24, 60, 60][i]).padStart(2,'0')}</strong><span>{label}</span></div>)}
  </div>;
}

function Globe() {
  const [shake, setShake] = useState(0);
  const [active, setActive] = useState(false);
  const pointer = useRef<{x: number; y: number} | null>(null);
  function activate() { setActive(true); setShake(value => value + 1); }
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setActive(false), 5200);
    return () => clearTimeout(timer);
  }, [active, shake]);
  return <button className="globe-button" aria-label="Встряхнуть снежный шар" onClick={activate}
    onPointerDown={e => {pointer.current = {x: e.clientX, y:e.clientY}; e.currentTarget.setPointerCapture(e.pointerId);}}
    onPointerMove={e => {if (pointer.current && Math.hypot(e.clientX - pointer.current.x, e.clientY - pointer.current.y) > 16) { pointer.current = null; activate(); }}}
    onPointerUp={() => {pointer.current = null;}} onPointerCancel={() => {pointer.current = null;}}>
    <span key={shake} className={active ? 'globe-model shake' : 'globe-model'}>
      <span className={'glass-ball' + (active ? ' awake' : '')}>
        <span className="globe-moon"/><span className="globe-fir a"/><span className="globe-fir b"/>
        <span className="cabin"><b/><i/></span><span className="drift"/>
        <Snow intense={active} confined/>
      </span>
      <span className="globe-base">❧ &nbsp; ✦ &nbsp; ❧</span>
    </span>
  </button>;
}

function Finale({ onClose }: { onClose: () => void }) {
  const reduced = useReducedMotion();
  const [line, setLine] = useState(reduced ? config.finale.length - 1 : 0);
  const [burst, setBurst] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    if (line >= config.finale.length - 1) return;
    const timer = setTimeout(() => setLine(line + 1), 2800);
    return () => clearTimeout(timer);
  }, [line]);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setBurst(value => value + 1), 2150);
    return () => clearInterval(timer);
  }, [reduced]);
  return <dialog ref={dialog} className="finale" aria-label="Финальное поздравление" onCancel={e => {e.preventDefault(); onClose();}}>
    <button className="round close" onClick={onClose} aria-label="Закрыть поздравление" autoFocus>×</button>
    <Snow intense/><div className={'salute salute-' + burst % 3}><Sparks key={burst} firework/></div>
    <AnimatePresence mode="wait"><motion.p key={line} aria-live="polite" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration: reduced ? 0 : .45}}>{config.finale[line]}</motion.p></AnimatePresence>
  </dialog>;
}

function Cracker({ onPop }: { onPop: () => void }) {
  const [pop, setPop] = useState<{ count: number; start: number } | null>(null);
  const reduced = useReducedMotion();
  const fortunes = config.crackerFortunes;
  const fortune = pop && fortunes[(pop.start + pop.count - 1) % fortunes.length];
  return <section className="chapter cracker-section">
    <div className="section-knot" aria-hidden="true">❧　✦　❧</div>
    <h2>Новогодняя хлопушка</h2>
    <button className="cracker-button" onClick={() => {
      const start = pop?.start ?? Math.floor(Math.random() * fortunes.length);
      setPop({count:(pop?.count ?? 0) + 1, start});
      onPop();
    }} aria-label={pop ? 'Хлопнуть ещё раз' : 'Хлопнуть и узнать предсказание'}>
      <span className="cracker-stage" aria-hidden="true">
        <span key={pop?.count ?? 0} className={'cracker-prop' + (pop ? ' popped' : '')}><i/><b>✦</b><i/></span>
        {pop && <Sparks key={'burst-' + pop.count} rising/>}
      </span>
      <span className="gold-button">{pop ? 'Хлопнуть ещё раз' : 'Узнать предсказание'}</span>
    </button>
    <div className="cracker-message" role="status">
      {fortune && <motion.p key={pop.count} initial={reduced ? false : {opacity:0,y:6}} animate={{opacity:1,y:0}}>{fortune}</motion.p>}
    </div>
  </section>;
}

function Letter({ onOpen, star }: { onOpen: () => void; star: React.ReactNode }) {
  const [opening, setOpening] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(() => {
      const reader = dialog.current;
      if (!reader) return;
      reader.showModal();
      reader.querySelector('h3')?.focus({preventScroll:true});
      reader.scrollTop = 0;
    }, reduced ? 0 : 800);
    return () => clearTimeout(timer);
  }, [opening, reduced]);

  function fold() {
    dialog.current?.close();
    setOpening(false);
  }

  return <section id="letter" className="chapter letter-section">
    <div className="section-knot" aria-hidden="true">❧　✦　❧</div>
    <h2>Письмо для тебя</h2>
    <div className={'letter-wrap' + (opening ? ' opened' : '')}>
      <button className="envelope" type="button" onClick={() => {
        if (!opening) { setOpening(true); onOpen(); }
      }} aria-haspopup="dialog" aria-label="Распечатать письмо">
        <span className="envelope-open-flap" aria-hidden="true"/>
        <span className="envelope-paper" aria-hidden="true"><i>❄</i></span>
        <span className="envelope-pocket" aria-hidden="true"/>
        <span className="envelope-lip" aria-hidden="true"/>
        <span className="seal" aria-hidden="true">❄</span>
      </button>
    </div>
    <dialog id="personal-letter" className="letter-dialog" ref={dialog} aria-labelledby="personal-letter-title" onCancel={event => {event.preventDefault(); fold();}}>
      <article className="letter-paper">
        <span aria-hidden="true">❄</span>
        <h3 id="personal-letter-title" tabIndex={-1}>{config.salutation}, {config.recipient}!</h3>
        {config.letter.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <button className="letter-fold" onClick={fold}>Сложить письмо</button>
      </article>
    </dialog>
    {star}
  </section>;
}

function WinterVillage() {
  const [lights, setLights] = useState(false);
  return <section className={'chapter village' + (lights ? ' illuminated' : '')} aria-labelledby="village-title">
    <div className="village-view" aria-hidden="true">
      <div className="village-landscape"><div className="village-warmth"/></div>
      <Snow confined intense={lights}/>
    </div>
    <div className="village-copy">
      <h2 id="village-title">Зимний вечер</h2>
      <button className="gold-button" type="button" onClick={() => setLights(!lights)}>
        {lights ? 'Погасить огни' : 'Зажечь огни в деревне'}
      </button>
    </div>
  </section>;
}

export default function Home() {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'inside'>('sealed');
  const [music, setMusic] = useState(false);
  const [wish, setWish] = useState(0);
  const [stars, setStars] = useState<number[]>([]);
  const [secret, setSecret] = useState<number | null>(null);
  const [finale, setFinale] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const audioGraph = useRef<{context: AudioContext; gain: GainNode} | null>(null);
  const audioGeneration = useRef(0);
  const secretDialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {setStars(readLocal('stars', []));}, []);

  const sound = useCallback((kind: 'open' | 'star' | 'win') => {
    const context = audioGraph.current?.context;
    if (!context || audio.current?.paused) return;
    const notes = kind === 'open' ? [523,659,784] : kind === 'star' ? [784,1047,1319] : [523,659,784,1047];
    notes.forEach((note, index) => {
      const start = context.currentTime + index * .07;
      const oscillator = context.createOscillator(), volume = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = note;
      volume.gain.setValueAtTime(.0001, start); volume.gain.exponentialRampToValueAtTime(.055, start + .015);
      volume.gain.exponentialRampToValueAtTime(.0001, start + .25);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start(start); oscillator.stop(start + .26);
    });
  }, []);

  function play() {
    const element = audio.current;
    if (!element) return;
    const generation = ++audioGeneration.current;
    try {
      if (!audioGraph.current && window.AudioContext) {
        const context = new AudioContext(), gain = context.createGain();
        context.createMediaElementSource(element).connect(gain).connect(context.destination);
        audioGraph.current = {context, gain};
      }
      const graph = audioGraph.current;
      if (graph) {
        void graph.context.resume().catch(() => {});
        const now = graph.context.currentTime;
        graph.gain.gain.cancelScheduledValues(now);
        graph.gain.gain.setValueAtTime(0, now);
        graph.gain.gain.linearRampToValueAtTime(config.volume, now + 1.8);
      } else element.volume = config.volume;
    } catch { element.volume = config.volume; }
    void element.play().then(() => { if (generation === audioGeneration.current) setMusic(true); }).catch(() => { if (generation === audioGeneration.current) setMusic(false); });
  }

  function toggleMusic() {
    if (audio.current && !audio.current.paused) { ++audioGeneration.current; audio.current.pause(); setMusic(false); }
    else play();
  }

  useEffect(() => {
    if (stage !== 'opening') return;
    const timer = setTimeout(() => setStage('inside'), reduced ? 150 : 2500);
    return () => clearTimeout(timer);
  }, [stage, reduced]);
  useEffect(() => {
    if (stage !== 'inside') return;
    heading.current?.focus({preventScroll:true});
    const timer = setInterval(() => setWish(value => (value + 1) % config.wishes.length), config.wishInterval);
    return () => clearInterval(timer);
  }, [stage]);
  useEffect(() => {
    if (secret !== null) secretDialog.current?.showModal();
  }, [secret]);

  function find(index: number) {
    const next = stars.includes(index) ? stars : [...stars, index];
    if (next !== stars) { setStars(next); saveLocal('stars', next); sound('star'); }
    setSecret(index);
  }
  const secretStar = (index: number) => <button className={'secret-star' + (stars.includes(index) ? ' found' : '')} onClick={() => find(index)} aria-label={stars.includes(index) ? `Посмотреть пожелание звезды ${index + 1}` : 'Маленькая золотая звёздочка'}>✦</button>;

  return <>
    <audio ref={audio} src={config.audio} loop preload="none"/>
    <div className="backdrop" aria-hidden="true"/>
    <Snow/>
    <header className="masthead">
      <span className="wordmark"><span aria-hidden="true">✧</span> Christmas Miracle</span>
      {stage === 'inside' && <>
        <span className="masthead-garland" aria-hidden="true">{Array.from({length:16}, (_, i) => <i key={i}/>)}</span>
        <button className="star-count" onClick={() => stars.length === 5 && setSecret(5)} disabled={stars.length < 5} aria-label={stars.length === 5 ? 'Открыть подарок за пять звёзд' : `Найдено звёзд ${stars.length} из пяти`}>✦ <span>{stars.length} / 5</span></button>
        <button className="round music-toggle" onClick={toggleMusic} aria-pressed={music} aria-label={music ? 'Выключить музыку' : 'Включить музыку'}><span aria-hidden="true">{music ? '♫' : '♪'}</span></button>
      </>}
    </header>

    <AnimatePresence mode="popLayout">{stage !== 'inside' && <motion.main key="intro" className={'intro ' + (stage === 'opening' ? 'is-opening' : '')} exit={{opacity:0}} transition={{duration:reduced ? .1 : .45}}>
      <div className="frame" aria-hidden="true"><i/><i/><i/><i/></div>
      <div className="intro-scene">
        <div className="edition"><span/> <span aria-hidden="true">✦</span> Новый год · {config.year} <span aria-hidden="true">✦</span> <span/></div>
        <h1>{config.intro} <em>{config.introAccent}</em></h1>
        <button className="intro-open" disabled={stage === 'opening'} onClick={event => {
          const camera = event.currentTarget.querySelector<HTMLElement>('.gift-camera');
          if (camera) camera.style.setProperty('--dive-offset', `${window.innerHeight / 2 - camera.getBoundingClientRect().top}px`);
          play();
          sound('open');
          setStage('opening');
        }}>
          <span className="gift-stage"><span className="orbit" aria-hidden="true"><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i></span><OpeningGift opening={stage === 'opening'}/></span>
          <span className="gold-button"><span aria-hidden="true">✧</span> Нажми, чтобы открыть подарок</span>
        </button>
        <span className="intro-tail" aria-hidden="true">✧</span>
      </div>
    </motion.main>}</AnimatePresence>
    {stage === 'inside' && <motion.main className="unwrap" initial={{opacity:0}} animate={{opacity:1}} transition={{duration: reduced ? 0 : .55}}>
      <section className="greeting chapter">
        <div className="greeting-copy">
          <div className="edition"><span/> Новогодний подарок <span/></div>
          <h1 ref={heading} tabIndex={-1}>С наступающим <em>Новым годом</em>, {config.recipient}!</h1>
          <p>{config.greeting}.</p>
          <a className="gold-button" href="#letter">Открыть письмо <span aria-hidden="true">✧</span></a>
        </div>
        <div className="greeting-tree" aria-hidden="true"><Fir lit/><div className="under-tree"><Present small color="#35644f"/><Present small/><span className="candle"/><span className="candle shorter"/></div></div>
        {secretStar(0)}
      </section>

      <div className="wish-strip"><span aria-hidden="true">✧</span><div aria-live="off"><AnimatePresence mode="wait"><motion.p key={wish} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.36}}>{config.wishes[wish]}</motion.p></AnimatePresence></div><span aria-hidden="true">✧</span></div>

      <Letter onOpen={() => sound('open')} star={secretStar(1)}/>

      <WinterVillage/>

      <section className="chapter games-section"><div className="section-knot" aria-hidden="true">❧　✦　❧</div><h2>Зимние забавы</h2><Games sound={sound}/>{secretStar(2)}</section>

      <section className="chapter globe-section"><div className="section-knot" aria-hidden="true">❧　✦　❧</div><h2>Снежный шар</h2><Globe/><p>Коснись шара или встряхни его.</p>{secretStar(3)}</section>

      <Cracker onPop={() => sound('win')}/>

      <section className="chapter count-section"><div className="section-knot" aria-hidden="true">❧　✦　❧</div><h2>До Нового года</h2><Countdown/>{secretStar(4)}</section>

      <footer className="chapter last"><span className="section-knot" aria-hidden="true">✦</span><button className="gold-button" onClick={() => {sound('win'); setFinale(true);}}>Ещё одно маленькое чудо</button><span className="wordmark">Christmas Miracle</span></footer>
    </motion.main>}
    {secret !== null && <dialog className="secret-dialog" ref={secretDialog} onCancel={e => {e.preventDefault(); setSecret(null);}} aria-labelledby="secret-title">
      <button className="round close" onClick={() => setSecret(null)} aria-label="Закрыть" autoFocus>×</button>
      {secret === 5 ? <Sparks firework/> : <Sparks/>}
      <span className="secret-medal" aria-hidden="true">✦</span>
      <h2 id="secret-title">{secret === 5 ? 'Секретный подарок' : 'Пожелание звезды'}</h2>
      <p>{secret === 5 ? config.secretFinal : config.secrets[secret]}</p>
      {stars.length === 5 && secret !== 5 && <button className="gold-button" onClick={() => {setSecret(5); sound('win');}}>Открыть секретный подарок</button>}
    </dialog>}
    {finale && <Finale onClose={() => setFinale(false)}/>}
  </>;
}
