
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      router.push("/");
    } else {
      setError(data.message);
    }
  }

  return (
    <main>
      <h1>Register</h1>

      <form onSubmit={handleRegister}>
        <p>Name</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <p>Email</p>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <p>Password</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <br /><br />
        <button type="submit">Register</button>

        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </main>
  );
}
