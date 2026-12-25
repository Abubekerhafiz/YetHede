import { useEffect, useState } from "react";

type Props = { categories: { id: number; name: string; kind: string }[]; month: string; refresh: unknown };
type Budget = { name: string; budget: number; spent: number };

export default function Budgets({ categories, month, refresh }: Props) {
  const [items, setItems] = useState<Budget[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  const load = () => fetch(`/api/budgets?month=${month}`).then((r) => r.json()).then(setItems);
  useEffect(() => { load(); }, [month, refresh]);

  async function save() {
    if (!categoryId || Number(amount) <= 0) return;
    await fetch("/api/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: Number(categoryId), month, amount }),
    });
    setAmount("");
    load();
  }

  return (
    <section className="card">
      <h2>Budgets</h2>
      <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
        <option value="">Category</option>
        {categories.filter((c) => c.kind === "expense").map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <input type="number" placeholder="Limit" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <button type="button" onClick={save}>Set budget</button>

      {items.map((b) => {
        const percent = Math.round((b.spent / b.budget) * 100);
        const color = percent >= 100 ? "#dc2626" : percent >= 80 ? "#f59e0b" : "#16a34a";
        return (
          <p key={b.name}>
            {b.name}: {b.spent} of {b.budget} ETB ({percent}%)
            <progress value={b.spent} max={b.budget} style={{ width: "100%", accentColor: color }} />
          </p>
        );
      })}
    </section>
  );
}