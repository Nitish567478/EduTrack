function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(base64Url) {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Generates a simulated JWT-style token for frontend demo session persistence.
 * Note: Client-side tokens are for UI demonstration only, not production security.
 */
export function createSimulatedToken(user) {
  const header = toBase64Url(
    JSON.stringify({ alg: 'HS256', typ: 'JWT', simulated: true })
  );
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload = toBase64Url(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      iat: nowSeconds,
      exp: nowSeconds + 60 * 60 * 24 * 7, // 7 days
      simulated: true,
    })
  );
  const signature = toBase64Url(`edutrack-demo-sig-${user.id}-${user.role}`);
  return `${header}.${payload}.${signature}`;
}

/**
 * Parses and validates a simulated JWT-style token.
 */
export function parseSimulatedToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const payload = JSON.parse(fromBase64Url(parts[1]));
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      (payload.role !== 'student' && payload.role !== 'professor')
    ) {
      return null;
    }
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp <= nowSeconds) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Validates login credentials against stored demo users.
 */
export function authenticateUser(users, email, password) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const matched = users.find(
    (user) => user.email.toLowerCase() === normalizedEmail
  );

  if (!matched) {
    return {
      ok: false,
      field: 'email',
      error: 'No account found with that email address.',
    };
  }

  if (matched.password !== password) {
    return {
      ok: false,
      field: 'password',
      error: 'Incorrect password. Please check your credentials and try again.',
    };
  }

  return {
    ok: true,
    user: matched,
    token: createSimulatedToken(matched),
    error: null,
  };
}
