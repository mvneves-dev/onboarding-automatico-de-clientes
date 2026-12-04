import { CfgDados, col, salvarConfig } from "./dados";
import type { Cliente, ItemCliente, Modelo } from "./tipos";
import { addDias, msgBoasVindas, normTel, tokenNovo } from "./util";

export type FormCliente = {
  nome: string;
  empresa: string;
  telefone: string;
  email: string;
  servico: string;
  responsavel: string;
  inicio: string;
};

export async function criarCliente(f: FormCliente, modelo: Modelo, cfg: CfgDados, etapa = 0, exemplo = false, criacaoId = tokenNovo()) {
  const existente = (await col.clientes.listar()).find(c => c.criacao_id === criacaoId);
  let cliente = existente ?? await col.clientes.criar({
    ...f,
    telefone: normTel(f.telefone),
    modeloId: modelo.id,
    etapa_atual: etapa,
    status: "pausado",
    humano: false,
    saiu: false,
    token_portal: tokenNovo(),
    exemplo,
    criacao_id: criacaoId,
    cadastro_pronto: false,
  });
  const itens = (await col.itens.listar()).filter(i => i.clienteId === cliente.id);
  for (const [e, et] of modelo.etapas.entries()) {
    for (const [ii, i] of et.itens.entries()) {
      const chave = `${e}:${ii}`;
      if (!itens.some(it => it.chave_origem === chave)) itens.push(await col.itens.criar({
          clienteId: cliente.id,
          etapa: e,
          titulo: i.titulo,
          instrucao: i.instrucao,
          tipo: i.tipo,
          responsavel: i.responsavel,
          vence_em: addDias(f.inicio, i.prazo_dias),
          status: e < etapa ? "aprovado" : "pendente",
          exemplo,
          chave_origem: chave,
        }));
    }
  }
  if (etapa === 0 && !(await col.msgs.listar()).some(m => m.clienteId === cliente.id && m.tipo === "boas_vindas")) {
    await col.msgs.criar({
      clienteId: cliente.id,
      canal: "whatsapp",
      direcao: "saida",
      tipo: "boas_vindas",
      texto: msgBoasVindas(cliente, itens, cfg),
      gerada_por_ia: false,
      status: "aguardando_aprovacao",
      exemplo,
    });
  }
  cliente = await col.clientes.atualizar(cliente.id, { status: "ativo", cadastro_pronto: true, exemplo });
  return { cliente, itens };
}

export async function apagarExemplo(cfg: CfgDados) {
  const [cs, its, ms, mo, rs] = await Promise.all([
    col.clientes.listar(),
    col.itens.listar(),
    col.msgs.listar(),
    col.modelos.listar(),
    col.respostas.listar(),
  ]);
  await salvarConfig({ ...cfg, semExemplo: true });
  const usados = new Set([...cs.filter(c => !c.exemplo).map(c => c.id), ...its.filter(i => !i.exemplo).map(i => i.clienteId), ...ms.filter(m => !m.exemplo).map(m => m.clienteId)]);
  const modelosUsados = new Set(cs.filter(c => usados.has(c.id)).map(c => c.modeloId));
  for (const c of cs.filter(c => c.exemplo && usados.has(c.id))) await col.clientes.atualizar(c.id, { exemplo: false });
  for (const m of mo.filter(m => m.exemplo && modelosUsados.has(m.id))) await col.modelos.atualizar(m.id, { exemplo: false });
  const tudo: Promise<unknown>[] = [];
  cs.filter((x) => x.exemplo && !usados.has(x.id)).forEach((x) => tudo.push(col.clientes.remover(x.id)));
  its.filter((x) => x.exemplo && !usados.has(x.clienteId)).forEach((x) => tudo.push(col.itens.remover(x.id)));
  ms.filter((x) => x.exemplo && !usados.has(x.clienteId)).forEach((x) => tudo.push(col.msgs.remover(x.id)));
  mo.filter((x) => x.exemplo && !modelosUsados.has(x.id)).forEach((x) => tudo.push(col.modelos.remover(x.id)));
  rs.filter((x) => x.exemplo).forEach((x) => tudo.push(col.respostas.remover(x.id)));
  await Promise.all(tudo);
  await salvarConfig({ ...cfg, semExemplo: true });
}

export const patchCliente = (c: Cliente, p: Partial<Cliente>) => col.clientes.atualizar(c.id, { ...p, exemplo: false });
