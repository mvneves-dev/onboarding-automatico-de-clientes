import { X } from "lucide-react";
import type { ReactNode } from "react";
import { STATUS_INFO, Situacao } from "../lib/tipos";

export const entrada =
  "min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";

const VAR = {
  base: "bg-teal-700 text-white hover:bg-teal-800",
  claro: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
  perigo: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export function Botao(p: {
  children: ReactNode;
  onClick?: () => void;
  v?: keyof typeof VAR;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  title?: string;
}) {
  return (
    <button
      type={p.type ?? "button"}
      title={p.title}
      disabled={p.disabled}
      onClick={p.onClick}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${VAR[p.v ?? "base"]} ${p.className ?? ""}`}
    >
      {p.children}
    </button>
  );
}

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</div>;
}

export function Selo({ s }: { s: Situacao }) {
  const i = STATUS_INFO[s];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${i.cls}`}>{i.nome}</span>;
}

export function Barra({ valor }: { valor: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
      <div className="h-full rounded-full bg-teal-600" style={{ width: `${valor}%` }} />
    </div>
  );
}

export function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export function Aviso({ children, tom = "info" }: { children: ReactNode; tom?: "info" | "erro" }) {
  const c = tom === "erro" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900";
  return <div className={`rounded-lg border p-3 text-sm ${c}`}>{children}</div>;
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
      <p className="font-medium text-slate-800">{titulo}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{texto}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export function Modal({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 lg:items-center lg:p-6">
      <div className="max-h-[94dvh] w-full max-w-5xl overflow-auto pb-[env(safe-area-inset-bottom)] rounded-t-2xl bg-slate-50 lg:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <h2 className="font-semibold">{titulo}</h2>
          <button onClick={fechar} aria-label="Fechar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
