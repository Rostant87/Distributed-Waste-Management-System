# CS 4122 — Chapter 3 Exercises & HTTP Quiz (Slides 13–14)

## Student Identification
- **Full Name:** TCHOUTO WANDJA Rostant
- **Student ID / Matricule:** ICTU20233971
- **Course:** CS 4122 — Distributed Systems and Cloud Computing (WAN SAS)
- **GitHub Username:** `@Rostant87`

---

## Part 1 — Individual Exercise (Slide 13): Classification of Five DWMS Endpoints

| DWMS Endpoint | HTTP Method | Safe? | Idempotent? | Cacheable? | Expected Status Codes & REST Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`/api/v1/auth/register`**<br>*(Citizen registration — Feature 11)* | `POST` | **No** | **No** | **No** | **`201 Created`** (resource created), **`400 Bad Request`** (schema validation error), **`409 Conflict`** (duplicate email). Mutates server state and creates a new resource on each valid call. |
| **`/api/v1/auth/login`**<br>*(Citizen authentication & JWT — Feature 12)* | `POST` | **No** | **No** | **No** | **`200 OK`** (token pair issued), **`400 Bad Request`** (malformed payload), **`401 Unauthorized`** (invalid credentials). Issues a fresh refresh token on every invocation. |
| **`/api/v1/auth/password-reset/confirm`**<br>*(Single-use password reset — Feature 13)* | `POST` | **No** | **No** | **No** | **`204 No Content`** (password updated, empty body), **`400 Bad Request`**, **`401 Unauthorized`** (invalid, expired, or already-used token). Single-use consumption: a replay fails with `401`. |
| **`/.well-known/jwks.json`**<br>*(Public JWKS verification keys — Feature 12)* | `GET` | **Yes** | **Yes** | **Yes** | **`200 OK`**. Read-only retrieval with zero side effects; repeated identical requests return the same representation and can be cached (`Cache-Control`). |
| **`/api/v1/waste-reports/{id}`**<br>*(Full replacement of a waste report — Obj 1/2)* | `PUT` | **No** | **Yes** | **No** | **`200 OK`** or **`204 No Content`**, **`404 Not Found`**. Replaces the full representation of `{id}`: repeating the exact same request $N$ times leaves the server in the exact same state. |

---

## Part 2 — HTTP & REST Quiz (Slide 14)

### 1. Safe vs. Idempotent HTTP Methods
- **Safe methods** (`GET`, `HEAD`, `OPTIONS`) do not modify server state (read-only semantics). Every safe method is automatically idempotent.
- **Idempotent methods** (`PUT`, `DELETE`, plus all safe methods) may alter server state on the first request, but repeating the identical request $N$ times produces the **exact same final state** as a single execution. `POST` is neither safe nor idempotent.

### 2. `401 Unauthorized` vs. `403 Forbidden`
- **`401 Unauthorized`**: The client is **unauthenticated** (missing, malformed, expired JWT, or invalid/consumed reset token). Authentication credentials are required or invalid.
- **`403 Forbidden`**: The client **is authenticated**, but lacks the required role or authorization permissions to access the target resource.

### 3. `PUT` vs. `PATCH`
- **`PUT`** performs a **full replacement** of the target resource (all required fields must be supplied) and is strictly idempotent.
- **`PATCH`** applies a **partial update** (only modified fields are sent) and is not guaranteed to be idempotent depending on the patch semantics.

### 4. `200 OK` vs. `201 Created` vs. `204 No Content`
- **`200 OK`**: Request succeeded and returns a response body (e.g., `POST /api/v1/auth/password-reset/request`).
- **`201 Created`**: Request succeeded and created a **new resource** on the server (e.g., `POST /api/v1/auth/register`), optionally accompanied by a `Location` header.
- **`204 No Content`**: Request succeeded and intentionally returns **no response body** (e.g., `POST /api/v1/auth/password-reset/confirm` or `DELETE`).

### 5. Role of `Content-Type` and `Accept` Headers (Content Negotiation)
- **`Content-Type`** declares the MIME media type of the payload being transmitted in the request or response body (e.g., `application/json`).
- **`Accept`** specifies the MIME media types the client is willing to process in the response (returning `406 Not Acceptable` if unsupported).

### 6. Contract-First Methodology with OpenAPI 3.1
- Authoring and validating the OpenAPI contract (`.yaml`) — endpoints, JSON schemas, constraints, and error envelopes — **before** implementing server or client code enables parallel team development and enforces strict interface validation.
