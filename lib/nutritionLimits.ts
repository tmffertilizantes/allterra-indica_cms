import { api } from "./api";

/**
 * Limites de boro configuráveis (specs/024-limite-boro-configuravel,
 * contracts/nutrition-limits-api.md §2–§3). Faixas e mensagens iguais às da v2, para dar retorno
 * imediato no formulário; a v2 é a fonte da verdade e recusa o que passar daqui.
 */
export type NutritionLimits = { boronKg: number; lineDoseKg: number };

export type NutritionLimitsAdmin = NutritionLimits & {
  defaults: NutritionLimits;
  ranges: Record<keyof NutritionLimits, { min: number; max: number }>;
  updatedAt: string | null;
  updatedByName: string | null;
};

export const NUTRITION_LIMITS_DEFAULTS: NutritionLimits = {
  boronKg: 3,
  lineDoseKg: 100,
};

export const NUTRITION_LIMITS_RANGES: NutritionLimitsAdmin["ranges"] = {
  boronKg: { min: 0.1, max: 50 },
  lineDoseKg: { min: 1, max: 10000 },
};

export const NUTRITION_LIMITS_MESSAGES: Record<keyof NutritionLimits, string> =
  {
    boronKg: "Informe um limite de boro entre 0,1 e 50 kg/ha",
    lineDoseKg: "Informe uma dose máxima na linha entre 1 e 10.000 kg/ha",
  };

/** "2,5", "2.5" ou " 100 " → número; vazio, texto ou mais de um separador → `null`. */
export function parseDecimal(text: string): number | null {
  const value = String(text ?? "").trim();
  if (!/^\d+([.,]\d+)?$/.test(value)) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

/** Mensagem por campo fora da faixa (ou não numérico); `{}` quando está tudo certo. */
export function validateLimits(values: {
  boronKg: number | null;
  lineDoseKg: number | null;
}): Partial<Record<keyof NutritionLimits, string>> {
  const errors: Partial<Record<keyof NutritionLimits, string>> = {};
  for (const key of ["boronKg", "lineDoseKg"] as const) {
    const value = values[key];
    const { min, max } = NUTRITION_LIMITS_RANGES[key];
    if (value === null || !(value >= min && value <= max)) {
      errors[key] = NUTRITION_LIMITS_MESSAGES[key];
    }
  }
  return errors;
}

/** Valor para um campo editável: vírgula decimal, sem separador de milhar ("2,5", "10000"). */
export function toFieldValue(value: number): string {
  return String(value).replace(".", ",");
}

/** Número em pt-BR para textos ("2,5", "100", "10.000"). */
export function formatKg(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export async function fetchNutritionLimitsAdmin(): Promise<NutritionLimitsAdmin> {
  const res = await api.get("/core/nutrition-limits/admin");
  return res.data.limits;
}

export async function saveNutritionLimits(
  values: NutritionLimits,
): Promise<NutritionLimitsAdmin> {
  const res = await api.put("/core/nutrition-limits", {
    boronLimitKg: values.boronKg,
    lineDoseLimitKg: values.lineDoseKg,
  });
  return res.data.limits;
}
