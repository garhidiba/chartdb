import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../i18n/i18n';

afterEach(() => {
    vi.unstubAllEnvs();
});
import {
    AccountPanel,
    AuthProvider,
    formatCredentialTimestamp,
    LoginPage,
    OAuthCallbackPage,
    passkeyOptionsError,
} from '../auth';

describe('passkeyOptionsError', () => {
    it('explains when no passkey is registered', () => {
        expect(
            passkeyOptionsError({ error_code: 'webauthn_not_registered' })
        ).toBe(
            '등록된 패스키가 없습니다. 이메일/비밀번호로 로그인한 뒤 패스키를 등록하세요.'
        );
    });

    it('tries passkey login after the session check completes', async () => {
        const fetchMock = vi.fn((url: string) => {
            if (url.endsWith('/auth/session')) {
                return Promise.resolve(new Response(null, { status: 401 }));
            }
            return Promise.resolve(
                new Response(
                    JSON.stringify({ error_code: 'webauthn_not_registered' }),
                    { headers: { 'Content-Type': 'application/json' } }
                )
            );
        });
        vi.stubGlobal('fetch', fetchMock);
        vi.stubGlobal('PublicKeyCredential', class {});
        Object.defineProperty(navigator, 'credentials', {
            configurable: true,
            value: { get: vi.fn() },
        });

        render(
            <MemoryRouter>
                <AuthProvider>
                    <LoginPage />
                </AuthProvider>
            </MemoryRouter>
        );

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                '/api/v1/common/webauthn/auth/options',
                expect.any(Object)
            )
        );
    });

    it('shows passkey registration and last-used timestamps', async () => {
        const registeredAt = '2026-07-30T12:00:00Z';
        const lastUsedAt = '2026-07-30T13:00:00Z';
        vi.stubGlobal(
            'fetch',
            vi.fn((url: string) => {
                if (url.endsWith('/auth/session')) {
                    return Promise.resolve(
                        new Response(
                            JSON.stringify({
                                user_id: 'user',
                                service: 'chartdb',
                            }),
                            { headers: { 'Content-Type': 'application/json' } }
                        )
                    );
                }
                return Promise.resolve(
                    new Response(
                        JSON.stringify({
                            items: [
                                {
                                    id: 'credential',
                                    created_at: registeredAt,
                                    last_used_at: lastUsedAt,
                                },
                            ],
                        }),
                        { headers: { 'Content-Type': 'application/json' } }
                    )
                );
            })
        );

        render(
            <MemoryRouter>
                <AuthProvider>
                    <AccountPanel />
                </AuthProvider>
            </MemoryRouter>
        );

        expect(
            await screen.findByText(
                (_, element) =>
                    Boolean(
                        element?.textContent?.includes(
                            formatCredentialTimestamp(registeredAt)
                        ) && element?.tagName === 'P'
                    ),
                { selector: 'p' }
            )
        ).toHaveTextContent(formatCredentialTimestamp(lastUsedAt));
    });
});

describe('OAuthCallbackPage', () => {
    it('does not call the handoff API when Gauthory is disabled', async () => {
        vi.stubEnv('VITE_GAUTHORY_ENABLED', 'false');
        const requestedUrls: string[] = [];
        const fetchMock = vi.fn((url: string) => {
            requestedUrls.push(url);
            return Promise.resolve(new Response(null, { status: 401 }));
        });
        vi.stubGlobal('fetch', fetchMock);

        render(
            <MemoryRouter
                initialEntries={['/auth/gauthory/callback?code=handoff-code']}
            >
                <AuthProvider>
                    <OAuthCallbackPage />
                </AuthProvider>
            </MemoryRouter>
        );

        await waitFor(() =>
            expect(screen.getByRole('alert')).toHaveTextContent(
                'Gauthory 로그인이 비활성화되어 있습니다.'
            )
        );
        expect(
            requestedUrls.some((url) =>
                url.endsWith('/gauthory/chartdb/handoff')
            )
        ).toBe(false);
    });

    it('consumes the handoff code and refreshes the session', async () => {
        vi.stubEnv('VITE_GAUTHORY_ENABLED', 'true');
        let sessionChecks = 0;
        const fetchMock = vi.fn((url: string, init?: RequestInit) => {
            if (url.endsWith('/auth/session')) {
                sessionChecks += 1;
                return Promise.resolve(
                    sessionChecks === 1
                        ? new Response(null, { status: 401 })
                        : new Response(
                              JSON.stringify({
                                  user_id: 'user',
                                  service: 'chartdb',
                              }),
                              {
                                  headers: {
                                      'Content-Type': 'application/json',
                                  },
                              }
                          )
                );
            }
            if (url.endsWith('/gauthory/chartdb/handoff')) {
                expect(init).toMatchObject({
                    method: 'POST',
                    body: JSON.stringify({ code: 'handoff-code' }),
                });
                return Promise.resolve(new Response(null, { status: 204 }));
            }
            return Promise.reject(new Error(`Unexpected request: ${url}`));
        });
        vi.stubGlobal('fetch', fetchMock);

        render(
            <MemoryRouter
                initialEntries={['/auth/gauthory/callback?code=handoff-code']}
            >
                <AuthProvider>
                    <OAuthCallbackPage />
                </AuthProvider>
            </MemoryRouter>
        );

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                '/api/v1/common/auth/gauthory/chartdb/handoff',
                expect.objectContaining({ method: 'POST' })
            )
        );
        await waitFor(() => expect(sessionChecks).toBe(2));
    });
});
