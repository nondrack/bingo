import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';

const mockGames = [
  { id: 'BG-1042', name: 'Bingo Beneficente', date: '20/12/2026 19:30', status: 'Em andamento', cards: 84, players: 56 },
  { id: 'BG-1041', name: 'Festa da Família', date: '18/12/2026 20:00', status: 'Encerrado', cards: 120, players: 78 },
  { id: 'BG-1040', name: 'Premiação Especial', date: '15/12/2026 18:00', status: 'Encerrado', cards: 64, players: 43 },
];

const mockPlayers = [
  { id: 1, name: 'Mariana Costa', phone: '(11) 98888-1001', cards: 3, status: 'Ativo' },
  { id: 2, name: 'João Pereira', phone: '(11) 97777-2040', cards: 2, status: 'Ativo' },
  { id: 3, name: 'Ana Oliveira', phone: '(21) 96666-3012', cards: 5, status: 'Ativo' },
  { id: 4, name: 'Carlos Santos', phone: '(31) 95555-4088', cards: 1, status: 'Inativo' },
];

const mockCards = [
  {
    code: 'CT-001',
    game: 'BG-1042',
    owner: 'Mariana Costa',
    status: 'Em jogo',
    grid: [[4, 17, 32, 48, 64], [12, 23, 44, 51, 68], [7, 29, '★', 57, 73], [2, 20, 40, 46, 61], [14, 26, 35, 60, 75]],
  },
  {
    code: 'CT-002',
    game: 'BG-1042',
    owner: 'João Pereira',
    status: 'Em jogo',
    grid: [[8, 16, 34, 53, 63], [3, 28, 41, 49, 70], [11, 22, '★', 59, 66], [1, 30, 38, 47, 72], [15, 19, 43, 55, 74]],
  },
  {
    code: 'CT-003',
    game: 'BG-1042',
    owner: 'Ana Oliveira',
    status: 'Em jogo',
    grid: [[5, 18, 31, 50, 62], [13, 25, 39, 58, 69], [9, 21, '★', 52, 71], [6, 27, 45, 46, 67], [10, 24, 36, 54, 65]],
  },
  {
    code: 'CT-004',
    game: 'BG-1041',
    owner: 'Carlos Santos',
    status: 'Encerrada',
    grid: [[2, 19, 33, 56, 74], [14, 16, 42, 47, 61], [7, 30, '★', 60, 70], [12, 24, 37, 51, 63], [4, 27, 44, 49, 68]],
  },
  {
    code: 'CT-005',
    game: 'BG-1042',
    owner: 'Mariana Costa',
    status: 'Em jogo',
    grid: [[1, 22, 33, 46, 61], [10, 18, 44, 55, 70], [5, 27, '★', 52, 75], [13, 29, 38, 48, 67], [15, 20, 41, 59, 72]],
  },
  {
    code: 'CT-006',
    game: 'BG-1042',
    owner: 'João Pereira',
    status: 'Em jogo',
    grid: [[6, 16, 35, 50, 64], [3, 24, 40, 57, 69], [8, 21, '★', 53, 71], [11, 30, 32, 47, 66], [14, 26, 45, 60, 73]],
  },
  {
    code: 'CT-007',
    game: 'BG-1042',
    owner: 'Ana Oliveira',
    status: 'Em jogo',
    grid: [[9, 17, 31, 49, 62], [4, 23, 43, 56, 68], [12, 28, '★', 51, 74], [2, 19, 39, 58, 65], [7, 25, 37, 54, 72]],
  },
  {
    code: 'CT-008',
    game: 'BG-1041',
    owner: 'Carlos Santos',
    status: 'Encerrada',
    grid: [[3, 20, 34, 48, 63], [15, 18, 42, 55, 70], [6, 29, '★', 52, 71], [10, 24, 36, 46, 67], [1, 27, 44, 59, 75]],
  },
];

function isAuthenticated() {
  return localStorage.getItem('bingo_admin_auth') === 'true';
}

function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get('email') === 'admin@bingo.com' && form.get('password') === 'admin123') {
      localStorage.setItem('bingo_admin_auth', 'true');
      navigate('/admin/painel');
    } else {
      setError('E-mail ou senha inválidos.');
    }
  };

  if (isAuthenticated()) return <Navigate to="/admin/painel" replace />;

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark login-mark">B</div>
        <h1>Painel administrativo</h1>
        <p>Entre para gerenciar as partidas e participantes.</p>
        <label>E-mail<input name="email" type="email" defaultValue="admin@bingo.com" required /></label>
        <label>Senha<input name="password" type="password" defaultValue="admin123" required /></label>
        {error && <div className="login-error">{error}</div>}
        <button type="submit">Entrar</button>
        <Link className="back-link" to="/">Voltar ao sorteador</Link>
      </form>
    </main>
  );
}

function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('bingo_admin_auth');
    navigate('/admin/login');
  };

  if (!isAuthenticated()) return <Navigate to="/admin/login" replace />;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><div className="brand-mark">B</div><strong>Bingo Master</strong></div>
        <nav>
          <Link to="/admin/painel">Visão geral</Link>
          <Link to="/admin/bingos">Bingos</Link>
          <Link to="/admin/cartelas">Cartelas</Link>
          <Link to="/admin/participantes">Participantes</Link>
        </nav>
        <Link className="drawer-sorteador" to="/">Abrir sorteador</Link>
      </aside>
      <div className="admin-content">
        <header className="admin-header">
          <div>
            <small>Administrativo</small>
            <h1>Central de gestão</h1>
          </div>
          <button type="button" onClick={logout}>Sair</button>
        </header>
        <Routes>
          <Route path="/admin/painel" element={<Overview />} />
          <Route path="/admin/bingos" element={<Games />} />
          <Route path="/admin/cartelas" element={<Cards />} />
          <Route path="/admin/participantes" element={<Players />} />
          <Route path="/admin" element={<Navigate to="/admin/painel" replace />} />
          <Route path="*" element={<Navigate to="/admin/painel" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <main className="admin-page">
      <div className="stat-grid">
        <article><span>Bingos cadastrados</span><strong>3</strong><small>1 em andamento</small></article>
        <article><span>Participantes</span><strong>177</strong><small>4 exibidos nesta demonstração</small></article>
        <article><span>Cartelas vendidas</span><strong>268</strong><small>Dados de exemplo</small></article>
      </div>
      <Games compact />
    </main>
  );
}

function Games({ compact = false }) {
  return (
    <section className="admin-card">
      <div className="admin-card-heading">
        <div><h2>Bingos</h2><p>{compact ? 'Partidas recentes' : 'Todas as partidas cadastradas'}</p></div>
        {!compact && <button type="button">Novo bingo</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Código</th><th>Nome</th><th>Data</th><th>Status</th><th>Cartelas</th><th>Participantes</th></tr></thead>
          <tbody>
            {mockGames.map((game) => (
              <tr key={game.id}>
                <td>{game.id}</td><td><strong>{game.name}</strong></td><td>{game.date}</td>
                <td><span className={`status ${game.status === 'Em andamento' ? 'live' : ''}`}>{game.status}</span></td>
                <td>{game.cards}</td><td>{game.players}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Players() {
  return (
    <main className="admin-page">
      <section className="admin-card">
        <div className="admin-card-heading">
          <div><h2>Participantes</h2><p>Cadastro e participação em bingos</p></div>
          <button type="button">Novo participante</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Nome</th><th>Telefone</th><th>Cartelas</th><th>Situação</th></tr></thead>
            <tbody>
              {mockPlayers.map((player) => (
                <tr key={player.id}>
                  <td>#{player.id.toString().padStart(4, '0')}</td><td><strong>{player.name}</strong></td>
                  <td>{player.phone}</td><td>{player.cards}</td>
                  <td><span className={`status ${player.status === 'Ativo' ? 'live' : ''}`}>{player.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Cards() {
  const [cards] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bingo_mock_cards'));
      return Array.isArray(saved) && saved.length ? saved : mockCards;
    } catch {
      return mockCards;
    }
  });

  useEffect(() => {
    localStorage.setItem('bingo_mock_cards', JSON.stringify(cards));
  }, [cards]);

  return (
    <main className="admin-page">
      <section className="admin-card cards-section">
        <div className="admin-card-heading">
          <div><h2>Cartelas de teste</h2><p>{cards.length} cartelas simuladas cadastradas para validação do painel</p></div>
          <button type="button">Nova cartela</button>
        </div>
        <div className="cards-grid">
          {cards.map((card) => (
            <article className="card-preview" key={card.code}>
              <div className="card-preview-heading">
                <div><strong>{card.code}</strong><span>{card.owner}</span></div>
                <span className={`status ${card.status === 'Em jogo' ? 'live' : ''}`}>{card.status}</span>
              </div>
              <p className="card-game">Partida {card.game}</p>
              <div className="bingo-card" aria-label={`Cartela ${card.code}`}>
                {['B', 'I', 'N', 'G', 'O'].map((letter) => <strong key={letter}>{letter}</strong>)}
                {card.grid.flatMap((row, rowIndex) =>
                  row.map((number, columnIndex) => (
                    <span className={number === '★' ? 'free' : ''} key={`${rowIndex}-${columnIndex}`}>
                      {number}
                    </span>
                  ))
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function Admin() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route path="*" element={<AdminLayout />} />
    </Routes>
  );
}
