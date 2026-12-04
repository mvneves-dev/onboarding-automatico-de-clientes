import { Plus, Search } from "lucide-react";
import { useState } from "react";
import { Barra, Botao, Cartao, entrada, Selo, Vazio } from "../components/ui";
import type { Dados } from "../lib/dados";
import { ETAPAS_PADRAO } from "../lib/tipos";
import { diasAtraso, progresso, situacao } from "../lib/util";
import { criarCliente } from "../lib/acoes";

export default function Clientes({ d, abrir, novo }: { d: Dados; abrir: (id: string) => void; novo: () => void }) {
  const [busca, setBusca] = useState("");
  const [resp, setResp] = useState("");
  const [serv, setServ] = useState("");
  const [ocupado, setOcupado] = useState(""); const [erro, setErro] = useState("");
  const nomes = d.modelos[0]?.etapas.map((e) => e.nome) ?? ETAPAS_PADRAO;
  const responsaveis = [...new Set(d.clientes.map((c) => c.responsavel).filter(Boolean))];
  const servicos = [...new Set(d.clientes.map((c) => c.servico).filter(Boolean))];

  const lista = d.clientes.filter(
    (c) =>
      (!resp || c.responsavel === resp) &&
      (!serv || c.servico === serv) &&
      (c.nome + c.empresa).toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <Botao onClick={novo}><Plus size={18} /> Novo cliente</Botao>
      </div>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      {d.clientes.filter(c => c.criacao_id && c.cadastro_pronto === false).map(c => <Cartao key={c.id} className="space-y-2">
        <p className="text-sm">O cadastro de {c.nome} ainda precisa concluir o checklist.</p>
        <Botao disabled={!!ocupado} onClick={async () => {
          setOcupado(c.id); setErro("");
          try { const modelo = d.modelos.find(m => m.id === c.modeloId); if (!modelo) throw new Error("Modelo ausente"); await criarCliente(c, modelo, d.cfg, c.etapa_atual, !!c.exemplo, c.criacao_id); await d.recarregar(); }
          catch { setErro("Não consegui concluir o cadastro. Confira o modelo e tente de novo."); }
          finally { setOcupado(""); }
        }}>Concluir cadastro pendente</Botao>
      </Cartao>)}
      <div className="grid gap-2 lg:grid-cols-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3.5 text-slate-400" />
          <input className={`${entrada} pl-9`} placeholder="Buscar por nome ou empresa" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <select className={entrada} value={resp} onChange={(e) => setResp(e.target.value)}>
          <option value="">Todos os responsáveis</option>
          {responsaveis.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select className={entrada} value={serv} onChange={(e) => setServ(e.target.value)}>
          <option value="">Todos os serviços</option>
          {servicos.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      {!d.clientes.length ? (
        <Vazio titulo="Nenhum cliente ainda" texto="Crie um modelo de checklist e cadastre seu primeiro cliente. O checklist e a mensagem de boas-vindas nascem sozinhos.">
          <Botao onClick={novo}><Plus size={18} /> Novo cliente</Botao>
        </Vazio>
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          {nomes.map((nome, idx) => {
            const doCol = lista.filter((c) => c.etapa_atual === idx);
            return (
              <div key={nome} className="space-y-2">
                <p className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {nome}
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700">{doCol.length}</span>
                </p>
                {doCol.map((c) => {
                  const its = d.itens.filter((i) => i.clienteId === c.id);
                  const sit = situacao(c, its, d.cfg);
                  return (
                    <button key={c.id} onClick={() => abrir(c.id)} className="block w-full text-left">
                      <Cartao className={`space-y-2 hover:border-teal-500 ${sit === "travado" ? "border-l-4 border-l-red-500" : sit === "atencao" ? "border-l-4 border-l-amber-400" : ""}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium leading-tight">{c.nome}</p>
                            <p className="text-xs text-slate-500">{c.empresa}</p>
                          </div>
                          <Selo s={sit} />
                        </div>
                        <Barra valor={progresso(its)} />
                        <p className="text-xs text-slate-500">
                          {progresso(its)}% · {Math.max(0, diasAtraso(c.inicio))} dias · {c.responsavel}
                        </p>
                      </Cartao>
                    </button>
                  );
                })}
                {!doCol.length && <p className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400">Ninguém aqui</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
