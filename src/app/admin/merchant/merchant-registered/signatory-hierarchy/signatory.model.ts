enum SignatoryHierarchyLevel {
    INITIATOR = 1,
    CHECKER = 2,
    APPROVER = 3
  }

export interface ISignatoryHierarchyUserModel {
    username:string;
    isActive: boolean;

}

export class SignatoryHierarchyUpdatePayload {
    level: SignatoryHierarchyLevel.INITIATOR | SignatoryHierarchyLevel.CHECKER | SignatoryHierarchyLevel.APPROVER;
    data: ISignatoryHierarchyUserModel[];
    constructor(level:SignatoryHierarchyLevel.INITIATOR | SignatoryHierarchyLevel.CHECKER | SignatoryHierarchyLevel.APPROVER, data:ISignatoryHierarchyUserModel[]){
        this.level = level;
        this.data = data;
    }
}