import { useCallback, useEffect, useState } from "react";
import { db } from "../nucleo";
import type { Cliente, Config, ItemCliente, Mensagem, Modelo, Resposta } from "./tipos";

function colecao<T extends { id: string; criado_em: string; atualizado_em: string }>(nome: string) {
  const c = db.colecao<T>(nome);
  return { ...c, atualizar: (id: string, dados: Partial<T>) => c.atualizar(id, { exemplo: false, ...dados }) };
}

export const col = {
  clientes: colecao<Cliente>("clientes"),
  itens: colecao<ItemCliente>("itens_cliente"),
  msgs: colecao<Mensagem>("mensagens"),
  modelos: colecao<Modelo>("modelos"),
  respostas: colecao<Resposta>("base_respostas"),
  config: db.colecao<Config>("configuracoes"),
};

export type CfgDados = Omit<Config, "id" | "criado_em" | "atualizado_em"> & { id?: string };

export const CFG_PADRAO: CfgDados = {
  empresa: "Sua Empresa",
  cor: "#0f766e",
  assinatura: "Equipe Sua Empresa",
  agenda: "",
  modo: "aprovar_todas",
  diasTravado: 3,
  semExemplo: false,
};

export type Dados = {
  clientes: Cliente[];
  itens: ItemCliente[];
  msgs: Mensagem[];
  modelos: Modelo[];
  respostas: Resposta[];
  cfg: CfgDados;
  recarregar: () => Promise<void>;
};

type Estado = Omit<Dados, "recarregar">;
const VAZIO: Estado = { clientes: [], itens: [], msgs: [], modelos: [], respostas: [], cfg: CFG_PADRAO };

export function useDados() {
  const [e, setE] = useState<Estado>(VAZIO);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      const [clientes, itens, msgs, modelos, respostas, cfgs] = await Promise.all([
        col.clientes.listar(),
        col.itens.listar(),
        col.msgs.listar(),
        col.modelos.listar(),
        col.respostas.listar(),
        col.config.listar(),
      ]);
      setE({ clientes, itens, msgs, modelos, respostas, cfg: { ...CFG_PADRAO, ...(cfgs[0] ?? {}) } });
      setErro("");
    } catch {
      setErro("Não foi possível carregar os dados. Verifique a conexão e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  useEffect(() => db.observar(() => { void recarregar(); }), [recarregar]);

  return { d: { ...e, recarregar } as Dados, carregando, erro };
}

export async function salvarConfig(cfg: CfgDados) {
  const { id, ...resto } = cfg;
  if (id) await col.config.atualizar(id, resto);
  else await col.config.criar(resto);
}
