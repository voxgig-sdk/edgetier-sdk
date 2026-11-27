import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Interaction, InteractionLoadMatch, InteractionCreateData, InteractionUpdateData } from '../EdgetierTypes';
declare class InteractionEntity extends EdgetierEntityBase<Interaction> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: InteractionEntity): InteractionEntity;
    load(this: any, reqmatch?: InteractionLoadMatch, ctrl?: Control): Promise<InteractionEntity>;
    create(this: any, reqdata?: InteractionCreateData, ctrl?: Control): Promise<InteractionEntity>;
    update(this: any, reqdata?: InteractionUpdateData, ctrl?: Control): Promise<InteractionEntity>;
}
export { InteractionEntity };
