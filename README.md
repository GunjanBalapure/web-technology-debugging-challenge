# Web Technology Debugging Challenge

A complete debugging challenge repository containing corrected, tested solutions for four web technology problems covering JavaScript array operations, Node.js file I/O with JSON persistence, React live search with request cancellation, and Express.js JWT route protection.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended; tested on v22.14.0)
- `npm` (included with Node.js)

## Folder Structure

```text
web-technology-debugging-challenge/
│
├── Q1_Shopping_Cart/
│   └── shopping-cart.js
│
├── Q2_Notes_JSON/
│   ├── notes.js
│   └── notes.json
│
├── Q3_React_Live_Search/
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       └── main.jsx
│
├── Q5_JWT_Protected_Route/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
└── README.md
```

## Installation

Q1 and Q2 use built-in Node.js APIs and require no external packages.

Install dependencies for Q3 and Q5:

```bash
cd Q3_React_Live_Search
npm install

cd ../Q5_JWT_Protected_Route
npm install
```

*(On Windows PowerShell where execution policy blocks `npm.ps1`, run `npm.cmd install`.)*

---

## Q1 – Shopping Cart Totals (JavaScript)

**File:** `Q1_Shopping_Cart/shopping-cart.js`

### Bugs Identified & Fixes
1. **Missing `return` in `reduce()` (and missing initial value):** The accumulator callback did not return `sum + item.price * item.qty`, producing `undefined`/`NaN`. Fixed by returning the sum and passing `0` as the initial accumulator value.
2. **Incorrect `map()` callback:** `map()` did not return `item.name`. Fixed by returning `item.name` for each item.
3. **Asynchronous `setTimeout` inside `applyDiscount()`:** Using `setTimeout` delayed price updates until after synchronous callers read the cart. Removed `setTimeout` so prices update immediately and synchronously.
4. **Loop/index closure issue & array reference preservation:** Asynchronous callbacks captured a mutated loop index and risked returning stale or copied data. Fixed with a synchronous `for` loop mutating `items[i].price` in place and returning the exact same `items` array reference (`discountedCart === cart`).

### Execution Command
```bash
node Q1_Shopping_Cart/shopping-cart.js
```

### Expected Output
```text
Original total: 1878
Product names: [ 'Pen', 'Book', 'Bag' ]
Same array reference: true
Discounted prices:
Pen: 9
Book: 225
Bag: 719.1
```

---

## Q2 – Notes Saved to a JSON File (Node.js)

**File:** `Q2_Notes_JSON/notes.js`

### Bugs Identified & Fixes
1. **Incorrect relative file path:** Using `"notes.json"` directly depended on the current working directory. Fixed with `path.join(__dirname, "notes.json")` so `notes.json` is always resolved next to `notes.js`.
2. **Missing-file and JSON parsing error handling:** Reading a missing or empty file crashed with `ENOENT` or `SyntaxError`. Fixed `readNotes()` to return `[]` for `ENOENT` or whitespace-only files and raise a clear error if malformed JSON exists.
3. **Incorrect JSON serialization in `writeFile()`:** Writing an array object directly produced invalid JSON (`[object Object]` / string coercion). Fixed with `JSON.stringify(notes, null, 2)`.
4. **Incorrect handling of asynchronous `readNotes()` and total count:** Printing before `readFile`/`writeFile` completed showed stale counts or `Promise` objects. Fixed using `async/await` with `fs.promises`, printing `"Saved"` and `"Total notes: <count>"` only after `saveNotes()` resolves.

### Execution Command
```bash
# Works from any working directory:
node Q2_Notes_JSON/notes.js
```

### Expected Output
First run (when `notes.json` is missing or `[]`):
```text
Saved
Total notes: 1
```
Second run (existing notes preserved and `"Buy milk"` appended):
```text
Saved
Total notes: 2
```

---

## Q3 – User List with Live Search (ReactJS)

**Folder:** `Q3_React_Live_Search/` (`src/App.jsx`)

### Bugs Identified & Fixes
1. **Incorrect `useEffect` implementation and missing dependency array:** Omitting `[query]` caused `useEffect` to re-run on every render, firing requests in an infinite loop. Added `[query]` as the dependency array.
2. **Async effect callback and unnecessary requests:** Passing an `async` function directly to `useEffect` breaks React cleanup semantics, and fetching on every keystroke wastes requests. Kept the `useEffect` callback synchronous, returned a cleanup function, and added a `300 ms` debounce timer (`setTimeout`/`clearTimeout`) plus `URLSearchParams` encoding for `/api/users?name=`.
3. **Missing error/loading cleanup when requests fail:** Network or HTTP failures left `loading` stuck `true` or ignored non-2xx responses. Added `response.ok` validation and `try/catch/finally` so errors display cleanly and `loading` is cleared when a request completes or fails.
4. **Race conditions when typing quickly:** Older slow responses could overwrite newer search results. Attached an `AbortController` per effect run, aborted outdated requests in cleanup, ignored `AbortError`, and guarded `setLoading(false)` with `!controller.signal.aborted`.

### Execution Commands
```bash
cd Q3_React_Live_Search
npm run dev
```
To verify production bundling:
```bash
npm run build
```

### Expected Behavior & Testing
- Renders a search input and calls `/api/users?name=<encoded-query>` after a ~300 ms pause in typing.
- Displays `Loading...` while fetching.
- Displays a clear error message if `/api/users` is unavailable or returns a non-OK HTTP status (no hardcoded mock users).
- Clicking any displayed user's name removes that user from the displayed list.

---

## Q5 – Protected Profile Route (ExpressJS and JWT)

**File:** `Q5_JWT_Protected_Route/server.js`

### Bugs Identified & Fixes
1. **Incorrect extraction of the JWT from `Authorization`:** Splitting `"Bearer <token>"` and taking index `[0]` extracted `"Bearer"` instead of the token, without validating the `"Bearer"` scheme. Fixed by checking `parts.length === 2 && parts[0] === "Bearer"` and reading `parts[1]`.
2. **Missing protection against an absent `Authorization` header:** Calling `.split()` when `req.headers.authorization` was `undefined` threw a `TypeError`. Added an explicit guard returning HTTP `401`.
3. **Calling `next()` after authentication fails:** Continuing after `res.status(401)` allowed unauthorized requests to reach `/profile` and triggered double-response errors. Added `return` on every `401` response and only call `next()` after `jwt.verify()` succeeds.
4. **Incorrect Express error-handling middleware signature:** Missing any of the four parameters `(err, req, res, next)` prevents Express from treating middleware as an error handler. Fixed the signature to `(err, req, res, next)` and returned sanitized JSON error responses without exposing stack traces.

### Execution Command
```bash
cd Q5_JWT_Protected_Route
npm start
```

### Testing Procedure
Generate a valid JWT for user `"123"` using the same secret (`super-secret-key` by default):
```bash
node -e "console.log(require('jsonwebtoken').sign({ id: '123' }, 'super-secret-key', { expiresIn: '1h' }))"
```

Test with `curl` (or Node `fetch`):
```bash
# 1. Valid token -> HTTP 200 {"id":"123"}
curl -i -H "Authorization: Bearer <TOKEN>" http://localhost:3000/profile

# 2. Missing header -> HTTP 401 {"error":"Invalid or missing token"}
curl -i http://localhost:3000/profile

# 3. Malformed scheme -> HTTP 401 {"error":"Invalid or missing token"}
curl -i -H "Authorization: Basic abc123" http://localhost:3000/profile

# 4. Invalid token -> HTTP 401 {"error":"Invalid or missing token"}
curl -i -H "Authorization: Bearer invalid.token.here" http://localhost:3000/profile
```

---

## Actual Testing Results

- **Q1 (`Q1_Shopping_Cart/shopping-cart.js`):** Executed with `node` (v22.14.0). Verified `Original total: 1878`, `Product names: [ 'Pen', 'Book', 'Bag' ]`, `Same array reference: true`, and discounted prices `Pen: 9`, `Book: 225`, `Bag: 719.1`.
- **Q2 (`Q2_Notes_JSON/notes.js`):** Executed with `node` from outside `Q2_Notes_JSON/` with `notes.json` missing (`Saved` / `Total notes: 1`), on a second run (`Saved` / `Total notes: 2` preserving prior notes), and with an empty `notes.json` (`Saved` / `Total notes: 1`). Verified `notes.json` parses as valid JSON.
- **Q3 (`Q3_React_Live_Search/`):**
  - Production bundle (`vite build`) succeeded (`dist/index.html` and `dist/assets/index-4dhnIbOj.js` built cleanly).
  - Executed 10 isolated component tests (JSDOM + React 18 with `fetch` stubbed in the test harness) verifying query input updates, ~300 ms debouncing, URL query encoding, `AbortController` cancellation on rapid typing, out-of-order response protection, HTTP error display, loading cleanup across success/failure/cancellation, click-to-remove user, stable `key` rendering, and unmount cleanup.
  - **Live API Integration Limitation:** No `/api/users` backend exists in this workspace, so live browser/network integration against a real `/api/users` server was not executed.
- **Q5 (`Q5_JWT_Protected_Route/server.js`):** Executed real HTTP requests against the Express server on `127.0.0.1`. Verified valid JWT returns HTTP `200` `{ "id": "123" }`, while missing header, `Basic` scheme, empty `Bearer `, malformed JWT, wrong secret, and expired JWT all return HTTP `401` `{ "error": "Invalid or missing token" }`.

