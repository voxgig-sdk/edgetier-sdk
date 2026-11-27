import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { TagGroup, TagGroupLoadMatch, TagGroupListMatch } from '../EdgetierTypes';
declare class TagGroupEntity extends EdgetierEntityBase<TagGroup> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: TagGroupEntity): TagGroupEntity;
    load(this: any, reqmatch?: TagGroupLoadMatch, ctrl?: Control): Promise<TagGroupEntity>;
    list(this: any, reqmatch?: TagGroupListMatch, ctrl?: Control): Promise<TagGroupEntity[]>;
}
export { TagGroupEntity };
