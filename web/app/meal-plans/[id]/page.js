
"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MealPlanDetails({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [plan, setPlan] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [planResponse, userResponse] =
          await Promise.all([
            fetch(`/api/meal-plans/${id}`, {
              cache: "no-store",
              credentials: "include"
            }),
            fetch("/api/auth/me", {
              cache: "no-store",
              credentials: "include"
            })
          ]);

        if (!planResponse.ok) {
          throw new Error("Could not load meal plan");
        }

        const planData = await planResponse.json();

        const userData = userResponse.ok
          ? await userResponse.json()
          : null;

        if (active) {
          setPlan(planData);
          setUser(userData?.user || null);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const isOwner =
    Boolean(user && plan?.owner) &&
    String(user.id) === String(plan.owner);

  async function handleDelete() {
    if (!isOwner || deleting) return;

    if (!window.confirm("Delete this meal plan?")) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/meal-plans/${id}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.error?.message ||
          data.message ||
          "Could not delete meal plan"
        );
      }

      router.push("/meal-plans");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <p>Loading meal plan...</p>;
  }

  if (!plan) {
    return (
      <main>
        <p>{error || "Meal plan not found"}</p>
        <Link href="/meal-plans">
          Back to Meal Plans
        </Link>
      </main>
    );
  }

  return (
    <main>
      <h1>{plan.name}</h1>

      <p>Date: {plan.date}</p>
      <p>Notes: {plan.notes || "No notes"}</p>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {isOwner && (
        <div style={{
          display: "flex",
          gap: "20px",
          margin: "20px 0"
        }}>
          <Link href={`/meal-plans/${id}/edit`}>
            Edit Meal Plan
          </Link>

          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              backgroundColor: "#dc2626",
              color: "white",
              padding: "8px 16px",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer"
            }}
          >
            {deleting
              ? "Deleting..."
              : "Delete Meal Plan"}
          </button>
        </div>
      )}

      <p>
        <Link href="/meal-plans">
          Back to Meal Plans
        </Link>
      </p>
    </main>
  );
}
