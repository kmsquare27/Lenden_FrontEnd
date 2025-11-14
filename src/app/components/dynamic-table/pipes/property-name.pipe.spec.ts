import { PropertyNamePipe } from './property-name.pipe';

describe('PropertyNamePipe', () => {
  let pipe: PropertyNamePipe;

  beforeEach(() => {
    pipe = new PropertyNamePipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should convert camelCase to Proper Case', () => {
    expect(pipe.transform('walletNo')).toBe('Wallet No');
    expect(pipe.transform('activityName')).toBe('Activity Name');
    expect(pipe.transform('activityStatus')).toBe('Activity Status');
  });

  it('should convert snake_case to Proper Case', () => {
    expect(pipe.transform('wallet_no')).toBe('Wallet No');
    expect(pipe.transform('activity_name')).toBe('Activity Name');
    expect(pipe.transform('created_at')).toBe('Created At');
  });

  it('should handle already formatted strings', () => {
    expect(pipe.transform('Wallet No')).toBe('Wallet No');
    expect(pipe.transform('Activity Name')).toBe('Activity Name');
  });

  it('should handle empty string', () => {
    expect(pipe.transform('')).toBe('');
  });

  it('should handle null or undefined', () => {
    expect(pipe.transform(null as any)).toBe('');
    expect(pipe.transform(undefined as any)).toBe('');
  });

  it('should handle strings with numbers', () => {
    expect(pipe.transform('address1')).toBe('Address 1');
    expect(pipe.transform('phoneNumber2')).toBe('Phone Number 2');
  });

  it('should handle all uppercase', () => {
    expect(pipe.transform('WALLETNO')).toBe('Walletno');
  });

  it('should handle mixed formats', () => {
    expect(pipe.transform('userID')).toBe('User I D');
    expect(pipe.transform('firstName')).toBe('First Name');
    expect(pipe.transform('lastName')).toBe('Last Name');
  });
});
