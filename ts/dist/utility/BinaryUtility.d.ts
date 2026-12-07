import { Context } from '../types';
type SourceOptions = {
    name?: string;
    type?: string;
};
declare class BinarySource {
    readonly kind = "bytes";
    readonly data: Uint8Array | Blob;
    readonly name?: string;
    readonly type?: string;
    constructor(data: Uint8Array | Blob, opts?: SourceOptions);
    get size(): number;
    toJSON(): Record<string, any>;
}
declare function isBlob(value: any): boolean;
declare function isBytes(value: any): boolean;
declare function toBytes(value: any): Uint8Array;
declare const binary: {
    bytes(data: Uint8Array | ArrayBuffer | ArrayBufferView | Blob | string, opts?: SourceOptions): BinarySource;
};
declare function isSource(value: any): boolean;
declare function liftSources(ctx: Context): Error | undefined;
declare function bytesRefused(ctx: Context): Error | undefined;
type BodyItem = {
    name: string;
    field: any;
    value: any;
    binary: boolean;
};
declare function itemText(value: any): string;
declare function bodyItems(body: Record<string, any> | undefined, data: any, lifted: Record<string, any>): BodyItem[];
export { BinarySource, bodyItems, itemText, binary, bytesRefused, isBlob, isBytes, isSource, liftSources, toBytes, };
export type { BodyItem, SourceOptions, };
