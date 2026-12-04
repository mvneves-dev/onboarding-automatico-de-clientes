import { Check, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { Aviso, Botao, Cartao, entrada, Vazio } from "../components/ui";
import { col, type Dados } from "../lib/dados";
import { waLink } from "../lib/util";

export default function Aprovar({ d }: { d: Dados }) {
  const [edit, setEdit] = useState<Record<string, string>>({});
  const [erro, setErro] = useState("");
  const saida = d.msgs.filter((m) => m.direcao === "saida");
  const espera = saida.filter((m) => m.status === "aguardando_aprovacao");
  const prontas = saida.filter((m) => m.status === "aprovada");
  const nome = (id: string) => d.clientes.find((c) => c.id === id);

  async function agir(fn: () => Promise<unknown>) {
    setErro("");
    try {
      await fn();
      await d.recarregar();
    } catch {
      setErro("Não foi possível salvar. Tente de novo.");
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Aprovar</h1>
      <Aviso>Revise e aprove as mensagens. Abrir o WhatsApp prepara o texto; depois de enviar na conversa, volte e confirme o envio aqui. Nada sai sozinho.</Aviso>
      {erro && <Aviso tom="erro">{erro}</Aviso>}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Esperando aprovação ({espera.length})</h2>
          {espera.length > 1 && (
            <Botao v="claro" onClick={() => agir(() => Promise.all(espera.map((m) => col.msgs.atualizar(m.id, { status: "aprovada", texto: edit[m.id] ?? m.texto }))))}>
              <Check size={16} /> Aprovar todas
            </Botao>
          )}
        </div>
        {!espera.length && <Vazio titulo="Nada para aprovar" texto="Quando você cadastrar um cliente ou preparar um lembrete na ficha, a mensagem aparece aqui para revisão." />}
        <div className="grid gap-3 lg:grid-cols-2">
          {espera.map((m) => {
            const c = nome(m.clienteId);
            return (
              <Cartao key={m.id} className="space-y-2">
                <p className="text-sm font-medium">{c?.nome} <span className="font-normal text-slate-500">· {m.tipo.replace("_", " ")}</span></p>
                <textarea className={`${entrada} min-h-[140px] py-2`} value={edit[m.id] ?? m.texto} onChange={(e) => setEdit({ ...edit, [m.id]: e.target.value })} />
                <div className="flex gap-2">
                  <Botao onClick={() => agir(() => col.msgs.atualizar(m.id, { status: "aprovada", texto: edit[m.id] ?? m.texto }))}><Check size={16} /> Aprovar</Botao>
                  <Botao v="perigo" onClick={() => window.confirm("Descartar esta mensagem?") && agir(() => col.msgs.atualizar(m.id, { status: "descartada" }))}><Trash2 size={16} /> Descartar</Botao>
                </div>
              </Cartao>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Aprovadas, prontas para enviar ({prontas.length})</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {prontas.map((m) => {
            const c = nome(m.clienteId);
            return (
              <Cartao key={m.id} className="space-y-2">
                <p className="text-sm font-medium">{c?.nome}</p>
                <p className="whitespace-pre-wrap text-sm text-slate-700">{m.texto}</p>
                {c?.exemplo ? (
                  <p className="text-xs text-slate-500">Cliente de exemplo: nada é enviado.</p>
                ) : c?.telefone && !c.saiu ? (
                  <a
                    href={c ? waLink(c.telefone, m.texto) : "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white"
                  >
                    <Send size={16} /> Abrir no WhatsApp
                  </a>
                ) : <p className="text-xs text-slate-500">Confira o telefone e a permissão de contato do cliente.</p>}
                {!c?.exemplo && c && <Botao v="claro" onClick={() => agir(() => col.msgs.atualizar(m.id, { status: "enviada", exemplo: false }))}>Confirmar que enviei</Botao>}
              </Cartao>
            );
          })}
        </div>
        {!prontas.length && <p className="text-sm text-slate-500">Nenhuma mensagem aprovada esperando envio.</p>}
      </section>
    </div>
  );
}
