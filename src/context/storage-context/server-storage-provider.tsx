import React, { useCallback, useMemo, useRef } from 'react';
import type { StorageContext } from './storage-context';
import { storageContext } from './storage-context';
import type { Diagram } from '@/lib/domain/diagram';
import type { ChartDBConfig } from '@/lib/domain/config';
import type { DiagramFilter } from '@/lib/domain/diagram-filter/diagram-filter';
import type { DBTable } from '@/lib/domain/db-table';
import type { DBRelationship } from '@/lib/domain/db-relationship';
import type { DBDependency } from '@/lib/domain/db-dependency';
import type { Area } from '@/lib/domain/area';
import type { DBCustomType } from '@/lib/domain/db-custom-type';
import type { Note } from '@/lib/domain/note';

type StoredDiagram = {
    id: string;
    name: string;
    document: Diagram;
    filter: DiagramFilter;
    created_at: string;
    updated_at: string;
};
type DiagramSummary = Omit<StoredDiagram, 'document' | 'filter'>;
type StoredSettings = {
    default_diagram_id: string | null;
    settings: Partial<ChartDBConfig>;
};

const api = async <T,>(path: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(`/api/v1/chartdb/private${path}`, {
        credentials: 'include',
        ...init,
        headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
    if (!response.ok)
        throw new Error(
            (await response.json().catch(() => null))?.message ??
                'ChartDB 저장에 실패했습니다.'
        );
    return response.status === 204
        ? (undefined as T)
        : ((await response.json()) as T);
};

const reviveDates = <T,>(value: T): T => {
    if (Array.isArray(value)) return value.map(reviveDates) as T;
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(
        Object.entries(value as object).map(([key, item]) => [
            key,
            key.endsWith('At') &&
            typeof item === 'string' &&
            !Number.isNaN(Date.parse(item))
                ? new Date(item)
                : reviveDates(item),
        ])
    ) as T;
};

const withoutEntities = (
    diagram: Diagram,
    options?: Parameters<StorageContext['getDiagram']>[1]
) => {
    if (!options) return { ...diagram };
    const result = { ...diagram };
    if (!options.includeTables) delete result.tables;
    if (!options.includeRelationships) delete result.relationships;
    if (!options.includeDependencies) delete result.dependencies;
    if (!options.includeAreas) delete result.areas;
    if (!options.includeCustomTypes) delete result.customTypes;
    if (!options.includeNotes) delete result.notes;
    return result;
};

const entityKinds: Partial<Record<keyof Diagram, string>> = {
    tables: 'tables',
    relationships: 'relationships',
    dependencies: 'dependencies',
    areas: 'areas',
    customTypes: 'custom-types',
    notes: 'notes',
};

export const ServerStorageProvider: React.FC<React.PropsWithChildren> = ({
    children,
}) => {
    const versions = useRef(new Map<string, string>());
    const filters = useRef(new Map<string, string>());
    const documents = useRef(
        new Map<string, { diagram: Diagram; filter: DiagramFilter }>()
    );
    const writes = useRef(new Map<string, Promise<void>>());
    const serialize = useCallback(<T,>(id: string, task: () => Promise<T>) => {
        const previous = writes.current.get(id) ?? Promise.resolve();
        const next = previous.then(task, task);
        writes.current.set(
            id,
            next.then(
                () => undefined,
                () => undefined
            )
        );
        return next;
    }, []);
    const read = useCallback(async (id: string) => {
        const cached = documents.current.get(id);
        if (cached) return cached;
        const stored = await api<StoredDiagram>(`/diagrams/${id}`);
        versions.current.set(id, stored.updated_at);
        filters.current.set(id, JSON.stringify(stored.filter));
        const value = {
            diagram: reviveDates(stored.document),
            filter: stored.filter,
        };
        documents.current.set(id, value);
        return value;
    }, []);
    const write = useCallback(
        async (diagram: Diagram, filter: DiagramFilter = {}) => {
            const updatedAt = versions.current.get(diagram.id);
            const stored = updatedAt
                ? await api<StoredDiagram>(`/diagrams/${diagram.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                          document: diagram,
                          filter,
                          updated_at: updatedAt,
                      }),
                  })
                : await api<StoredDiagram>('/diagrams', {
                      method: 'POST',
                      body: JSON.stringify({ document: diagram, filter }),
                  });
            versions.current.set(stored.id, stored.updated_at);
            const next = { diagram: reviveDates(stored.document), filter };
            documents.current.set(stored.id, next);
            return next.diagram;
        },
        []
    );
    const mutate = useCallback(
        async (id: string, fn: (diagram: Diagram) => void) => {
            return serialize(id, async () => {
                const { diagram, filter } = await read(id);
                fn(diagram);
                return write(diagram, filter);
            });
        },
        [read, serialize, write]
    );

    const value = useMemo<StorageContext>(() => {
        const getConfig = async () => {
            const settings = await api<StoredSettings>('/settings');
            return reviveDates({
                defaultDiagramId: settings.default_diagram_id ?? '',
                ...settings.settings,
            }) as ChartDBConfig;
        };
        const updateConfig = async (config: Partial<ChartDBConfig>) => {
            const current = await getConfig();
            const next = { ...current, ...config };
            await api('/settings', {
                method: 'PUT',
                body: JSON.stringify({
                    default_diagram_id: next.defaultDiagramId || null,
                    settings: { ...next, defaultDiagramId: undefined },
                }),
            });
        };
        const listDiagrams: StorageContext['listDiagrams'] = async (
            options
        ) => {
            const summaries = await api<DiagramSummary[]>('/diagrams');
            if (!Object.values(options ?? {}).some(Boolean))
                return summaries.map(
                    (item) =>
                        ({
                            id: item.id,
                            name: item.name,
                            createdAt: new Date(item.created_at),
                            updatedAt: new Date(item.updated_at),
                        }) as Diagram
                );
            return Promise.all(
                summaries.map(async ({ id }) =>
                    withoutEntities((await read(id)).diagram, options)
                )
            );
        };
        const getDiagram: StorageContext['getDiagram'] = async (
            id,
            options
        ) => {
            try {
                return withoutEntities((await read(id)).diagram, options);
            } catch {
                return undefined;
            }
        };
        const getFilter = async (id: string) =>
            api<DiagramFilter>(`/diagrams/${id}/filter`);
        const setFilter = async (id: string, filter: DiagramFilter) => {
            return serialize(id, async () => {
                const serialized = JSON.stringify(filter);
                if (filters.current.get(id) === serialized) return;
                await api(`/diagrams/${id}/filter`, {
                    method: 'PUT',
                    body: serialized,
                });
                filters.current.set(id, serialized);
                const cached = documents.current.get(id);
                if (cached) cached.filter = filter;
            });
        };
        const edit = <T,>(
            id: string,
            key: keyof Diagram,
            fn: (items: T[]) => T[]
        ) => {
            const kind = entityKinds[key];
            if (!kind) return Promise.resolve();
            return serialize(id, async () => {
                const { diagram } = await read(id);
                const previous = (diagram[key] as T[] | undefined) ?? [];
                const next = fn(previous);
                const previousById = new Map(
                    (previous as Array<T & { id: string }>).map((item) => [
                        item.id,
                        item,
                    ])
                );
                const nextById = new Map(
                    (next as Array<T & { id: string }>).map((item) => [
                        item.id,
                        item,
                    ])
                );
                await Promise.all([
                    ...Array.from(nextById.values())
                        .filter(
                            (item) =>
                                JSON.stringify(previousById.get(item.id)) !==
                                JSON.stringify(item)
                        )
                        .map((item) =>
                            api(`/diagrams/${id}/entities/${kind}/${item.id}`, {
                                method: 'PUT',
                                body: JSON.stringify({ payload: item }),
                            })
                        ),
                    ...Array.from(previousById.keys())
                        .filter((itemId) => !nextById.has(itemId))
                        .map((itemId) =>
                            api(`/diagrams/${id}/entities/${kind}/${itemId}`, {
                                method: 'DELETE',
                            })
                        ),
                ]);
                (diagram[key] as T[] | undefined) = next;
            });
        };
        return {
            getConfig,
            updateConfig,
            getDiagramFilter: getFilter,
            updateDiagramFilter: setFilter,
            deleteDiagramFilter: (id) => setFilter(id, {}),
            addDiagram: async ({ diagram }) => {
                await write(diagram);
            },
            listDiagrams,
            getDiagram,
            updateDiagram: async ({ id, attributes }) => {
                if (Object.keys(attributes).every((key) => key === 'updatedAt'))
                    return;
                await mutate(id, (diagram) =>
                    Object.assign(diagram, attributes)
                );
            },
            deleteDiagram: async (id) => {
                await api(`/diagrams/${id}`, { method: 'DELETE' });
                versions.current.delete(id);
                documents.current.delete(id);
            },
            addTable: ({ diagramId, table }) =>
                edit<DBTable>(diagramId, 'tables', (items) => [
                    ...items,
                    table,
                ]),
            getTable: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.tables?.find(
                    (item) => item.id === id
                ),
            updateTable: ({ id, attributes }) =>
                findAndEdit<DBTable>(id, 'tables', attributes),
            putTable: ({ diagramId, table }) =>
                edit<DBTable>(diagramId, 'tables', (items) => [
                    ...items.filter((item) => item.id !== table.id),
                    table,
                ]),
            deleteTable: ({ diagramId, id }) =>
                edit<DBTable>(diagramId, 'tables', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listTables: async (id) => (await read(id)).diagram.tables ?? [],
            deleteDiagramTables: (id) => edit<DBTable>(id, 'tables', () => []),
            addRelationship: ({ diagramId, relationship }) =>
                edit<DBRelationship>(diagramId, 'relationships', (items) => [
                    ...items,
                    relationship,
                ]),
            getRelationship: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.relationships?.find(
                    (item) => item.id === id
                ),
            updateRelationship: ({ id, attributes }) =>
                findAndEdit<DBRelationship>(id, 'relationships', attributes),
            deleteRelationship: ({ diagramId, id }) =>
                edit<DBRelationship>(diagramId, 'relationships', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listRelationships: async (id) =>
                (await read(id)).diagram.relationships ?? [],
            deleteDiagramRelationships: (id) =>
                edit<DBRelationship>(id, 'relationships', () => []),
            addDependency: ({ diagramId, dependency }) =>
                edit<DBDependency>(diagramId, 'dependencies', (items) => [
                    ...items,
                    dependency,
                ]),
            getDependency: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.dependencies?.find(
                    (item) => item.id === id
                ),
            updateDependency: ({ id, attributes }) =>
                findAndEdit<DBDependency>(id, 'dependencies', attributes),
            deleteDependency: ({ diagramId, id }) =>
                edit<DBDependency>(diagramId, 'dependencies', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listDependencies: async (id) =>
                (await read(id)).diagram.dependencies ?? [],
            deleteDiagramDependencies: (id) =>
                edit<DBDependency>(id, 'dependencies', () => []),
            addArea: ({ diagramId, area }) =>
                edit<Area>(diagramId, 'areas', (items) => [...items, area]),
            getArea: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.areas?.find(
                    (item) => item.id === id
                ),
            updateArea: ({ id, attributes }) =>
                findAndEdit<Area>(id, 'areas', attributes),
            deleteArea: ({ diagramId, id }) =>
                edit<Area>(diagramId, 'areas', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listAreas: async (id) => (await read(id)).diagram.areas ?? [],
            deleteDiagramAreas: (id) => edit<Area>(id, 'areas', () => []),
            addCustomType: ({ diagramId, customType }) =>
                edit<DBCustomType>(diagramId, 'customTypes', (items) => [
                    ...items,
                    customType,
                ]),
            getCustomType: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.customTypes?.find(
                    (item) => item.id === id
                ),
            updateCustomType: ({ id, attributes }) =>
                findAndEdit<DBCustomType>(id, 'customTypes', attributes),
            deleteCustomType: ({ diagramId, id }) =>
                edit<DBCustomType>(diagramId, 'customTypes', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listCustomTypes: async (id) =>
                (await read(id)).diagram.customTypes ?? [],
            deleteDiagramCustomTypes: (id) =>
                edit<DBCustomType>(id, 'customTypes', () => []),
            addNote: ({ diagramId, note }) =>
                edit<Note>(diagramId, 'notes', (items) => [...items, note]),
            getNote: async ({ diagramId, id }) =>
                (await read(diagramId)).diagram.notes?.find(
                    (item) => item.id === id
                ),
            updateNote: ({ id, attributes }) =>
                findAndEdit<Note>(id, 'notes', attributes),
            deleteNote: ({ diagramId, id }) =>
                edit<Note>(diagramId, 'notes', (items) =>
                    items.filter((item) => item.id !== id)
                ),
            listNotes: async (id) => (await read(id)).diagram.notes ?? [],
            deleteDiagramNotes: (id) => edit<Note>(id, 'notes', () => []),
        };
        function findAndEdit<T extends { id: string }>(
            id: string,
            key: keyof Diagram,
            attributes: Partial<T>
        ) {
            return listDiagrams({
                includeTables: key === 'tables',
                includeRelationships: key === 'relationships',
                includeDependencies: key === 'dependencies',
                includeAreas: key === 'areas',
                includeCustomTypes: key === 'customTypes',
                includeNotes: key === 'notes',
            }).then(async (diagrams) => {
                const diagram = diagrams.find((item) =>
                    (item[key] as T[] | undefined)?.some(
                        (item) => item.id === id
                    )
                );
                if (diagram)
                    await edit<T>(diagram.id, key, (items) =>
                        items.map((item) =>
                            item.id === id ? { ...item, ...attributes } : item
                        )
                    );
            });
        }
    }, [mutate, read, serialize, write]);
    return (
        <storageContext.Provider value={value}>
            {children}
        </storageContext.Provider>
    );
};
