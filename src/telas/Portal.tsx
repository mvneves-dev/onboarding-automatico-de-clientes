import { useState } from "react";
import { Aviso, Barra, Botao, entrada, Modal } from "../components/ui";
import { col, type Dados } from "../lib/dados";
import type { Cliente, ItemCliente } from "../lib/tipos";
import { TIPOS } from "../lib/tipos";
import { fmtData, pendentesCliente, primeiroNome, progresso } from "../lib/util";

const ACAO: Record<string, string> = {
  arquivo: "Enviar arquivo",
  dado: "Preencher dados",
  acesso: "Já dei o acesso",
  aprovacao: "Aprovar",
  reuniao: "Escolher horário",
};

export default function Portal({ d, c, its, etapas, fechar }: { d: Dados; c: Cliente; its: ItemCliente[]; etapas: string[]; fechar: () => void }) {
  const [duvida, setDuvida] = useState("");
  const [resp, setResp] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [ajuste, setAjuste] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [aviso, setAviso] = useState("");
  const faltam = pendentesCliente(its).length;
  const cor = d.cfg.cor;

  async function marcar(i: ItemCliente) {
    if (salvando) return;
    setSalvando(true); setErro("");
    try {
      await col.itens.atualizar(i.id, { status: "enviado" });
      await col.clientes.atualizar(c.id, { ultima_acao_cliente_em: new Date().toISOString() } as Partial<Cliente>);
      await d.recarregar();
    } catch { setErro("Não consegui registrar agora. Tente novamente."); }
    finally { setSalvando(false); }
  }

  async function pedirAjuste(i: ItemCliente) {
    if (!motivo.trim()) { setErro("Descreva o que precisa de ajuste."); return; }
    if (salvando) return;
    setSalvando(true); setErro("");
    try {
      await col.msgs.criar({ clienteId: c.id, canal: "portal", direcao: "entrada", tipo: "pedido_ajuste", texto: `Ajuste em ${i.titulo}: ${motivo.trim()}`, gerada_por_ia: false, status: "aprovada", exemplo: c.exemplo });
      await d.recarregar();
      setAjuste(null); setMotivo(""); setAviso("Pedido de ajuste registrado. A aprovação continua pendente.");
    } catch { setErro("Não consegui registrar o ajuste. Seu texto continua aqui para tentar novamente."); }
    finally { setSalvando(false); }
  }

  async function perguntar() {
    const q = duvida.trim();
    if (!q || salvando) return;
    setSalvando(true); setErro("");
    let r: string;
    if (/senha|password/i.test(q)) {
      r = "Nunca pedimos senha. Se você já enviou alguma, troque a senha agora e dê o acesso por convite, adicionando o e-mail da nossa empresa como administrador.";
    } else {
      const palavras = q.toLowerCase().split(/\W+/).filter((p) => p.length > 3);
      const achou = d.respostas
        .map((x) => ({ x, pts: palavras.filter((p) => x.pergunta.toLowerCase().includes(p)).length }))
        .sort((a, b) => b.pts - a.pts)[0];
      r = achou && achou.pts > 0 ? achou.x.resposta : "Ainda não tenho essa resposta. A equipe vai responder você em breve.";
    }
    try {
      await col.msgs.criar({ clienteId: c.id, canal: "portal", direcao: "entrada", tipo: "duvida", texto: q, gerada_por_ia: false, status: "aprovada", exemplo: c.exemplo });
      await d.recarregar();
      setResp(r); setDuvida("");
    } catch { setErro("Não consegui registrar sua dúvida. Seu texto continua aqui para tentar novamente."); }
    finally { setSalvando(false); }
  }

  return (
    <Modal titulo="Prévia do portal do cliente" fechar={fechar}>
      <div className="mx-auto max-w-xl space-y-4">
        <Aviso>Prévia para a equipe. Confirmar um item registra a entrega local; pedir ajuste registra uma mensagem e mantém a aprovação pendente. O upload real de arquivos pelo cliente, por link público, não está ligado neste sistema.</Aviso>
        {erro && <div role="alert"><Aviso tom="erro">{erro}</Aviso></div>}
        {aviso && <p role="status" className="text-sm text-teal-800">{aviso}</p>}
        <div className="rounded-xl p-5 text-white" style={{ background: cor }}>
          <p className="text-xs uppercase tracking-widest opacity-80">{d.cfg.empresa}</p>
          <p className="mt-1 text-xl font-semibold">Olá, {primeiroNome(c)}. {faltam ? `Faltam ${faltam} itens para começarmos.` : "Está tudo certo por aqui."}</p>
          <div className="mt-3 rounded-full bg-white/30"><div className="h-2 rounded-full bg-white" style={{ width: `${progresso(its)}%` }} /></div>
        </div>
        {["cliente", "equipe"].map((quem) => {
          const lista = its.filter((i) => i.responsavel === quem && i.status !== "dispensado");
          if (!lista.length) return null;
          return (
            <div key={quem} className="space-y-2">
              <p className="text-sm font-semibold">{quem === "cliente" ? "Com você" : "Com a gente"}</p>
              {lista.map((i) => {
                const feito = i.status === "aprovado" || i.status === "enviado";
                return (
                  <div key={i.id} className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-sm font-medium">{i.titulo}</p>
                    <p className="text-xs text-slate-500">{etapas[i.etapa]} · {TIPOS[i.tipo]} · até {fmtData(i.vence_em)}</p>
                    <p className="mt-1 text-sm text-slate-700">{i.instrucao}</p>
                    {i.status === "recusado" && <p className="mt-1 text-xs text-red-700">Precisa de ajuste: {i.motivo_recusa}</p>}
                    {quem === "cliente" && !feito && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {i.tipo === "aprovacao" && <Botao v="claro" disabled={salvando} onClick={() => { setAjuste(i.id); setMotivo(""); setErro(""); setAviso(""); }}>Pedir ajuste</Botao>}
                        {i.tipo === "reuniao" && d.cfg.agenda ? (
                          <a href={d.cfg.agenda} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-medium text-white" style={{ background: cor }}>Abrir agenda</a>
                        ) : null}
                        <Botao disabled={salvando} onClick={() => marcar(i)}>{ACAO[i.tipo]}</Botao>
                      </div>
                    )}
                    {ajuste === i.id && (
                      <div className="mt-3 space-y-2">
                        <label className="block text-sm">O que precisa mudar?<textarea className={`${entrada} mt-1 min-h-24 py-2`} value={motivo} onChange={e => setMotivo(e.target.value)} /></label>
                        <div className="flex flex-wrap gap-2"><Botao disabled={salvando} onClick={() => pedirAjuste(i)}>Registrar pedido de ajuste</Botao><Botao v="claro" disabled={salvando} onClick={() => setAjuste(null)}>Cancelar</Botao></div>
                      </div>
                    )}
                    {feito && <p className="mt-1 text-xs font-medium text-emerald-700">{i.status === "aprovado" ? "Concluído" : "Recebido, estamos conferindo"}</p>}
                  </div>
                );
              })}
            </div>
          );
        })}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-sm font-semibold">Tenho uma dúvida</p>
          <div className="flex flex-col gap-2 lg:flex-row">
            <input className={entrada} placeholder="Escreva sua dúvida" value={duvida} onChange={(e) => setDuvida(e.target.value)} />
            <Botao disabled={salvando} onClick={perguntar}>Perguntar</Botao>
          </div>
          {resp && <p className="rounded-lg bg-slate-100 p-3 text-sm">{resp}</p>}
          <p className="text-xs text-slate-400">A resposta vem da Base de respostas, por busca de palavras. Não é uma I.A.</p>
        </div>
      </div>
    </Modal>
  );
}
