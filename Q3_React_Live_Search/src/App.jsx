import { useEffect, useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Correction 4: Create an AbortController per effect run so outdated
    // requests are canceled before newer results can be overwritten.
    const controller = new AbortController();

    // Correction 1 & 2: Keep the useEffect callback synchronous, include [query]
    // in the dependency array, and debounce requests by 300 ms.
    const timerId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ name: query.trim() });
        const response = await fetch(`/api/users?${params.toString()}`, {
          signal: controller.signal,
        });

        // Fetch only rejects on network errors; explicitly check HTTP status codes.
        if (!response.ok) {
          throw new Error(`Failed to fetch users (HTTP ${response.status})`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Invalid response format: expected an array of users.");
        }

        if (controller.signal.aborted) {
          return;
        }
        setUsers(data);
      } catch (err) {
        // Correction 3: Ignore intentional aborts and surface real errors clearly.
        if (!controller.signal.aborted && err.name !== "AbortError") {
          const message =
            err instanceof SyntaxError
              ? "API unavailable or returned invalid JSON."
              : err.message || "Unable to load users.";
          setError(message);
          setUsers([]);
        }
      } finally {
        // Always stop the loading indicator unless this request was superseded.
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timerId);
      controller.abort();
      setLoading(false);
    };
  }, [query]);

  const handleRemoveUser = (targetUser) => {
    setUsers((prevUsers) =>
      prevUsers.filter((user) =>
        targetUser.id !== undefined ? user.id !== targetUser.id : user !== targetUser
      )
    );
  };

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: "480px", margin: "2rem auto" }}>
      <h1>User List with Live Search</h1>

      <input
        type="text"
        aria-label="Search users by name"
        placeholder="Search users by name..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: "1rem",
          boxSizing: "border-box",
        }}
      />

      {loading && <p>Loading...</p>}
      {error && (
        <p role="alert" style={{ color: "#b00020" }}>
          Error: {error}
        </p>
      )}

      {!loading && !error && users.length === 0 && <p>No users found.</p>}

      <ul>
        {users.map((user) => (
          <li key={user.id ?? user.name} style={{ marginBottom: "0.4rem" }}>
            <button
              type="button"
              onClick={() => handleRemoveUser(user)}
              title="Click to remove user from list"
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "#0066cc",
                cursor: "pointer",
                textDecoration: "underline",
                font: "inherit",
              }}
            >
              {user.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
