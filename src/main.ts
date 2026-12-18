import "./style.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import Plot from "plotly.js-dist-min";
import {
  createIcons,
  LayoutDashboard,
  Database,
  Layers,
  ChartNoAxesCombined,
  BrainCircuit,
  Calculator,
  FlaskConical,
  ChartScatter,
  FileText,
  PanelLeft,
  Globe,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Download,
  SlidersHorizontal,
  Maximize2,
  Rows3,
  Variable,
  Activity,
  ArrowDownUp,
  Sigma,
  Save,
  Upload,
  X,
  Plus,
  Trash2,
  Table2,
  ChartColumn,
  Info,
  Bookmark,
  ArrowUpRight,
} from "lucide";
import { avg, ratio, stats, ranks, corr, bins, csv, Row } from "./math";
const $ = (s: string): any => document.querySelector(s),
  dialog = $("dialog");
const icons = () =>
  createIcons({
    icons: {
      LayoutDashboard,
      Database,
      Layers,
      ChartNoAxesCombined,
      BrainCircuit,
      Calculator,
      FlaskConical,
      ChartScatter,
      FileText,
      PanelLeft,
      Globe,
      BookOpen,
      ChevronRight,
      ChevronDown,
      Download,
      SlidersHorizontal,
      Maximize2,
      Rows3,
      Variable,
      Activity,
      ArrowDownUp,
      Sigma,
      Save,
      Upload,
      X,
      Plus,
      Trash2,
      Table2,
      ChartColumn,
      Info,
      Bookmark,
      ArrowUpRight,
    },
  });
const ic = (name: string) => '<i data-lucide="' + name + '"></i>';
const esc = (v: any) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
let pt = localStorage.lang === "pt";
const t = (en: string, br: string) => (pt ? br : en);
const f = (v: number, d = 2) =>
  Number.isFinite(v)
    ? v.toLocaleString(pt ? "pt-BR" : "en-US", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      })
    : "∅";
const read = (key: string) => JSON.parse(localStorage.getItem(key) || "[]");
let saved = read("saved"),
  imports = read("imports"),
  base: any,
  info: any,
  models: string[],
  rows: Row[],
  all: Row[],
  idx: number[],
  names: string[],
  units: string[],
  pages: string[],
  labels: string[],
  freq: string,
  days: string,
  source: string;
let state: any = {
  page: 0,
  set: 0,
  filters: [],
  search: "",
  sort: -1,
  dir: 1,
  p: 0,
  cols: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  scatter: 0,
  mix: [1, 2, 3],
  x: 0,
  y: 8,
  features: [0],
  method: 0,
  interaction: 3,
  chart: 0,
  group: 0,
  legend: true,
};
const keys = [0, 1, 2, 3, 4, 5, 6, 7, 8],
  inputs = keys.slice(0, 8);
const col = (i: number, data = rows) => data.map((r) => r[i]);
const axis = (i: number) => names[i] + " (" + units[i] + ")";
const colors = [
  "#215ee5",
  "#11978e",
  "#e69032",
  "#8158cb",
  "#405876",
  "#c25070",
  "#7c99b7",
];
const navIcons = [
  "LayoutDashboard",
  "Database",
  "Layers",
  "ChartNoAxesCombined",
  "BrainCircuit",
  "Calculator",
  "FlaskConical",
  "ChartScatter",
  "FileText",
];
const cite =
  'Yeh, I. (1998). Concrete Compressive Strength. UCI Machine Learning Repository. <a href="https://doi.org/10.24432/C5PK67" target="_blank">10.24432/C5PK67</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>';
let handlers: any[] = [],
  plots: any[] = [],
  exportsList: any[][] = [],
  revision = 0;
function on(fn: any) {
  return 'data-id="' + (handlers.push(fn) - 1) + '"';
}
function btn(title: string, icon: string, fn: any, cls = "", tip = "") {
  return (
    '<button class="' +
    cls +
    '" ' +
    on(fn) +
    ' title="' +
    esc(tip || title) +
    '" aria-label="' +
    esc(tip || title) +
    '">' +
    (icon ? ic(icon) : "") +
    esc(title) +
    "</button>"
  );
}
function select(label: string, options: string[], v: number, fn: any) {
  return (
    "<label>" +
    label +
    '<select aria-label="' +
    esc(label || t("Select", "Selecionar")) +
    '" ' +
    on((e: any) => fn(+e.value)) +
    ">" +
    options
      .map(
        (o, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === v ? "selected" : "") +
          ">" +
          esc(o) +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function field(label: string, v: any, fn: any, type = "number") {
  return (
    "<label>" +
    label +
    '<input type="' +
    type +
    '" step="any" value="' +
    esc(v) +
    '" ' +
    on((e: any) => fn(e.value)) +
    "></label>"
  );
}
function logView() {
  const { set, filters, search, sort, dir, cols } = state;
  const snapshot = JSON.stringify({ set, filters, search, sort, dir, cols });
  const log = read("transformations");
  if (log.at(-1)?.[1] === snapshot) return;
  log.push([new Date().toISOString(), snapshot]);
  try {
    localStorage.transformations = JSON.stringify(log);
  } catch {
    alert(
      t(
        "Local storage full. History could not be updated.",
        "Armazenamento cheio. Não foi possível atualizar o histórico.",
      ),
    );
  }
}
function change(obj: any) {
  if ("x" in obj || "y" in obj || "chart" in obj) {
    delete state.ux;
    delete state.uy;
  }
  Object.assign(state, obj);
  render();
}
function bound(key: string, options: string[], label = "") {
  return select(label, options, state[key], (v: number) =>
    change({ [key]: v }),
  );
}
function modal(title: string, body: string) {
  dialog.innerHTML =
    '<div class="line"><h2>' +
    esc(title) +
    "</h2>" +
    btn("", "X", () => dialog.close(), "icon", t("Close", "Fechar")) +
    "</div>" +
    body;
  dialog.showModal();
  icons();
}
function download(data: any[][], name = "results") {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv(data)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "Concrete Lab " + name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function table(head: any[], data: any[][], record = true) {
  if (record) exportsList.push(head, ...data, []);
  return (
    '<div class="scroll"><table><thead><tr>' +
    head.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    data
      .map(
        (row) =>
          "<tr>" +
          row
            .map(
              (v) =>
                "<td>" + (typeof v === "number" ? f(v) : (v ?? "∅")) + "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function panel(title: string, body: string, actions = "") {
  return (
    '<section><div class="line"><h2>' +
    title +
    '</h2><div class="tools">' +
    actions +
    "</div></div>" +
    body +
    "</section>"
  );
}
const duo = (a: string, b: string, cls = "") =>
  '<div class="duo ' + cls + '">' + a + b + "</div>";
const note = (s: string) => '<p class="note">' + s + "</p>";
const bar = (x: any[], y: any[], color: any = colors[0]) => ({
  x,
  y,
  type: "bar",
  marker: { color },
});
const dots = (x: Row, y: Row, name = "", color = colors[0]) => ({
  x,
  y,
  name,
  type: "scatter",
  mode: "markers",
  marker: {
    color,
    size: 6.5,
    opacity: 0.72,
    line: { width: 0.45, color: "#fff" },
  },
});
function draw(el: any, spec: any) {
  const [traces, x, y, extra] = spec;
  const ax = (title: string) => ({
    title: { text: title, font: { size: 12, color: "#3a485a" }, standoff: 10 },
    automargin: true,
    gridcolor: "#e5eaf1",
    zeroline: false,
    linecolor: "#bfc9d5",
    tickfont: { family: "IBM Plex Mono", size: 10 },
    ticks: "outside",
    tickcolor: "#bdc5d1",
    ticklen: 4,
  });
  return Plot.newPlot(
    el,
    traces,
    {
      font: { family: "IBM Plex Sans", size: 12, color: "#48576b" },
      margin: { l: 60, r: 22, t: 14, b: 55 },
      hovermode: "closest",
      bargap: 0.1,
      showlegend: false,
      legend: {
        orientation: "h",
        x: 0.5,
        xanchor: "center",
        y: 1.02,
        yanchor: "bottom",
        font: { size: 11 },
      },
      xaxis: ax(x),
      yaxis: ax(y),
      ...extra,
    },
    { responsive: true, displayModeBar: false, displaylogo: false },
  );
}
function chart(
  title: string,
  traces: any[],
  x: string,
  y: string,
  extra: any = {},
  actions = "",
  cls = "",
) {
  let id = "plot" + plots.length,
    spec = [traces, x, y, extra];
  plots.push(spec);
  let save = async (format: string) => {
    let graph = $("#big");
    await Plot.relayout(graph, { "title.text": title, "margin.t": 80 });
    try {
      await Plot.downloadImage(graph, {
        format,
        width: 1100,
        height: 620,
        scale: format === "png" ? 2 : 1,
        filename: "Concrete Lab " + title,
      });
    } finally {
      await draw(graph, spec);
    }
  };
  let expand = () => {
    modal(
      title,
      '<div class="tools">' +
        ["png", "svg"]
          .map((k) => btn(k.toUpperCase(), "Download", () => save(k)))
          .join("") +
        '</div><div id="big"></div>',
    );
    draw($("#big"), spec);
  };
  return panel(
    title,
    '<div aria-label="' +
      esc(title) +
      '" class="plot ' +
      cls +
      '" id="' +
      id +
      '"></div>',
    actions +
      btn(
        "",
        "Maximize2",
        expand,
        "icon",
        t("Expand and export", "Ampliar e exportar"),
      ),
  );
}
function histogram(
  title: string,
  x: Row,
  xlabel: string,
  mark = false,
  step?: number,
) {
  let b = bins(x, step),
    m = avg(x);
  let extra = mark
    ? {
        shapes: [
          {
            x0: m,
            x1: m,
            y0: 0,
            y1: 1,
            yref: "paper",
            type: "line",
            line: { color: "#233449", dash: "dot", width: 1.6 },
          },
        ],
        annotations: [
          {
            x: m,
            y: 1,
            yref: "paper",
            xanchor: "left",
            xshift: 7,
            showarrow: false,
            text: t("Mean", "Média") + " " + f(m) + " MPa",
            bgcolor: "#fff",
            borderpad: 3,
          },
        ],
      }
    : {};
  return chart(
    title,
    [
      {
        ...bar(b.centers, b.counts),
        customdata: b.centers.map(
          (v) =>
            f(v - b.step / 2) +
            " ≤ x " +
            (v === b.centers.at(-1) ? "≤" : "<") +
            " " +
            f(v + b.step / 2),
        ),
        hovertemplate: "%{customdata}<br>n = %{y}<extra></extra>",
      },
    ],
    xlabel,
    freq,
    extra,
  );
}
function ageGroups(data: Row[]) {
  return Array.from(new Set(col(7, data)))
    .sort((a, b) => a - b)
    .map((v) => ({ v, r: data.filter((r) => r[7] === v) }));
}
function overview() {
  let s = stats(col(8)),
    i = state.scatter;
  exportsList.push(
    [
      axis(8),
      "N",
      "Mean",
      "Median",
      "SD",
      "Var",
      "Min",
      "Q1",
      "Q3",
      "Max",
      "CV %",
    ],
    ["UCI / Local", ...s],
  );
  const metrics = [
    t("Records", "Registros"),
    t("Variables", "Variáveis"),
    t("Mean strength", "Resistência média"),
    t("Strength range", "Faixa de resistência"),
    t("Std. deviation", "Desvio-padrão"),
  ];
  let top =
    '<div class="metrics">' +
    [
      f(rows.length, 0),
      f(rows[0].length, 0),
      f(s[1]),
      f(s[5]) + " – " + f(s[8]),
      f(s[3]),
    ]
      .map(
        (v, j) =>
          "<div><span>" +
          ic(["Rows3", "Variable", "Activity", "ArrowDownUp", "Sigma"][j]) +
          metrics[j] +
          "</span><strong>" +
          v +
          "</strong>" +
          (j >= 2 ? " MPa" : "") +
          "</div>",
      )
      .join("") +
    "</div>";
  let scatter = [0, 1, 2, 3].map((k) => {
    let g = rows.filter(
      (r) => +(r[7] > 7) + +(r[7] >= 28) + +(r[7] > 28) === k,
    );
    return dots(
      col(i, g),
      col(8, g),
      ["≤7", "8–27", "28", ">28"][k] + " " + days,
      colors[k],
    );
  });
  let ag = ageGroups(rows),
    means = keys
      .slice(0, 7)
      .map((j) => [names[j], avg(col(j))] as [string, number])
      .sort((a, b) => a[1] - b[1]);
  return (
    top +
    duo(
      histogram(
        t("Strength distribution", "Distribuição da resistência"),
        col(8),
        axis(8),
        true,
        state.set ? undefined : 5,
      ),
      chart(
        t("Strength by mix component", "Resistência por componente"),
        scatter,
        axis(i),
        axis(8),
        { showlegend: true },
        bound("scatter", names.slice(0, 7)),
      ),
    ) +
    duo(
      chart(
        t("Curing age distribution", "Distribuição das idades de cura"),
        [
          bar(
            ag.map((o) => String(o.v)),
            ag.map((o) => o.r.length),
            ag.map((o) => (o.v === 28 ? colors[0] : "#8eafea")),
          ),
        ],
        axis(7),
        freq,
        { xaxis: { type: "category", title: { text: axis(7) } } },
      ),
      chart(
        t("Mean mix composition", "Composição média"),
        [
          {
            ...bar(
              means.map((m) => m[1]),
              means.map((m) => m[0]),
              "#426797",
            ),
            orientation: "h",
            text: means.map((m) => f(m[1], 1)),
            textposition: "outside",
            cliponaxis: false,
          },
        ],
        t("Content", "Teor") + " (kg/m³)",
        "",
        {
          yaxis: { automargin: true },
          margin: { l: 105, r: 54, t: 12, b: 52 },
        },
      ),
    ) +
    duo(
      panel(
        pages[4],
        table(
          [t("Model", "Modelo"), "CV RMSE (MPa)"],
          models.map((m) => [m, info.models[m].cv[1]]),
        ),
        btn("", "ArrowUpRight", () => change({ page: 4 }), "icon", pages[4]),
      ),
      savedPanel(),
    )
  );
}

function saveView() {
  modal(
    t("Save workspace", "Salvar trabalho"),
    '<input id="title" maxlength="80" value="' +
      pages[state.page] +
      '"> ' +
      btn(
        t("Save", "Salvar"),
        "Save",
        () => {
          let title = $("#title").value.trim();
          if (!title) return;
          saved.unshift({
            title,
            date: new Date().toLocaleString(),
            state: structuredClone(state),
          });
          localStorage.saved = JSON.stringify(saved);
          dialog.close();
          render();
        },
        "primary",
      ),
  );
}
function savedPanel() {
  return panel(
    t("Saved work", "Trabalhos salvos"),
    saved
      .map(
        (v: any, i: number) =>
          '<div class="line">' +
          btn(
            v.title,
            "Bookmark",
            () => {
              state = structuredClone(v.state);
              render();
            },
            "link",
          ) +
          esc(v.date) +
          btn(
            "",
            "Trash2",
            () => {
              saved.splice(i, 1);
              localStorage.saved = JSON.stringify(saved);
              render();
            },
            "icon",
            t("Remove", "Excluir"),
          ) +
          "</div>",
      )
      .join("") ||
      note(
        t(
          "Save the current filters and analysis settings with Save.",
          "Use Salvar para guardar os filtros e parâmetros da análise.",
        ),
      ),
  );
}
function checks(selected: number[], fn: any, skip = -1) {
  return (
    '<div class="checks">' +
    names
      .map((n, i) =>
        skip === i
          ? ""
          : '<label><input type="checkbox" ' +
            (selected.includes(i) ? "checked" : "") +
            " " +
            on((e: any) => {
              let next = e.checked
                ? [...selected, i].sort()
                : selected.filter((j) => j !== i);
              if (next.length) fn(next);
              else e.checked = true;
            }) +
            ">" +
            n +
            "</label>",
      )
      .join("") +
    "</div>"
  );
}
function filters() {
  let draft = structuredClone(state.filters),
    q = state.search;
  function edit() {
    modal(
      t("Filter records", "Filtrar registros"),
      field(
        t("Search numerical values", "Buscar valores numéricos"),
        q,
        (s: string) => (q = s),
        "text",
      ) +
        draft
          .map(
            (r: any, i: number) =>
              '<div class="tools">' +
              select(
                "",
                names.map((_, j) => axis(j)),
                r[0],
                (j: number) => (r[0] = j),
              ) +
              field("Min", r[1], (v: any) => (r[1] = v)) +
              field("Max", r[2], (v: any) => (r[2] = v)) +
              btn(
                "",
                "Trash2",
                () => {
                  draft.splice(i, 1);
                  edit();
                },
                "icon",
                t("Remove", "Excluir"),
              ) +
              "</div>",
          )
          .join("") +
        '<div class="tools">' +
        btn(t("Add range", "Adicionar faixa"), "Plus", () => {
          draft.push([7, "", ""]);
          edit();
        }) +
        btn(t("Clear", "Limpar"), "", () =>
          change({ filters: [], search: "", p: 0 }),
        ) +
        btn(
          t("Apply", "Aplicar"),
          "SlidersHorizontal",
          () => change({ filters: draft, search: q, p: 0 }),
          "primary",
        ) +
        "</div>",
    );
  }
  edit();
}
function describe() {
  return panel(
    t("Descriptive statistics", "Estatísticas descritivas"),
    table(
      [
        t("Variable", "Variável"),
        "N",
        t("Mean", "Média"),
        t("Median", "Mediana"),
        "SD",
        "Var",
        "Min",
        "Q1",
        "Q3",
        "Max",
        "CV %",
      ],
      state.cols.map((i: number) => {
        let s = stats(col(i));
        return [axis(i), String(s[0]), ...s.slice(1)];
      }),
    ) +
      note(
        t(
          "Sample variance in squared units. Complete rows only.",
          "Variância amostral em unidades ao quadrado. Apenas linhas completas.",
        ),
      ),
  );
}
function explorer() {
  let { cols, sort, dir, p } = state,
    items = idx.slice();
  if (sort >= 0) items.sort((a, b) => dir * (all[a][sort] - all[b][sort]));
  let last = Math.max(0, Math.ceil(items.length / 20) - 1);
  let dup = new Set(),
    seen = new Set(),
    missing = 0;
  all.forEach((r, i) => {
    let k = JSON.stringify(r);
    if (seen.has(k)) dup.add(i);
    seen.add(k);
    if (r.includes(null)) missing++;
  });
  let actions =
    btn(t("Columns", "Colunas"), "Table2", () => {
      let c = cols;
      modal(
        t("Columns", "Colunas"),
        checks(c, (v: any) => (c = v)) +
          btn("OK", "", () => change({ cols: c })),
      );
    }) + btn(t("Import", "Importar"), "Upload", importer);
  let head = [
    "ID",
    ...cols.map(
      (i: number) =>
        btn(
          names[i] + (sort === i ? (dir === 1 ? " ↑" : " ↓") : ""),
          "",
          () => change({ sort: i, dir: sort === i ? -dir : 1, p: 0 }),
          "plain",
        ) +
        "<br>" +
        units[i],
    ),
  ];
  let body = items
    .slice(p * 20, p * 20 + 20)
    .map((id) => [
      "#" + (id + 1) + (dup.has(id) ? " *" : ""),
      ...cols.map((i: number) =>
        all[id][i] === null ? "∅" : f(all[id][i], i === 7 ? 0 : 2),
      ),
    ]);
  return (
    panel(
      t("Records", "Registros") + " · " + items.length,
      '<div class="tools padded">' +
        field(
          t("Search", "Pesquisar"),
          state.search,
          (v: string) => change({ search: v, p: 0 }),
          "search",
        ) +
        t("Source", "Fonte") +
        " · " +
        all.length +
        " | ∅ " +
        missing +
        " " +
        t("incomplete", "incompletos") +
        " | * " +
        dup.size +
        " " +
        t("duplicates", "duplicados") +
        "</div>" +
        table(head, body, false) +
        '<div class="tools padded">' +
        btn("‹", "", () => change({ p: Math.max(0, p - 1) })) +
        (p + 1) +
        " / " +
        (last + 1) +
        btn("›", "", () => change({ p: Math.min(last, p + 1) })) +
        "</div>",
      actions,
    ) +
    (rows.length ? describe() : "") +
    historyPanel()
  );
}
function historyPanel() {
  return panel(
    t("Source history", "Histórico de fontes"),
    note(cite) +
      '<div class="tools padded">' +
      btn(t("View history", "Histórico de operações"), "Download", () =>
        download([["UTC", "JSON"], ...read("transformations")], "history"),
      ) +
      "</div>" +
      imports
        .map((o: any) =>
          note(
            (o.original
              ? '<a download="' +
                esc(o.name) +
                '" href="' +
                esc(o.original) +
                '">' +
                esc(o.name) +
                "</a>"
              : esc(o.name)) +
              " · " +
              o.date +
              " · " +
              o.rows.length +
              " " +
              t("rows, numeric conversion", "linhas, conversão numérica"),
          ),
        )
        .join("") +
      note(
        esc(
          JSON.stringify({
            filters: state.filters,
            search: state.search,
            sort: state.sort,
            dir: state.dir,
            columns: state.cols,
          }),
        ),
      ),
  );
}
async function post(url: string, obj: any) {
  let form = obj instanceof FormData;
  let r = await fetch("/api/" + url, {
    method: "POST",
    headers: form ? {} : { "Content-Type": "application/json" },
    body: form ? obj : JSON.stringify(obj),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
function importer() {
  modal(
    t("Import data", "Importar dados"),
    note(
      t(
        "CSV, XLS or XLSX. First sheet, exact template headers and units. Up to 2 MB and 10,000 rows. Files and regression data are sent to the server for processing. Saved in this browser. Avoid confidential data.",
        "CSV, XLS ou XLSX. Primeira planilha, cabeçalhos e unidades iguais ao modelo. Até 2 MB e 10.000 linhas. Arquivos e dados de regressão são enviados ao servidor para processamento. Salvos neste navegador. Evite dados confidenciais.",
      ),
    ) +
      btn(t("Template", "Modelo"), "Download", () =>
        download([base.headers], "template"),
      ) +
      ' <input type="file" accept=".csv,.xls,.xlsx" ' +
      on(async (e: any) => {
        let file = e.files[0],
          form = new FormData();
        form.append("file", file);
        try {
          let data = await post("import", form),
            original = await new Promise((resolve) => {
              let reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(
                new Blob([file], { type: "application/octet-stream" }),
              );
            }),
            next = [
              ...imports,
              {
                original,
                name: file.name,
                date: new Date().toISOString(),
                rows: data,
              },
            ];
          localStorage.imports = JSON.stringify(next);
          imports = next;
          setSource(next.length);
        } catch {
          $("#err").textContent = t(
            "Check units, values, file size or browser storage.",
            "Verifique unidades, valores, tamanho ou espaço local.",
          );
        }
      }) +
      '><p id="err"></p>',
  );
}
function mix() {
  let ids = state.mix.filter((id: number) => idx.includes(id - 1));
  if (!ids.length) ids = idx.slice(0, 3).map((i) => i + 1);
  let data = ids.map((id: number) => all[id - 1]),
    ag = ageGroups(rows);
  const params = [...names.map((_, i) => axis(i)), "W/C", "W/B", "SCM (kg/m³)"];
  return (
    panel(
      t("Sample comparison", "Comparação de amostras"),
      '<div class="tools padded">' +
        field(
          t("Sample IDs, comma separated", "IDs separados por vírgula"),
          ids.join(", "),
          (v: string) => change({ mix: v.split(",").map(Number).slice(0, 10) }),
          "text",
        ) +
        "</div>" +
        table(
          [t("Property", "Propriedade"), ...ids.map((id: number) => "#" + id)],
          params.map((n, i) => [
            n,
            ...data.map((r: Row) =>
              i < 9
                ? r[i]
                : i === 9
                  ? ratio(r[3], r[0])
                  : i === 10
                    ? ratio(r[3], r[0] + r[1] + r[2])
                    : r[1] + r[2],
            ),
          ]),
        ) +
        note(
          t(
            "W/C = water / cement. SCM = slag + fly ash. W/B = water / (cement + SCM). ∅ indicates an undefined ratio.",
            "W/C = água / cimento. SCM = escória + cinzas. W/B = água / (cimento + SCM). ∅ indica razão indefinida.",
          ),
        ),
    ) +
    duo(
      chart(
        t("Component mass", "Massa por componente"),
        data.map((r: Row, i: number) => ({
          ...bar(names.slice(0, 7), r.slice(0, 7), colors[i % 7]),
          name: "#" + ids[i],
        })),
        "",
        "kg/m³",
        { showlegend: true },
      ),
      chart(
        t("Strength by age", "Resistência por idade"),
        ag.map((o) => ({
          type: "box",
          name: String(o.v),
          y: col(8, o.r),
          marker: { color: colors[0] },
        })),
        axis(7),
        axis(8),
      ),
    ) +
    note(observation()) +
    ageTable()
  );
}
function observation() {
  return t(
    "Observational groups may contain different mixes. Associations do not establish causation or a curing trajectory.",
    "Grupos observacionais podem conter traços distintos. Associações não demonstram causalidade nem evolução de um único traço.",
  );
}
function ageTable() {
  return panel(
    t(
      "Age groups by superplasticizer content",
      "Idades por teor de superplastificante",
    ),
    table(
      [axis(7), "n (0 kg/m³)", "μ (MPa) · 0", "n (>0 kg/m³)", "μ (MPa) · >0"],
      ageGroups(rows).map(({ v, r }) => [
        String(v),
        ...[false, true].flatMap((k) => {
          let x = col(
            8,
            r.filter((a) => a[4] > 0 === k),
          );
          return [String(x.length), avg(x)];
        }),
      ]),
    ),
  );
}

function matrix() {
  let data = keys.map((i) => (state.method ? ranks(col(i)) : col(i))),
    z = data.map((a) => data.map((b) => corr(a, b)));
  exportsList.push(["", ...names], ...z.map((r, i) => [names[i], ...r]), []);
  return chart(
    t("Correlation matrix", "Matriz de correlação"),
    [
      {
        type: "heatmap",
        x: names,
        y: names,
        z,
        zmin: -1,
        zmax: 1,
        colorscale: [
          [0, "#bf582f"],
          [0.5, "#f7f9fc"],
          [1, "#174dc4"],
        ],
        texttemplate: "%{z:.2f}",
        hoverongaps: false,
      },
    ],
    "",
    "",
    { yaxis: { automargin: true, autorange: "reversed" } },
    bound("method", ["Pearson", "Spearman"]),
    "tall",
  );
}
function statistics() {
  let { x, y, features } = state,
    a = col(x),
    b = col(y),
    h = bins(a);
  let controls =
    bound("x", names, "X") +
    select("Y", names, y, (i: number) =>
      change({ y: i, features: [i ? 0 : 1] }),
    );
  exportsList.push(
    [axis(x), axis(y), "Pearson", "Spearman"],
    [x, y, corr(a, b), corr(ranks(a), ranks(b))],
  );
  return (
    '<div class="tools">' +
    controls +
    "</div>" +
    describe() +
    duo(
      histogram(names[x], a, axis(x)),
      chart(
        t("Box plot", "Diagrama de caixa"),
        [
          {
            type: "box",
            x: a,
            name: names[x],
            quartilemethod: "linear",
            marker: { color: colors[0] },
          },
        ],
        axis(x),
        "",
      ),
    ) +
    duo(
      chart(
        "Pearson " +
          f(corr(a, b), 3) +
          " · Spearman " +
          f(corr(ranks(a), ranks(b)), 3),
        [dots(a, b)],
        axis(x),
        axis(y),
      ),
      panel(
        freq,
        table(
          ["Min", "Max", "n"],
          h.centers.map((v, i) => [
            v - h.step / 2,
            v + h.step / 2,
            String(h.counts[i]),
          ]),
        ),
      ),
    ) +
    panel(
      t("Linear regression", "Regressão linear") + " · Y = " + axis(y),
      checks(features, (v: any) => change({ features: v }), y) +
        '<div id="ols"></div>',
    ) +
    matrix() +
    note(observation())
  );
}
const studyTitle =
  "Influence of Superplasticizer Content on Concrete Compressive Strength";
function study() {
  let x = col(4);
  let h = bins(x);
  exportsList.push(
    [axis(4), "n", "width"],
    ...h.centers.map((v, i) => [v, h.counts[i], h.step]),
  );
  return (
    "<h2>" +
    studyTitle +
    "</h2>" +
    note(
      observation() +
        " " +
        t(
          "UCI provides no brand, chemistry or mechanism information.",
          "A UCI não informa marca, classe química ou mecanismo de ação.",
        ),
    ) +
    duo(
      histogram(names[4], x, axis(4)),
      chart(axis(8), [dots(x, col(8))], axis(4), axis(8)),
    ) +
    ageTable() +
    panel(
      t("Adjusted model with interaction", "Modelo ajustado com interação"),
      note(
        t(
          "All eight predictors plus one product. Lines hold other inputs at sample means and vary the moderator across quartiles. Combinations may be unobserved.",
          "Oito preditores e um produto. As curvas fixam as demais entradas nas médias e variam o moderador entre quartis. Algumas combinações podem não ter sido observadas.",
        ),
      ) + '<div id="ols"></div>',
      select(
        names[4] + " × ",
        names.slice(0, 8).map((n, i) => (i === 4 ? n + "²" : n)),
        state.interaction,
        (v: number) => change({ interaction: v }),
      ),
    )
  );
}
async function ols(rev: number) {
  let research = state.page === 6,
    features = research ? inputs : state.features,
    target = research ? 8 : state.y,
    j = research ? state.interaction : null;
  let res = await post("ols", { rows, features, target, interaction: j });
  if (rev !== revision) return;
  let el = $("#ols");
  if (!res) {
    el.innerHTML = note(
      t(
        "Insufficient data, constant response or singular design.",
        "Dados insuficientes, resposta constante ou matriz singular.",
      ),
    );
    return;
  }
  let terms = [t("Intercept", "Intercepto"), ...features.map(axis)];
  if (research) terms.push(names[4] + " × " + names[j]);
  exportsList.push(["OLS", axis(target), "R²", res.r2]);
  el.innerHTML =
    note("OLS · R² = " + f(res.r2, 4) + " · n = " + rows.length) +
    table(
      [t("Term", "Termo"), "β"],
      terms.map((s, i) => [s, f(res.beta[i], 6)]),
    );
  if (research) {
    let m = inputs.map((i) => avg(col(i))),
      q = stats(col(j)),
      a = stats(col(4)),
      x = Array.from({ length: 51 }, (_, i) => a[5] + ((a[8] - a[5]) * i) / 50);
    let tr = (j === 4 ? [2] : [6, 2, 7]).map((k, i) => {
      let y = x.map((v) => {
        let r = m.slice();
        r[j] = q[k];
        r[4] = v;
        return [1, ...r, v * r[j]].reduce((s, z, l) => s + z * res.beta[l], 0);
      });
      exportsList.push(
        [axis(4), axis(8), axis(j)],
        ...x.map((v, l) => [v, y[l], j === 4 ? v : q[k]]),
      );
      return {
        x,
        y,
        mode: "lines",
        name: names[j] + " " + f(q[k]),
        line: { color: colors[i] },
      };
    });
    let id = plots.length;
    el.insertAdjacentHTML(
      "beforeend",
      chart(
        t("Adjusted association", "Associação ajustada"),
        tr,
        axis(4),
        axis(8),
        { showlegend: j !== 4 },
      ),
    );
    draw($("#plot" + id), plots[id]);
    icons();
  }
}
function benchmark() {
  let model = models[state.model],
    r = info.models[model],
    obs = info.observed,
    p = r.pred,
    err = obs.map((v, i) => v - p[i]),
    mpa = " (MPa)",
    pred = t("Predicted", "Previsto") + mpa,
    observed = t("Observed", "Observado") + mpa,
    res = t("Residual", "Resíduo") + mpa;
  let line = [Math.min(...obs, ...p), Math.max(...obs, ...p)];
  exportsList.push(
    [model, observed, pred, res],
    ...obs.map((v, i) => [i + 1, v, p[i], err[i]]),
    [],
    ...names.slice(0, 8).map((n, i) => [n, r.importance[i]]),
  );
  return (
    panel(
      t("Grouped validation", "Validação agrupada"),
      table(
        [
          t("Model", "Modelo"),
          "CV MAE",
          "CV RMSE",
          "CV R²",
          "Test MAE",
          "Test RMSE",
          "Test R²",
        ],
        models.map((n) => [
          n,
          ...[...info.models[n].cv, ...info.models[n].test].map((v) => f(v, 3)),
        ]),
      ) +
        note(
          "UCI · " +
            info.groups +
            t(" groups · training ", " grupos · treino ") +
            info.train +
            " · " +
            t("test ", "teste ") +
            obs.length +
            " · GroupKFold k = 5 · seed 42 · MAE, RMSE (MPa). " +
            t(
              "Exact duplicates removed. Similar compositions grouped across ages. Performance may differ on new materials.",
              "Sem duplicatas exatas. Traços próximos agrupados entre idades. Materiais novos podem alterar o desempenho.",
            ),
        ),
    ) +
    '<div class="tools">' +
    bound("model", models, t("Diagnostics", "Diagnóstico")) +
    "</div>" +
    duo(
      chart(
        model,
        [
          dots(obs, p),
          {
            x: line,
            y: line,
            mode: "lines",
            line: { dash: "dot", color: "#455469" },
          },
        ],
        observed,
        pred,
      ),
      chart(res, [dots(p, err)], pred, res),
    ) +
    duo(
      histogram(t("Error distribution", "Distribuição de erros"), err, res),
      chart(
        t("Permutation importance", "Importância por permutação"),
        [{ ...bar(r.importance, names.slice(0, 8)), orientation: "h" }],
        "Δ RMSE (MPa)",
        "",
        { yaxis: { automargin: true } },
      ),
    ) +
    "<details><summary>" +
    t("Model parameters", "Parâmetros do modelo") +
    "</summary>" +
    esc(r.params) +
    "</details>"
  );
}
function predictor() {
  let m = models[state.model],
    mtr = info.models[m].cv;
  let controls = inputs
    .map((i) =>
      field(
        axis(i) + " · " + info.bounds[i].map((v) => f(v, 1)).join(" – "),
        state.values[i],
        (v: string) => {
          state.values[i] = v === "" ? null : +v;
          exportsList = [];
          $("#prediction").innerHTML = "";
        },
      ),
    )
    .join("");
  return (
    panel(
      t("Composition and training ranges", "Composição e faixas de treino"),
      '<div class="fields">' +
        controls +
        '</div><div class="tools padded">' +
        btn(
          t("Estimate strength", "Estimar resistência"),
          "Calculator",
          predict,
          "primary",
        ) +
        "CV MAE " +
        f(mtr[0]) +
        " MPa · RMSE " +
        f(mtr[1]) +
        " MPa · R² " +
        f(mtr[2], 3) +
        "</div>",
      bound("model", models),
    ) +
    '<div id="prediction"></div>' +
    note(
      t(
        "Experimental estimate only. Laboratory testing remains necessary. This result cannot approve a mix for structural use.",
        "Estimativa experimental. Não substitui ensaios laboratoriais nem aprova traços para uso estrutural.",
      ),
    )
  );
}
async function predict() {
  let rev = revision,
    values = state.values.slice(),
    model = models[state.model];
  try {
    if (values.includes(null)) throw Error();
    let result = await post("predict", { values, model });
    if (rev !== revision || String(values) !== String(state.values)) return;
    let outside = inputs.filter(
      (i) => values[i] < info.bounds[i][0] || values[i] > info.bounds[i][1],
    );
    exportsList = [
      [model, ...base.headers],
      ["Input", ...values, result.value],
    ];
    $("#prediction").innerHTML = panel(
      model + " · " + f(result.value) + " MPa",
      note(
        outside.length
          ? t("Extrapolation", "Extrapolação") +
              " · " +
              outside.map((i) => names[i]).join(", ")
          : t(
              "Within marginal ranges. Joint support is not guaranteed.",
              "Dentro das faixas individuais. A combinação pode ser inédita.",
            ),
      ) +
        note(
          t(
            "Nearest training records by standardized Euclidean distance",
            "Registros de treino mais próximos por distância euclidiana padronizada",
          ),
        ) +
        table(
          ["d", ...keys.map(axis)],
          result.neighbors.map((r, i) => [result.distance[i], ...r]),
        ),
    );
  } catch {
    if (rev === revision)
      $("#prediction").innerHTML = note(
        t(
          "Check nonnegative inputs and positive integer age.",
          "Confira entradas não negativas e idade inteira positiva.",
        ),
      );
  }
}

function visual() {
  let { x, y, chart: k, group } = state,
    types = pt
      ? [
          "Dispersão",
          "Histograma",
          "Caixa",
          "Linhas",
          "Barras",
          "Mapa de calor",
        ]
      : ["Scatter", "Histogram", "Box plot", "Lines", "Bars", "Heatmap"];
  let title = state.title || types[k],
    controls =
      bound("chart", types, t("Type", "Tipo")) +
      bound("x", names, "X") +
      (k !== 1 ? bound("y", names, "Y") : "") +
      (k !== 5
        ? bound("group", [t("None", "Nenhum"), ...names], t("Group", "Grupo"))
        : "");
  for (let [key, label] of [
    ["title", t("Title", "Título")],
    ["ux", "X"],
    ["uy", "Y"],
  ])
    controls += field(
      label,
      state[key] ??
        (key === "title"
          ? title
          : key === "ux"
            ? axis(x)
            : k === 1
              ? freq
              : axis(y)),
      (v: string) => change({ [key]: v }),
      "text",
    );
  controls +=
    bound(
      "scale",
      ["Linear", "Log X", "Log Y", "Log XY"],
      t("Scale", "Escala"),
    ) +
    bound(
      "hide",
      [t("Show", "Mostrar"), t("Hide", "Ocultar")],
      t("Legend", "Legenda"),
    );
  let g = group - 1,
    med = g >= 0 ? stats(col(g))[2] : 0;
  let tr = (
    g < 0 || k === 5
      ? [rows]
      : [rows.filter((r) => r[g] <= med), rows.filter((r) => r[g] > med)]
  ).map((data, i) => {
    let a = col(x, data),
      b = col(y, data),
      name = g < 0 ? names[y] : names[g] + (i ? " > " : " ≤ ") + f(med),
      marker = { color: colors[i] };
    let groups = new Map<number, number[]>();
    data.forEach((r) => {
      if (!groups.has(r[x])) groups.set(r[x], []);
      groups.get(r[x]).push(r[y]);
    });
    let u = [...groups.keys()].sort((a, b) => a - b);
    return [
      dots(a, b, name, colors[i]),
      { type: "histogram", x: a, name, marker, opacity: 0.7 },
      { type: "box", x: a, y: b, name, marker },
      {
        x: u,
        y: u.map((v) => avg(groups.get(v))),
        mode: "lines+markers",
        marker,
        name,
      },
      {
        ...bar(
          u,
          u.map((v) => avg(groups.get(v))),
          colors[i],
        ),
        name,
      },
      { x: a, y: b, type: "histogram2d", colorscale: "Blues" },
    ][k];
  });
  let scale = state.scale || 0;
  return (
    '<div class="tools">' +
    controls +
    "</div>" +
    chart(
      esc(title),
      tr,
      esc(state.ux || axis(x)),
      esc(state.uy || (k === 1 ? freq : axis(y))),
      {
        showlegend: !!group && !state.hide,
        xaxis: {
          title: { text: esc(state.ux || axis(x)) },
          type: scale & 1 ? "log" : "linear",
          automargin: true,
        },
        yaxis: {
          title: { text: esc(state.uy || (k === 1 ? freq : axis(y))) },
          type: scale & 2 ? "log" : "linear",
          automargin: true,
        },
        boxmode: "group",
      },
      "",
      "tall",
    ) +
    note(
      t(
        "Lines and bars show mean Y by X. Groups split at the median. Heatmap shows counts. Log scales omit nonpositive values.",
        "Linhas e barras mostram média de Y por X. Grupos divididos na mediana. Mapa de calor mostra contagens. Escalas logarítmicas omitem valores não positivos.",
      ),
    )
  );
}
function report() {
  return (
    panel(
      t("Objective and methods", "Objetivo e métodos"),
      note(
        t(
          "Describe compressive strength and compare observations by curing age and superplasticizer content. Sample statistics use complete rows, including repetitions.",
          "Descrever resistência e comparar observações por idade e teor de superplastificante. Estatísticas amostrais usam linhas completas, inclusive repetições.",
        ),
      ) +
        note(
          esc(source) +
            " · n = " +
            rows.length +
            " · " +
            esc(
              JSON.stringify({
                search: state.search,
                filters: state.filters,
                columns: state.cols,
              }),
            ),
        ),
    ) +
    describe() +
    duo(
      histogram(axis(8), col(8), axis(8)),
      chart(names[4], [dots(col(4), col(8))], axis(4), axis(8)),
    ) +
    ageTable() +
    note(observation() + " " + (state.set ? esc(source) : cite))
  );
}
function setSource(i: number) {
  change({ set: i, p: 0, filters: [], search: "", mix: [1, 2, 3] });
}
function exportMenu() {
  const ordered = idx.slice();
  if (state.sort >= 0)
    ordered.sort(
      (a, b) => state.dir * (all[a][state.sort] - all[b][state.sort]),
    );
  let actions = [4, 5].includes(state.page)
    ? ""
    : btn("CSV · " + pages[1], "Download", () =>
        download(
          [
            state.cols.map((i) => base.headers[i]),
            ...ordered.map((id) => state.cols.map((i) => all[id][i])),
          ],
          "data",
        ),
      );
  if (!state.set && ![4, 5].includes(state.page))
    actions += btn(t("Attribution", "Atribuição"), "Download", () =>
      download(
        [
          [
            "Yeh, I. (1998). Concrete Compressive Strength. UCI Machine Learning Repository.",
            "https://doi.org/10.24432/C5PK67",
            "CC BY 4.0",
            "https://creativecommons.org/licenses/by/4.0/",
          ],
          ["Subset and column selection", JSON.stringify(state)],
        ],
        "attribution",
      ),
    );
  if (exportsList.length && state.page !== 1)
    actions += btn("CSV · " + pages[state.page], "Download", () =>
      download([
        [
          "Dataset",
          state.page === 4 || state.page === 5
            ? "UCI"
            : source.replace(/^([=+@-])/, "'$1"),
        ],
        [JSON.stringify(state)],
        ...exportsList,
        ...(!state.set || [4, 5].includes(state.page)
          ? [
              [base.headers.join(", ")],
              ["Yeh (1998) UCI CC BY 4.0 https://doi.org/10.24432/C5PK67"],
            ]
          : []),
      ]),
    );
  modal(
    t("Export", "Exportar"),
    '<div class="tools">' +
      actions +
      btn("PDF", "FileText", () => {
        dialog.close();
        window.print();
      }) +
      "</div>" +
      note(
        t(
          "For PNG or SVG, expand a chart. For PDF, select Save as PDF when printing.",
          "Para PNG ou SVG, amplie um gráfico. Para PDF, selecione Salvar como PDF na impressão.",
        ),
      ),
  );
}
function guide() {
  modal(
    "Concrete Lab",
    note("Computational Concrete Research") +
      note(
        t(
          "Independent Civil Engineering student project at Universidade FUMEC. Technical training in IT at COTEMIG. Cambridge C1 Advanced. Research prototype only.",
          "Projeto autoral de estudante de Engenharia Civil da Universidade FUMEC. Formação técnica em TI pelo COTEMIG. Cambridge C1 Advanced. Protótipo de pesquisa.",
        ),
      ) +
      note(cite) +
      note(
        t(
          "Filters use inclusive limits. Analyses use complete records. Machine learning and prediction always use the fixed UCI benchmark, independently of filters. Saved views and imports are local to this browser.",
          "Filtros incluem os limites. Análises usam registros completos. Modelos e previsão usam sempre a UCI sem filtros. Trabalhos e importações ficam neste navegador.",
        ),
      ) +
      savedPanel(),
  );
}
function render() {
  logView();
  revision++;
  dialog.close();
  handlers = [];
  plots = [];
  exportsList = [];
  document.querySelectorAll(".plot").forEach((el) => Plot.purge(el));
  document.documentElement.lang = pt ? "pt-BR" : "en";
  pages = pt
    ? [
        "Visão geral",
        "Explorador de dados",
        "Análise de traços",
        "Análise estatística",
        "Aprendizado de máquina",
        "Previsão de resistência",
        "Laboratório de pesquisa",
        "Visualizações",
        "Relatórios",
      ]
    : [
        "Research Overview",
        "Data Explorer",
        "Mix Analysis",
        "Statistical Analysis",
        "Machine Learning",
        "Strength Predictor",
        "Research Lab",
        "Visualization Lab",
        "Reports",
      ];
  names = pt
    ? [
        "Cimento",
        "Escória",
        "Cinzas volantes",
        "Água",
        "Superplastificante",
        "Agregado graúdo",
        "Agregado miúdo",
        "Idade",
        "Resistência",
      ]
    : [
        "Cement",
        "Slag",
        "Fly ash",
        "Water",
        "Superplasticizer",
        "Coarse aggregate",
        "Fine aggregate",
        "Age",
        "Strength",
      ];
  days = t("days", "dias");
  freq = t("Frequency", "Frequência");
  units = keys.map((i) => (i === 8 ? "MPa" : i === 7 ? days : "kg/m³"));
  let p = state.page,
    fixed = p === 4 || p === 5,
    si = fixed ? 0 : state.set;
  let sources = [
    "Concrete Compressive Strength",
    ...imports.map((o: any) => o.name),
  ];
  source = sources[si];
  all = si ? imports[si - 1].rows : base.rows;
  idx = all
    .map((_, i) => i)
    .filter(
      (i) =>
        fixed ||
        ((!state.search ||
          all[i].some((v) =>
            String(v).includes(state.search.replace(",", ".")),
          )) &&
          state.filters.every(
            ([j, a, b]) =>
              all[i][j] != null &&
              (a === "" || all[i][j] >= +a) &&
              (b === "" || all[i][j] <= +b),
          )),
    );
  rows = idx.map((i) => all[i]).filter((r) => !r.includes(null));
  let groups = pt
    ? ["Pesquisa", "Modelagem", "Laboratório"]
    : ["Workspace", "Modeling", "Laboratory"];
  $("aside").innerHTML =
    '<div class="brand"><svg viewBox="0 0 42 44"><path fill="#739eff" d="M1 11 21 0 41 11 21 22Z"/><path fill="#376aff" d="M1 14 20 25V44L1 33Z"/><path fill="#a5c5ff" d="M41 14 23 25V44L41 33Z"/><path fill="#151e2d" d="M1 22 21 33 41 22V25L21 36 1 25Z"/></svg><b>Concrete Lab</b></div><small>Computational Concrete Research</small><nav>' +
    pages
      .map(
        (s, i) =>
          ([0, 4, 6].includes(i)
            ? "<h4>" + groups[i === 0 ? 0 : i === 4 ? 1 : 2] + "</h4>"
            : "") +
          btn(
            s,
            navIcons[i],
            () => {
              change({ page: i });
              scrollTo(0, 0);
            },
            p === i ? "active" : "",
          ),
      )
      .join("") +
    "</nav><footer>" +
    btn(t("Project & methods", "Projeto e métodos"), "BookOpen", guide) +
    "<span>Concrete Lab &nbsp; / &nbsp; v1.0</span></footer>";
  $("header").innerHTML =
    btn(
      "",
      "PanelLeft",
      () => {
        document.body.classList.toggle("collapse");
        window.dispatchEvent(new Event("resize"));
      },
      "icon",
      "Menu",
    ) +
    "<span>" +
    groups[p < 4 ? 0 : p < 6 ? 1 : 2] +
    "</span>" +
    ic("ChevronRight") +
    "<b>" +
    pages[p] +
    '</b><div class="push"></div>' +
    btn(
      pt ? "PT" : "EN",
      "Globe",
      () => {
        pt = !pt;
        localStorage.lang = pt ? "pt" : "en";
        render();
      },
      "plain",
      "English / Português",
    ) +
    "<em></em>" +
    btn(
      t("Saved work", "Trabalhos salvos"),
      "Bookmark",
      () => modal(t("Saved work", "Trabalhos salvos"), savedPanel()),
      "plain",
    );
  let nf = state.filters.length + Number(!!state.search);
  let tools =
    btn(t("Save", "Salvar"), "Save", saveView) +
    (fixed
      ? ""
      : btn(
          t("Filters", "Filtros") + (nf ? " (" + nf + ")" : ""),
          "SlidersHorizontal",
          filters,
        )) +
    btn(t("Export", "Exportar"), "Download", exportMenu, "primary");
  let html =
    '<div class="heading"><div><h1>' +
    pages[p] +
    '</h1><div class="source">' +
    ic("Database") +
    (fixed ? source : select("", sources, si, setSource)) +
    "<span>" +
    (si ? "Local" : "UCI") +
    '</span></div></div><div class="tools">' +
    tools +
    "</div></div>";
  if (!fixed && nf)
    html += note(
      [
        state.search ? esc(state.search) : "",
        ...state.filters.map(
          ([i, a, b]) =>
            (a === "" ? "" : esc(a) + " ≤ ") +
            axis(i) +
            (b === "" ? "" : " ≤ " + esc(b)),
        ),
      ]
        .filter(Boolean)
        .join(" · ") +
        " | n = " +
        idx.length,
    );
  if (!fixed && p !== 1 && rows.length < idx.length)
    html += note(
      t("Incomplete records excluded", "Registros incompletos excluídos") +
        " · " +
        (idx.length - rows.length),
    );
  $("article").innerHTML =
    html +
    (!rows.length && p !== 1
      ? note(
          t(
            "No complete records. Check filters.",
            "Sem registros completos. Confira os filtros.",
          ),
        )
      : [
          overview,
          explorer,
          mix,
          statistics,
          benchmark,
          predictor,
          study,
          visual,
          report,
        ][p]()) +
    '<div class="credit">' +
    (si ? esc(source) : cite) +
    "</div>";
  icons();
  plots.forEach((s, i) => draw($("#plot" + i), s));
  if ($("#ols"))
    ols(revision).catch(() => {
      if ($("#ols"))
        $("#ols").textContent = t("Regression failed", "Falha na regressão");
    });
}
document.addEventListener("click", (e) => {
  let b = (e.target as Element).closest("button");
  if (b) handlers[b.dataset.id]?.(b);
});
document.addEventListener("change", (e) => {
  let el = e.target as HTMLInputElement;
  handlers[el.dataset.id]?.(el);
});
fetch("/api/data")
  .then((r) => r.json())
  .then((data) => {
    base = data;
    info = data.info;
    models = Object.keys(info.models);
    state.model = models
      .map((n) => info.models[n].cv[1])
      .indexOf(Math.min(...models.map((n) => info.models[n].cv[1])));
    state.values = base.rows[0].slice(0, 8);
    render();
  })
  .catch((e) => {
    $("article").textContent = String(e);
    console.error(e);
  });
