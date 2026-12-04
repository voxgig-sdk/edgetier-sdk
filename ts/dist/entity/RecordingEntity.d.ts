import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Recording, RecordingCreateData } from '../EdgetierTypes';
declare class RecordingEntity extends EdgetierEntityBase<Recording> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: RecordingEntity): RecordingEntity;
    create(this: any, reqdata?: RecordingCreateData, ctrl?: Control): Promise<RecordingEntity>;
}
export { RecordingEntity };
