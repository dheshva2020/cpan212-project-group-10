
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditMealPlan() {
  const { id } = useParams();
  const router = useRouter();

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadPlan() {
      try {
        const loginResponse = await fetch("/api/auth/me");

        if (!loginResponse.ok) {
          router.replace("/login");
          return;
        }

        const response = await fetch(`/api/meal-plans/${id}`);

        if (!response.ok) {
          throw new Error("Could not load meal plan");
        }

        const plan = await response.json();

        setName(plan.name || "");
        setDate(plan.date ? plan.date.slice(0, 10) : "");
        setNotes(plan.notes || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPlan();
  }, [id, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await fetch(`/api/meal-plans/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          date,
          notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Could not update meal plan");
      }

      router.push(`/meal-plans/${id}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading meal plan...</p>;
  }

  return (
    <main>
      <h1>Edit Meal Plan</h1>

      <form onSubmit={handleSubmit}>
        <p>Name</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <p>Date</p>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <p>Notes</p>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <br /><br />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Update Meal Plan"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </main>
  );
}
