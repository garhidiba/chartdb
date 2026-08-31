import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Diagram } from '@/lib/domain/diagram';
import { DatabaseType } from '@/lib/domain/database-type';

const mocks = vi.hoisted(() => ({
    addDiagram: vi.fn(),
    deleteDiagram: vi.fn(),
    getDiagram: vi.fn(),
    useChartDB: vi.fn(() => ({ diagramId: undefined })),
}));

vi.mock('@/hooks/use-storage', () => ({
    useStorage: () => mocks,
}));

vi.mock('@/hooks/use-chartdb', () => ({
    useChartDB: mocks.useChartDB,
}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (key: string) => key }),
}));

import { DiagramRowActionsMenu } from './diagram-row-actions-menu';

const sourceDiagram: Diagram = {
    id: 'source-diagram',
    name: 'Source diagram',
    databaseType: DatabaseType.POSTGRESQL,
    createdAt: new Date('2026-08-30T00:00:00Z'),
    updatedAt: new Date('2026-08-30T00:00:00Z'),
    tables: [
        {
            id: 'users',
            name: 'users',
            x: 0,
            y: 0,
            fields: [
                {
                    id: 'users-id',
                    name: 'id',
                    type: { id: 'integer', name: 'integer' },
                    primaryKey: true,
                    unique: true,
                    nullable: false,
                    createdAt: 0,
                },
            ],
            indexes: [],
            color: '#ffffff',
            isView: false,
            createdAt: 0,
        },
        {
            id: 'posts',
            name: 'posts',
            x: 400,
            y: 0,
            fields: [
                {
                    id: 'posts-user-id',
                    name: 'user_id',
                    type: { id: 'integer', name: 'integer' },
                    primaryKey: false,
                    unique: false,
                    nullable: false,
                    createdAt: 0,
                },
            ],
            indexes: [],
            color: '#ffffff',
            isView: false,
            createdAt: 0,
        },
    ],
    relationships: [
        {
            id: 'users-posts',
            name: 'users_posts',
            sourceTableId: 'users',
            targetTableId: 'posts',
            sourceFieldId: 'users-id',
            targetFieldId: 'posts-user-id',
            sourceCardinality: 'one',
            targetCardinality: 'many',
            createdAt: 0,
        },
    ],
    dependencies: [],
    areas: [
        {
            id: 'account-area',
            name: 'Account',
            x: -50,
            y: -50,
            width: 800,
            height: 500,
            color: '#eeeeee',
        },
    ],
    customTypes: [],
    notes: [],
};

describe('DiagramRowActionsMenu', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.getDiagram.mockResolvedValue(sourceDiagram);
        mocks.addDiagram.mockResolvedValue(undefined);
    });

    it('duplicates the complete diagram including relationships and areas', async () => {
        const user = userEvent.setup();

        render(
            <DiagramRowActionsMenu
                diagram={{
                    ...sourceDiagram,
                    relationships: undefined,
                    areas: undefined,
                }}
                onOpen={vi.fn()}
                refetch={vi.fn()}
                numberOfDiagrams={2}
            />
        );

        await user.click(screen.getByRole('button'));
        await user.click(
            screen.getByText('open_diagram_dialog.diagram_actions.duplicate')
        );

        await waitFor(() => expect(mocks.addDiagram).toHaveBeenCalledTimes(1));

        expect(mocks.getDiagram).toHaveBeenCalledWith('source-diagram', {
            includeTables: true,
            includeRelationships: true,
            includeDependencies: true,
            includeAreas: true,
            includeCustomTypes: true,
            includeNotes: true,
        });

        const duplicatedDiagram = mocks.addDiagram.mock.calls[0][0].diagram;
        expect(duplicatedDiagram.name).toBe('Source diagram (Copy)');
        expect(duplicatedDiagram.relationships).toHaveLength(1);
        expect(duplicatedDiagram.areas).toHaveLength(1);
    });
});
