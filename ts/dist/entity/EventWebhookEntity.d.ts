import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { EventWebhook, EventWebhookListMatch, EventWebhookCreateData, EventWebhookUpdateData, EventWebhookRemoveMatch } from '../EdgetierTypes';
declare class EventWebhookEntity extends EdgetierEntityBase<EventWebhook> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: EventWebhookEntity): EventWebhookEntity;
    list(this: any, reqmatch?: EventWebhookListMatch, ctrl?: Control): Promise<EventWebhookEntity[]>;
    create(this: any, reqdata?: EventWebhookCreateData, ctrl?: Control): Promise<EventWebhookEntity>;
    update(this: any, reqdata?: EventWebhookUpdateData, ctrl?: Control): Promise<EventWebhookEntity>;
    remove(this: any, reqmatch?: EventWebhookRemoveMatch, ctrl?: Control): Promise<EventWebhookEntity>;
}
export { EventWebhookEntity };
