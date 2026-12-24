import { useEffect, useState, type FormEvent } from "react";
import SpendingChart from "./SpendingChart";

type Category = { id: number; name: string; kind: string };
type Tx = { id: number; amount: string; note: string; spent_on: string; category: string; kind: string };

const formatBirr = (santim: string) =>
  (Number(santim) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " ETB";

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const loadTransactions = () =>
    fetch("/api/transactions").then((r) => r.json()).then(setTransactions);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
    loadTransactions();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // stop the page from reloading
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: Number(categoryId), amount, note }),
    });
    if (!res.ok) return alert("Could not save. Check the category and amount.");
    setAmount("");
    setNote("");
    loadTransactions();
  }

  return (
    <main>
      <h1>YetHede</h1>
      <SpendingChart refresh={transactions.length} />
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
        <button>Add</button>
      </form>

      <ul>
        {transactions.map((t) => (
          <li key={t.id}>
            {t.spent_on} · {t.category} · {t.kind === "expense" ? "-" : "+"}
            {formatBirr(t.amount)} {t.note}
          </li>
        ))}
      </ul>
    </main>
  );
}