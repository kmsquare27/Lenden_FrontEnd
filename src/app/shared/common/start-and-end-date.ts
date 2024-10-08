export const getStartAndEndDateOfMonth = (year?: any, month?: any) => {
  const date = new Date();
  if (year !== undefined && month !== undefined) {
    date.setMonth(month);
    date.setFullYear(year);
  }
  const startDate = new Date(date.getFullYear(), date.getMonth(), 2);
  const endDate = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return {
    startDate,
    endDate,
  };
};

// getStartAndEndDateOfMonth() → current month
// getStartAndEndDateOfMonth({month:0, year:2021}) → Jan 2021
