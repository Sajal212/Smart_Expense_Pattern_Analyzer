/* ===== Port of the Java classes ===== */

// DateUtil.java
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function daysInMonth(y, m) {
  if (m === 2) return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

function isValidDate(date) {
  if (date == null) return false;
  const p = String(date).trim().split("-");
  if (p.length !== 3) return false;
  if (p[0].length !== 4 || p[1].length !== 2 || p[2].length !== 2) return false;
  if (!p.every(x => /^\d+$/.test(x))) return false;

  const y = +p[0], m = +p[1], d = +p[2];
  if (m < 1 || m > 12) return false;

  return d >= 1 && d <= daysInMonth(y, m);
}

const getYearMonth = d => d.substring(0, 7);

function monthLabel(ym) {
  const p = ym.split("-");
  return MONTH_NAMES[+p[1] - 1] + " " + p[0];
}

// KeywordCategorizer.java
const RULES = [
  ["Food", ["pizza","burger","lunch","dinner","breakfast","snack","tea","coffee","grocery","restaurant","canteen"]],
  ["Travel", ["bus","auto","uber","ola","petrol","diesel","train","metro","taxi","flight"]],
  ["Shopping", ["shirt","shoes","jeans","amazon","flipkart","mall","clothes","bag"]],
  ["Bills", ["electricity","recharge","wifi","internet","rent","water bill","mobile"]],
  ["Entertainment", ["movie","netflix","game","concert","party","spotify"]],
  ["Health", ["medicine","doctor","hospital","gym","pharmacy"]],
  ["Education", ["book","course","fees","stationery","notes","exam","printout"]]
];

function categorize(description) {
  const text = description.toLowerCase().trim();

  for (const [cat, words] of RULES) {
    for (const w of words) {
      if (text.includes(w)) return cat;
    }
  }

  return "Others";
}

// Expense.java
class InvalidExpenseError extends Error {}

let counter = 1;

class Expense {
  constructor(date, description, amount, category, id) {
    this.id = id != null ? id : counter++;
    this.date = date;
    this.description = description;
    this.amount = amount;
    this.category = category;
  }
}

const byDate = (a, b) =>
  a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id;

// ExpenseManager.java
const manager = {
  expenses: [],

  add(date, description, amount) {
    if (!isValidDate(date)) {
      throw new InvalidExpenseError("Date must be a real date in yyyy-MM-dd format.");
    }

    if (description == null || description.trim() === "") {
      throw new InvalidExpenseError("Description cannot be empty.");
    }

    if (!(amount > 0)) {
      throw new InvalidExpenseError("Amount must be greater than 0.");
    }

    const e = new Expense(date.trim(), description.trim(), amount, categorize(description));
    this.expenses.push(e);

    return e;
  },

  size() {
    return this.expenses.length;
  },

  total() {
    return this.expenses.reduce((s, e) => s + e.amount, 0);
  },

  sortedByDate() {
    return [...this.expenses].sort(byDate);
  },

  sortedByAmount() {
    return [...this.expenses].sort((a, b) => b.amount - a.amount);
  },

  highest() {
    return this.expenses.reduce((h, e) => (!h || e.amount > h.amount) ? e : h, null);
  },

  lowest() {
    return this.expenses.reduce((l, e) => (!l || e.amount < l.amount) ? e : l, null);
  },

  categoryTotals() {
    const t = {};

    for (const e of this.expenses) {
      t[e.category] = (t[e.category] || 0) + e.amount;
    }

    return Object.entries(t).sort((a, b) => b[1] - a[1]);
  },

  groupByMonth() {
    const m = {};

    for (const e of this.expenses) {
      (m[getYearMonth(e.date)] ||= []).push(e);
    }

    return Object.keys(m).sort().map(k => [k, m[k]]);
  },

  deleteById(id) {
    const i = this.expenses.findIndex(e => e.id === id);

    if (i < 0) return false;

    this.expenses.splice(i, 1);
    return true;
  }
};

// Sample data
const SAMPLE = [
  ["2026-09-03","Breakfast at canteen",60],
  ["2026-09-07","Bus pass recharge",450],
  ["2026-09-15","Java book",520],
  ["2026-09-21","Pizza with friends",380],
  ["2026-10-02","Electricity bill",1250],
  ["2026-10-05","Uber to railway station",210],
  ["2026-10-09","Netflix subscription",199],
  ["2026-10-14","Jeans from mall",1799],
  ["2026-10-20","Medicine",340],
  ["2026-10-28","Lunch",120],
  ["2026-11-01","Wifi recharge",699],
  ["2026-11-04","Coffee",90],
  ["2026-11-08","Movie tickets",500],
  ["2026-11-12","Gym fees",1500],
  ["2026-11-16","Gift for friend",300],
  ["2026-11-19","Petrol",800]
];

/* ===== UI ===== */

const $ = id => document.getElementById(id);

const inr = n => "₹" + n.toLocaleString("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const inr0 = n => "₹" + Math.round(n).toLocaleString("en-IN");

const esc = s => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

const fmtDate = d => {
  const p = d.split("-");
  return +p[2] + " " + MONTH_NAMES[+p[1] - 1].slice(0, 3) + " " + p[0];
};

const catClass = c => "cat-" + c;

let sortMode = "date";
let tab = "list";
let busy = false;

// Storage
const KEY = "expense-analyzer-v1";

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      counter,
      expenses: manager.expenses
    }));
  } catch (e) {}
}

function restore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;

    const d = JSON.parse(raw);

    manager.expenses = d.expenses.map(x =>
      new Expense(x.date, x.description, x.amount, x.category, x.id)
    );

    counter = d.counter || (Math.max(0, ...manager.expenses.map(e => e.id)) + 1);

    return true;
  } catch (e) {
    return false;
  }
}

function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");

  clearTimeout(toast.h);

  toast.h = setTimeout(() => {
    t.classList.remove("show");
  }, 2200);
}

// KPI
function renderKpis() {
  const n = manager.size();
  const hi = manager.highest();
  const lo = manager.lowest();
  const avg = n ? manager.total() / n : 0;

  $("kpis").innerHTML = `
    <div class="kpi main">
      <div class="label">Total spent</div>
      <div class="value">${inr0(manager.total())}</div>
      <div class="sub">${n} expenses · avg ${inr0(avg)}</div>
    </div>

    <div class="kpi">
      <div class="label">Categories</div>
      <div class="value">${manager.categoryTotals().length}</div>
      <div class="sub">${n ? esc(manager.categoryTotals()[0][0]) + " leads" : "No data yet"}</div>
    </div>

    <div class="kpi">
      <div class="label">Highest</div>
      <div class="value">${hi ? inr0(hi.amount) : "—"}</div>
      <div class="sub">${hi ? esc(hi.description) : "No expenses yet"}</div>
    </div>

    <div class="kpi">
      <div class="label">Lowest</div>
      <div class="value">${lo ? inr0(lo.amount) : "—"}</div>
      <div class="sub">${lo ? esc(lo.description) : "No expenses yet"}</div>
    </div>
  `;
}

// Categories
function renderCategories() {
  const totals = manager.categoryTotals();
  const grand = manager.total();

  $("catNote").textContent = totals.length ? inr0(grand) + " total" : "";

  if (!totals.length) {
    $("catPanel").innerHTML = `<div class="empty">Add an expense to see the split.</div>`;
    return;
  }

  const max = totals[0][1];

  $("catPanel").innerHTML = `
    <div class="stack">
      ${totals.map(([c, v]) =>
        `<i class="${catClass(c)}" style="width:${v / grand * 100}%"></i>`
      ).join("")}
    </div>

    <div class="cats">
      ${totals.map(([c, v]) => `
        <div class="cat ${catClass(c)}">
          <div class="head">
            <b>${esc(c)}</b>
            <span>${inr0(v)} · ${(v * 100 / grand).toFixed(1)}%</span>
          </div>
          <div class="track">
            <i style="width:${v / max * 100}%"></i>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

// Expense list
function renderList() {
  const list = sortMode === "date"
    ? manager.sortedByDate()
    : manager.sortedByAmount();

  $("listCount").textContent = list.length ? list.length + " records" : "";

  if (!list.length) {
    $("tableHost").innerHTML = `<div class="empty">No expenses yet. Add one or load sample data.</div>`;
    return;
  }

  const hi = manager.highest();
  const lo = manager.lowest();

  $("tableHost").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Date</th>
          <th>Description</th>
          <th>Category</th>
          <th class="r">Amount</th>
          <th>Delete</th>
        </tr>
      </thead>

      <tbody>
        ${list.map(e => `
          <tr>
            <td>${e.id}</td>
            <td>${fmtDate(e.date)}</td>
            <td>
              ${esc(e.description)}
              ${e === hi ? '<span class="tag hi">Highest</span>' : e === lo ? '<span class="tag lo">Lowest</span>' : ""}
            </td>
            <td><span class="chip ${catClass(e.category)}">${esc(e.category)}</span></td>
            <td class="r">${inr(e.amount)}</td>
            <td class="r">
              <button class="del" data-del="${e.id}">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>

      <tfoot>
        <tr>
          <td colspan="4">Total</td>
          <td class="r">${inr(manager.total())}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  `;
}

// Monthly report
function renderMonths() {
  const months = manager.groupByMonth();

  if (!months.length) {
    $("v-month").innerHTML = `<div class="empty">No expenses yet.</div>`;
    return;
  }

  const sums = months.map(([k, l]) => [
    k,
    l.reduce((s, e) => s + e.amount, 0)
  ]);

  const max = Math.max(...sums.map(s => s[1]));

  $("v-month").innerHTML = `
    <div class="mchart">
      ${sums.map(([k, v]) => `
        <div class="mcol">
          <b>${inr0(v)}</b>
          <i style="height:${Math.max(4, v / max * 110)}px"></i>
        </div>
      `).join("")}
    </div>

    <div class="mlabels">
      ${sums.map(([k]) =>
        `<span>${monthLabel(k).split(" ")[0].slice(0, 3)} ${k.slice(2, 4)}</span>`
      ).join("")}
    </div>

    <div class="months">
      ${months.map(([k, list]) => {
        const total = list.reduce((s, e) => s + e.amount, 0);
        const big = list.reduce((b, e) => e.amount > b.amount ? e : b, list[0]);

        return `
          <article class="month">
            <h3>${monthLabel(k)}</h3>
            <div class="tot">${inr(total)}</div>
            <dl>
              <dt>Expenses</dt>
              <dd>${list.length}</dd>

              <dt>Average</dt>
              <dd>${inr(total / list.length)}</dd>

              <dt>Biggest</dt>
              <dd>${esc(big.description)} (${inr0(big.amount)})</dd>
            </dl>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

/* ===== Monthly Budget ===== */

const BUDGET_KEY = KEY + "-budget";

let budget = 0;
let budgetMonth = "";

try {
  budget = Number(localStorage.getItem(BUDGET_KEY)) || 0;
} catch (e) {}

function renderBudget() {
  const now = todayStr();
  const current = getYearMonth(now);

  const groups = Object.fromEntries(manager.groupByMonth());

  const months = [...new Set([...Object.keys(groups), current])].sort();

  const auto = groups[current]
    ? current
    : Object.keys(groups).sort().pop() || current;

  const ym = months.includes(budgetMonth) ? budgetMonth : auto;

  $("bMonth").innerHTML = months.map(m =>
    `<option value="${m}"${m === ym ? " selected" : ""}>${monthLabel(m)}</option>`
  ).join("");

  const box = $("budgetInfo");

  const spent = (groups[ym] || []).reduce((s, e) => s + e.amount, 0);

  if (!(budget > 0)) {
    box.innerHTML = `<p class="bnote">Spent ${inr0(spent)}. Enter a budget to track it.</p>`;
    return;
  }

  const used = spent / budget * 100;
  const left = budget - spent;

  let level = used > 100 ? "over" : used >= 80 ? "warn" : "ok";
  let note = "";

  if (ym === current) {
    const day = +now.slice(8);
    const last = daysInMonth(+ym.slice(0, 4), +ym.slice(5));

    const daysLeft = last - day + 1;
    const projected = spent / day * last;

    if (left > 0) {
      note = `You can spend ${inr0(left / daysLeft)} a day for ${daysLeft} more days.`;
    }

    note += ` At this pace the month ends near ${inr0(projected)}.`;

    if (level === "ok" && projected > budget) {
      level = "warn";
    }
  }

  box.innerHTML = `
    <div class="btrack ${level}">
      <i style="width:${Math.min(100, used)}%"></i>
    </div>

    <p class="bhead ${level}">
      ${left >= 0 ? inr0(left) + " left" : "Over budget by " + inr0(-left)}
    </p>

    <p class="bnote">
      ${inr0(spent)} of ${inr0(budget)} used (${used.toFixed(0)}%). ${note}
    </p>
  `;
}

$("bMonth").addEventListener("change", () => {
  budgetMonth = $("bMonth").value;
  renderBudget();
});

$("bAmt").value = budget || "";

$("bAmt").addEventListener("input", () => {
  budget = Math.max(0, Number($("bAmt").value) || 0);

  try {
    localStorage.setItem(BUDGET_KEY, budget);
  } catch (e) {}

  renderBudget();
});

/* ===== CSV Export ===== */

function csvCell(v) {
  let s = String(v);

  if (/^[=+\-@]/.test(s)) s = "'" + s;

  return '"' + s.replace(/"/g, '""') + '"';
}

$("btnExport").addEventListener("click", () => {
  if (!manager.size()) {
    toast("No expenses to export.");
    return;
  }

  const rows = [
    ["ID", "Date", "Description", "Category", "Amount"],
    ...manager.sortedByDate().map(e => [
      e.id,
      e.date,
      e.description,
      e.category,
      e.amount.toFixed(2)
    ])
  ];

  const csv = "\uFEFF" + rows.map(r => r.map(csvCell).join(",")).join("\r\n");

  const a = document.createElement("a");

  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  );

  a.download = "expenses-" + todayStr() + ".csv";
  a.click();

  setTimeout(() => URL.revokeObjectURL(a.href), 1000);

  toast(manager.size() + " expenses exported.");
});

/* ===== Render All ===== */

function renderAll() {
  renderKpis();
  renderCategories();
  renderList();
  renderMonths();
  renderBudget();
  save();
}

/* ===== Tabs ===== */

function setTab(name) {
  tab = name;

  for (const t of ["list", "month", "thread"]) {
    const button = $("t-" + t);
    const view = $("v-" + t);

    if (button) button.setAttribute("aria-selected", t === name);
    if (view) view.hidden = t !== name;
  }
}

document.querySelectorAll(".tab").forEach(b => {
  b.addEventListener("click", () => setTab(b.dataset.tab));
});

/* ===== Sorting ===== */

function setSort(mode) {
  sortMode = mode;

  $("sortDate").setAttribute("aria-pressed", mode === "date");
  $("sortAmt").setAttribute("aria-pressed", mode === "amount");

  renderList();
}

$("sortDate").addEventListener("click", () => setSort("date"));
$("sortAmt").addEventListener("click", () => setSort("amount"));

/* ===== Delete Expense ===== */

$("tableHost").addEventListener("click", ev => {
  const b = ev.target.closest("[data-del]");

  if (!b) return;

  const id = +b.dataset.del;

  if (manager.deleteById(id)) {
    toast("Deleted expense " + id);
    renderAll();
  }
});

/* ===== Add Expense ===== */

function todayStr() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");

  return d.getFullYear() + "-" +
    p(d.getMonth() + 1) + "-" +
    p(d.getDate());
}

$("fDate").value = todayStr();

$("fDesc").addEventListener("input", () => {
  const v = $("fDesc").value.trim();

  $("catHint").innerHTML = v
    ? `Category: <span class="chip ${catClass(categorize(v))}">${categorize(v)}</span>`
    : "Category appears as you type.";
});

$("addForm").addEventListener("submit", ev => {
  ev.preventDefault();

  const msg = $("formMsg");

  const amtText = $("fAmt").value.trim();
  const amount = amtText === "" ? NaN : Number(amtText);

  try {
    if (Number.isNaN(amount)) {
      throw new InvalidExpenseError("Amount must be a number like 250 or 99.50");
    }

    const e = manager.add(
      $("fDate").value,
      $("fDesc").value,
      amount
    );

    msg.className = "msg ok";
    msg.textContent = `Saved as ${e.category}. Records now: ${manager.size()}`;

    $("fDesc").value = "";
    $("fAmt").value = "";
    $("catHint").textContent = "Category appears as you type.";

    $("fDesc").focus();

    renderAll();

  } catch (err) {
    if (!(err instanceof InvalidExpenseError)) throw err;

    msg.className = "msg err";
    msg.textContent = "Could not save: " + err.message;
  }
});

/* ===== Sample Data ===== */

function loadSample() {
  let added = 0;

  for (const [d, t, a] of SAMPLE) {
    try {
      manager.add(d, t, a);
      added++;
    } catch (e) {}
  }

  return added;
}

$("btnSample").addEventListener("click", () => {
  toast(loadSample() + " sample expenses loaded.");
  renderAll();
});

/* ===== Clear All ===== */

let clearArmed = false;

$("btnClear").addEventListener("click", () => {
  const b = $("btnClear");

  if (!clearArmed) {
    clearArmed = true;
    b.textContent = "Click again to confirm";

    setTimeout(() => {
      clearArmed = false;
      b.textContent = "Clear all";
    }, 2500);

    return;
  }

  clearArmed = false;
  b.textContent = "Clear all";

  manager.expenses = [];

  toast("All expenses cleared.");

  renderAll();
});

/* ===== Threading Demonstration ===== */

const sleep = ms => new Promise(r => setTimeout(r, ms));

function dots(id) {
  $("dots" + id).innerHTML =
    Array.from({ length: 5 }, () => "<i></i>").join("");
}

dots("A");
dots("B");

$("btnRun").addEventListener("click", async () => {
  if (busy) return;

  busy = true;
  $("btnRun").disabled = true;

  const before = manager.size();
  const log = $("log");

  log.innerHTML = "";
  $("threadResult").textContent = "";

  dots("A");
  dots("B");

  $("cntA").textContent = "0 / 5";
  $("cntB").textContent = "0 / 5";

  const line = t => {
    log.insertAdjacentHTML("beforeend", `<div>${t}</div>`);
    log.scrollTop = log.scrollHeight;
  };

  line("Starting 2 threads, each adds 5 expenses…");

  const task = async name => {
    const id = name.slice(-1);

    for (let i = 1; i <= 5; i++) {
      manager.add(
        "2026-11-10",
        `Snack ${name}-${i}`,
        20 + i
      );

      line(`<b>[${name}]</b> added expense #${i}`);

      $("dots" + id).children[i - 1].classList.add("on");

      $("cnt" + id).textContent = i + " / 5";

      renderAll();

      await sleep(50 + Math.random() * 120);
    }
  };

  try {
    await Promise.all([
      task("Thread-A"),
      task("Thread-B")
    ]);

    const after = manager.size();

    line("Both threads finished.");

    $("threadResult").innerHTML = `
      Records before: <b>${before}</b>,
      after: <b>${after}</b>
      (expected <b>${before + 10}</b>) ·
      ${after === before + 10 ? "no record lost" : "mismatch"}
    `;

  } catch (err) {
    console.error(err);
    toast("Thread execution failed.");
  }

  busy = false;
  $("btnRun").disabled = false;
});

/* ===== Theme ===== */

$("btnTheme").addEventListener("click", () => {
  const root = document.documentElement;

  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;

  root.dataset.theme = dark ? "light" : "dark";

  try {
    localStorage.setItem(KEY + "-theme", root.dataset.theme);
  } catch (e) {}
});

try {
  const t = localStorage.getItem(KEY + "-theme");

  if (t) {
    document.documentElement.dataset.theme = t;
  }
} catch (e) {}

/* ===== Start Application ===== */

if (!restore()) {
  loadSample();
}

renderAll();
