import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

const PLACEHOLDER_CELLS = Array.from({ length: 16 }, (_, index) => index);

/**
 * Componente raíz del juego 2048 (Fase 1: estructura base Mobile-First).
 */
export default function App() {
  return (
    <div className="min-h-dvh w-full flex flex-col justify-between px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-8">
      <main className="game-shell flex flex-col gap-4 md:gap-5">
        {/* Cabecera flexible con wrap para evitar desbordamiento en 375px */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col">
            <h1 className="text-3xl font-extrabold tracking-tight text-amber-400 md:text-4xl lg:text-5xl">
              2048
            </h1>
            <p className="text-xs text-slate-300 md:text-sm">
              Une las fichas hasta llegar a 2048
            </p>
          </div>

          <section
            aria-label="Marcadores"
            className="flex flex-wrap items-center gap-2 md:gap-3"
          >
            <div className="min-w-[5.5rem] rounded-lg bg-slate-800 px-3 py-2 text-center">
              <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-slate-400">
                Puntos
              </span>
              <span className="text-base font-bold text-white md:text-lg">
                0
              </span>
            </div>
            <div className="min-w-[5.5rem] rounded-lg bg-slate-800 px-3 py-2 text-center">
              <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-slate-400">
                Mejor
              </span>
              <span className="text-base font-bold text-amber-300 md:text-lg">
                0
              </span>
            </div>
          </section>
        </header>

        {/* Barra de acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-300 md:text-sm">
            Fase 1 lista: estructura base responsiva (tablero 4x4).
          </p>
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-lg bg-amber-500/80 px-4 py-2 text-sm font-semibold text-slate-950 opacity-75 md:w-auto"
          >
            Nueva partida (Fase 2)
          </button>
        </div>

        {/* Tablero base 4x4 con CSS Grid y proporción cuadrada fluida */}
        <section
          aria-label="Tablero de juego 4 por 4"
          className="grid w-full aspect-square grid-cols-4 grid-rows-4 gap-2 rounded-xl bg-slate-800 p-2 md:gap-3 md:p-3"
        >
          {PLACEHOLDER_CELLS.map((cellIndex) => (
            <div
              key={cellIndex}
              className="flex items-center justify-center rounded-lg bg-slate-700/70 text-sm font-bold text-slate-400"
            >
              {/* Celdas vacías de muestra para validar la rejilla 4x4 */}
            </div>
          ))}
        </section>
      </main>

      <footer className="game-shell mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-400 md:text-sm">
        <span>Controles: Flechas / WASD o deslizar</span>
        <span>Diseño Mobile-First (375px · 768px · 1440px)</span>
      </footer>
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement && !rootElement.hasChildNodes()) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
