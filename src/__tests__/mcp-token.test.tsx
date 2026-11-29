import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../i18n/i18n';
import { McpTokenSection } from '../mcp-tokens/mcp-token-section';
import { listMcpTokens } from '../mcp-tokens/mcp-token-api';

const PLAIN = 'cdb_mcp_PLAINTEXT_SECRET_VALUE';
const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
const row = (over: Record<string, unknown> = {}) => ({
    id: 't1',
    name: 'laptop',
    token_prefix: 'cdb_mcp_ab',
    created_at: '2026-07-30T12:00:00Z',
    last_used_at: null,
    expires_at: null,
    revoked_at: null,
    ...over,
});
const fmt = (v: string) => `<${v}>`;
const renderSection = () => render(<McpTokenSection formatTimestamp={fmt} />);

afterEach(() => vi.unstubAllGlobals());

describe('listMcpTokens field mapping', () => {
    it('maps snake_case and camelCase responses', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(() =>
                Promise.resolve(
                    json([
                        row(),
                        {
                            id: 't2',
                            name: 'b',
                            tokenPrefix: 'cdb_mcp_cd',
                            createdAt: 'c',
                            lastUsedAt: 'l',
                            expiresAt: 'e',
                            revokedAt: 'r',
                        },
                    ])
                )
            )
        );
        const [a, b] = await listMcpTokens();
        expect(a).toMatchObject({
            tokenPrefix: 'cdb_mcp_ab',
            lastUsedAt: null,
        });
        expect(b).toMatchObject({
            tokenPrefix: 'cdb_mcp_cd',
            createdAt: 'c',
            lastUsedAt: 'l',
            expiresAt: 'e',
            revokedAt: 'r',
        });
    });
});

describe('McpTokenSection', () => {
    it('lists tokens without plaintext, never-used label, revoked dimmed', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(() =>
                Promise.resolve(
                    json([
                        row(),
                        row({ id: 't2', revoked_at: '2026-08-01T00:00:00Z' }),
                    ])
                )
            )
        );
        renderSection();
        expect(await screen.findAllByText(/cdb_mcp_ab…/)).toHaveLength(2);
        expect(
            screen.getAllByText('Never used', { exact: false }).length
        ).toBeGreaterThan(0);
        expect(document.body.textContent).not.toContain(PLAIN);
        const items = screen.getAllByRole('listitem');
        expect(items[1]).toHaveAttribute('data-status', 'revoked');
        expect(items[1].className).toContain('opacity-60');
    });

    it('shows the plaintext once and clears it on close', async () => {
        const user = userEvent.setup();
        const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
            Promise.resolve(
                init?.method === 'POST'
                    ? json({ ...row(), token: PLAIN }, 201)
                    : json([row()])
            )
        );
        vi.stubGlobal('fetch', fetchMock);
        renderSection();
        await screen.findByText(/cdb_mcp_ab…/);
        await user.click(screen.getByRole('button', { name: 'New token' }));
        await user.type(screen.getByLabelText('Name'), 'laptop');
        await user.click(screen.getByRole('button', { name: 'Create token' }));

        const tokenInput = await screen.findByLabelText('Token');
        expect(tokenInput).toHaveValue(PLAIN);
        expect(screen.getByLabelText('Connection command')).toHaveValue(
            `claude mcp add --transport http chartdb ${window.location.origin}/api/v1/chartdb/mcp --header "Authorization: Bearer ${PLAIN}"`
        );
        expect(screen.getByRole('alert')).toHaveTextContent('only once');
        const post = fetchMock.mock.calls.find(
            ([, i]) => i?.method === 'POST'
        )!;
        expect(JSON.parse(post[1]!.body as string)).toEqual({
            name: 'laptop',
            expires_in_days: 90,
        });

        await user.click(screen.getByRole('button', { name: 'Done' }));
        await waitFor(() =>
            expect(document.body.textContent).not.toContain(PLAIN)
        );
    });

    it('revokes only after confirmation', async () => {
        const user = userEvent.setup();
        const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
            Promise.resolve(
                init?.method === 'DELETE'
                    ? new Response(null, { status: 204 })
                    : json([row()])
            )
        );
        vi.stubGlobal('fetch', fetchMock);
        renderSection();
        await user.click(
            await screen.findByRole('button', { name: 'Revoke token laptop' })
        );
        expect(
            fetchMock.mock.calls.some(([, i]) => i?.method === 'DELETE')
        ).toBe(false);
        const dialog = await screen.findByRole('alertdialog');
        await user.click(
            within(dialog).getByRole('button', { name: 'Revoke' })
        );
        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                '/api/v1/chartdb/mcp-tokens/t1',
                expect.objectContaining({ method: 'DELETE' })
            )
        );
    });

    it.each([
        [409, 'up to 10 active'],
        [401, 'session has expired'],
    ])('shows a distinct message for %i on create', async (status, text) => {
        const user = userEvent.setup();
        vi.stubGlobal(
            'fetch',
            vi.fn((_url: string, init?: RequestInit) =>
                Promise.resolve(
                    init?.method === 'POST'
                        ? json({ message: 'x' }, status)
                        : json([])
                )
            )
        );
        renderSection();
        await user.click(
            await screen.findByRole('button', { name: 'New token' })
        );
        await user.type(screen.getByLabelText('Name'), 'n');
        await user.click(screen.getByRole('button', { name: 'Create token' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(text);
    });

    it('shows a network error on load and an empty state otherwise', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(() => Promise.reject(new TypeError('x')))
        );
        const { unmount } = renderSection();
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Could not reach the server'
        );
        unmount();
        vi.stubGlobal(
            'fetch',
            vi.fn(() => Promise.resolve(json([])))
        );
        renderSection();
        expect(
            await screen.findByText('No MCP connection tokens yet.')
        ).toBeInTheDocument();
    });
});
