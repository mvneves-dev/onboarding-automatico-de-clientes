import { Copy, ExternalLink, Eye, MessageCircle, Pause, Play, UserCheck } from "lucide-react";
import { useRef, useState } from "react";
import { Aviso, Barra, Botao, Cartao, entrada, Selo } from "../components/ui";
import { col, type Dados } from "../lib/dados";
import type { ItemCliente } from "../lib/tipos";
import { fmtData, hojeISO, msgLembrete, progresso, resumoCliente, situacao, waLink } from "../lib/util";
import Checklist from "./Checklist";
import Portal from "./Portal";

export default function Ficha({ d, id, fechar }: { d: Dados; id: string; fechar: () => void }) {
  const gravando = useRef(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [portal, setPortal] = useState(false);
  const c = d.clientes.find((x) => x.id === id);
  if (!c) return null;
  const its = d.itens.filter((i) => i.clienteId === id).sort((a, b) => a.etapa - b.etapa);
  const ms = d.msgs.filter((m) => m.clienteId === id).sort((a, b) => a.criado_em.localeCompare(b.criado_em));
  const etapas = d.modelos.find((m) => m.id === c.modeloId)?.etapas.map((e) => e.nome) ?? [];
  const sit = situacao(c, its, d.cfg);
  const lembreteHoje = ms.some((m) => m.tipo === "lembrete" && m.criado_em.slice(0, 10) === hojeISO());

  async function agir(fn: () => Promise<unknown>) {
    if (gravando.current) return false;
    gravando.current = true;
    setOcupado(true);
    setErro("");
    try {
      await fn();
      await d.recarregar();
      return true;
    } catch {
      setErro("Não foi possível salvar. Tente de novo.");
      return false;
    } finally {
      gravando.current = false;
      setOcupado(false);
    }
  }
  const mudarItem = (iid: string, p: Partial<ItemCliente>) => agir(() => col.itens.atualizar(iid, p));

  return (
    <div className="space-y-4">
      {erro && <Aviso tom="erro">{erro}</Aviso>}
      <Cartao className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-lg font-semibold">{c.nome}</p>
            <p className="text-sm text-slate-500">{c.empresa} · {c.servico} · início {fmtData(c.inicio)} · responsável {c.responsavel}</p>
          </div>
          <div className="flex gap-2">
            {c.humano && <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-800">Conversa assumida</span>}
            <Selo s={sit} />
          </div>
        </div>
        <Barra valor={progresso(its)} />
        <div className="flex flex-wrap gap-2">
          <Botao v="claro" onClick={() => setPortal(true)}><Eye size={16} /> Ver prévia interna</Botao>
          <p className="w-full text-xs text-slate-500">Prévia para a equipe. Receba os arquivos e as respostas pelo canal combinado com o cliente.</p>
          <Botao v="claro" onClick={() => agir(() => col.clientes.atualizar(c.id, { humano: !c.humano }))}>
            <UserCheck size={16} /> {c.humano ? "Devolver à rotina" : "Assumir conversa"}
          </Botao>
          <Botao v="claro" disabled={c.status === "concluido"} onClick={() => agir(() => col.clientes.atualizar(c.id, { status: c.status === "pausado" ? "ativo" : "pausado" }))}>
            {c.status === "pausado" ? <><Play size={16} /> Retomar</> : <><Pause size={16} /> Pausar</>}
          </Botao>
          <Botao disabled={c.status === "concluido"} onClick={() => agir(() => col.clientes.atualizar(c.id, { status: "concluido", concluido_em: hojeISO() }))}>Concluir onboarding</Botao>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Etapa:</span>
          <select className={`${entrada} !w-auto`} value={c.etapa_atual} onChange={(e) => agir(() => col.clientes.atualizar(c.id, { etapa_atual: Number(e.target.value) }))}>
            {etapas.map((n, i) => <option key={n + i} value={i}>{n}</option>)}
          </select>
        </div>
      </Cartao>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-2 font-semibold">Checklist {ocupado && <span className="text-xs font-normal text-slate-400">salvando...</span>}</h3>
          <fieldset disabled={ocupado}><Checklist its={its} etapas={etapas} mudar={mudarItem} /></fieldset>
        </div>
        <div className="space-y-4">
          <Cartao>
            <h3 className="mb-2 font-semibold">Resumo</h3>
            {resumoCliente(c, its, d.cfg).map((l) => <p key={l} className="mb-1 text-sm text-slate-700">{l}</p>)}
            <p className="mt-2 text-xs text-slate-400">Montado pelo sistema a partir do checklist.</p>
          </Cartao>
          <Cartao className="space-y-2">
            <h3 className="font-semibold">Mensagens</h3>
            <Botao
              v="claro"
              className="w-full"
              disabled={ocupado || lembreteHoje || d.cfg.modo === "pausado" || c.humano || c.saiu || c.status !== "ativo"}
              title={lembreteHoje ? "Já existe um lembrete hoje" : ""}
              onClick={() =>
                agir(() =>
                  col.msgs.criar({ clienteId: c.id, canal: "whatsapp", direcao: "saida", tipo: "lembrete", texto: msgLembrete(c, its, d.cfg), gerada_por_ia: false, status: "aguardando_aprovacao", exemplo: c.exemplo }),
                )
              }
            >
              <MessageCircle size={16} /> Preparar lembrete
            </Botao>
            {lembreteHoje && <p className="text-xs text-slate-500">Já há um lembrete de hoje. Só um por dia.</p>}
            <div className="max-h-72 space-y-2 overflow-auto">
              {ms.map((m) => (
                <div key={m.id} className={`rounded-lg p-2 text-sm ${m.direcao === "entrada" ? "bg-slate-100" : "bg-teal-50"}`}>
                  <p className="whitespace-pre-wrap">{m.texto}</p>
                  <p className="mt-1 text-xs text-slate-500">{m.direcao === "entrada" ? "Cliente" : "Equipe"} · {m.status.replace("_", " ")} · {fmtData(m.criado_em)}</p>
                </div>
              ))}
              {!ms.length && <p className="text-sm text-slate-500">Nenhuma mensagem ainda.</p>}
            </div>
            {!c.exemplo && (
              <a className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-teal-700" target="_blank" rel="noreferrer" href={waLink(c.telefone, "")}>
                <ExternalLink size={14} /> Abrir conversa no WhatsApp
              </a>
            )}
          </Cartao>
        </div>
      </div>
      {portal && <Portal d={d} c={c} its={its} etapas={etapas} fechar={() => setPortal(false)} />}
    </div>
  );
}
