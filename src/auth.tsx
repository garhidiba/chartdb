/* eslint-disable react-refresh/only-export-components */
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import {
    Navigate,
    Outlet,
    useNavigate,
    useSearchParams,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isGauthoryEnabled } from '@/lib/env';
import { McpTokenSection } from '@/mcp-tokens/mcp-token-section';
import { ScrollArea } from '@/components/scroll-area/scroll-area';
import { cn } from '@/lib/utils';

type Session = { user_id: string; service: string };
type Auth = {
    session?: Session;
    loading: boolean;
    refresh: () => Promise<boolean>;
    logout: () => Promise<void>;
};
const authContext = createContext<Auth | undefined>(undefined);

const decodeBase64Url = (input: string) => {
    const padded = input
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(input.length / 4) * 4, '=');
    return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0)).buffer;
};

const encodeBase64Url = (buffer: ArrayBuffer) =>
    btoa(String.fromCharCode(...new Uint8Array(buffer)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

export const passkeyOptionsError = (options: {
    error_code?: string;
    message?: string;
}) =>
    options.error_code === 'webauthn_not_registered'
        ? '등록된 패스키가 없습니다. 이메일/비밀번호로 로그인한 뒤 패스키를 등록하세요.'
        : (options.message ?? '패스키 옵션을 가져오지 못했습니다.');

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
    const [session, setSession] = useState<Session>();
    const [loading, setLoading] = useState(true);
    const refresh = useCallback(async () => {
        const response = await fetch('/api/v1/common/auth/session', {
            credentials: 'include',
        });
        const next =
            response.ok &&
            response.headers.get('content-type')?.includes('application/json')
                ? ((await response.json()) as Session)
                : undefined;
        setSession(next?.service === 'chartdb' ? next : undefined);
        setLoading(false);
        return Boolean(next?.service === 'chartdb');
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    const logout = useCallback(async () => {
        await fetch('/api/v1/common/auth/logout', {
            method: 'POST',
            credentials: 'include',
        });
        setSession(undefined);
    }, []);
    return (
        <authContext.Provider value={{ session, loading, refresh, logout }}>
            {children}
        </authContext.Provider>
    );
};

export const useAuth = () => {
    const auth = useContext(authContext);
    if (!auth) throw new Error('AuthProvider is required');
    return auth;
};

export const RequireAuth = () => {
    const { session, loading } = useAuth();
    if (loading) return null;
    return session ? <Outlet /> : <Navigate to="/login" replace />;
};

export const OAuthCallbackPage = () => {
    const [searchParams] = useSearchParams();
    const code = useRef(searchParams.get('code'));
    const started = useRef(false);
    const navigate = useNavigate();
    const { refresh } = useAuth();
    const [error, setError] = useState('');

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        if (!isGauthoryEnabled()) {
            setError('Gauthory 로그인이 비활성화되어 있습니다.');
            return;
        }
        if (!code.current?.trim()) {
            setError('OAuth 로그인 콜백이 올바르지 않습니다.');
            return;
        }

        navigate('/auth/gauthory/callback', { replace: true });
        void (async () => {
            try {
                const response = await fetch(
                    '/api/v1/common/auth/gauthory/chartdb/handoff',
                    {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ code: code.current }),
                    }
                );
                if (!response.ok) {
                    const body = (await response.json().catch(() => null)) as {
                        message?: string;
                    } | null;
                    throw new Error(
                        body?.message ?? 'OAuth 로그인에 실패했습니다.'
                    );
                }
                if (!(await refresh()))
                    throw new Error('OAuth 세션을 확인하지 못했습니다.');
                navigate('/', { replace: true });
            } catch (cause) {
                setError(
                    cause instanceof Error
                        ? cause.message
                        : 'OAuth 로그인에 실패했습니다.'
                );
            }
        })();
    }, [navigate, refresh]);

    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 p-6">
            <h1 className="text-2xl font-semibold">Gauthory 로그인</h1>
            <p role={error ? 'alert' : undefined}>
                {error || '로그인 세션을 확인하는 중입니다...'}
            </p>
        </main>
    );
};

export const LoginPage = () => {
    const { session, loading, refresh } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const passkeyLogin = useCallback(
        async (silent = false) => {
            if (!('PublicKeyCredential' in window) || !navigator.credentials) {
                if (!silent)
                    setError('이 브라우저에서는 패스키를 지원하지 않습니다.');
                return;
            }
            if (!silent) setError('');
            try {
                const optionsResponse = await fetch(
                    '/api/v1/common/webauthn/auth/options',
                    {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ service: 'chartdb' }),
                    }
                );
                const options = await optionsResponse.json();
                const publicKey =
                    options.public_key?.publicKey ?? options.public_key;
                if (!optionsResponse.ok || !publicKey?.challenge) {
                    throw new Error(passkeyOptionsError(options));
                }
                const credential = (await navigator.credentials.get({
                    publicKey: {
                        ...publicKey,
                        challenge: decodeBase64Url(publicKey.challenge),
                        allowCredentials: publicKey.allowCredentials?.map(
                            (item: {
                                id: string;
                                transports?: AuthenticatorTransport[];
                            }) => ({
                                ...item,
                                id: decodeBase64Url(item.id),
                            })
                        ),
                    },
                })) as PublicKeyCredential | null;
                if (!credential)
                    throw new Error('패스키 로그인이 취소되었습니다.');
                const assertion =
                    credential.response as AuthenticatorAssertionResponse;
                const finish = await fetch(
                    '/api/v1/common/webauthn/auth/finish',
                    {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            service: 'chartdb',
                            challenge_id: options.challenge_id,
                            credential: {
                                id: credential.id,
                                rawId: encodeBase64Url(credential.rawId),
                                type: credential.type,
                                response: {
                                    authenticatorData: encodeBase64Url(
                                        assertion.authenticatorData
                                    ),
                                    clientDataJSON: encodeBase64Url(
                                        assertion.clientDataJSON
                                    ),
                                    signature: encodeBase64Url(
                                        assertion.signature
                                    ),
                                    userHandle: assertion.userHandle
                                        ? encodeBase64Url(assertion.userHandle)
                                        : null,
                                },
                                clientExtensionResults:
                                    credential.getClientExtensionResults(),
                            },
                        }),
                    }
                );
                if (!finish.ok || !(await refresh())) {
                    throw new Error('패스키 로그인에 실패했습니다.');
                }
                navigate('/', { replace: true });
            } catch (cause) {
                if (!silent)
                    setError(
                        cause instanceof Error
                            ? cause.message
                            : '패스키 로그인에 실패했습니다.'
                    );
            }
        },
        [navigate, refresh]
    );
    useEffect(() => {
        if (!loading && !session) void passkeyLogin(true);
    }, [loading, passkeyLogin, session]);
    const login = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        const form = new FormData(event.currentTarget);
        const response = await fetch('/api/v1/common/auth/login', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: form.get('email'),
                pwd: form.get('pwd'),
                service: 'chartdb',
            }),
        });
        if (!response.ok || !(await refresh()))
            return setError('로그인에 실패했습니다.');
        navigate('/', { replace: true });
    };
    if (session) return <Navigate to="/" replace />;
    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
            <h1 className="text-3xl font-semibold">ChartDB 로그인</h1>
            <form className="flex flex-col gap-3" onSubmit={login}>
                <input
                    className="h-10 rounded border px-3"
                    name="email"
                    type="email"
                    placeholder="이메일"
                    required
                />
                <input
                    className="h-10 rounded border px-3"
                    name="pwd"
                    type="password"
                    placeholder="비밀번호"
                    required
                />
                <button
                    className="h-10 rounded bg-primary text-primary-foreground"
                    type="submit"
                >
                    로그인
                </button>
                <button
                    className="h-10 rounded border"
                    type="button"
                    onClick={() => void passkeyLogin()}
                >
                    패스키로 로그인
                </button>
                {isGauthoryEnabled() && (
                    <button
                        className="h-10 rounded border"
                        type="button"
                        onClick={() =>
                            window.location.assign(
                                '/api/v1/common/auth/gauthory/chartdb/authorize'
                            )
                        }
                    >
                        Gauthory로 로그인
                    </button>
                )}
                {error && <p role="alert">{error}</p>}
            </form>
        </main>
    );
};

type Credential = {
    id: string;
    alias?: string | null;
    created_at: string;
    last_used_at?: string | null;
};

export const formatCredentialTimestamp = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));

export const AccountPanel = ({ className }: { className?: string }) => {
    const { logout } = useAuth();
    const { t } = useTranslation();
    const [message, setMessage] = useState('');
    const [credentials, setCredentials] = useState<Credential[]>([]);
    const [aliases, setAliases] = useState<Record<string, string>>({});
    const loadCredentials = useCallback(async () => {
        const response = await fetch('/api/v1/common/webauthn/credentials', {
            credentials: 'include',
        });
        if (!response.ok) return;
        const items = ((await response.json()) as { items: Credential[] })
            .items;
        setCredentials(items);
        setAliases(
            Object.fromEntries(items.map((item) => [item.id, item.alias ?? '']))
        );
    }, []);
    useEffect(() => {
        void loadCredentials();
    }, [loadCredentials]);
    const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        if (form.get('new_password') !== form.get('confirm_password'))
            return setMessage(t('account.password_mismatch'));
        const response = await fetch('/api/v1/common/auth/change-password', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                current_password: form.get('current_password'),
                new_password: form.get('new_password'),
            }),
        });
        setMessage(
            response.ok
                ? t('account.password_updated')
                : t('account.password_failed')
        );
    };
    const registerPasskey = async () => {
        try {
            const optionsResponse = await fetch(
                '/api/v1/common/webauthn/register/options',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: '{}',
                }
            );
            const options = await optionsResponse.json();
            const source = options.public_key.publicKey ?? options.public_key;
            const credential = (await navigator.credentials.create({
                publicKey: {
                    ...source,
                    challenge: decodeBase64Url(source.challenge),
                    user: {
                        ...source.user,
                        id: decodeBase64Url(source.user.id),
                    },
                    excludeCredentials: source.excludeCredentials?.map(
                        (item: { id: string }) => ({
                            ...item,
                            id: decodeBase64Url(item.id),
                        })
                    ),
                },
            })) as PublicKeyCredential | null;
            if (!credential) throw new Error();
            const response =
                credential.response as AuthenticatorAttestationResponse;
            const finish = await fetch(
                '/api/v1/common/webauthn/register/finish',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        challenge_id: options.challenge_id,
                        credential: {
                            id: credential.id,
                            rawId: encodeBase64Url(credential.rawId),
                            type: credential.type,
                            response: {
                                attestationObject: encodeBase64Url(
                                    response.attestationObject
                                ),
                                clientDataJSON: encodeBase64Url(
                                    response.clientDataJSON
                                ),
                                transports: response.getTransports?.(),
                            },
                            clientExtensionResults:
                                credential.getClientExtensionResults(),
                        },
                    }),
                }
            );
            setMessage(
                finish.ok
                    ? t('account.passkey_registered')
                    : t('account.passkey_failed')
            );
            if (finish.ok) await loadCredentials();
        } catch {
            setMessage(t('account.passkey_failed'));
        }
    };
    const saveAlias = async (id: string) => {
        const response = await fetch(
            `/api/v1/common/webauthn/credentials/${encodeURIComponent(id)}`,
            {
                method: 'PATCH',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ alias: aliases[id] ?? '' }),
            }
        );
        setMessage(
            response.ok ? t('account.alias_saved') : t('account.alias_failed')
        );
        if (response.ok) await loadCredentials();
    };
    const deleteCredential = async (id: string) => {
        if (!window.confirm(t('account.delete_confirm'))) return;
        const response = await fetch(
            `/api/v1/common/webauthn/credentials/${encodeURIComponent(id)}`,
            { method: 'DELETE', credentials: 'include' }
        );
        setMessage(
            response.ok
                ? t('account.passkey_deleted')
                : t('account.passkey_failed')
        );
        if (response.ok) await loadCredentials();
    };
    return (
        <ScrollArea
            className={cn(
                '[&>[data-radix-scroll-area-viewport]]:max-h-[72vh] [&>[data-radix-scroll-area-viewport]>div]:!block',
                className
            )}
        >
            <div className="flex flex-col gap-5 pr-6">
                <header className="pr-8">
                    <h1 className="text-lg font-semibold tracking-tight">
                        {t('account.title')}
                    </h1>
                </header>
                <section className="border-t pt-5">
                    <h2 className="mb-3 text-sm font-medium">
                        {t('account.password')}
                    </h2>
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={changePassword}
                    >
                        <input
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            name="current_password"
                            type="password"
                            placeholder={t('account.current_password')}
                            required
                        />
                        <input
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            name="new_password"
                            type="password"
                            placeholder={t('account.new_password')}
                            minLength={8}
                            required
                        />
                        <input
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            name="confirm_password"
                            type="password"
                            placeholder={t('account.confirm_password')}
                            minLength={8}
                            required
                        />
                        <button
                            className="h-9 w-fit rounded-md bg-pink-600 px-4 text-sm font-medium text-primary-foreground hover:bg-pink-500"
                            type="submit"
                        >
                            {t('account.change_password')}
                        </button>
                    </form>
                </section>
                <section className="border-t pt-5">
                    <h2 className="mb-3 text-sm font-medium">
                        {t('account.passkey')}
                    </h2>
                    <button
                        className="h-9 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                        onClick={registerPasskey}
                    >
                        {t('account.register_passkey')}
                    </button>
                    <ul className="mt-4 divide-y border-y">
                        {credentials.map((credential) => (
                            <li
                                className="flex flex-wrap items-center gap-2 py-3"
                                key={credential.id}
                            >
                                <input
                                    className="h-9 min-w-40 flex-1 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    aria-label={t('account.passkey_alias')}
                                    value={aliases[credential.id] ?? ''}
                                    onChange={(event) =>
                                        setAliases((current) => ({
                                            ...current,
                                            [credential.id]: event.target.value,
                                        }))
                                    }
                                    placeholder={t('account.passkey_alias')}
                                />
                                <p className="w-full text-xs text-muted-foreground">
                                    {t('account.passkey_registered_at')}:{' '}
                                    {formatCredentialTimestamp(
                                        credential.created_at
                                    )}
                                    {' · '}
                                    {t('account.passkey_last_used_at')}:{' '}
                                    {credential.last_used_at
                                        ? formatCredentialTimestamp(
                                              credential.last_used_at
                                          )
                                        : t('account.passkey_never_used')}
                                </p>
                                <button
                                    className="h-9 rounded-md px-3 text-xs font-medium hover:bg-accent"
                                    type="button"
                                    onClick={() =>
                                        void saveAlias(credential.id)
                                    }
                                >
                                    {t('account.save')}
                                </button>
                                <button
                                    className="h-9 rounded-md px-3 text-xs font-medium text-destructive hover:bg-destructive/10"
                                    type="button"
                                    onClick={() =>
                                        void deleteCredential(credential.id)
                                    }
                                >
                                    {t('account.delete')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
                <McpTokenSection formatTimestamp={formatCredentialTimestamp} />
                <button
                    className="h-9 w-fit rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
                    onClick={() =>
                        void logout().then(() =>
                            window.location.assign('/login')
                        )
                    }
                >
                    {t('account.logout')}
                </button>
                {message && (
                    <p className="text-sm text-muted-foreground" role="status">
                        {message}
                    </p>
                )}
            </div>
        </ScrollArea>
    );
};

export const AccountPage = () => <AccountPanel />;
