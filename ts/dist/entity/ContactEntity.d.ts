import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Contact, ContactLoadMatch } from '../EdgetierTypes';
declare class ContactEntity extends EdgetierEntityBase<Contact> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: ContactEntity): ContactEntity;
    load(this: any, reqmatch?: ContactLoadMatch, ctrl?: Control): Promise<ContactEntity>;
}
export { ContactEntity };
