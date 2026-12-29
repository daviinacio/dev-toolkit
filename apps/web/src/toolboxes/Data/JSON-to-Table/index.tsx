import { Textarea } from "@/components/ui/textarea";
import { useMemo, useState } from "react";

function isRow(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseTable(input: string) {
  if (!input.trim()) return null;

  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    return { error: "Invalid JSON. Check the syntax." };
  }

  const rows: unknown[] = Array.isArray(value) ? value : [value];
  if (!rows.every(isRow)) {
    return { error: "Enter a JSON object or an array of objects." };
  }

  const columns = [...new Set(rows.flatMap(Object.keys))];
  if (!columns.length) return { error: "No fields to display." };
  // Sparse records can turn a small input into a very large table.
  if (columns.length * rows.length > 20000) {
    return { error: "Table exceeds 20,000 cells." };
  }
  return { rows, columns };
}

function formatCell(row: Record<string, unknown>, column: string) {
  if (!Object.hasOwn(row, column)) return "";
  const value = row[column];
  return typeof value === "string" ? value : JSON.stringify(value);
}

export default function JsonToTable_ToolPage() {
  const [input, setInput] = useState("");
  const table = useMemo(() => parseTable(input), [input]);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm">
        JSON input
        <Textarea
          rows={8}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder='[{"name":"Ada","score":42}]'
          spellCheck={false}
          aria-invalid={!!table?.error}
        />
      </label>
      {table?.error && (
        <p role="alert" className="text-sm text-destructive">
          {table.error}
        </p>
      )}
      {table?.rows && (
        <div className="max-h-[60vh] overflow-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">JSON data</caption>
            <thead className="sticky top-0 bg-secondary">
              <tr>
                {table.columns.map((column) => (
                  <th key={column} scope="col" className="px-3 py-2">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr key={index} className="border-t">
                  {table.columns.map((column) => (
                    <td key={column} className="whitespace-pre-wrap px-3 py-2 font-mono text-xs">
                      {formatCell(row, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
