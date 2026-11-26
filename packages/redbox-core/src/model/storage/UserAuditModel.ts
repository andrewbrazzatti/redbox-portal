import { UserModel } from "./UserModel.js";

export interface UserAuditModel {
    user: UserModel;
    action: string;
    additionalContext?: {
        [key: string]: unknown;
    };

}