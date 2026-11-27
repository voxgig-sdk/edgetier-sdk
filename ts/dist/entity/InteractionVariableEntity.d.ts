import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { InteractionVariable, InteractionVariableListMatch, InteractionVariableCreateData } from '../EdgetierTypes';
declare class InteractionVariableEntity extends EdgetierEntityBase<InteractionVariable> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: InteractionVariableEntity): InteractionVariableEntity;
    list(this: any, reqmatch?: InteractionVariableListMatch, ctrl?: Control): Promise<InteractionVariableEntity[]>;
    create(this: any, reqdata?: InteractionVariableCreateData, ctrl?: Control): Promise<InteractionVariableEntity>;
}
export { InteractionVariableEntity };
