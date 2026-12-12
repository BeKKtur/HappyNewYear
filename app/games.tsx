'use client';
import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { config, readLocal, saveLocal } from './config';
import { Fir, Present, Sparks, vars } from './decoration';

type Sound = (kind: 'open' | 'star' | 'win') => void;

function Catch({ sound }: { sound: Sound }) {
  const [round, setRound] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(config.catchSeconds);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readLocal('catch-best', 0));
  const [flakes, setFlakes] = useState<{ id: number; x: number; duration: number; gold: boolean }[]>([]);
  const running = !!deadline && remaining > 0;
  const finished = !!deadline && remaining === 0;
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!running) return;
    let id = 0;
    const time = setInterval(() => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 100);
    const spawn = setInterval(() => {
      const flake = {id: ++id, x: 8 + Math.random() * 84, duration: 2 + Math.random() * 1.5, gold: Math.random() < .21};
      setFlakes(previous => [...previous.slice(-8), flake]);
    }, 420);
    return () => { clearInterval(time); clearInterval(spawn); };
  }, [deadline, running, round]);

  useEffect(() => {
    if (!finished) return;
    saveLocal('catch-best', Math.max(readLocal('catch-best', 0), score));
    sound('win');
  }, [finished, score, sound]);

  function start() {
    setBest(readLocal('catch-best', 0));
    setFlakes([]); setScore(0); setRemaining(config.catchSeconds);
    setRound(round + 1); setDeadline(Date.now() + config.catchSeconds * 1000);
  }
  return <>
    <div className="game-stats"><span>Время <strong>{remaining} с</strong></span><span>Очки <strong>{score}</strong></span><span>Рекорд <strong>{Math.max(best, score)}</strong></span></div>
    <div className="catch-field">
      {running ? flakes.map(f => <button key={f.id} className={'flake-target' + (f.gold ? ' gold' : '')} style={vars({'--x': f.x + '%', '--flight': f.duration + 's', '--y': 10 + f.id * 19 % 72 + '%'})} aria-label={f.gold ? 'Золотая снежинка, 5 очков' : 'Снежинка, 1 очко'} onAnimationEnd={() => setFlakes(values => values.filter(item => item.id !== f.id))} onClick={() => {
        if (Date.now() >= deadline) return;
        setScore(value => value + (f.gold ? 5 : 1));
        setFlakes(values => values.filter(item => item.id !== f.id));
      }}>❄</button>) : <div className="game-center">
        {finished && <Sparks/>}
        <p>{finished ? 'Пусть пойманные снежинки принесут тебе удачу!' : 'Лови снежинки. Золотая стоит пять обычных.'}</p>
        <button className="gold-button" onClick={start}>{finished ? 'Сыграть снова' : 'Начать игру'}</button>
      </div>}
    </div>
    {running && reduced && <p className="fine">Снежинки появляются в разных местах поля.</p>}
  </>;
}

const colors = ['#922239', '#234e3b', '#63376b', '#a15537', '#224a64', '#a47a34'];
const rewards = ['☕ Чашка волшебного какао', '🧣 Объятие в самом тёплом шарфе', '🎟️ Билет на вечер любимых фильмов'];

function Boxes({ sound }: { sound: Sound }) {
  const [opened, setOpened] = useState<Record<number, string>>(() => readLocal('boxes', {}));
  const [selected, setSelected] = useState<number | null>(null);
  function pick(index: number) {
    setSelected(index);
    if (opened[index]) return;
    sound('open');
    const options = [...config.wishes, ...rewards].filter(item => !Object.values(opened).includes(item));
    const next = {...opened, [index]: options[Math.floor(Math.random() * options.length)]};
    setOpened(next);
    saveLocal('boxes', next);
  }
  return <>
    <div className="boxes">{colors.map((color, i) => <button key={color} onClick={() => pick(i)} aria-label={`Подарок ${i + 1}${opened[i] ? ', открыт' : ''}`} aria-pressed={selected === i} style={vars({'--pattern': ['✦','❄','◇','·','✧','✺'][i]})}><Present color={color} small opening={!!opened[i]}/></button>)}</div>
    <div className="game-result" aria-live="polite"><AnimatePresence mode="wait"><motion.p key={selected ?? 'none'} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>{selected === null ? 'Выбери любую из шести коробочек.' : opened[selected]}</motion.p></AnimatePresence></div>
    {Object.keys(opened).length > 0 && <button className="text-button" onClick={() => {setOpened({}); setSelected(null); saveLocal('boxes', {});}}>Упаковать подарки заново</button>}
  </>;
}

const ornaments = [
  ['🔴', 'Шар'], ['⭐', 'Звезда'], ['✦', 'Гирлянда'], ['🎀', 'Бант'], ['❄', 'Снежинка'],
];
type TreeState = {decorations: {kind: number; x: number; y: number}[]; lit: boolean};

function Tree({ sound }: { sound: Sound }) {
  const [tree, setTree] = useState<TreeState>(() => readLocal('tree', {decorations: [], lit: false}));
  const [tool, setTool] = useState(0);
  function update(next: TreeState) { setTree(next); saveLocal('tree', next); }
  function place(event: MouseEvent<HTMLButtonElement>) {
    if (tree.lit || tree.decorations.length >= 60) return;
    const fir = event.currentTarget.querySelector('.fir');
    if (!fir) return;

    let y = 24 + tree.decorations.length * 9 % 61;
    let x = 50 + Math.sin(tree.decorations.length * 2.4) * (5 + y * .39) * .75;
    if (event.target !== event.currentTarget || event.detail > 0) {
      // The clipped tiers follow the visible branches, including their tips.
      if (!(event.target instanceof Element) || !event.target.matches('.fir-tier')) return;
      const rect = fir.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width * 100;
      y = (event.clientY - rect.top) / rect.height * 100;
    }
    update({...tree, decorations: [...tree.decorations, {kind: tool, x, y}]});
  }
  return <>
    <div className="tools" aria-label="Украшения">{ornaments.map(([symbol, label], i) => <button className="ornament" key={label} title={label} aria-label={label} aria-pressed={tool === i} onClick={() => setTool(i)}>{symbol}</button>)}</div>
    <button className="tree-field" onClick={place} aria-label="Разместить выбранное украшение" aria-disabled={tree.lit || tree.decorations.length >= 60}>
      <Fir lit={tree.lit}>{tree.decorations.map(({kind, x, y}, i) => <span aria-hidden="true" className={'placed placed-' + kind} key={i} style={{left: x + '%', top: y + '%'}}>{kind === 2 ? '✦·✧·✦' : ornaments[kind][0]}</span>)}{tree.lit && <Sparks/>}</Fir>
    </button>
    <p className="game-result" aria-live="polite">{tree.lit ? 'Какая красивая ёлка! Пусть так же ярко сияет твой год.' : 'Выбери украшение и коснись ветки.'}</p>
    <div className="actions">
      {!tree.lit && <button className="gold-button" disabled={!tree.decorations.length} onClick={() => {update({...tree, lit: true}); sound('win');}}>Зажечь огни</button>}
      {!tree.lit && !!tree.decorations.length && <button className="text-button" onClick={() => update({...tree, decorations: tree.decorations.slice(0, -1)})}>Убрать последнее</button>}
      {!!tree.decorations.length && <button className="text-button" onClick={() => update({decorations: [], lit: false})}>Начать заново</button>}
    </div>
  </>;
}

const cards = [['☃️','Снеговик'], ['🎄','Ёлка'], ['🎁','Подарок'], ['🔔','Колокольчик'], ['🦌','Олень'], ['❄️','Снежинка'], ['🍬','Конфета'], ['⭐','Звезда']];
type MemoryState = {deck: number[]; matched: number[]; moves: number; elapsed: number};
const emptyMemory = {deck: [], matched: [], moves: 0, elapsed: 0};
function makeDeck() {
  const deck = [...cards.keys(), ...cards.keys()];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function Memory({ sound }: { sound: Sound }) {
  const [state, setState] = useState<MemoryState>(() => readLocal('memory', emptyMemory));
  const [flipped, setFlipped] = useState<number[]>([]);
  const won = state.matched.length === 16;
  const active = !!state.deck.length && (state.moves > 0 || flipped.length > 0 || state.elapsed > 0) && !won;
  useEffect(() => { if (!state.deck.length) setState(value => ({...value, deck: makeDeck()})); }, [state.deck.length]);
  useEffect(() => { if (state.deck.length) saveLocal('memory', state); }, [state]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setState(value => ({...value, elapsed: value.elapsed + 1})), 1000);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (flipped.length !== 2) return;
    const timer = setTimeout(() => setFlipped([]), 780);
    return () => clearTimeout(timer);
  }, [flipped]);
  function flip(index: number) {
    if (flipped.length === 2 || flipped.includes(index) || state.matched.includes(index)) return;
    if (!flipped.length) { setFlipped([index]); return; }
    const match = state.deck[flipped[0]] === state.deck[index];
    const matched = match ? [...state.matched, flipped[0], index] : state.matched;
    setState(value => ({...value, moves: value.moves + 1, matched}));
    setFlipped(match ? [] : [flipped[0], index]);
    if (matched.length === 16) sound('win');
  }
  return <>
    <div className="game-stats"><span>Ходы <strong>{state.moves}</strong></span><span>Время <strong>{state.elapsed} с</strong></span></div>
    <div className="memory-grid">{state.deck.map((card, i) => {
      const matched = state.matched.includes(i);
      const shown = matched || flipped.includes(i);
      return <button className={`memory-card ${shown ? 'flipped' : ''} ${matched ? 'matched' : ''}`} key={i} aria-label={shown ? cards[card][1] : `Карточка ${i + 1}`} onClick={() => flip(i)} disabled={matched}><span><i>✧</i><i>{cards[card][0]}</i></span></button>;
    })}{won && <Sparks/>}</div>
    <p className="game-result" aria-live="polite">{won ? 'Все пары найдены! Пусть всё хорошее приходит к тебе вдвойне.' : 'Открой две карточки и попробуй найти пару.'}</p>
    <button className="text-button" onClick={() => {setFlipped([]); setState({...emptyMemory, deck: makeDeck()});}}>Перемешать карточки</button>
  </>;
}

function Wish({ sound }: { sound: Sound }) {
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState(() => !!readLocal('wish', ''));
  const [launch, setLaunch] = useState(0);
  const reduced = useReducedMotion();
  return <form className="wish-form" onSubmit={event => {
    event.preventDefault();
    if (!draft.trim()) return;
    saveLocal('wish', draft.trim()); setDraft(''); setSent(true); setLaunch(launch + 1); sound('star');
  }}>
    <div className="wish-sky" aria-hidden="true">✧ <span>·</span> ✦ <span>·</span> ✧
      {launch > 0 && <motion.i key={launch} initial={{y: 150, scale: .4, opacity: 0}} animate={{y: reduced ? 0 : -45, scale: [0.5, 1.6, .8], opacity: [0, 1, 0]}} transition={{duration: reduced ? .2 : 1.65}}>✦</motion.i>}
    </div>
    <label htmlFor="wish">Твоё новогоднее желание</label>
    <textarea id="wish" value={draft} onChange={e => setDraft(e.target.value)} maxLength={500} placeholder="В новом году я мечтаю…" rows={3}/>
    <button className="gold-button" disabled={!draft.trim()}>Отправить желание</button>
    {sent && <p aria-live="polite" className="game-result">Теперь твоё желание среди звёзд. Пусть оно обязательно сбудется.</p>}
  </form>;
}

const games = [
  {title: 'Поймай снежинку', icon: '❄', component: Catch},
  {title: 'Найди подарок', icon: '♔', component: Boxes},
  {title: 'Укрась ёлку', icon: '♠', component: Tree},
  {title: 'Новогодние пары', icon: '◇', component: Memory},
  {title: 'Загадай желание', icon: '✧', component: Wish},
];

export function Games({ sound }: { sound: Sound }) {
  const [opened, setOpened] = useState<number | null>(null);
  const [visited, setVisited] = useState<number[]>([]);
  return <div className="games">{games.map(({title, icon, component: Game}, i) => <div className="game" key={title}>
    <button className="game-heading" aria-expanded={opened === i} aria-controls={'game-' + i} onClick={() => {
      setOpened(opened === i ? null : i);
      if (!visited.includes(i)) setVisited([...visited, i]);
    }}><span aria-hidden="true">{icon}</span>{title}<b aria-hidden="true">{opened === i ? '−' : '+'}</b></button>
    <div className="game-content" id={'game-' + i} hidden={opened !== i}>{visited.includes(i) && <Game sound={sound}/>}</div>
  </div>)}</div>;
}
