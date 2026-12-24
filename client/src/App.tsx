import { useEffect, useState } from "react";

type Category = { id: number; name: string; kind: string };

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  return (
    <main>
      <h1>YetHede</h1>
      <ul>
        {categories.map((c) => (
          <li key={c.id}>{c.name} ({c.kind})</li>
        ))}
      </ul>
    </main>
  );
}