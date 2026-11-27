import { EdgetierEntityBase } from '../EdgetierEntityBase';
import type { EdgetierSDK } from '../EdgetierSDK';
import type { Control } from '../types';
import type { Tag, TagLoadMatch, TagListMatch } from '../EdgetierTypes';
declare class TagEntity extends EdgetierEntityBase<Tag> {
    constructor(client: EdgetierSDK, entopts: any);
    make(this: TagEntity): TagEntity;
    load(this: any, reqmatch?: TagLoadMatch, ctrl?: Control): Promise<TagEntity>;
    list(this: any, reqmatch?: TagListMatch, ctrl?: Control): Promise<TagEntity[]>;
}
export { TagEntity };
