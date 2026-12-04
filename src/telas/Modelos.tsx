import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Aviso, Botao, Cartao, entrada, Vazio } from "../components/ui";
import { col, type Dados } from "../lib/dados";
import { ETAPAS_PADRAO, TIPOS, type Modelo, type TipoItem } from "../lib/tipos";
import MontarModelo from "../components/MontarModelo";

export default function Modelos({ d }: { d: Dados }) {
  const [sel, setSel] = useState(d.modelos[0]?.id ?? "");
  const [rascunho, setRascunho] = useState<Modelo | null>(null);
  const [erro, setErro] = useState("");
  const atual = rascunho ?? d.modelos.find((m) => m.id === sel) ?? d.modelos[0];

  async function criar() {
    try {
      const m = await col.modelos.criar({
        nome: "Novo modelo",
        descricao: "",
        etapas: ETAPAS_PADRAO.map((nome) => ({ nome, objetivo: "", itens: [] })),
      });
      await d.recarregar();
      setSel(m.id);
      setRascunho(null);
    } catch {
      setErro("Não foi possível criar o modelo.");
    }
  }

  async function salvar() {
    if (!rascunho) return;
    try {
      const { id, criado_em, atualizado_em, ...resto } = rascunho;
      if (id) await col.modelos.atualizar(id, { ...resto, exemplo: false });
      else { const criado = await col.modelos.criar({ ...resto, exemplo: false }); setSel(criado.id); }
      await d.recarregar();
      setRascunho(null);
    } catch {
      setErro("Não foi possível salvar.");
    }
  }

  const editar = (fn: (m: Modelo) => void) => {
    if (!atual) return;
    const c: Modelo = JSON.parse(JSON.stringify(atual));
    fn(c);
    setRascunho(c);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Modelos</h1>
        <Botao onClick={criar}><Plus size={18} /> Novo modelo</Botao>
      </div>
      {erro && <Aviso tom="erro">{erro}</Aviso>}
      <MontarModelo atual={atual} empresa={d.cfg.empresa} onModelo={setRascunho} />
      {!atual ? (
        <Vazio titulo="Nenhum modelo ainda" texto="Um modelo é o checklist que cada cliente novo recebe. Crie o primeiro e preencha as etapas." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-4">
          <div className="flex gap-2 overflow-auto lg:flex-col">
            {d.modelos.map((m) => (
              <button key={m.id} onClick={() => { setSel(m.id); setRascunho(null); }} className={`min-h-[44px] shrink-0 rounded-lg border px-3 text-left text-sm ${m.id === atual.id ? "border-teal-600 bg-teal-50 font-medium" : "border-slate-200 bg-white"}`}>
                {m.nome}
              </button>
            ))}
          </div>
          <div className="space-y-3 lg:col-span-3">
            <Cartao className="grid gap-2">
              <input className={entrada} value={atual.nome} onChange={(e) => editar((m) => { m.nome = e.target.value; })} />
              <input className={entrada} placeholder="Descrição" value={atual.descricao} onChange={(e) => editar((m) => { m.descricao = e.target.value; })} />
            </Cartao>
            {atual.etapas.map((et, ei) => (
              <Cartao key={ei} className="space-y-2">
                <input className={`${entrada} font-medium`} value={et.nome} onChange={(e) => editar((m) => { m.etapas[ei].nome = e.target.value; })} />
                <input className={entrada} placeholder="Objetivo da mensagem desta etapa" value={et.objetivo} onChange={(e) => editar((m) => { m.etapas[ei].objetivo = e.target.value; })} />
                {et.itens.map((it, ii) => (
                  <div key={ii} className="grid gap-2 rounded-lg bg-slate-50 p-2 lg:grid-cols-12">
                    <input className={`${entrada} lg:col-span-4`} placeholder="Título" value={it.titulo} onChange={(e) => editar((m) => { m.etapas[ei].itens[ii].titulo = e.target.value; })} />
                    <input className={`${entrada} lg:col-span-3`} placeholder="Instrução" value={it.instrucao} onChange={(e) => editar((m) => { m.etapas[ei].itens[ii].instrucao = e.target.value; })} />
                    <select className={`${entrada} lg:col-span-2`} value={it.tipo} onChange={(e) => editar((m) => { m.etapas[ei].itens[ii].tipo = e.target.value as TipoItem; })}>
                      {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select className={`${entrada} lg:col-span-1`} value={it.responsavel} onChange={(e) => editar((m) => { m.etapas[ei].itens[ii].responsavel = e.target.value as "cliente" | "equipe"; })}>
                      <option value="cliente">Cliente</option>
                      <option value="equipe">Equipe</option>
                    </select>
                    <input className={`${entrada} lg:col-span-1`} type="number" min={0} title="Prazo em dias" value={it.prazo_dias} onChange={(e) => editar((m) => { m.etapas[ei].itens[ii].prazo_dias = Number(e.target.value); })} />
                    <Botao v="perigo" className="lg:col-span-1" onClick={() => editar((m) => { m.etapas[ei].itens.splice(ii, 1); })}><Trash2 size={16} /></Botao>
                  </div>
                ))}
                <Botao v="claro" onClick={() => editar((m) => { m.etapas[ei].itens.push({ titulo: "", instrucao: "", tipo: "arquivo", responsavel: "cliente", prazo_dias: 3, obrigatorio: true }); })}>
                  <Plus size={16} /> Adicionar item
                </Botao>
              </Cartao>
            ))}
            <p className="text-xs text-slate-500">Prazo em dias a partir do início do cliente. Mudanças valem só para clientes novos.</p>
            <div className="flex gap-2">
              <Botao disabled={!rascunho} onClick={salvar}>Salvar modelo</Botao>
              {rascunho && <Botao v="claro" onClick={() => setRascunho(null)}>Descartar mudanças</Botao>}
              <Botao v="perigo" onClick={async () => { if (window.confirm("Apagar este modelo? Clientes existentes continuam.")) { await col.modelos.remover(atual.id); setRascunho(null); await d.recarregar(); } }}>Apagar</Botao>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
