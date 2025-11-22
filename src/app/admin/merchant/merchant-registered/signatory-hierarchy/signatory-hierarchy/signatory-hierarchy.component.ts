import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, isFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
// import { ResponseCodeEnum, SignatoryHierarchyLevel } from 'src/app/core/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { SignatoryHierarchyService } from '../signatory-hierarchy.service';
import { ISignatoryHierarchyUserModel } from '../signatory.model';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

type HierarchyLevel =
  | 'numberOfChecker2'
  | 'numberOfChecker3'
  | 'numberOfChecker4'
  | 'numberOfChecker5'
  | 'numberOfChecker6'
  | 'numberOfChecker7'
  | 'numberOfChecker8'
  | 'numberOfChecker9'
  | 'numberOfApprover';
type HierarchyLevelMax =
  | 'numberOfChecker2Max'
  | 'numberOfChecker3Max'
  | 'numberOfChecker4Max'
  | 'numberOfChecker5Max'
  | 'numberOfChecker6Max'
  | 'numberOfChecker7Max'
  | 'numberOfChecker8Max'
  | 'numberOfChecker9Max'
  | 'numberOfApproverMax';
@Component({
    selector: 'app-signatory-hierarchy',
    templateUrl: './signatory-hierarchy.component.html',
    styleUrls: ['./signatory-hierarchy.component.scss'],
    standalone: false
})
export class SignatoryHierarchyComponent implements OnInit {
  signatoryForm: FormGroup | null = null;
  group1UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group2UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group3UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group4UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group5UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group6UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group7UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group8UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group9UserDropDown: ISignatoryHierarchyUserModel[] = [];
  group10UserDropDown: ISignatoryHierarchyUserModel[] = [];

  group1SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group2SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group3SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group4SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group5SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group6SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group7SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group8SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group9SelectedUser: ISignatoryHierarchyUserModel[] = [];
  group10SelectedUser: ISignatoryHierarchyUserModel[] = [];

  featureList: any;
  data: any;
  userWithNoHierarchyList: any;
  filteredData: any;
  featureName: any;
  checkerCount: any;

  numberOfChecker2: any;
  numberOfChecker3: any;
  numberOfChecker4: any;
  numberOfChecker5: any;
  numberOfChecker6: any;
  numberOfChecker7: any;
  numberOfChecker8: any;
  numberOfChecker9: any;
  numberOfApprover: any;

  numberOfChecker2Max: number = 0;
  numberOfChecker3Max: number = 0;
  numberOfChecker4Max: number = 0;
  numberOfChecker5Max: number = 0;
  numberOfChecker6Max: number = 0;
  numberOfChecker7Max: number = 0;
  numberOfChecker8Max: number = 0;
  numberOfChecker9Max: number = 0;
  numberOfApproverMax: number = 0;

  numberOfChecker2Previous: number = 0;
  numberOfChecker3Previous: number = 0;
  numberOfChecker4Previous: number = 0;
  numberOfChecker5Previous: number = 0;
  numberOfChecker6Previous: number = 0;
  numberOfChecker7Previous: number = 0;
  numberOfChecker8Previous: number = 0;
  numberOfChecker9Previous: number = 0;
  numberOfApproverPrevious: number = 0;

  checker1Min: number = 5;
  minApprovalList: any;
  merchantIdentity: any;

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  minApprovalsList: any;

  lengthGroup1UserDropDown: any;
  lengthGroup2UserDropDown: any;
  lengthGroup3UserDropDown: any;
  lengthGroup4UserDropDown: any;
  lengthGroup5UserDropDown: any;
  lengthGroup6UserDropDown: any;
  lengthGroup7UserDropDown: any;
  lengthGroup8UserDropDown: any;
  lengthGroup9UserDropDown: any;
  lengthGroup10UserDropDown: any;

  constructor(
    private shService: SignatoryHierarchyService,
    private alertService: AlertService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.merchantIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.getHierarchyList();
  }

  onInitiatorSelect(
    event: any,
    levelType: HierarchyLevel,
    levelTypeMax: HierarchyLevelMax
  ) {
    this[levelType] = event.value ? event.value?.length : 0;
    // HierarchyLevelMax  = levelType + 'Max';
    this[levelTypeMax] = event.value ? event.value?.length : 0;
  }

  getDropDownFeatureList() {
    this.shService.getFeatureList(this.merchantIdentity).subscribe({
      next: (res: any) => {
        this.featureList = [...res.data];
        this.getHierarchyCount(this.minApprovalList[this.featureList[0]]);
        this.filterByFeatureName();
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getHierarchyList() {
    this.shService.getHierarchyList(this.merchantIdentity).subscribe({
      next: (res: any) => {
        this.minApprovalList = res.data.minApproval;
        this.data = [...res?.data.hierarchyResponseList];
        this.userWithNoHierarchyList = res?.data.userWithNoHierarchy;
        this.checkerCount = res?.data.checkerCount;
        this.getDropDownFeatureList();
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getHierarchyCount(groups: any) {
    if (groups) {
      for (const groupKey in groups) {
        if (groups.hasOwnProperty(groupKey)) {
          if (groupKey === '2') {
            this.numberOfChecker2 = groups[groupKey];
            this.numberOfChecker2Previous = groups[groupKey];
          } else if (groupKey === '3') {
            this.numberOfChecker3 = groups[groupKey];
            this.numberOfChecker3Previous = groups[groupKey];
          } else if (groupKey === '4') {
            this.numberOfChecker4 = groups[groupKey];
            this.numberOfChecker4Previous = groups[groupKey];
          } else if (groupKey === '5') {
            this.numberOfChecker5 = groups[groupKey];
            this.numberOfChecker5Previous = groups[groupKey];
          } else if (groupKey === '6') {
            this.numberOfChecker6 = groups[groupKey];
            this.numberOfChecker6Previous = groups[groupKey];
          } else if (groupKey === '7') {
            this.numberOfChecker7 = groups[groupKey];
            this.numberOfChecker7Previous = groups[groupKey];
          } else if (groupKey === '8') {
            this.numberOfChecker8 = groups[groupKey];
            this.numberOfChecker8Previous = groups[groupKey];
          } else if (groupKey === '9') {
            this.numberOfChecker9 = groups[groupKey];
            this.numberOfChecker9Previous = groups[groupKey];
          } else if (groupKey === '10') {
            this.numberOfApprover = groups[groupKey];
            this.numberOfApproverPrevious = groups[groupKey];
          }
        }
      }
    } else {
      this.numberOfChecker2 = this.numberOfChecker2Max;
      this.numberOfChecker3 = this.numberOfChecker3Max;
      this.numberOfChecker4 = this.numberOfChecker4Max;
      this.numberOfChecker5 = this.numberOfChecker5Max;
      this.numberOfChecker6 = this.numberOfChecker6Max;
      this.numberOfChecker7 = this.numberOfChecker7Max;
      this.numberOfChecker8 = this.numberOfChecker8Max;
      this.numberOfChecker9 = this.numberOfChecker9Max;
      this.numberOfApprover = this.numberOfApproverMax;

      this.numberOfChecker2Previous = this.numberOfChecker2Max;
      this.numberOfChecker3Previous = this.numberOfChecker3Max;
      this.numberOfChecker4Previous = this.numberOfChecker4Max;
      this.numberOfChecker5Previous = this.numberOfChecker5Max;
      this.numberOfChecker6Previous = this.numberOfChecker6Max;
      this.numberOfChecker7Previous = this.numberOfChecker7Max;
      this.numberOfChecker8Previous = this.numberOfChecker8Max;
      this.numberOfChecker9Previous = this.numberOfChecker9Max;
      this.numberOfApproverPrevious = this.numberOfApproverMax;
    }
  }

  filterByFeatureName() {
    // console.log(this.featureName);
    this.filteredData = this.data.filter(
      (el: any) => el.feature === this.featureName
    );

    this.signatoryForm = null;
    this.group1UserDropDown = [];
    this.group2UserDropDown = [];
    this.group3UserDropDown = [];
    this.group4UserDropDown = [];
    this.group5UserDropDown = [];
    this.group6UserDropDown = [];
    this.group7UserDropDown = [];
    this.group8UserDropDown = [];
    this.group9UserDropDown = [];
    this.group10UserDropDown = [];

    this.group1SelectedUser = [];
    this.group2SelectedUser = [];
    this.group3SelectedUser = [];
    this.group4SelectedUser = [];
    this.group5SelectedUser = [];
    this.group6SelectedUser = [];
    this.group7SelectedUser = [];
    this.group8SelectedUser = [];
    this.group9SelectedUser = [];
    this.group10SelectedUser = [];

    this.group1UserDropDown = [...this.userWithNoHierarchyList];
    this.group1UserDropDown = this.group1UserDropDown.map((item: any) => ({
      username: item,
      isActive: false,
      hierarchyLevel: 1,
    }));

    this.group10UserDropDown = [...this.userWithNoHierarchyList];
    this.group10UserDropDown = this.group10UserDropDown.map((item: any) => ({
      username: item,
      isActive: false,
      hierarchyLevel: 10,
    }));

    let count = this.checkerCount;
    if (count != 0) {
      this.group2UserDropDown = [...this.userWithNoHierarchyList];
      this.group2UserDropDown = this.group2UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 2,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group3UserDropDown = [...this.userWithNoHierarchyList];
      this.group3UserDropDown = this.group3UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 3,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group4UserDropDown = [...this.userWithNoHierarchyList];
      this.group4UserDropDown = this.group4UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 4,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group5UserDropDown = [...this.userWithNoHierarchyList];
      this.group5UserDropDown = this.group5UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 5,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group6UserDropDown = [...this.userWithNoHierarchyList];
      this.group6UserDropDown = this.group6UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 6,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group7UserDropDown = [...this.userWithNoHierarchyList];
      this.group7UserDropDown = this.group7UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 7,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group8UserDropDown = [...this.userWithNoHierarchyList];
      this.group8UserDropDown = this.group8UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 8,
      }));
      count -= 1;
    }

    if (count != 0) {
      this.group9UserDropDown = [...this.userWithNoHierarchyList];
      this.group9UserDropDown = this.group9UserDropDown.map((item: any) => ({
        username: item,
        isActive: false,
        hierarchyLevel: 9,
      }));
      count -= 1;
    }

    this.lengthGroup1UserDropDown = this.group1UserDropDown;
    this.lengthGroup2UserDropDown = this.group2UserDropDown;
    this.lengthGroup3UserDropDown = this.group3UserDropDown;
    this.lengthGroup4UserDropDown = this.group4UserDropDown;
    this.lengthGroup5UserDropDown = this.group5UserDropDown;
    this.lengthGroup6UserDropDown = this.group6UserDropDown;
    this.lengthGroup7UserDropDown = this.group7UserDropDown;
    this.lengthGroup8UserDropDown = this.group8UserDropDown;
    this.lengthGroup9UserDropDown = this.group9UserDropDown;
    this.lengthGroup10UserDropDown = this.group10UserDropDown;

    this.numberOfChecker2Max = 0;
    this.numberOfChecker3Max = 0;
    this.numberOfChecker4Max = 0;
    this.numberOfChecker5Max = 0;
    this.numberOfChecker6Max = 0;
    this.numberOfChecker7Max = 0;
    this.numberOfChecker8Max = 0;
    this.numberOfChecker9Max = 0;
    this.numberOfApproverMax = 0;

    this.filteredData.map((el: any) => {
      if (el.hierarchyLevel === 1) {
        this.group1UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 2 && this.group2UserDropDown.length != 0) {
        this.numberOfChecker2Max++;
        this.group2UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 3 && this.group3UserDropDown.length != 0) {
        this.numberOfChecker3Max++;
        this.group3UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 4 && this.group4UserDropDown.length != 0) {
        this.numberOfChecker4Max++;
        this.group4UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 5 && this.group5UserDropDown.length != 0) {
        this.numberOfChecker5Max++;
        this.group5UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 6 && this.group6UserDropDown.length != 0) {
        this.numberOfChecker6Max++;
        this.group6UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 7 && this.group7UserDropDown.length != 0) {
        this.numberOfChecker7Max++;
        this.group7UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 8 && this.group8UserDropDown.length != 0) {
        this.numberOfChecker8Max++;
        this.group8UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 9 && this.group9UserDropDown.length != 0) {
        this.numberOfChecker9Max++;
        this.group9UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
      if (el.hierarchyLevel === 10) {
        this.numberOfApproverMax++;
        this.group10UserDropDown.forEach((item) => {
          if (item.username === el.username) {
            item.isActive = true;
          }
        });
      }
    });

    this.separateSelectedUser();
    this.initiateForm();

    this.getHierarchyCount(this.minApprovalList[this.featureName]);

    this.fromApi(this.signatoryForm!.value);
  }

  fromApi(data: any) {
    let i = 1;
    for (const index in data) {
      const ar = data[index].users;

      for (let x of ar) {
        this.existOrNot(i, x.username, true, {});
      }
      i++;
    }
  }

  private separateSelectedUser() {
    this.group1SelectedUser = this.group1UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group2SelectedUser = this.group2UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group3SelectedUser = this.group3UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group4SelectedUser = this.group4UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group5SelectedUser = this.group5UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group6SelectedUser = this.group6UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group7SelectedUser = this.group7UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group8SelectedUser = this.group8UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group9SelectedUser = this.group9UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
    this.group10SelectedUser = this.group10UserDropDown.filter(
      (item: ISignatoryHierarchyUserModel) => item.isActive === true
    );
  }

  initiateForm() {
    this.signatoryForm = new FormGroup({
      group1: new FormGroup({
        users: new FormControl(this.group1SelectedUser),
      }),
      group2: new FormGroup({
        users: new FormControl(this.group2SelectedUser),
      }),
      group3: new FormGroup({
        users: new FormControl(this.group3SelectedUser),
      }),
      group4: new FormGroup({
        users: new FormControl(this.group4SelectedUser),
      }),
      group5: new FormGroup({
        users: new FormControl(this.group5SelectedUser),
      }),
      group6: new FormGroup({
        users: new FormControl(this.group6SelectedUser),
      }),
      group7: new FormGroup({
        users: new FormControl(this.group7SelectedUser),
      }),
      group8: new FormGroup({
        users: new FormControl(this.group8SelectedUser),
      }),
      group9: new FormGroup({
        users: new FormControl(this.group9SelectedUser),
      }),
      group10: new FormGroup({
        users: new FormControl(this.group10SelectedUser),
      }),
    });
  }

  get group1Users() {
    return this.signatoryForm?.value['group1'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group2Users() {
    return this.signatoryForm?.value['group2'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group3Users() {
    return this.signatoryForm?.value['group3'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group4Users() {
    return this.signatoryForm?.value['group4'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group5Users() {
    return this.signatoryForm?.value['group5'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group6Users() {
    return this.signatoryForm?.value['group6'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group7Users() {
    return this.signatoryForm?.value['group7'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group8Users() {
    return this.signatoryForm?.value['group8'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group9Users() {
    return this.signatoryForm?.value['group9'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  get group10Users() {
    return this.signatoryForm?.value['group10'][
      'users'
    ] as Array<ISignatoryHierarchyUserModel>;
  }

  loadData() {
    this.previousData = {
      Initiator: this.getData(this.group1SelectedUser),
      checker_1: this.getData(this.group2SelectedUser),
      checker_2: this.getData(this.group3SelectedUser),
      checker_3: this.getData(this.group4SelectedUser),
      checker_4: this.getData(this.group5SelectedUser),
      checker_5: this.getData(this.group6SelectedUser),
      checker_6: this.getData(this.group7SelectedUser),
      checker_7: this.getData(this.group8SelectedUser),
      checker_8: this.getData(this.group9SelectedUser),
      Approver: this.getData(this.group10SelectedUser),
      HierarchyLevlMinApproval: this.getHierarchyLevlMinApprovalPrevious(),
    };

    this.updatedData = {
      merchantIdentity: this.merchantIdentity,
      paymentType: this.featureName,
      Initiator: this.getData(this.signatoryForm?.value?.group1?.users),
      checker_1: this.getData(this.signatoryForm?.value?.group2.users),
      checker_2: this.getData(this.signatoryForm?.value?.group3?.users),
      checker_3: this.getData(this.signatoryForm?.value?.group4?.users),
      checker_4: this.getData(this.signatoryForm?.value?.group5?.users),
      checker_5: this.getData(this.signatoryForm?.value?.group6?.users),
      checker_6: this.getData(this.signatoryForm?.value?.group7?.users),
      checker_7: this.getData(this.signatoryForm?.value?.group8?.users),
      checker_8: this.getData(this.signatoryForm?.value?.group9?.users),
      Approver: this.getData(this.signatoryForm?.value?.group10?.users),
      HierarchyLevlMinApproval: this.getHierarchyLevlMinApproval(),
    };
    this.displayData = JSON.stringify(this.updatedData);
  }

  getHierarchyLevlMinApproval() {
    let temp = {} as { [key: string]: number };
    if (this.checkerCount >= 1) {
      temp['Checker1'] = this.minApprovalsList[2];
    }
    if (this.checkerCount >= 2) {
      temp['Checker2'] = this.minApprovalsList[3];
    }
    if (this.checkerCount >= 3) {
      temp['Checker3'] = this.minApprovalsList[4];
    }
    if (this.checkerCount >= 4) {
      temp['Checker4'] = this.minApprovalsList[5];
    }
    if (this.checkerCount >= 5) {
      temp['Checker5'] = this.minApprovalsList[6];
    }
    if (this.checkerCount >= 6) {
      temp['Checker6'] = this.minApprovalsList[7];
    }
    if (this.checkerCount >= 7) {
      temp['Checker7'] = this.minApprovalsList[8];
    }
    if (this.checkerCount >= 8) {
      temp['Checker8'] = this.minApprovalsList[9];
    }
    temp['Approver'] = this.minApprovalsList[10];
    return JSON.stringify(temp);
  }

  getHierarchyLevlMinApprovalPrevious() {
    let temp = {} as { [key: string]: number };
    if (this.checkerCount >= 1) {
      temp['Checker1'] = this.numberOfChecker2Previous;
    }
    if (this.checkerCount >= 2) {
      temp['Checker2'] = this.numberOfChecker3Previous;
    }
    if (this.checkerCount >= 3) {
      temp['Checker3'] = this.numberOfChecker4Previous;
    }
    if (this.checkerCount >= 4) {
      temp['Checker4'] = this.numberOfChecker5Previous;
    }
    if (this.checkerCount >= 5) {
      temp['Checker5'] = this.numberOfChecker6Previous;
    }
    if (this.checkerCount >= 6) {
      temp['Checker6'] = this.numberOfChecker7Previous;
    }
    if (this.checkerCount >= 7) {
      temp['Checker7'] = this.numberOfChecker8Previous;
    }
    if (this.checkerCount >= 8) {
      temp['Checker8'] = this.numberOfChecker9Previous;
    }
    temp['Approver'] = this.numberOfApproverPrevious;
    return JSON.stringify(temp);
  }

  getData(data: any) {
    let value = '';
    for (let i = 0; i < data.length; i++) {
      if (i != data.length - 1) {
        value += data[i]?.username;
        value += ', ';
      } else value += data[i]?.username;
    }
    if (value == '') return null;
    else return value;
  }

  onSave() {
    const groups = this.signatoryForm?.value;
    let userAndHierarchyLevels = [];

    for (const groupKey in groups) {
      if (groups.hasOwnProperty(groupKey)) {
        const group = groups[groupKey];
        if (group.users && group.users.length !== 0) {
          userAndHierarchyLevels.push(...group.users);
        }
      }
    }
    userAndHierarchyLevels = userAndHierarchyLevels.map((user) => {
      const { isActive, ...userWithoutIsActive } = user;
      return userWithoutIsActive;
    });

    userAndHierarchyLevels = userAndHierarchyLevels.map((user) => {
      const { username, ...rest } = user;
      return { userName: username, ...rest }; // Change 'username' to 'userName'
    });

    const payload = {
      feature: this.featureName,
      merchantIdentity: this.merchantIdentity,
      userAndHierarchyLevels,
      hierarchyLevelMinApproval: this.getMinApprovalsData(),
    };

    if (!this.group1Users.length || !this.group10Users.length) {
      this.alertService.showWarningMessage(
        "Initiator or Approver field can't be empty"
      );
    } else {
      const combinedGroupUsers = [
        ...this.group1Users,
        ...this.group2Users,
        ...this.group3Users,
        ...this.group4Users,
        ...this.group5Users,
        ...this.group6Users,
        ...this.group7Users,
        ...this.group8Users,
        ...this.group9Users,
        ...this.group10Users,
      ];

      const usernameCounts: any = {};

      combinedGroupUsers.forEach((item) => {
        if (usernameCounts[item.username]) {
          usernameCounts[item.username]++;
        } else {
          usernameCounts[item.username] = 1;
        }
      });

      const hasCommonUsername = Object.values(usernameCounts).some(
        (count: any) => count >= 2
      );

      if (hasCommonUsername) {
        this.alertService.showWarningMessage(
          "Multiple fields can't have same user"
        );
      } else {
        this.loadData();
        this.remarksDetails = this.tempRequestService.compareChanges(
          this.previousData,
          this.updatedData
        );
        this.shService
          .updateHierarchyList(payload, this.displayData, this.remarksDetails)
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.getHierarchyList();
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    }
  }

  getMinApprovalsData() {
    let list = {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
      '6': 0,
      '7': 0,
      '8': 0,
      '9': 0,
      '10': 0,
    };

    if (this.numberOfChecker2 >= 1) {
      list['2'] = this.numberOfChecker2;
    }
    if (this.numberOfChecker3 >= 1) {
      list['3'] = this.numberOfChecker3;
    }
    if (this.numberOfChecker4 >= 1) {
      list['4'] = this.numberOfChecker4;
    }
    if (this.numberOfChecker5 >= 1) {
      list['5'] = this.numberOfChecker5;
    }
    if (this.numberOfChecker6 >= 1) {
      list['6'] = this.numberOfChecker6;
    }
    if (this.numberOfChecker7 >= 1) {
      list['7'] = this.numberOfChecker7;
    }
    if (this.numberOfChecker8 >= 1) {
      list['8'] = this.numberOfChecker8;
    }
    if (this.numberOfChecker9 >= 1) {
      list['9'] = this.numberOfChecker9;
    }
    if (this.numberOfApprover >= 1) {
      list['10'] = this.numberOfApprover;
    }

    this.minApprovalsList = list;

    return list;
  }

  preventInput(event: any) {
    event.preventDefault();
  }

  addRemove(index: any, event: any) {
    const userName = event?.itemValue?.username;
    let arr = event?.value;
    let isExist = arr.find((data: any) => data.username == userName);
    this.existOrNot(index, userName, isExist, event.itemValue);
  }

  existOrNot(index: any, userName: any, isExist: any, itemValue: any) {
    if (isExist) {
      if (index != 1) {
        this.group1UserDropDown = this.group1UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 2) {
        this.group2UserDropDown = this.group2UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 3) {
        this.group3UserDropDown = this.group3UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 4) {
        this.group4UserDropDown = this.group4UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 5) {
        this.group5UserDropDown = this.group5UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 6) {
        this.group6UserDropDown = this.group6UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 7) {
        this.group7UserDropDown = this.group7UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 8) {
        this.group8UserDropDown = this.group8UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 9) {
        this.group9UserDropDown = this.group9UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
      if (index != 10) {
        this.group10UserDropDown = this.group10UserDropDown.filter(
          (data: any) => data.username != userName
        );
      }
    } else {
      if (index != 1) {
        this.group1UserDropDown[this.group1UserDropDown.length] = itemValue;
      }
      if (index != 2) {
        this.group2UserDropDown[this.group2UserDropDown.length] = itemValue;
      }
      if (index != 3) {
        this.group3UserDropDown[this.group3UserDropDown.length] = itemValue;
      }
      if (index != 4) {
        this.group4UserDropDown[this.group4UserDropDown.length] = itemValue;
      }
      if (index != 5) {
        this.group5UserDropDown[this.group5UserDropDown.length] = itemValue;
      }
      if (index != 6) {
        this.group6UserDropDown[this.group6UserDropDown.length] = itemValue;
      }
      if (index != 7) {
        this.group7UserDropDown[this.group7UserDropDown.length] = itemValue;
      }
      if (index != 8) {
        this.group8UserDropDown[this.group8UserDropDown.length] = itemValue;
      }
      if (index != 9) {
        this.group9UserDropDown[this.group9UserDropDown.length] = itemValue;
      }
      if (index != 10) {
        this.group10UserDropDown[this.group10UserDropDown.length] = itemValue;
      }
    }
  }
}
