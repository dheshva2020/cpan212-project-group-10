"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function AuthNav() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store"
        });

        const data = await response.json();

        if (active) {
          setUser(response.ok ? data.user : null);
        }
      } catch {
        if (active) setUser(null);
      }
    }

    checkAuth();

    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });

      if (!response.ok) {
        alert("Logout failed. Please try again.");
        return;
      }

      setUser(null);
      router.push("/login");
      router.refresh();
    } catch {
      alert("Logout failed. Please try again.");
    }
  }

  return (
    <nav style={{ display: "flex", gap: "20px" }}>
      <Link href="/">Home</Link>
      <Link href="/meal-plans">Meal Plans</Link>
      <Link href="/meal-plans/new">Create Meal Plan</Link>
      <Link href="/recipes">Search Recipes</Link>

      {user ? (
        <>
          <span>Hello, {user.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link href="/login">Login</Link>
          <Link href="/register">Register</Link>
        </>
      )}
    </nav>
  );
}