"use client";

import { useState } from "react";
import { CompetitionScopeField } from "./competition-scope-field";

type FieldRow = {
  id: string;
  label: string;
  fieldType: string;
  required: boolean;
  uniqueInEvent: boolean;
  options: string[];
  competitionIds: string[] | null;
  section: string;
  sortOrder: number;
};

type CompetitionOption = { id: string; name: string };

export function FormFieldsTable({
  fields,
  competitions,
  canEdit,
  removeAction,
  updateAction,
}: {
  fields: FieldRow[];
  competitions: CompetitionOption[];
  canEdit: boolean;
  removeAction: (formData: FormData) => void | Promise<void>;
  updateAction: (formData: FormData) => void | Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = fields.find((field) => field.id === editingId) ?? null;

  if (fields.length === 0) {
    return <p className="empty">Sin campos propios. El formulario público usa solo los datos base.</p>;
  }

  return (
    <div className="stack">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Etiqueta</th>
              <th scope="col">Tipo</th>
              <th scope="col">Obligatorio</th>
              <th scope="col">Único</th>
              <th scope="col">Sección</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field) => (
              <tr key={field.id} style={editingId === field.id ? { outline: "2px solid #c62828" } : undefined}>
                <td>
                  {field.label}
                  {field.options.length > 0 ? <div className="hint">{field.options.join(", ")}</div> : null}
                  {field.competitionIds && field.competitionIds.length > 0 ? (
                    <div className="hint">
                      Competencias:{" "}
                      {field.competitionIds
                        .map((id) => competitions.find((c) => c.id === id)?.name ?? id)
                        .join(", ")}
                    </div>
                  ) : null}
                </td>
                <td>{field.fieldType}</td>
                <td>{field.required ? "Sí" : "No"}</td>
                <td>{field.uniqueInEvent ? "Sí" : "No"}</td>
                <td>{field.section === "payment" ? "Pagos" : "Formulario"}</td>
                <td>
                  {canEdit ? (
                    <div className="inline-actions">
                      <button
                        type="button"
                        className="ghost"
                        style={{ color: "#c62828", borderColor: "#c62828" }}
                        onClick={() => setEditingId(field.id)}
                      >
                        EDITAR
                      </button>
                      <form action={removeAction}>
                        <input type="hidden" name="fieldId" value={field.id} />
                        <button type="submit" className="ghost">
                          Eliminar
                        </button>
                      </form>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && canEdit ? (
        <form
          action={async (formData) => {
            await updateAction(formData);
            setEditingId(null);
          }}
          className="stack card"
        >
          <h3>Editar campo</h3>
          <input type="hidden" name="fieldId" value={editing.id} />
          <label>
            Etiqueta
            <input name="label" required defaultValue={editing.label} />
          </label>
          <label>
            Tipo
            <select name="fieldType" defaultValue={editing.fieldType}>
              <option value="text">Texto</option>
              <option value="number">Número</option>
              <option value="select">Lista</option>
              <option value="radio">Opción única</option>
              <option value="textarea">Texto largo</option>
              <option value="file">Archivo</option>
              <option value="heading">Separador</option>
            </select>
          </label>
          <label>
            Opciones (separadas por coma)
            <input name="options" defaultValue={editing.options.join(", ")} placeholder="S, M, L" />
          </label>
          <label>
            Sección
            <select name="section" defaultValue={editing.section === "payment" ? "payment" : "form"}>
              <option value="form">Formulario</option>
              <option value="payment">Pagos</option>
            </select>
          </label>
          <label className="switch-row">
            <input name="required" type="checkbox" defaultChecked={editing.required} />
            Obligatorio
          </label>
          <label className="switch-row">
            <input name="uniqueInEvent" type="checkbox" defaultChecked={editing.uniqueInEvent} />
            Único en el evento
          </label>
          <CompetitionScopeField competitions={competitions} selectedIds={editing.competitionIds ?? []} />
          <input type="hidden" name="sortOrder" value={editing.sortOrder} />
          <div className="inline-actions">
            <button type="button" className="ghost" onClick={() => setEditingId(null)}>
              Cancelar
            </button>
            <button type="submit">Guardar</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
