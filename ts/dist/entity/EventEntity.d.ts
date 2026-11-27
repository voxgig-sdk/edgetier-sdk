import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Event, EventCreateData } from '../EdgetierTypes';
declare class EventEntity extends EdgetierEntityBase<Event> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: EventEntity): EventEntity;
    create(this: any, reqdata?: EventCreateData, ctrl?: Control): Promise<EventEntity>;
}
export { EventEntity };
