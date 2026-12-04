import { addDays, differenceInCalendarDays, format } from "date-fns";
import type { CfgDados } from "./dados";
import type { Cliente, ItemCliente, Situacao } from "./tipos";

export const hojeISO = () => format(new Date(), "yyyy-MM-dd");
export const addDias = (iso: string, n: number) => format(addDays(new Date(iso + "T12:00:00"), n), "yyyy-MM-dd");
export const fmtData = (iso?: string) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
export const diasAtraso = (iso: string) => differenceInCalendarDays(new Date(), new Date(iso.slice(0, 10) + "T12:00:00"));
export const tokenNovo = () =>
  Array.from({ length: 40 }, () => Math.random().toString(36).slice(2, 3) || "x").join("");
export const normTel = (t: string) => {
  const n = t.replace(/\D/g, "");
  return [10, 11].includes(n.length) ? "55" + n : n;
};
export const waLink = (tel: string, texto: string) => `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
export const primeiroNome = (c: Cliente) => c.nome.split(" ")[0];

const aberto = (i: ItemCliente) => i.status === "pendente" || i.status === "recusado";
export const pendentesCliente = (its: ItemCliente[]) => its.filter((i) => i.responsavel === "cliente" && aberto(i));

export function progresso(its: ItemCliente[]) {
  const v = its.filter((i) => i.status !== "dispensado");
  if (!v.length) return 0;
  return Math.round((v.filter((i) => i.status === "aprovado" || i.status === "enviado").length / v.length) * 100);
}

export function situacao(c: Cliente, its: ItemCliente[], cfg: CfgDados): Situacao {
  if (c.status === "concluido") return "concluido";
  if (c.status === "pausado") return "pausado";
  const max = Math.max(0, ...pendentesCliente(its).map((i) => diasAtraso(i.vence_em)));
  if (max >= cfg.diasTravado) return "travado";
  if (max >= 1) return "atencao";
  return "no_prazo";
}

const RANK: Record<string, number> = { dado: 0, aprovacao: 1, reuniao: 2, acesso: 3, arquivo: 4 };
export function maisFacil(its: ItemCliente[]) {
  return [...pendentesCliente(its)].sort((a, b) => (RANK[a.tipo] ?? 9) - (RANK[b.tipo] ?? 9))[0];
}

export function msgBoasVindas(c: Cliente, its: ItemCliente[], cfg: CfgDados) {
  const f = maisFacil(its);
  return `Olá, ${primeiroNome(c)}! Que bom ter você com a ${cfg.empresa}.\nAgora vamos reunir o que precisamos para começar o seu ${c.servico}. ${c.responsavel} acompanha tudo com você.\n${f ? `Pode começar por: ${f.titulo}.` : ""} Responda por aqui para combinarmos a entrega.\n${cfg.assinatura}`;
}

export function msgLembrete(c: Cliente, its: ItemCliente[], cfg: CfgDados) {
  const lista = pendentesCliente(its).slice(0, 2).map((i) => i.titulo).join(" e ");
  return `Oi, ${primeiroNome(c)}! Passando para ajudar: ainda falta ${lista}.\nSe algum passo estiver confuso, é só responder aqui que a gente te ajuda.\n${cfg.assinatura}`;
}

export function resumoCliente(c: Cliente, its: ItemCliente[], cfg: CfgDados) {
  const ok = its.filter((i) => i.status === "aprovado" || i.status === "enviado").length;
  const pend = pendentesCliente(its);
  const sit = situacao(c, its, cfg);
  const atraso = Math.max(0, ...pend.map((i) => diasAtraso(i.vence_em)));
  return [
    `Já veio: ${ok} de ${its.length} itens.`,
    pend.length ? `Falta: ${pend.slice(0, 3).map((i) => i.titulo).join(", ")}${pend.length > 3 ? "..." : ""}.` : "Falta: nada do lado do cliente.",
    sit === "travado" ? `Travou: item vencido há ${atraso} dias. Próximo passo: ligar para o cliente.` : "Próximo passo: acompanhar o prazo dos itens abertos.",
  ];
}
