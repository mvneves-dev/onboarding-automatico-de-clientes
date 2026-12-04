import { ia } from "../nucleo";
import { TIPOS, type Modelo } from "./tipos";

export async function montarModelo(briefing: string, empresa: string, modelo?: Modelo) {
  const texto = await ia.perguntar(JSON.stringify({ briefing, empresa, modelo_atual: modelo }), {
    model: undefined,
    systemPrompt: 'Monte um checklist prático de onboarding em português do Brasil para o serviço descrito. Peça acessos por convite, nunca senha, token ou chave. Não prometa executar ações. Entregue somente JSON válido com nome, descricao e etapas: [{nome,objetivo,itens:[{titulo,instrucao,tipo,responsavel,prazo_dias,obrigatorio}]}]. Tipo deve ser arquivo,dado,acesso,aprovacao,reuniao ou tarefa_interna; responsavel cliente ou equipe; prazo_dias inteiro entre 0 e 365. De 1 a 8 etapas, até 12 itens por etapa. Tudo será revisado antes de salvar.',
    temperature: 0.2,
  });
  const j = JSON.parse(texto);
  if (typeof j.nome !== "string" || !j.nome.trim() || !Array.isArray(j.etapas) || !j.etapas.length || j.etapas.length > 8) throw new Error("Modelo incompleto");
  for (const e of j.etapas) {
    if (typeof e.nome !== "string" || !e.nome.trim() || !Array.isArray(e.itens) || e.itens.length > 12) throw new Error("Etapa inválida");
    for (const i of e.itens) if (!i.titulo?.trim() || !i.instrucao?.trim() || !(i.tipo in TIPOS) || !["cliente", "equipe"].includes(i.responsavel) || !Number.isInteger(i.prazo_dias) || i.prazo_dias < 0 || i.prazo_dias > 365) throw new Error("Item inválido");
  }
  if (JSON.stringify(j).length > 18000) throw new Error("Modelo muito longo");
  return { nome: j.nome.trim(), descricao: typeof j.descricao === "string" ? j.descricao : "", etapas: j.etapas, exemplo: false };
}
