import { useState } from "react";
import { Botao, entrada, Cartao } from "../components/ui";
import { TIPOS, type ItemCliente, type StatusItem } from "../lib/tipos";
import { diasAtraso, fmtData } from "../lib/util";

const COR: Record<StatusItem, string> = {
  pendente: "bg-amber-100 text-amber-800",
  enviado: "bg-sky-100 text-sky-800",
  aprovado: "bg-emerald-100 text-emerald-800",
  recusado: "bg-red-100 text-red-800",
  dispensado: "bg-slate-200 text-slate-600",
};

export default function Checklist({
  its,
  etapas,
  mudar,
}: {
  its: ItemCliente[];
  etapas: string[];
  mudar: (id: string, p: Partial<ItemCliente>) => Promise<boolean>;
}) {
  const [recusando, setRecusando] = useState("");
  const [motivo, setMotivo] = useState("");
  const grupos = [...new Set(its.map((i) => i.etapa))].sort((a, b) => a - b);

  return (
    <div className="space-y-4">
      {grupos.map((e) => (
        <div key={e}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{etapas[e] ?? `Etapa ${e + 1}`}</p>
          <div className="space-y-2">
            {its.filter((i) => i.etapa === e).map((i) => {
              const atraso = diasAtraso(i.vence_em);
              const aberto = i.status === "pendente" || i.status === "recusado";
              return (
                <Cartao key={i.id} className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{i.titulo}</p>
                      <p className="text-xs text-slate-500">
                        {TIPOS[i.tipo]} · {i.responsavel === "cliente" ? "com o cliente" : "com a equipe"} · vence {fmtData(i.vence_em)}
                        {aberto && atraso > 0 && <span className="font-medium text-red-600"> · atrasado {atraso} dias</span>}
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COR[i.status]}`}>{i.status}</span>
                  </div>
                  {i.motivo_recusa && i.status === "recusado" && <p className="text-xs text-red-700">Motivo: {i.motivo_recusa}</p>}
                  <div className="flex flex-wrap gap-2">
                    {i.status === "enviado" && (
                      <>
                        <Botao onClick={() => mudar(i.id, { status: "aprovado" })}>Aprovar</Botao>
                        <Botao v="perigo" onClick={() => setRecusando(i.id)}>Recusar</Botao>
                      </>
                    )}
                    {aberto && <Botao v="claro" onClick={() => mudar(i.id, { status: "aprovado" })}>{i.responsavel === "equipe" ? "Concluir" : "Marcar recebido"}</Botao>}
                    {aberto && <Botao v="claro" onClick={() => mudar(i.id, { status: "dispensado" })}>Dispensar</Botao>}
                    {(i.status === "aprovado" || i.status === "dispensado") && <Botao v="claro" onClick={() => mudar(i.id, { status: "pendente" })}>Reabrir</Botao>}
                  </div>
                  {recusando === i.id && (
                    <div className="flex flex-col gap-2 lg:flex-row">
                      <input className={entrada} placeholder="Motivo da recusa (o cliente verá)" value={motivo} onChange={(x) => setMotivo(x.target.value)} />
                      <Botao
                        disabled={!motivo.trim()}
                        onClick={async () => {
                          const salvo = await mudar(i.id, { status: "recusado", motivo_recusa: motivo.trim() });
                          if (salvo) { setRecusando(""); setMotivo(""); }
                        }}
                      >
                        Confirmar
                      </Botao>
                    </div>
                  )}
                </Cartao>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
