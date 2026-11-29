import React, {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/button/button';
import { Input } from '@/components/input/input';
import { Textarea } from '@/components/textarea/textarea';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/tabs/tabs';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/dialog/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/alert-dialog/alert-dialog';
import {
    createMcpToken,
    listMcpTokens,
    MCP_CLIENTS,
    mcpClientCommand,
    mcpEndpointUrl,
    McpTokenError,
    mcpTokenStatus,
    revokeMcpToken,
    type CreatedMcpToken,
    type McpClient,
    type McpToken,
} from './mcp-token-api';

const expirationOptions = [null, 30, 90, 365] as const;

// Read-only multi-line value that wraps instead of scrolling horizontally and
// grows to fit its content (re-measured when the width changes).
const WrappedCommand: React.FC<{ id: string; value: string }> = ({
    id,
    value,
}) => {
    const ref = useRef<HTMLTextAreaElement>(null);
    const fit = useCallback(() => {
        const element = ref.current;
        if (!element) return;
        element.style.height = 'auto';
        if (element.scrollHeight > 0)
            element.style.height = `${element.scrollHeight}px`;
    }, []);
    useLayoutEffect(fit, [fit, value]);
    useEffect(() => {
        window.addEventListener('resize', fit);
        return () => window.removeEventListener('resize', fit);
    }, [fit]);
    return (
        <Textarea
            id={id}
            ref={ref}
            value={value}
            readOnly
            rows={value.split('\n').length}
            className="min-h-0 resize-none overflow-hidden whitespace-pre-wrap break-all font-mono text-xs"
        />
    );
};

const useErrorText = () => {
    const { t } = useTranslation();
    return (cause: unknown) =>
        t(
            `mcp_token.error_${
                cause instanceof McpTokenError ? cause.kind : 'unknown'
            }`
        );
};

type CreateDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: () => void;
};

const CreateTokenDialog: React.FC<CreateDialogProps> = ({
    open,
    onOpenChange,
    onCreated,
}) => {
    const { t } = useTranslation();
    const errorText = useErrorText();
    const [name, setName] = useState('');
    const [days, setDays] = useState<number | null>(90);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string>();
    // The plaintext token lives only in this state; closing clears it.
    const [created, setCreated] = useState<CreatedMcpToken>();
    const [status, setStatus] = useState('');
    const [client, setClient] = useState<McpClient>('claude');
    const tokenRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (created) tokenRef.current?.select();
    }, [created]);

    const handleOpenChange = (next: boolean) => {
        if (!next) {
            setCreated(undefined);
            setName('');
            setError(undefined);
            setStatus('');
            setClient('claude');
        }
        onOpenChange(next);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setError(undefined);
        try {
            setCreated(
                await createMcpToken({
                    name: name.trim(),
                    expiresInDays: days,
                })
            );
            onCreated();
        } catch (cause) {
            setError(errorText(cause));
        } finally {
            setSaving(false);
        }
    };

    const copy = async (text: string, label: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setStatus(t('mcp_token.copied', { what: label }));
        } catch {
            setStatus(t('mcp_token.copy_failed'));
        }
    };

    const commandFor = (target: McpClient) =>
        created
            ? mcpClientCommand(target, mcpEndpointUrl(), created.token)
            : '';

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                showClose
                className="max-w-xl"
                onInteractOutside={(event) => {
                    if (created) event.preventDefault();
                }}
            >
                <DialogHeader>
                    <DialogTitle>
                        {created
                            ? t('mcp_token.created_title')
                            : t('mcp_token.create_title')}
                    </DialogTitle>
                    <DialogDescription>
                        {created
                            ? t('mcp_token.created_description')
                            : t('mcp_token.create_description')}
                    </DialogDescription>
                </DialogHeader>
                {created ? (
                    <div className="flex flex-col gap-4">
                        <p
                            className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
                            role="alert"
                        >
                            {t('mcp_token.show_once_warning')}
                        </p>
                        <div className="flex flex-col gap-1">
                            <label
                                className="text-sm font-medium"
                                htmlFor="mcp-token-value"
                            >
                                {t('mcp_token.token')}
                            </label>
                            <div className="flex gap-2">
                                <Input
                                    id="mcp-token-value"
                                    ref={tokenRef}
                                    value={created.token}
                                    readOnly
                                    className="font-mono"
                                />
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        void copy(
                                            created.token,
                                            t('mcp_token.token')
                                        )
                                    }
                                >
                                    {t('mcp_token.copy')}
                                </Button>
                            </div>
                        </div>
                        <Tabs
                            value={client}
                            onValueChange={(value) =>
                                setClient(value as McpClient)
                            }
                        >
                            <TabsList
                                aria-label={t('mcp_token.client')}
                                className="h-auto flex-wrap"
                            >
                                {MCP_CLIENTS.map((item) => (
                                    <TabsTrigger key={item} value={item}>
                                        {t(`mcp_token.client_${item}`)}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            {MCP_CLIENTS.map((item) => {
                                const command = commandFor(item);
                                const hint = t(`mcp_token.hint_${item}`, {
                                    defaultValue: '',
                                });
                                return (
                                    <TabsContent
                                        key={item}
                                        value={item}
                                        className="flex flex-col gap-1"
                                    >
                                        <label
                                            className="text-sm font-medium"
                                            htmlFor="mcp-token-command"
                                        >
                                            {t('mcp_token.command')}
                                        </label>
                                        <div className="flex items-start gap-2">
                                            <WrappedCommand
                                                id="mcp-token-command"
                                                value={command}
                                            />
                                            <Button
                                                variant="outline"
                                                className="shrink-0"
                                                onClick={() =>
                                                    void copy(
                                                        command,
                                                        t('mcp_token.command')
                                                    )
                                                }
                                            >
                                                {t('mcp_token.copy')}
                                            </Button>
                                        </div>
                                        {hint && (
                                            <p className="text-sm text-muted-foreground">
                                                {hint}
                                            </p>
                                        )}
                                    </TabsContent>
                                );
                            })}
                        </Tabs>
                        <p
                            className="min-h-5 text-sm text-muted-foreground"
                            role="status"
                            aria-live="polite"
                        >
                            {status}
                        </p>
                        <DialogFooter>
                            <Button onClick={() => handleOpenChange(false)}>
                                {t('mcp_token.done')}
                            </Button>
                        </DialogFooter>
                    </div>
                ) : (
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <label className="flex flex-col gap-1 text-sm font-medium">
                            {t('mcp_token.name')}
                            <Input
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                maxLength={50}
                                required
                                autoFocus
                                placeholder={t('mcp_token.name_placeholder')}
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-sm font-medium">
                            {t('mcp_token.expires_in')}
                            <select
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                                value={days ?? 'never'}
                                onChange={(event) =>
                                    setDays(
                                        event.target.value === 'never'
                                            ? null
                                            : Number(event.target.value)
                                    )
                                }
                            >
                                {expirationOptions.map((option) => (
                                    <option
                                        key={option ?? 'never'}
                                        value={option ?? 'never'}
                                    >
                                        {t(
                                            `mcp_token.${
                                                option === null
                                                    ? 'unlimited'
                                                    : `${option}_days`
                                            }`
                                        )}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {error && (
                            <p
                                className="text-sm text-destructive"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}
                        <DialogFooter>
                            <Button
                                type="submit"
                                disabled={saving || !name.trim()}
                            >
                                {saving && (
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                )}
                                {t('mcp_token.create')}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
};

export const McpTokenSection: React.FC<{
    formatTimestamp: (value: string) => string;
}> = ({ formatTimestamp }) => {
    const { t } = useTranslation();
    const errorText = useErrorText();
    const [tokens, setTokens] = useState<McpToken[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>();
    const [createOpen, setCreateOpen] = useState(false);
    const [revokeTarget, setRevokeTarget] = useState<McpToken>();
    const [revoking, setRevoking] = useState(false);
    const [message, setMessage] = useState('');

    const load = useCallback(async () => {
        try {
            setTokens(await listMcpTokens());
            setError(undefined);
        } catch (cause) {
            setError(errorText(cause));
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        void load();
    }, [load]);

    const revoke = async () => {
        if (!revokeTarget) return;
        setRevoking(true);
        try {
            await revokeMcpToken(revokeTarget.id);
            setMessage(
                t('mcp_token.revoked_done', { name: revokeTarget.name })
            );
            setError(undefined);
            await load();
        } catch (cause) {
            setError(errorText(cause));
        } finally {
            setRevoking(false);
            setRevokeTarget(undefined);
        }
    };

    return (
        <section className="border-t pt-5" aria-labelledby="mcp-token-heading">
            <h2 id="mcp-token-heading" className="mb-1 text-sm font-medium">
                {t('mcp_token.title')}
            </h2>
            <p className="mb-3 text-xs text-muted-foreground">
                {t('mcp_token.description')}
            </p>
            <button
                className="h-9 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                type="button"
                onClick={() => setCreateOpen(true)}
            >
                {t('mcp_token.new')}
            </button>
            {error && (
                <p className="mt-3 text-sm text-destructive" role="alert">
                    {error}
                </p>
            )}
            {loading ? (
                <div className="flex justify-center py-4">
                    <Loader2
                        className="size-5 animate-spin"
                        aria-label={t('mcp_token.loading')}
                    />
                </div>
            ) : tokens.length === 0 && !error ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                    {t('mcp_token.empty')}
                </p>
            ) : (
                <ul className="mt-4 divide-y border-y">
                    {tokens.map((token) => {
                        const status = mcpTokenStatus(token);
                        return (
                            <li
                                key={token.id}
                                data-status={status}
                                className={`flex flex-wrap items-center gap-2 py-3 ${
                                    status === 'active' ? '' : 'opacity-60'
                                }`}
                            >
                                <div className="min-w-40 flex-1">
                                    <p className="text-sm font-medium">
                                        {token.name}{' '}
                                        <span className="rounded border px-1.5 py-0.5 text-xs font-normal">
                                            {t(`mcp_token.status_${status}`)}
                                        </span>
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground">
                                        {token.tokenPrefix}…
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {t('mcp_token.created_at')}:{' '}
                                        {formatTimestamp(token.createdAt)}
                                        {' · '}
                                        {t('mcp_token.last_used_at')}:{' '}
                                        {token.lastUsedAt
                                            ? formatTimestamp(token.lastUsedAt)
                                            : t('mcp_token.never_used')}
                                        {' · '}
                                        {t('mcp_token.expires_at')}:{' '}
                                        {token.expiresAt
                                            ? formatTimestamp(token.expiresAt)
                                            : t('mcp_token.unlimited')}
                                    </p>
                                </div>
                                {status !== 'revoked' && (
                                    <button
                                        className="h-9 rounded-md px-3 text-xs font-medium text-destructive hover:bg-destructive/10"
                                        type="button"
                                        aria-label={t(
                                            'mcp_token.revoke_named',
                                            {
                                                name: token.name,
                                            }
                                        )}
                                        onClick={() => setRevokeTarget(token)}
                                    >
                                        {t('mcp_token.revoke')}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
            <p className="sr-only" role="status" aria-live="polite">
                {message}
            </p>
            <CreateTokenDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                onCreated={() => void load()}
            />
            <AlertDialog
                open={!!revokeTarget}
                onOpenChange={(next) => !next && setRevokeTarget(undefined)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t('mcp_token.revoke_title')}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('mcp_token.revoke_confirm', {
                                name: revokeTarget?.name,
                            })}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t('mcp_token.cancel')}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={revoking}
                            onClick={(event) => {
                                event.preventDefault();
                                void revoke();
                            }}
                        >
                            {t('mcp_token.revoke')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    );
};
