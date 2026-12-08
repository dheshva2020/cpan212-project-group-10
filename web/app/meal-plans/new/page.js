
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewMealPlan() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => {
        if (!response.ok) {
          router.replace("/login");
        } else {
          setChecking(false);
        }
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);

    try {
      const response = await fetch("/api/meal-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          date,
          notes
        })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const details = data.error?.details || data.details;

        if (response.status === 400 && Array.isArray(details)) {
          const errors = {};

          details.forEach((item) => {
            if (item.field) {
              errors[item.field] = item.message;
            }
          });

          setFieldErrors(errors);
          setError("Please correct the highlighted fields.");
          return;
        }

        throw new Error(
          data.error?.message ||
          data.message ||
          "Could not create meal plan"
        );
      }

      router.push("/meal-plans");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (checking) {
    return <p>Checking login...</p>;
  }

  return (
    <main>
      <h1>Add Meal Plan</h1>

      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="name">Meal Plan Name</label>
          <br />
          <input
            id="name"
            placeholder="Meal plan name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          {fieldErrors.name && <p style={{ color: "red" }}>{fieldErrors.name}</p>}
        </p>

        <p>
          <label htmlFor="date">Date</label>
          <br />
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          {fieldErrors.date && <p style={{ color: "red" }}>{fieldErrors.date}</p>}
        </p>

        <p>
          <label htmlFor="notes">Notes</label>
          <br />
          <input
            id="notes"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </p>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Create Meal Plan"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </main>
  );
}
