import axios from "axios";
import { apiUrl } from "./api";
import { apiVersion } from "./clientConfig";
import { fetchAllPages } from "./pagination";

/**
 * Análises no CMS (specs/022-fase4-dominio-arquivos/contracts/consumers.md §2). Na v2 a lista vem
 * paginada e SEM o laudo (`pdf`), que é carregado só ao abrir o modal; o status muda só `active`.
 */

export const isAnalysisV2 = () => apiVersion("analysis") === "v2";

const LEGACY_INCLUDES =
  "includes=consultant,producer,culture,investment,product";

/** Todas as análises exportadas, no formato que as telas já consomem. */
export async function fetchAllAnalyses(): Promise<any[]> {
  if (isAnalysisV2()) return fetchAllPages("/analysis");
  const response = await axios.get(apiUrl(`/analysis?${LEGACY_INCLUDES}`));
  return response.data?.analysiss ?? [];
}

/** Análise com o laudo (modal "Mostrar"). Na v1 o laudo já vem na lista: devolve `fallback`. */
export async function getAnalysis(
  id: number | string,
  fallback?: any,
): Promise<any> {
  if (!isAnalysisV2()) return fallback;
  const response = await axios.get(apiUrl(`/analysis/${id}`));
  return { ...fallback, ...response.data?.analysis };
}

/** Botão de status: v1 = `PATCH analysis/:id` com `{ id, active }` (como o postType); v2 = `{ active }`. */
export async function setAnalysisActive(id: number | string, active: boolean) {
  return axios.patch(
    apiUrl(`/analysis/${id}`),
    isAnalysisV2() ? { active } : { id: Number(id), active },
  );
}

const formatLimit = (value: number, decimals: number) =>
  value.toLocaleString("pt-BR", {
    minimumFractionDigits: Number.isInteger(value) ? decimals : 0,
    maximumFractionDigits: 2,
  });

/**
 * Coluna "Dose limitada" do CSV (specs/024 data-model §4): o limite que definiu a dose de uma
 * recomendação de nutrição. Registros anteriores à spec 024 só têm `boronLimited` (limite 3,5).
 * Fertilidade (tipo sem "PLANTAS") fica vazia.
 */
export function doseLimitLabel(
  report: any,
  tipoAplicacao?: string | null,
): string {
  if (!tipoAplicacao?.includes("PLANTAS")) return "";
  const limit = report?.doseLimit;
  const limitKg = Number(limit?.limitKg);
  if (limit?.reason === "lineDose" && limitKg > 0) {
    return `Na linha (${formatLimit(limitKg, 0)} kg/ha)`;
  }
  if (limit?.reason === "boron" && limitKg > 0) {
    return `Boro (${formatLimit(limitKg, 1)} kg/ha)`;
  }
  if (report?.boronLimited === true) return "Boro (3,5 kg/ha)";
  return "Não";
}
