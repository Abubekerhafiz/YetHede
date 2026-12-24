import express from "express";

const app = express();
app.use(express.json()); // lets us read JSON sent by the client

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});