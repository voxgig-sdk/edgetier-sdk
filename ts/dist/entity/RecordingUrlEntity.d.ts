import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { RecordingUrl, RecordingUrlCreateData } from '../EdgetierTypes';
declare class RecordingUrlEntity extends EdgetierEntityBase<RecordingUrl> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: RecordingUrlEntity): RecordingUrlEntity;
    create(this: any, reqdata?: RecordingUrlCreateData, ctrl?: Control): Promise<RecordingUrlEntity>;
}
export { RecordingUrlEntity };
