import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { EventWebhookSecret, EventWebhookSecretListMatch, EventWebhookSecretCreateData, EventWebhookSecretRemoveMatch } from '../EdgetierTypes';
declare class EventWebhookSecretEntity extends EdgetierEntityBase<EventWebhookSecret> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: EventWebhookSecretEntity): EventWebhookSecretEntity;
    list(this: any, reqmatch?: EventWebhookSecretListMatch, ctrl?: Control): Promise<EventWebhookSecretEntity[]>;
    create(this: any, reqdata?: EventWebhookSecretCreateData, ctrl?: Control): Promise<EventWebhookSecretEntity>;
    remove(this: any, reqmatch?: EventWebhookSecretRemoveMatch, ctrl?: Control): Promise<EventWebhookSecretEntity>;
}
export { EventWebhookSecretEntity };
