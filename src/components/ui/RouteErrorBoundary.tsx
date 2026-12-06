import { Component, type ErrorInfo, type ReactNode } from "react";

type RouteErrorBoundaryProps = { children: ReactNode };
type RouteErrorBoundaryState = { hasError: boolean };

export default class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  state: RouteErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("No se pudo cargar la pantalla:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-dvh place-items-center bg-[#080a09] px-6 py-12 text-[#f4f5f3]">
          <section className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center shadow-2xl">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e9ae37]">Panel UTT</p>
            <h1 className="text-2xl font-semibold">No se pudo abrir esta pantalla</h1>
            <p className="mt-3 text-sm leading-6 text-white/60">Ocurrió un error al cargar la interfaz. Puedes volver a intentarlo.</p>
            <button
              type="button"
              className="mt-6 rounded-lg bg-[#17663e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d7b4b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#72d497]"
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
