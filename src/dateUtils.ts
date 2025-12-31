export function getNextPickupDate(dayName: string): Date {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const targetDay = days.indexOf(dayName);

  if (targetDay === -1) {
    throw new Error(`Invalid day name: ${dayName}`);
  }

  const today = new Date();
  const currentDay = today.getDay();

  let daysUntilTarget = targetDay - currentDay;
  if (daysUntilTarget <= 0) {
    daysUntilTarget += 7;
  }

  const nextDate = new Date(today);
  nextDate.setDate(nextDate.getDate() + daysUntilTarget);

  return nextDate;
}

export function formatPickupDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  };

  return date.toLocaleDateString('en-US', options);
}

export function getAvailablePickupDates(dayName: string, count: number = 8): Date[] {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const targetDay = days.indexOf(dayName);

  if (targetDay === -1) {
    throw new Error(`Invalid day name: ${dayName}`);
  }

  const dates: Date[] = [];
  const today = new Date();
  const currentDay = today.getDay();

  let daysUntilTarget = targetDay - currentDay;
  if (daysUntilTarget <= 0) {
    daysUntilTarget += 7;
  }

  for (let i = 0; i < count; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(nextDate.getDate() + daysUntilTarget + (i * 7));
    dates.push(nextDate);
  }

  return dates;
}

export function isValidPickupDay(date: Date, dayName: string): boolean {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const targetDay = days.indexOf(dayName);

  if (targetDay === -1) {
    return false;
  }

  return date.getDay() === targetDay;
}

export function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
