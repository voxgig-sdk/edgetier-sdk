import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Agent, AgentLoadMatch, AgentListMatch, AgentCreateData, AgentUpdateData } from '../EdgetierTypes';
declare class AgentEntity extends EdgetierEntityBase<Agent> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: AgentEntity): AgentEntity;
    load(this: any, reqmatch?: AgentLoadMatch, ctrl?: Control): Promise<AgentEntity>;
    list(this: any, reqmatch?: AgentListMatch, ctrl?: Control): Promise<AgentEntity[]>;
    create(this: any, reqdata?: AgentCreateData, ctrl?: Control): Promise<AgentEntity>;
    update(this: any, reqdata?: AgentUpdateData, ctrl?: Control): Promise<AgentEntity>;
}
export { AgentEntity };
