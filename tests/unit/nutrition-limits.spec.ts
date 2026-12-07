/**
 * Unidade: lib/nutritionLimits.ts (specs/024, tasks T018): leitura dos campos com vírgula ou ponto e
 * as mesmas faixas e mensagens da v2.
 */
import { expect, test } from "@playwright/test";
import {
  formatKg,
  NUTRITION_LIMITS_MESSAGES,
  parseDecimal,
  toFieldValue,
  validateLimits,
} from "../../lib/nutritionLimits";

test("parseDecimal aceita vírgula ou ponto e espaços nas pontas", () => {
  expect(parseDecimal("2,5")).toBe(2.5);
  expect(parseDecimal("2.5")).toBe(2.5);
  expect(parseDecimal(" 100 ")).toBe(100);
  expect(parseDecimal("0,1")).toBe(0.1);
});

test("parseDecimal recusa vazio, texto, negativo e mais de um separador", () => {
  for (const text of [
    "",
    "  ",
    "abc",
    "1,2,3",
    "1.000,5",
    "-1",
    "2,",
    ",5",
    "1e3",
  ]) {
    expect(parseDecimal(text)).toBeNull();
  }
});

test("validateLimits: faixas inclusivas, mensagens da v2", () => {
  expect(validateLimits({ boronKg: 3, lineDoseKg: 100 })).toEqual({});
  expect(validateLimits({ boronKg: 0.1, lineDoseKg: 1 })).toEqual({});
  expect(validateLimits({ boronKg: 50, lineDoseKg: 10000 })).toEqual({});
  expect(validateLimits({ boronKg: 0, lineDoseKg: 100 })).toEqual({
    boronKg: NUTRITION_LIMITS_MESSAGES.boronKg,
  });
  expect(validateLimits({ boronKg: 51, lineDoseKg: 10001 })).toEqual({
    boronKg: "Informe um limite de boro entre 0,1 e 50 kg/ha",
    lineDoseKg: "Informe uma dose máxima na linha entre 1 e 10.000 kg/ha",
  });
  expect(validateLimits({ boronKg: null, lineDoseKg: null })).toEqual({
    boronKg: NUTRITION_LIMITS_MESSAGES.boronKg,
    lineDoseKg: NUTRITION_LIMITS_MESSAGES.lineDoseKg,
  });
});

test("formatKg em pt-BR", () => {
  expect(formatKg(2.5)).toBe("2,5");
  expect(formatKg(3)).toBe("3");
  expect(formatKg(10000)).toBe("10.000");
  expect(formatKg(2.555)).toBe("2,56");
});

test("toFieldValue volta a ser lido igual por parseDecimal (sem separador de milhar)", () => {
  for (const value of [2.5, 3, 0.1, 100, 10000, 87.25]) {
    expect(parseDecimal(toFieldValue(value))).toBe(value);
  }
  expect(toFieldValue(10000)).toBe("10000");
  expect(toFieldValue(2.5)).toBe("2,5");
});
