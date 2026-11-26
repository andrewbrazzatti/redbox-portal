import {BrandingModel} from './BrandingModel.js';
import {UserModel} from './UserModel.js';

export class RoleModel {
    id: string = '';
    name: string = '';
    branding: BrandingModel = new BrandingModel();
    users: UserModel[] = [];
}
