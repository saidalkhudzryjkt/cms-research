const BASE_URL = process.env.SMOKE_BASE_URL;
const ADMIN_EMAIL = process.env.SMOKE_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.SMOKE_ADMIN_PASSWORD;

if (!BASE_URL) {
  throw new Error("SMOKE_BASE_URL is required");
}

async function checkJson(url, options = {}) {
  const response = await fetch(url, options);
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { response, body };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function run() {
  const base = BASE_URL.replace(/\/$/, "");

  const health = await checkJson(`${base}/health`);
  assert(health.response.ok, `Health failed with ${health.response.status}`);

  const ready = await checkJson(`${base}/ready`);
  assert(ready.response.ok, `Readiness failed with ${ready.response.status}`);

  const publicArticles = await checkJson(`${base}/api/v1/articles?limit=1`);
  assert(publicArticles.response.ok, `Public articles failed with ${publicArticles.response.status}`);

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const login = await checkJson(`${base}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    assert(login.response.ok, `Login failed with ${login.response.status}`);

    const token = login.body?.data?.token;
    assert(typeof token === "string" && token.length > 0, "Missing access token from login");

    const dashboard = await checkJson(`${base}/api/v1/stats/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert(dashboard.response.ok, `Dashboard failed with ${dashboard.response.status}`);
  }

  console.log("Smoke checks passed.");
}

run().catch((error) => {
  console.error("Smoke checks failed:", error.message);
  process.exit(1);
});
