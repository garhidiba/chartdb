import { Button } from '@/components/button/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/dialog/dialog';
import { Input } from '@/components/input/input';
import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type DiagramShare = {
    id: string;
    token?: string;
    expires_at: string | null;
    created_at: string;
};

type DiagramShareDialogProps = {
    diagramId: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

const expirationOptions = [1, 7, 15, 30, null] as const;

export const DiagramShareDialog: React.FC<DiagramShareDialogProps> = ({
    diagramId,
    open,
    onOpenChange,
}) => {
    const { t } = useTranslation();
    const [shares, setShares] = useState<DiagramShare[]>([]);
    const [expiresInDays, setExpiresInDays] = useState<number | null>(7);
    const [newShareUrl, setNewShareUrl] = useState<string>();
    const [error, setError] = useState<string>();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [revokingId, setRevokingId] = useState<string>();

    const loadShares = useCallback(async () => {
        if (!diagramId) return;

        setLoading(true);
        setError(undefined);
        try {
            const response = await fetch(
                `/api/v1/chartdb/private/diagrams/${diagramId}/shares`,
                { credentials: 'include' }
            );
            const result = (await response.json().catch(() => null)) as
                | DiagramShare[]
                | { message?: string }
                | null;
            if (!response.ok || !Array.isArray(result)) {
                throw new Error(
                    !Array.isArray(result) ? result?.message : undefined
                );
            }
            setShares(result);
        } catch (cause) {
            setError(
                cause instanceof Error && cause.message
                    ? cause.message
                    : t('share.load_failed')
            );
        } finally {
            setLoading(false);
        }
    }, [diagramId, t]);

    useEffect(() => {
        if (!open) return;
        setNewShareUrl(undefined);
        void loadShares();
    }, [open, loadShares]);

    const createShare = useCallback(async () => {
        setSaving(true);
        setError(undefined);
        try {
            const response = await fetch(
                `/api/v1/chartdb/private/diagrams/${diagramId}/shares`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ expires_in_days: expiresInDays }),
                }
            );
            const result = (await response.json().catch(() => null)) as {
                token?: string;
                message?: string;
            } | null;
            if (!response.ok || !result?.token) {
                throw new Error(result?.message);
            }
            setNewShareUrl(`${window.location.origin}/share/${result.token}`);
            await loadShares();
        } catch (cause) {
            setError(
                cause instanceof Error && cause.message
                    ? cause.message
                    : t('share.create_failed')
            );
        } finally {
            setSaving(false);
        }
    }, [diagramId, expiresInDays, loadShares, t]);

    const copyShareUrl = useCallback(
        async (url: string) => {
            try {
                await navigator.clipboard.writeText(url);
            } catch {
                setError(t('share.copy_failed'));
            }
        },
        [t]
    );

    const revokeShare = useCallback(
        async (shareId: string) => {
            if (!window.confirm(t('share.revoke_confirm'))) return;

            setRevokingId(shareId);
            setError(undefined);
            try {
                const response = await fetch(
                    `/api/v1/chartdb/private/diagrams/${diagramId}/shares/${shareId}`,
                    { method: 'DELETE', credentials: 'include' }
                );
                if (!response.ok) throw new Error();
                setShares((current) =>
                    current.filter((share) => share.id !== shareId)
                );
            } catch {
                setError(t('share.revoke_failed'));
            } finally {
                setRevokingId(undefined);
            }
        },
        [diagramId, t]
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showClose className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>{t('share.title')}</DialogTitle>
                    <DialogDescription>
                        {t('share.description')}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap items-end gap-2 border-b pb-4">
                    <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                        {t('share.expires_in')}
                        <select
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            value={expiresInDays ?? 'never'}
                            onChange={(event) =>
                                setExpiresInDays(
                                    event.target.value === 'never'
                                        ? null
                                        : Number(event.target.value)
                                )
                            }
                        >
                            {expirationOptions.map((days) => (
                                <option
                                    key={days ?? 'never'}
                                    value={days ?? 'never'}
                                >
                                    {t(
                                        `share.${
                                            days === null
                                                ? 'unlimited'
                                                : `${days}_days`
                                        }`
                                    )}
                                </option>
                            ))}
                        </select>
                    </label>
                    <Button
                        onClick={() => void createShare()}
                        disabled={saving}
                    >
                        {saving && (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                        )}
                        {t('share.create')}
                    </Button>
                </div>

                {newShareUrl && (
                    <div className="flex gap-2 border-b pb-4">
                        <Input
                            value={newShareUrl}
                            readOnly
                            aria-label={t('share.new_link')}
                        />
                        <Button
                            variant="outline"
                            onClick={() => void copyShareUrl(newShareUrl)}
                        >
                            {t('share.copy')}
                        </Button>
                    </div>
                )}

                {error && <p className="text-sm text-destructive">{error}</p>}

                <div className="max-h-64 overflow-y-auto">
                    {loading ? (
                        <div className="flex justify-center py-6">
                            <Loader2
                                className="size-5 animate-spin"
                                aria-label={t('share.loading')}
                            />
                        </div>
                    ) : shares.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            {t('share.empty')}
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {shares.map((share) => (
                                <li key={share.id} className="py-3">
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="text-sm text-muted-foreground">
                                            {share.expires_at
                                                ? t('share.expires_at', {
                                                      date: new Date(
                                                          share.expires_at
                                                      ).toLocaleString(),
                                                  })
                                                : t('share.unlimited')}
                                        </span>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                void revokeShare(share.id)
                                            }
                                            disabled={revokingId === share.id}
                                        >
                                            {revokingId === share.id && (
                                                <Loader2 className="mr-2 size-3 animate-spin" />
                                            )}
                                            {t('share.revoke')}
                                        </Button>
                                    </div>
                                    {share.token ? (
                                        <details className="mt-2 text-sm">
                                            <summary className="cursor-pointer text-muted-foreground">
                                                {t('share.show_link')}
                                            </summary>
                                            <div className="mt-2 flex gap-2">
                                                <Input
                                                    value={`${window.location.origin}/share/${share.token}`}
                                                    readOnly
                                                    aria-label={t('share.link')}
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        void copyShareUrl(
                                                            `${window.location.origin}/share/${share.token}`
                                                        )
                                                    }
                                                >
                                                    {t('share.copy')}
                                                </Button>
                                            </div>
                                        </details>
                                    ) : (
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            {t('share.link_unavailable')}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
