import { QueryModel } from 'src/app/shared/common/query.model';

export interface IOperatorConfigurationTemplate {}

export class IOperatorConfigurationFilter extends QueryModel {
  operatorType?: number;
  gateway?: number;
  isActive?: boolean;
}

export class IOperatorConfigurationFilterByOperator extends QueryModel {
  operatorType?: number;
  gateway?: number;
  isActive?: boolean;
}

export interface IOperatorConfigurationRequest {
  id?: number;
  operatorType: number;
  gateway: number;
  isActive: boolean;
}

export interface IOperatorConfiguration {
  id?: number;
  operatorType: number;
  gateway: number;
  isActive: boolean;
  createdDate?: string;
  modifiedDate?: string;
}
