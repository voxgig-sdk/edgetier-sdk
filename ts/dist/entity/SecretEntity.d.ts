import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Secret, SecretCreateData, SecretRemoveMatch } from '../EdgetierTypes';
declare class SecretEntity extends EdgetierEntityBase<Secret> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: SecretEntity): SecretEntity;
    create(this: any, reqdata?: SecretCreateData, ctrl?: Control): Promise<SecretEntity>;
    remove(this: any, reqmatch?: SecretRemoveMatch, ctrl?: Control): Promise<SecretEntity>;
}
export { SecretEntity };
