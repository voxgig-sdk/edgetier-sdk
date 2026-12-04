declare class Control {
    throw?: boolean;
    err?: any;
    explain?: any;
    accept?: string;
    signal?: AbortSignal;
    transfer?: {
        slot: string;
        direction: 'read' | 'write';
        bytes?: Uint8Array;
    };
    constructor(ctrlmap: Record<string, any>);
}
export { Control, };
