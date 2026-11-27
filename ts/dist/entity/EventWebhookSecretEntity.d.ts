import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { EventWebhookSecret, EventWebhookSecretListMatch } from '../EdgetierTypes';
declare class EventWebhookSecretEntity extends EdgetierEntityBase<EventWebhookSecret> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: EventWebhookSecretEntity): EventWebhookSecretEntity;
    list(this: any, reqmatch?: EventWebhookSecretListMatch, ctrl?: Control): Promise<EventWebhookSecretEntity[]>;
}
export { EventWebhookSecretEntity };
