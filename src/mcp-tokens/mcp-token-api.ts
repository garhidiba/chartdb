// The only place that knows the wire format of the MCP token REST API.
// If the backend contract changes (e.g. camelCase), change it here only.

export type McpToken = {
    id: string;
    name: string;
    tokenPrefix: string;
    createdAt: string;
    lastUsedAt: string | null;
    expiresAt: string | null;
    revokedAt: string | null;
};

export type CreatedMcpToken = McpToken & { token: string };

export type McpTokenErrorKind =
    | 'limit'
    | 'unauthorized'
    | 'network'
    | 'unknown';

export class McpTokenError extends Error {
    constructor(public kind: McpTokenErrorKind) {
        super(kind);
    }
}

const BASE = '/api/v1/chartdb/mcp-tokens';

export const mcpEndpointUrl = () =>
    `${window.location.origin}/api/v1/chartdb/mcp`;

type Raw = Record<string, unknown>;

// Accepts snake_case (documented) and camelCase (possible DTO variant).
const pick = (raw: Raw, snake: string, camel: string) =>
    raw[snake] ?? raw[camel];
const str = (value: unknown) => (typeof value === 'string' ? value : null);

const toToken = (raw: Raw): McpToken => ({
    id: String(raw.id),
    name: String(raw.name ?? ''),
    tokenPrefix: String(pick(raw, 'token_prefix', 'tokenPrefix') ?? ''),
    createdAt: String(pick(raw, 'created_at', 'createdAt') ?? ''),
    lastUsedAt: str(pick(raw, 'last_used_at', 'lastUsedAt')),
    expiresAt: str(pick(raw, 'expires_at', 'expiresAt')),
    revokedAt: str(pick(raw, 'revoked_at', 'revokedAt')),
});

const request = async (path: string, init?: RequestInit) => {
    let response: Response;
    try {
        response = await fetch(`${BASE}${path}`, {
            credentials: 'include',
            ...init,
        });
    } catch {
        throw new McpTokenError('network');
    }
    if (response.status === 401) throw new McpTokenError('unauthorized');
    if (response.status === 409) throw new McpTokenError('limit');
    if (!response.ok) throw new McpTokenError('unknown');
    return response;
};

export const listMcpTokens = async (): Promise<McpToken[]> => {
    const response = await request('');
    const body = (await response.json().catch(() => null)) as Raw[] | null;
    if (!Array.isArray(body)) throw new McpTokenError('unknown');
    return body.map(toToken);
};

export const createMcpToken = async (input: {
    name: string;
    expiresInDays: number | null;
}): Promise<CreatedMcpToken> => {
    const response = await request('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: input.name,
            expires_in_days: input.expiresInDays,
        }),
    });
    const body = (await response.json().catch(() => null)) as Raw | null;
    if (!body || typeof body.token !== 'string')
        throw new McpTokenError('unknown');
    return { ...toToken(body), token: body.token };
};

export const revokeMcpToken = async (id: string): Promise<void> => {
    await request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
};

export const mcpAddCommand = (url: string, token: string) =>
    `claude mcp add --transport http chartdb ${url} --header "Authorization: Bearer ${token}"`;

export const MCP_CLIENTS = ['claude', 'codex', 'hermes', 'agy'] as const;
export type McpClient = (typeof MCP_CLIENTS)[number];

// Token is `cdbmcp_` + base64url, so single quotes need no escaping.
// Hermes prompts for the token, so it never appears in its command.
export const mcpClientCommand = (
    client: McpClient,
    url: string,
    token: string
): string => {
    switch (client) {
        case 'claude':
            return mcpAddCommand(url, token);
        case 'codex':
            return `export CHARTDB_MCP_TOKEN='${token}'\ncodex mcp add chartdb --url ${url} --bearer-token-env-var CHARTDB_MCP_TOKEN`;
        case 'hermes':
            return `hermes mcp add chartdb --url ${url} --auth header`;
        case 'agy':
            return `agy mcp add --header "Authorization: Bearer ${token}" chartdb ${url}`;
    }
};

export const mcpTokenStatus = (
    token: McpToken,
    now = Date.now()
): 'active' | 'expired' | 'revoked' => {
    if (token.revokedAt) return 'revoked';
    if (token.expiresAt && new Date(token.expiresAt).getTime() <= now)
        return 'expired';
    return 'active';
};
