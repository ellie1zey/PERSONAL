import { useRef, useState, type FormEvent, type ImgHTMLAttributes } from 'react'

const art = {
  city: '65d1dd37474d3e8a.png',
  divider: 'd00cd96b89681b08.svg',
  barsLeft: '04113dfb4b218a2e.svg',
  barsRight: '81fb164b038e721d.svg',
  shadowBottom: '940736e8b6cb3f6a.svg',
  shadowBottomEnd: 'a8ab34dd173ed72a.svg',
  shadowRight: '8d9ed94c4b89015b.svg',
  shadowRightEnd: 'cede872913e0eb94.svg',
  sparkleLeft: '76fd13ff01a42c2b.svg',
  sparkleUpright: '3c0603af9faf2ef3.svg',
  sparkleRight: '796eb5cd820de0ce.svg',
  settings: '77426386a43918dd.svg',
  ranking: 'f5ee80e5fb658103.svg',
  player: '868aa33a128670b6.svg',
  rules: '341f3b59928caed9.svg',
} as const

const levels = [
  { name: 'EASY', max: 10 },
  { name: 'MEDIUM', max: 50 },
  { name: 'HARD', max: 100 },
] as const

const sparkles = [
  [143.04, 784.54, 'sparkleLeft'], [300, 789, 'sparkleUpright'], [205, 817, 'sparkleRight'],
  [414, 785, 'sparkleLeft'], [570.96, 789.46, 'sparkleUpright'], [475.96, 817.46, 'sparkleRight'],
  [673, 794, 'sparkleLeft'], [829.96, 798.46, 'sparkleUpright'], [734.96, 826.46, 'sparkleRight'],
  [956, 782, 'sparkleLeft'], [1112.96, 786.46, 'sparkleUpright'], [1017.96, 814.46, 'sparkleRight'],
  [1239, 770, 'sparkleLeft'],
] as const

const sparkleGeometry = {
  sparkleLeft: [95.913, 106.813, -16],
  sparkleUpright: [84.404, 98.247, -7],
  sparkleRight: [105.92, 113.24, 26],
} as const

type Round = { level: number; target: number; guesses: number[]; won: boolean }
type Score = { id: number; player: string; level: number; attempts: number }

function Asset({ asset, ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { asset: keyof typeof art }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return <img {...props} src={`/assets/${art[asset]}`} alt="" draggable={false} onError={() => setFailed(true)} />
}

function Sparkles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {sparkles.map(([x, y, asset]) => {
        const [width, height, angle] = sparkleGeometry[asset]
        return (
          <Asset key={x} asset={asset}
            className="absolute w-[calc(74*var(--u))] max-w-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(x + width / 2 - 115) / 12.05}%`, top: `${(y + height / 2 - 151) / 7.63}%`, rotate: `${angle}deg` }}
          />
        )
      })}
    </div>
  )
}

const primary = 'min-h-11 cursor-pointer border-2 border-black bg-game-pink px-5 hover:bg-[#efc5e5] focus-visible:outline-game-plum active:translate-y-px'
const secondary = 'min-h-11 cursor-pointer px-2 text-game-plum hover:underline'
const field = 'min-h-11 w-full min-w-0 border-2 border-black bg-white px-3 text-lg'
const sourceArchive = `${import.meta.env.BASE_URL}number-guess-source.zip`

function PlayButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className={`${primary} absolute top-[66.4%] left-[50.65%] grid h-[calc(100*var(--u))] w-[calc(288*var(--u))] -translate-x-1/2 place-items-center border-[length:var(--ink)] text-[length:calc(48*var(--u))] leading-[normal]`}>
      PLAY
      <span aria-hidden="true" className="pointer-events-none absolute top-full left-0 h-[calc(5*var(--u))] w-full">
        <Asset asset="shadowBottom" className="absolute top-[calc(2*var(--u))] left-[calc(9*var(--u))] w-[calc(281*var(--u))] max-w-none" />
        <Asset asset="shadowBottomEnd" className="absolute top-[calc(5*var(--u))] left-[calc(16*var(--u))] w-[calc(275*var(--u))] max-w-none" />
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute top-0 left-full">
        <Asset asset="shadowRight" className="absolute top-[calc(53.5*var(--u))] left-[calc(-42.5*var(--u))] w-[calc(88*var(--u))] max-w-none -rotate-90" />
        <Asset asset="shadowRightEnd" className="absolute top-[calc(58.5*var(--u))] left-[calc(-39.5*var(--u))] w-[calc(88*var(--u))] max-w-none -rotate-90" />
      </span>
    </button>
  )
}

export default function App() {
  const [level, setLevel] = useState(0)
  const [player, setPlayer] = useState('PLAYER 1')
  const [historyVisible, setHistoryVisible] = useState(true)
  const [round, setRound] = useState<Round | null>(null)
  const [guess, setGuess] = useState('')
  const [feedback, setFeedback] = useState('')
  const [scores, setScores] = useState<Score[]>([])
  const [rankingLevel, setRankingLevel] = useState(0)
  const [dialogView, setDialogView] = useState<'settings' | 'ranking'>('settings')
  const [draftName, setDraftName] = useState(player)
  const [draftHistory, setDraftHistory] = useState(historyVisible)
  const [sourceAvailable, setSourceAvailable] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const guessInput = useRef<HTMLInputElement>(null)
  const result = useRef<HTMLHeadingElement>(null)

  function startRound() {
    setRound({ level, target: 1 + Math.floor(Math.random() * levels[level].max), guesses: [], won: false })
    setGuess('')
    setFeedback('')
    requestAnimationFrame(() => guessInput.current?.focus())
  }

  function backToMenu() {
    setRound(null)
    requestAnimationFrame(() => document.getElementById('difficulty-picker')?.focus())
  }

  function submitGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!round || round.won) return
    const value = Number(guess)
    const { max } = levels[round.level]
    if (!Number.isInteger(value) || value < 1 || value > max) {
      setFeedback(`Enter a whole number from 1 to ${max}.`)
      guessInput.current?.focus()
      return
    }
    if (round.guesses.includes(value)) {
      setFeedback(`You already guessed ${value}. Try another number.`)
      guessInput.current?.select()
      return
    }
    const guesses = [...round.guesses, value]
    const won = value === round.target
    setRound({ ...round, guesses, won })
    setGuess('')
    if (won) {
      setScores(current => [...current, { id: current.length + 1, player, level: round.level, attempts: guesses.length }])
      requestAnimationFrame(() => result.current?.focus())
    } else {
      setFeedback(`${value} is too ${value < round.target ? 'low. Guess higher!' : 'high. Guess lower!'}`)
      guessInput.current?.focus()
    }
  }

  function openDialog(view: 'settings' | 'ranking') {
    setDialogView(view)
    setDraftName(player)
    setDraftHistory(historyVisible)
    setRankingLevel(level)
    if (view === 'settings' && !sourceAvailable) {
      void fetch(sourceArchive, { method: 'HEAD' })
        .then(response => setSourceAvailable(response.ok && /zip|application\/octet-stream/i.test(response.headers.get('content-type') ?? '')))
        .catch(() => setSourceAvailable(false))
    }
    requestAnimationFrame(() => dialog.current?.showModal())
  }

  const ranked = scores.filter(score => score.level === rankingLevel).sort((a, b) => a.attempts - b.attempts || a.id - b.id)

  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-[#f3cfe8] py-6 font-pixel font-normal text-black [--u:min(0.069444vw,0.097466svh)] [--ink:calc(3*var(--u))] max-sm:[--u:0.46px] max-sm:[--ink:2px]">
      <Asset asset="city" className="pointer-events-none absolute top-0 left-[-21.99%] -z-10 h-[108.69%] w-[133.33%] max-w-none [image-rendering:pixelated] max-sm:left-1/2 max-sm:h-full max-sm:w-full max-sm:-translate-x-1/2 max-sm:object-cover" />

      <section aria-labelledby="game-title" className="relative isolate mt-[calc(41*var(--u))] ml-[calc(-5*var(--u))] h-[calc(763*var(--u))] w-[calc(1205*var(--u))] border-[length:var(--ink)] border-black bg-game-paper max-sm:mx-0 max-sm:mt-0 max-sm:h-auto max-sm:min-h-[410px] max-sm:w-[calc(100%-24px)]">
        <header className="relative grid h-[14.53%] grid-cols-[1fr_auto_1fr] items-center gap-[calc(31*var(--u))] px-[calc(36*var(--u))] pt-[calc(5*var(--u))] max-sm:h-15 max-sm:gap-3 max-sm:px-3">
          <Asset asset="barsLeft" className="w-full min-w-0" />
          <h1 id="game-title" className="col-start-2 row-start-1 whitespace-nowrap text-[length:calc(40*var(--u))] leading-[normal]">NUMBER GUESS</h1>
          <Asset asset="barsRight" className="col-start-3 row-start-1 w-full min-w-0 -scale-x-100" />
          <Asset asset="divider" className="absolute bottom-0 left-0 h-[var(--ink)] w-full" />
        </header>

        <div className="absolute top-[19.04%] right-[3.9%] left-[3.03%] flex items-center gap-[calc(23*var(--u))] max-sm:top-[19%]">
          <div className="relative grid h-[calc(53*var(--u))] w-[calc(237*var(--u))] shrink-0 place-items-center">
            <div className="absolute inset-0 bg-game-pink [clip-path:polygon(3%_0,97%_0,97%_7%,100%_7%,100%_93%,97%_93%,97%_100%,3%_100%,3%_93%,0_93%,0_7%,3%_7%)]" />
            <Asset asset="player" className="absolute inset-0 w-full" />
            <span className="relative max-w-[88%] truncate text-[length:calc(36*var(--u))] leading-[normal]" title={player}>{player}</span>
          </div>
          <Asset asset="rules" className="h-[calc(23.5432*var(--u))] w-0 grow" />
        </div>

        <Sparkles />

        {!round ? (
          <>
            <div id="difficulty-picker" role="group" aria-label="Difficulty" tabIndex={-1}
              className="absolute top-[47.6%] left-[50.55%] grid w-[min(calc(100%-24px),calc(414*var(--u)))] -translate-1/2 grid-cols-[auto_1fr_auto] items-center text-center text-[length:calc(64*var(--u))] leading-[normal] max-sm:top-[44%]">
              <button type="button" aria-label="Previous difficulty" onClick={() => setLevel(n => (n + levels.length - 1) % levels.length)} className="grid min-h-11 min-w-11 cursor-pointer place-items-center hover:text-game-plum">{'<'}</button>
              <span aria-live="polite" aria-atomic="true">{levels[level].name}</span>
              <button type="button" aria-label="Next difficulty" onClick={() => setLevel(n => (n + 1) % levels.length)} className="grid min-h-11 min-w-11 cursor-pointer place-items-center hover:text-game-plum">{'>'}</button>
            </div>
            <PlayButton onClick={startRound} />
            <nav aria-label="Game options" className="absolute inset-x-0 top-[91%] flex -translate-y-1/2 items-center justify-center gap-[calc(47*var(--u))] text-[length:calc(40*var(--u))] leading-[normal] text-game-plum max-sm:top-[90%] max-sm:gap-3">
              {(['settings', 'ranking'] as const).map(option => (
                <button key={option} type="button" aria-haspopup="dialog" onClick={() => openDialog(option)}
                  className="flex min-h-11 cursor-pointer items-center gap-[calc(10*var(--u))] whitespace-nowrap hover:underline">
                  <Asset asset={option} className={option === 'settings' ? 'w-[calc(58*var(--u))]' : 'w-[calc(45*var(--u))]'} />
                  {option.toUpperCase()}
                </button>
              ))}
            </nav>
          </>
        ) : (
          <div className="absolute inset-x-3 top-[29%] bottom-[5%] grid place-items-center overflow-y-auto py-1 text-center sm:inset-x-8">
            {round.won ? (
              <div className="grid justify-items-center gap-3">
                <p className="text-base tracking-widest text-game-plum">{levels[round.level].name} · ROUND COMPLETE</p>
                <h2 ref={result} tabIndex={-1} className="text-4xl leading-none sm:text-5xl">YOU GOT IT!</h2>
                <p className="text-lg">You guessed {round.target} in {round.guesses.length} {round.guesses.length === 1 ? 'try' : 'tries'}.</p>
                <div className="flex flex-wrap justify-center gap-x-3">
                  <button className={primary} onClick={startRound}>PLAY AGAIN</button>
                  <button className={secondary} onClick={() => openDialog('ranking')}>RANKING</button>
                  <button className={secondary} onClick={backToMenu}>MENU</button>
                </div>
              </div>
            ) : (
              <div className="grid w-full max-w-sm justify-items-center gap-2 sm:[zoom:1.7]">
                <h2 className="text-2xl leading-tight sm:text-3xl">GUESS THE NUMBER</h2>
                <p id="guess-range" className="text-base">Pick a whole number from 1 to {levels[round.level].max}.</p>
                <form noValidate onSubmit={submitGuess} className="flex w-full gap-2">
                  <input ref={guessInput} id="guess" aria-label="Your guess" aria-describedby="guess-range guess-feedback" className={field}
                    type="number" inputMode="numeric" min={1} max={levels[round.level].max} step={1} placeholder="Your guess" value={guess} onChange={event => setGuess(event.target.value)} />
                  <button className={primary} type="submit">GUESS</button>
                </form>
                <p id="guess-feedback" role="status" className="min-h-6 text-base text-game-plum">{feedback || 'What’s your first guess?'}</p>
                <p className="max-w-full break-words text-sm">Attempts: {round.guesses.length}{historyVisible && round.guesses.length > 0 && ` · Recent guesses: ${round.guesses.slice(-6).join(', ')}`}</p>
                <button className={secondary} onClick={backToMenu}>BACK TO MENU</button>
              </div>
            )}
          </div>
        )}
      </section>

      <dialog ref={dialog} aria-labelledby="options-title"
        className="fixed inset-0 m-auto max-h-[85svh] w-[calc(100%-32px)] max-w-[430px] overflow-y-auto border-2 border-black bg-game-paper px-5 pt-3 pb-5 text-black shadow-[5px_5px_0_#000] backdrop:bg-black/45 sm:px-6 sm:[zoom:1.3]" >
        <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-black">
          <h2 id="options-title" className="text-3xl">{dialogView.toUpperCase()}</h2>
          <button type="button" aria-label="Close dialog" className={`${secondary} min-w-11 text-2xl`} onClick={() => dialog.current?.close()}>×</button>
        </div>
        {dialogView === 'settings' ? (
          <form className="grid gap-3" onSubmit={event => {
            event.preventDefault()
            setPlayer(draftName.trim() || 'PLAYER 1')
            setHistoryVisible(draftHistory)
            dialog.current?.close()
          }}>
            <label className="grid gap-1">
              Player name
              <input className={field} maxLength={16} value={draftName} onChange={event => setDraftName(event.target.value)} />
            </label>
          </form>
        ) : (
          <div className="grid gap-3">
            <label className="grid gap-1">
              Difficulty
              <select className={field} value={rankingLevel} onChange={event => setRankingLevel(Number(event.target.value))}>
                {levels.map((entry, index) => <option key={entry.name} value={index}>{entry.name}</option>)}
              </select>
            </label>
            {ranked.length === 0 ? (
              <p className="border border-game-plum p-3">No scores yet. Finish a round on {levels[rankingLevel].name.toLowerCase()} to place here.</p>
            ) : (
              <ol className="grid gap-1" aria-label="Scores, fewest guesses first">
                {ranked.map(({ id, player: name, attempts }, index) => (
                  <li key={id} className="grid grid-cols-[auto_1fr_auto] gap-2 border-b border-[#d9abd0] py-2">
                    <span>#{index + 1}</span><span className="min-w-0 break-words">{name}</span>
                    <span>{attempts} {attempts === 1 ? 'guess' : 'guesses'}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="text-sm text-game-plum">Scores are for this session only.</p>
          </div>
        )}
      </dialog>
    </main>
  )
}
