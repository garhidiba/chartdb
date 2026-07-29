import type { en } from './locales/en';

export type LanguageTranslation = DeepPartial<typeof en>;

type DeepPartial<T> = {
    [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type LanguageMetadata = {
    name: string;
    nativeName: string;
    code: string;
};
