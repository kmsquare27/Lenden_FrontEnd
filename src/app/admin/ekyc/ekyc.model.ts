import { QueryModel } from 'src/app/shared/common/query.model';

export class KycFilter extends QueryModel {
  phoneNumber?: string | null;
  nid?: string | null;
  status?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export interface ConfiguredScore {
  id: number;
  isEnable: boolean;
  applicantPhotoCardEcMatchScore: number;
  applicantPhotoAppEcMatchScore: number;
  nid: boolean;
  dob: boolean;
  nameEng: boolean;
  nameBn: boolean;
  fatherName: boolean;
  motherName: boolean;
  spouseName: boolean;
}

export interface IEkycStatResponse {
  name: string | null;
  nid: string | null;
  submissionDate: string | null;
  verificationId: string | null;
  phoneNumber: string | null;
  status: string | null;
  validationDate: string | null;
  scoreConfigId: string | null;
  textInfo: boolean | null;
  nidPhoto: boolean | null;
  appPhoto: boolean | null;
  data?: Array<{
    label: string;
    ocrValue: string;
    ecValue: string;
    matchingScore: number | null;
    referenceScore: number | null;
    status: boolean;
  }>;
}
