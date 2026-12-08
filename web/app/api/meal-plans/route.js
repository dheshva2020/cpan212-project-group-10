
export async function POST(request) {
  const data = await request.json();

  const API_ORIGIN =
    process.env.API_ORIGIN || "http://localhost:4000";

  const cookie = request.headers.get("cookie") || "";

  const response = await fetch(
    `${API_ORIGIN}/api/meal-plans`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie
      },
      body: JSON.stringify(data),
      cache: "no-store"
    }
  );

  const result = await response.json();

  return Response.json(result, {
    status: response.status
  });
}
