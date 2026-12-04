import FilaDeEntrega from "../components/FilaDeEntrega";
import { AlertTriangle, ClipboardCheck, Clock, Copy, Users } from "lucide-react";
import { useState } from "react";
import { Aviso, Botao, Cartao, Selo } from "../components/ui";
import type { Dados } from "../lib/dados";
import { diasAtraso, pendentesCliente, situacao } from "../lib/util";

export default function Hoje({ d, abrir, irAprovar }: { d: Dados; abrir: (id: string) => void; irAprovar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  const linhas = d.clientes.map((c) => {
    const its = d.itens.filter((i) => i.clienteId === c.id);
    return { c, its, sit: situacao(c, its, d.cfg) };
  });
  const ativos = linhas.filter((l) => l.c.status === "ativo");
  const travados = linhas.filter((l) => l.sit === "travado");
  const atencao = linhas.filter((l) => l.sit === "atencao");
  const conferir = d.itens.filter((i) => i.status === "enviado");
  const equipe = d.itens.filter((i) => i.responsavel === "equipe" && i.status === "pendente" && diasAtraso(i.vence_em) >= 0);
  const aprovar = d.msgs.filter((m) => m.status === "aguardando_aprovacao").length;
  const mes = new Date().toISOString().slice(0, 7);
  const concl = d.clientes.filter((c) => c.status === "concluido" && c.concluido_em?.startsWith(mes));
  const medias = concl.map((c) => Math.max(0, diasAtraso(c.inicio) - diasAtraso(c.concluido_em!)));
  const media = medias.length ? Math.round(medias.reduce((a, b) => a + b, 0) / medias.length) : null;

  const resumo = [
    `Resumo do dia (${new Date().toLocaleDateString("pt-BR")})`,
    `Em onboarding: ${ativos.length}. Travados: ${travados.map((l) => l.c.nome).join(", ") || "nenhum"}.`,
    `Itens para conferir: ${conferir.length}. Mensagens esperando aprovação: ${aprovar}.`,
    `Itens da equipe vencendo hoje ou atrasados: ${equipe.length}.`,
  ].join("\n");

  const cards = [
    { t: "Em onboarding", v: ativos.length, i: Users },
    { t: "Travados", v: travados.length, i: AlertTriangle },
    { t: "Esperando a equipe", v: conferir.length + equipe.length, i: ClipboardCheck },
    { t: "Concluídos no mês", v: concl.length, i: Clock },
  ];

  const precisa = [...travados, ...atencao];

  return (
    <div className="space-y-5">
      <header><h1 className="text-2xl font-semibold">Operação de novos clientes</h1><p className="text-sm text-slate-600">Do primeiro contato à primeira entrega, com responsabilidades claras.</p></header>
      <FilaDeEntrega d={d} abrir={abrir} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((k) => (
          <Cartao key={k.t}>
            <k.i size={18} className="text-teal-700" />
            <p className="mt-2 text-2xl font-semibold">{k.v}</p>
            <p className="text-xs text-slate-500">{k.t}</p>
          </Cartao>
        ))}
        <Cartao className="col-span-2 lg:col-span-1">
          <Clock size={18} className="text-teal-700" />
          <p className="mt-2 text-2xl font-semibold">{media === null ? "—" : media}</p>
          <p className="text-xs text-slate-500">Dias médios até concluir</p>
        </Cartao>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Cartao className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Precisa de você hoje</h2>
          <div className="space-y-2">
            {precisa.map(({ c, its, sit }) => {
              const p = pendentesCliente(its);
              return (
                <button key={c.id} onClick={() => abrir(c.id)} className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50">
                  <div>
                    <p className="text-sm font-medium">{c.nome} <span className="font-normal text-slate-500">· {c.empresa}</span></p>
                    <p className="text-xs text-slate-500">Falta: {p.slice(0, 2).map((i) => i.titulo).join(", ")}. Maior atraso: {Math.max(0, ...p.map((i) => diasAtraso(i.vence_em)))} dias.</p>
                  </div>
                  <Selo s={sit} />
                </button>
              );
            })}
            {conferir.length > 0 && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm">{conferir.length} item(ns) enviados pelo cliente esperando sua conferência. Abra a ficha do cliente para aprovar ou recusar.</p>
            )}
            {aprovar > 0 && (
              <button onClick={irAprovar} className="min-h-[44px] w-full rounded-lg bg-teal-50 p-3 text-left text-sm font-medium text-teal-800">
                {aprovar} mensagem(ns) esperando aprovação. Toque para revisar.
              </button>
            )}
            {!precisa.length && !conferir.length && !aprovar && <p className="text-sm text-slate-500">Tudo em dia por aqui. Nenhum cliente precisa de você agora.</p>}
          </div>
        </Cartao>

        <Cartao>
          <h2 className="mb-2 font-semibold">Resumo do dia</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700">{resumo}</pre>
          <Botao
            v="claro"
            className="mt-3 w-full"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(resumo);
                setCopiado(true);
              } catch {
                setCopiado(false);
              }
            }}
          >
            <Copy size={16} /> {copiado ? "Copiado" : "Copiar resumo"}
          </Botao>
        </Cartao>
      </div>
      <Aviso>Este resumo é montado pelo sistema quando você abre a tela. O envio diário às 8h por WhatsApp ou e-mail não está ligado: copie e mande à mão.</Aviso>
    </div>
  );
}
