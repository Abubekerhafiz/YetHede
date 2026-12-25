import { useEffect, useState, type FormEvent } from "react";
import SpendingChart from "./SpendingChart";
import Budgets from "./Budgets";

type Category = { id: number; name: string; kind: string };
type Tx = { category_id:number; id: number; amount: string; note: string; spent_on: string; category: string; kind: string };

const formatBirr = (santim: string) =>
  (Number(santim) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " ETB";

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [spentOn, setSpentOn] = useState("");
  const [month, setMonth] = useState(new Date().toLocaleDateString("en-CA").slice(0, 7));
  const visible = transactions.filter((t) => t.spent_on.startsWith(month));

  const loadTransactions = () =>
    fetch("/api/transactions").then((r) => r.json()).then(setTransactions);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
    loadTransactions();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the page from reloading
    const res = await fetch(editingId ? `/api/transactions/${editingId}` : "/api/transactions", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: Number(categoryId), amount, note, spentOn }),
    });
    if (!res.ok) return alert("Could not save. Check the category and amount.");
    setEditingId(null);
    setAmount("");
    setNote("");
    setSpentOn("");
    loadTransactions();
  }
  async function handleDelete(id: number) {
  if (!confirm("Delete this transaction?")) return;
  const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
  if (!res.ok) return alert("Could not delete.");
  loadTransactions();
}
  const sum = (kind: string) =>
  visible.filter((t) => t.kind === kind).reduce((total, t) => total + Number(t.amount), 0);
  const income = sum("income");
  const expense = sum("expense");
  const [editingId, setEditingId] = useState<number | null>(null);

  function startEdit(t: Tx) {
   setEditingId(t.id);
   setCategoryId(String(t.category_id));
   setAmount(String(Number(t.amount) / 100));
   setNote(t.note ?? "");
    setSpentOn(t.spent_on);
}

  return (
    <main>
      <h1>YetHede</h1>
      <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      <SpendingChart refresh={transactions} month={month} />
      <Budgets categories={categories} month={month} refresh={transactions} />
      <div className="cards">
      <div className="card">Income<strong>{formatBirr(String(income))}</strong></div>
      <div className="card">Expenses<strong>{formatBirr(String(expense))}</strong></div>
      <div className="card">Balance<strong>{formatBirr(String(income - expense))}</strong></div>
      </div>
      <form onSubmit={handleSubmit}>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
          <option value="">Category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.kind})</option>
          ))}
        </select>
        <input type="number" step="0.01" min="0.01" placeholder="Amount"
          value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <input placeholder="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <input type="date" value={spentOn} onChange={(e) => setSpentOn(e.target.value)} />
        <button>{editingId ? "Save" : "Add"}</button>
      </form>

      <ul>
        {visible.map((t) => (
          <li key={t.id}>
            {t.spent_on} · {t.category} · {t.kind === "expense" ? "-" : "+"}
            {formatBirr(t.amount)} {t.note}
            <button type="button" onClick={() => handleDelete(t.id)}>Delete</button>
            <button type="button" onClick={() => startEdit(t)}>Edit</button>
          </li>
        ))}
      </ul>
    </main>
  );
}