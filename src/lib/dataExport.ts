export type ExportFormat = "csv" | "json";

const toCsvValue = (value: unknown) => {
  const text = Array.isArray(value)
    ? value.join(" | ")
    : value !== null && typeof value === "object"
      ? JSON.stringify(value)
      : String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
};

export const serializeCsv = (rows: Array<Record<string, unknown>>) => {
  if (rows.length === 0) return "";

  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const header = columns.map(toCsvValue).join(",");
  const body = rows.map((row) => columns.map((column) => toCsvValue(row[column])).join(","));

  return `\uFEFF${[header, ...body].join("\r\n")}`;
};

export const downloadTextFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

export const downloadData = (data: unknown, filename: string, format: ExportFormat) => {
  if (format === "json") {
    downloadTextFile(JSON.stringify(data, null, 2), filename, "application/json;charset=utf-8");
    return;
  }

  const rows = Array.isArray(data) ? data as Array<Record<string, unknown>> : [data as Record<string, unknown>];
  downloadTextFile(serializeCsv(rows), filename, "text/csv;charset=utf-8");
};