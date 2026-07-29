import { render, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider, LoginPage, passkeyOptionsError } from '../auth';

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
});
