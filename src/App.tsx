import { CheckSquare, Home, LayoutTemplate, Settings, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Aviso, Botao, Modal } from "./components/ui";
import { apagarExemplo } from "./lib/acoes";
import { useDados } from "./lib/dados";
import { carregarExemplo } from "./lib/exemplo";
import Ajustes from "./telas/Ajustes";
import Aprovar from "./telas/Aprovar";
import Clientes from "./telas/Clientes";
import Ficha from "./telas/Ficha";
import Hoje from "./telas/Hoje";
import Modelos from "./telas/Modelos";
import NovoCliente from "./telas/NovoCliente";

type Tela = "hoje" | "clientes" | "aprovar" | "modelos" | "mais";
const NAV = [
  { k: "hoje", n: "Hoje", i: Home },
  { k: "clientes", n: "Clientes", i: Users },
  { k: "aprovar", n: "Aprovar", i: CheckSquare },
  { k: "modelos", n: "Modelos", i: LayoutTemplate },
  { k: "mais", n: "Mais", i: Settings },
] as const;

export default function App() {
  const { d, carregando, erro } = useDados();
  const [tela, setTela] = useState<Tela>("hoje");
  const [ficha, setFicha] = useState("");
  const [novo, setNovo] = useState(false);
  const [semeando, setSemeando] = useState(false);
  const [msgErro, setMsgErro] = useState("");
  const semeou = useRef(false);

  useEffect(() => {
    if (carregando || erro || semeou.current) return;
    if (!d.clientes.length && !d.modelos.length && !d.cfg.semExemplo) {
      semeou.current = true;
      setSemeando(true);
      carregarExemplo(d.cfg)
        .then(d.recarregar)
        .catch(() => setMsgErro("Não foi possível carregar o exemplo."))
        .finally(() => setSemeando(false));
    }
  }, [carregando, erro, d]);

  const temExemplo = d.clientes.some((c) => c.exemplo) || d.modelos.some((m) => m.exemplo);
  const aguardando = d.msgs.filter((m) => m.status === "aguardando_aprovacao" && m.direcao === "saida").length;

  if (carregando || semeando)
    return <div className="flex min-h-screen items-center justify-center text-slate-500">{semeando ? "Preparando o exemplo..." : "Carregando..."}</div>;
  if (erro) return <div className="p-6"><Aviso tom="erro">{erro}</Aviso></div>;

  const abrir = (id: string) => setFicha(id);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:pl-60" style={{ fontFamily: "system-ui, sans-serif" }}>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
        <div className="mb-6 flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg" style={{ background: d.cfg.cor }} />
          <div>
            <p className="text-sm font-semibold leading-tight">Onboarding de Clientes</p>
            <p className="text-xs text-slate-500">{d.cfg.empresa}</p>
          </div>
        </div>
        <nav className="space-y-1">
          {NAV.map((n) => (
            <button key={n.k} onClick={() => setTela(n.k)} className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm ${tela === n.k ? "bg-teal-50 font-medium text-teal-800" : "text-slate-600 hover:bg-slate-100"}`}>
              <n.i size={18} /> {n.n}
              {n.k === "aprovar" && aguardando > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 text-xs text-white">{aguardando}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <main className="mx-auto max-w-7xl space-y-4 p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:p-8">
        {temExemplo && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <span>Dados de exemplo. Nada é enviado para clientes de exemplo.</span>
            <Botao v="claro" onClick={async () => { if (window.confirm("Apagar todos os dados de exemplo?")) { try { await apagarExemplo(d.cfg); await d.recarregar(); } catch { setMsgErro("Não foi possível apagar o exemplo."); } } }}>
              Apagar exemplo
            </Botao>
          </div>
        )}
        {msgErro && <Aviso tom="erro">{msgErro}</Aviso>}
        {tela === "hoje" && <Hoje d={d} abrir={abrir} irAprovar={() => setTela("aprovar")} />}
        {tela === "clientes" && <Clientes d={d} abrir={abrir} novo={() => setNovo(true)} />}
        {tela === "aprovar" && <Aprovar d={d} />}
        {tela === "modelos" && <Modelos d={d} />}
        {tela === "mais" && <Ajustes d={d} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] z-40 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden">
        {NAV.map((n) => (
          <button key={n.k} onClick={() => setTela(n.k)} className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs ${tela === n.k ? "font-medium text-teal-700" : "text-slate-500"}`}>
            <n.i size={20} /> {n.n}
            {n.k === "aprovar" && aguardando > 0 && <span className="absolute right-4 top-1.5 rounded-full bg-red-500 px-1.5 text-[10px] text-white">{aguardando}</span>}
          </button>
        ))}
      </nav>

      {ficha && <Modal titulo="Ficha do cliente" fechar={() => setFicha("")}><Ficha d={d} id={ficha} fechar={() => setFicha("")} /></Modal>}
      {novo && <Modal titulo="Novo cliente" fechar={() => setNovo(false)}><NovoCliente d={d} pronto={() => setNovo(false)} /></Modal>}
    </div>
  );
}
