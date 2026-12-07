import {
  fetchNutritionLimitsAdmin,
  formatKg,
  toFieldValue,
  NUTRITION_LIMITS_DEFAULTS,
  NUTRITION_LIMITS_RANGES,
  NutritionLimitsAdmin,
  parseDecimal,
  saveNutritionLimits,
  validateLimits,
} from "../lib/nutritionLimits";
import LayoutDefault from "@components/Layouts/default";
import { AlertError, AlertItemEdited } from "@components/Alerts/Alerts";
import { useEffect, useState } from "react";
import { Form, Spinner } from "react-bootstrap";

/**
 * Configurações → Limites de Boro (specs/024-limite-boro-configuravel, US1; research R9). Ajusta o
 * limite de boro entregue e a dose máxima de produto com boro aplicado na linha usados nas
 * recomendações de Manutenção e nutrição de plantas, sem deploy. A v2 exige
 * `ver|atualizar nutritionLimit` (admin e super-admin).
 */

type LoadState = "loading" | "ready" | "forbidden" | "error";

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status;
const messageOf = (error: unknown) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data
    ?.message;

export default function LimitesBoro() {
  const [state, setState] = useState<LoadState>("loading");
  const [limits, setLimits] = useState<NutritionLimitsAdmin | null>(null);
  const [boron, setBoron] = useState("");
  const [lineDose, setLineDose] = useState("");
  const [touched, setTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const apply = (value: NutritionLimitsAdmin) => {
    setLimits(value);
    setBoron(toFieldValue(value.boronKg));
    setLineDose(toFieldValue(value.lineDoseKg));
    setTouched(false);
  };

  useEffect(() => {
    fetchNutritionLimitsAdmin()
      .then((value) => {
        apply(value);
        setState("ready");
      })
      .catch((error) =>
        setState(statusOf(error) === 403 ? "forbidden" : "error"),
      );
  }, []);

  const parsed = {
    boronKg: parseDecimal(boron),
    lineDoseKg: parseDecimal(lineDose),
  };
  const errors = validateLimits(parsed);
  const hasErrors = Object.keys(errors).length > 0;
  const defaults = limits?.defaults ?? NUTRITION_LIMITS_DEFAULTS;
  const ranges = limits?.ranges ?? NUTRITION_LIMITS_RANGES;

  async function save() {
    setTouched(true);
    if (hasErrors || parsed.boronKg === null || parsed.lineDoseKg === null) {
      return;
    }
    setIsSaving(true);
    try {
      apply(
        await saveNutritionLimits({
          boronKg: parsed.boronKg,
          lineDoseKg: parsed.lineDoseKg,
        }),
      );
      AlertItemEdited();
    } catch (error) {
      if (statusOf(error) === 403) setState("forbidden");
      AlertError(messageOf(error));
    }
    setIsSaving(false);
  }

  if (state === "forbidden") {
    return (
      <LayoutDefault>
        <div className="container-fluid p-4">
          <h1 className="mb-4">Limites de Boro</h1>
          <div className="alert alert-secondary">
            Você não tem permissão para alterar os limites de boro.
          </div>
        </div>
      </LayoutDefault>
    );
  }

  return (
    <LayoutDefault>
      <div className="container-fluid p-4">
        <h1>Limites de Boro</h1>
        <hr />

        {state === "loading" && (
          <Spinner animation="border" variant="primary" />
        )}
        {state === "error" && (
          <div className="alert alert-danger">
            Não foi possível carregar a configuração.
          </div>
        )}

        {state === "ready" && limits && (
          <div className="card shadow">
            <div className="card-body">
              <p className="mb-4">
                Limites aplicados nas recomendações de Manutenção e nutrição de
                plantas do aplicativo (com e sem análise de solo). Quando um
                limite é atingido, a dose do produto e os nutrientes entregues
                são reduzidos na mesma proporção. A Fertilidade e construção de
                perfil de solo não é afetada.
              </p>
              <Form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  save();
                }}
              >
                <Form.Group className="mb-4" controlId="limite-boro">
                  <Form.Label>Limite de boro entregue (kg/ha de B)</Form.Label>
                  <Form.Control
                    type="text"
                    inputMode="decimal"
                    value={boron}
                    isInvalid={touched && !!errors.boronKg}
                    onChange={(event) => {
                      setBoron(event.target.value);
                      setTouched(true);
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.boronKg}
                  </Form.Control.Feedback>
                  <Form.Text muted>
                    Padrão {formatKg(defaults.boronKg)}. Entre{" "}
                    {formatKg(ranges.boronKg.min)} e{" "}
                    {formatKg(ranges.boronKg.max)}. Culturas de Café não são
                    limitadas.
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-4" controlId="limite-dose-linha">
                  <Form.Label>
                    Dose máxima de produto com boro aplicado na linha (kg/ha)
                  </Form.Label>
                  <Form.Control
                    type="text"
                    inputMode="decimal"
                    value={lineDose}
                    isInvalid={touched && !!errors.lineDoseKg}
                    onChange={(event) => {
                      setLineDose(event.target.value);
                      setTouched(true);
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.lineDoseKg}
                  </Form.Control.Feedback>
                  <Form.Text muted>
                    Padrão {formatKg(defaults.lineDoseKg)}. Entre{" "}
                    {formatKg(ranges.lineDoseKg.min)} e{" "}
                    {formatKg(ranges.lineDoseKg.max)}. Vale para todas as
                    culturas, inclusive Café. O cálculo na linha já usa no
                    mínimo 80 kg/ha; um limite menor que 80 prevalece.
                  </Form.Text>
                </Form.Group>

                <p
                  className="text-muted small"
                  data-testid="limites-boro-last-update"
                >
                  Última alteração:{" "}
                  {limits.updatedAt
                    ? `${limits.updatedByName ?? "—"} em ${formatDateTime(limits.updatedAt)}`
                    : "—"}
                </p>

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setBoron(toFieldValue(defaults.boronKg));
                      setLineDose(toFieldValue(defaults.lineDoseKg));
                      setTouched(true);
                    }}
                  >
                    Restaurar padrão
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSaving}
                  >
                    {isSaving ? "Salvando..." : "Salvar"}
                  </button>
                </div>
              </Form>
            </div>
          </div>
        )}
      </div>
    </LayoutDefault>
  );
}
