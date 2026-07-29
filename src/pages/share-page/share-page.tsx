import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import { ThemeProvider } from '@/context/theme-context/theme-provider';
import { LocalConfigProvider } from '@/context/local-config-context/local-config-provider';
import { ChartDBProvider } from '@/context/chartdb-context/chartdb-provider';
import { DiffProvider } from '@/context/diff-context/diff-provider';
import { RedoUndoStackProvider } from '@/context/history-context/redo-undo-stack-provider';
import { Canvas } from '@/pages/editor-page/canvas/canvas';
import { Spinner } from '@/components/spinner/spinner';
import type { Diagram } from '@/lib/domain/diagram';

const SharePageContent = () => {
    const { token } = useParams<{ token: string }>();
    const [diagram, setDiagram] = useState<Diagram>();
    const [error, setError] = useState('');

    useEffect(() => {
        if (!token) return;
        void fetch(`/api/v1/chartdb/public/shares/${encodeURIComponent(token)}`)
            .then(async (response) => {
                if (!response.ok)
                    throw new Error('공유 링크가 없거나 만료되었습니다.');
                const value = (await response.json()) as {
                    document: Diagram;
                };
                setDiagram({
                    ...value.document,
                    createdAt: new Date(value.document.createdAt),
                    updatedAt: new Date(value.document.updatedAt),
                });
            })
            .catch((cause) =>
                setError(
                    cause instanceof Error
                        ? cause.message
                        : '공유 다이어그램을 불러오지 못했습니다.'
                )
            );
    }, [token]);

    if (error)
        return (
            <main className="grid min-h-screen place-items-center p-6">
                {error}
            </main>
        );
    if (!diagram)
        return (
            <main className="grid min-h-screen place-items-center">
                <Spinner size="large" />
            </main>
        );
    return (
        <main className="h-dvh w-dvw overflow-hidden bg-background">
            <ChartDBProvider diagram={diagram} readonly>
                <Canvas initialTables={diagram.tables ?? []} />
            </ChartDBProvider>
        </main>
    );
};

export const SharePage = () => (
    <LocalConfigProvider>
        <ThemeProvider>
            <ReactFlowProvider>
                <RedoUndoStackProvider>
                    <DiffProvider>
                        <SharePageContent />
                    </DiffProvider>
                </RedoUndoStackProvider>
            </ReactFlowProvider>
        </ThemeProvider>
    </LocalConfigProvider>
);
