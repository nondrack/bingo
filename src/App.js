import { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import Admin from './Admin';
import './App.css';

const COLUMNS = [
  { letter: 'B', start: 1, end: 15 },
  { letter: 'I', start: 16, end: 30 },
  { letter: 'N', start: 31, end: 45 },
  { letter: 'G', start: 46, end: 60 },
  { letter: 'O', start: 61, end: 75 },
];

const GLOBE_BALLS = Array.from({ length: 38 }, (_, index) => {
  const goldenAngle = 2.399963229728653;
  const y = 1 - ((index + 0.5) / 38) * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = goldenAngle * index;
  return {
    number: index + 1,
    x: 50 + Math.cos(angle) * radius * 42,
    y: 50 + y * 42,
    z: Math.sin(angle) * radius,
  };
});

function randomItem(items) {
  if (window.crypto?.getRandomValues) {
    const random = new Uint32Array(1);
    window.crypto.getRandomValues(random);
    return items[random[0] % items.length];
  }
  return items[Math.floor(Math.random() * items.length)];
}

function columnFor(number) {
  return COLUMNS.find(({ start, end }) => number >= start && number <= end);
}

function BingoPage() {
  const [drawn, setDrawn] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bingo_current_state'));
      return Array.isArray(saved?.drawn) ? saved.drawn : [];
    } catch {
      return [];
    }
  });
  const [spinning, setSpinning] = useState(false);
  const [restorePoints, setRestorePoints] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bingo_restore_points'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [audioStatus, setAudioStatus] = useState('Som não testado');
  const timeoutRef = useRef(null);
  const audioContextRef = useRef(null);
  const rollTimersRef = useRef([]);
  const rollGainRef = useRef(null);
  const rollOscillatorRef = useRef(null);
  const callCount = drawn.length;

  const remaining = useMemo(
    () => Array.from({ length: 75 }, (_, index) => index + 1).filter((number) => !drawn.includes(number)),
    [drawn]
  );
  const current = drawn[0];

  useEffect(() => {
    localStorage.setItem('bingo_current_state', JSON.stringify({ drawn, updatedAt: new Date().toISOString() }));
  }, [drawn]);

  useEffect(() => {
    localStorage.setItem('bingo_restore_points', JSON.stringify(restorePoints));
  }, [restorePoints]);

  useEffect(() => () => {
    window.clearTimeout(timeoutRef.current);
    rollTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    try { rollOscillatorRef.current?.stop(); } catch {}
    audioContextRef.current?.close();
  }, []);

  const playRoll = (context) => {
    rollTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    try { rollOscillatorRef.current?.stop(); } catch {}

    // Camada contínua: ar/giro do mecanismo, feita com ruído filtrado.
    const bufferLength = context.sampleRate * 4;
    const noiseBuffer = context.createBuffer(1, bufferLength, context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < bufferLength; index += 1) {
      noiseData[index] = (Math.random() * 2 - 1) * (0.35 + 0.65 * Math.random());
    }
    const noise = context.createBufferSource();
    noise.buffer = noiseBuffer;
    const highPass = context.createBiquadFilter();
    highPass.type = 'highpass';
    highPass.frequency.setValueAtTime(380, context.currentTime);
    highPass.frequency.linearRampToValueAtTime(720, context.currentTime + 3.8);
    const lowPass = context.createBiquadFilter();
    lowPass.type = 'lowpass';
    lowPass.frequency.setValueAtTime(1800, context.currentTime);
    const noiseGain = context.createGain();
    noiseGain.gain.setValueAtTime(0.0001, context.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.11, context.currentTime + 0.18);
    noiseGain.gain.setValueAtTime(0.11, context.currentTime + 3.55);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 4);
    noise.connect(highPass);
    highPass.connect(lowPass);
    lowPass.connect(noiseGain);
    noiseGain.connect(context.destination);
    noise.start();
    noise.stop(context.currentTime + 4);
    rollOscillatorRef.current = noise;
    rollGainRef.current = noiseGain;

    // Camadas curtas simulam bolas de plástico metalizando umas nas outras.
    const impactDelays = [0, 95, 210, 330, 470, 620, 790, 980, 1180, 1390, 1600, 1810, 2030, 2250, 2470, 2680, 2890, 3080, 3260, 3420, 3560, 3690, 3800];
    rollTimersRef.current = impactDelays.map((delay, index) => (
      window.setTimeout(() => {
        const oscillator = context.createOscillator();
        const impactGain = context.createGain();
        oscillator.type = index % 3 === 0 ? 'square' : 'triangle';
        const frequency = 220 + (index * 37 % 480);
        oscillator.frequency.setValueAtTime(frequency, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.62, context.currentTime + 0.045);
        impactGain.gain.setValueAtTime(index > 19 ? 0.13 : 0.075, context.currentTime);
        impactGain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.055);
        oscillator.connect(impactGain);
        impactGain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.06);
      }, delay)
    ));
  };

  const playChime = (context) => {
    try {
      [0, 0.09].forEach((delay) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = delay ? 880 : 660;
        gain.gain.setValueAtTime(0.16, context.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + 0.24);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(context.currentTime + delay);
        oscillator.stop(context.currentTime + delay + 0.25);
      });
    } catch {
      // Audio feedback is optional.
    }
  };

  const getRunningAudioContext = async () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error('Este navegador não oferece áudio Web Audio.');
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }
    const context = audioContextRef.current;
    if (context.state !== 'running') await context.resume();
    if (context.state !== 'running') throw new Error('O navegador manteve o áudio bloqueado.');
    return context;
  };

  const testSound = async () => {
    try {
      const context = await getRunningAudioContext();
      playRoll(context);
      setAudioStatus('Som funcionando');
    } catch (error) {
      setAudioStatus(error.message);
    }
  };

  const drawNumber = async () => {
    if (spinning || remaining.length === 0) return;
    try {
      const context = await getRunningAudioContext();
      setAudioStatus('Som funcionando');
      playRoll(context);
    } catch (error) {
      setAudioStatus(error.message);
    }
    setSpinning(true);
    timeoutRef.current = window.setTimeout(() => {
      const number = randomItem(remaining);
      const next = [number, ...drawn];
      setDrawn(next);
      setRestorePoints((points) => [
        {
          id: `${Date.now()}-${number}`,
          number,
          numbers: next,
          createdAt: new Date().toISOString(),
        },
        ...points,
      ].slice(0, 50));
      setSpinning(false);
      if (audioContextRef.current?.state === 'running') playChime(audioContextRef.current);
    }, 4200);
  };

  const reset = () => {
    window.clearTimeout(timeoutRef.current);
    rollTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    rollTimersRef.current = [];
    try { rollOscillatorRef.current?.stop(); } catch {}
    if (drawn.length) {
      setRestorePoints((points) => [
        {
          id: `reset-${Date.now()}`,
          number: drawn[0],
          numbers: drawn,
          createdAt: new Date().toISOString(),
          resetSnapshot: true,
        },
        ...points,
      ].slice(0, 50));
    }
    setSpinning(false);
    setDrawn([]);
  };

  const restorePoint = (point) => {
    window.clearTimeout(timeoutRef.current);
    setSpinning(false);
    setDrawn(point.numbers);
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <h1>Bingo <span>Master</span></h1>
            <p>Painel do sorteador</p>
          </div>
        </div>
        <button className="reset-button" type="button" onClick={reset} disabled={spinning}>
          Reiniciar partida
        </button>
        <button className="reset-button" type="button" onClick={testSound}>
          Testar som
        </button>
        <Link className="admin-link" to="/admin">Painel administrativo</Link>
        <small className="audio-status">{audioStatus}</small>
      </header>

      <section className="dashboard">
        <div className="stage">
          <div className="stage-heading">
            <p>{spinning ? 'O globo está girando...' : 'Pronto para sortear'}</p>
            <span>{75 - remaining.length}/75 bolas chamadas</span>
          </div>

          <div className="machine">
            <div className="globe-stand">
              <div className="globe-shadow" />
              <div className={`globe ${spinning ? 'is-spinning' : ''}`}>
                <div className="globe-glass">
                  <div className="ball-field">
                    {GLOBE_BALLS.map((ball) => (
                      <div
                        className="globe-ball"
                        key={ball.number}
                        style={{
                          '--x': `${ball.x}%`,
                          '--y': `${ball.y}%`,
                          '--depth': ball.z,
                        }}
                      >
                        {String(ball.number).padStart(2, '0')}
                      </div>
                    ))}
                  </div>
                  <div className="glass-shine" />
                </div>
                <div className="cage ring ring-horizontal" />
                <div className="cage ring ring-vertical" />
                <div className="cage ring ring-diagonal" />
              </div>
              <div className="machine-neck" />
              <div className="machine-base"><span>LOTERIA</span></div>
            </div>

            <div className="draw-panel">
              <p>Número sorteado</p>
              <div className={`drawn-number ${spinning ? 'waiting' : ''}`}>
                {spinning ? '—' : current ? String(current).padStart(2, '0') : '—'}
              </div>
              <div className="drawn-letter">
                {spinning ? 'SORTEANDO' : current ? columnFor(current).letter : 'BINGO'}
              </div>
              <button
                className="draw-button"
                type="button"
                onClick={drawNumber}
                disabled={spinning || remaining.length === 0}
              >
                <span>{spinning ? 'Girando...' : remaining.length ? 'Sortear bola' : 'Fim da partida'}</span>
              </button>
            </div>
          </div>
        </div>

        <aside className="side-panel">
          <section className="history-card">
            <div className="card-title">
              <h2>Histórico de bolas</h2>
              <span>{callCount} chamadas</span>
            </div>
            <div className="history history-full">
              {drawn.length ? [...drawn].reverse().map((number, index) => (
                <div className="history-ball" key={`${number}-${index}`}>
                  <small>{columnFor(number).letter}</small>
                  <strong>{number}</strong>
                </div>
              )) : <p className="empty">Nenhuma bola sorteada</p>}
            </div>
          </section>

          <section className="restore-card">
            <div className="card-title">
              <h2>Pontos de recuperação</h2>
              <span>{restorePoints.length} pontos</span>
            </div>
            <div className="restore-list">
              {restorePoints.length ? restorePoints.slice(0, 20).map((point) => (
                <div className="restore-row" key={point.id}>
                  <div>
                    <strong>{String(point.number).padStart(2, '0')}</strong>
                    <small>
                      {point.numbers.length} bolas{point.resetSnapshot ? ' · antes do reinício' : ''}
                    </small>
                  </div>
                  <button type="button" onClick={() => restorePoint(point)}>Restaurar</button>
                </div>
              )) : <p className="empty">Os pontos aparecerão após os sorteios</p>}
            </div>
          </section>

          <section className="board-card">
            <div className="card-title">
              <h2>Cartela de chamadas</h2>
            </div>
            <div className="bingo-board">
              {COLUMNS.map(({ letter, start, end }) => (
                <div className="board-column" key={letter}>
                  <strong>{letter}</strong>
                  {Array.from({ length: end - start + 1 }, (_, index) => start + index).map((number) => (
                    <span className={drawn.includes(number) ? 'called' : ''} key={number}>
                      {number}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<BingoPage />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
