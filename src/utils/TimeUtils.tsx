export const convertTimeToDate = (time: string): Date => {
  const [hourMinute, meridian] = time.split(" ");
  const [hour, minute] = hourMinute.split(":").map(Number);
  const adjustedHour =
    meridian.toLocaleUpperCase() === "PM" && hour !== 12
      ? hour + 12
      : hour === 12 && meridian.toLocaleUpperCase() === "AM"
      ? 0
      : hour;
  const date = new Date();
  date.setHours(adjustedHour, minute, 0, 0);
  return date;
};

export const formatTimeFromDate = (date: Date): string => {
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const meridian = date.getHours() >= 12 ? "PM" : "AM";
  return `${hours}:${minutes} ${meridian}`;
};

export const formatTimeFromValues = (hours: number, minutes: number) => {
  const period = hours >= 12 ? "PM" : "AM";
  const adjustedHours = hours % 12 || 12;
  return `${adjustedHours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")} ${period}`;
};

export const formatTimeForTimer = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const secondsLeft = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secondsLeft).padStart(
    2,
    "0"
  )} s`;
};

export const convertToTimestamp = (date: string, time: string) => {
  const dateParts = date.split("-");
  const year = parseInt(dateParts[0], 10);
  const month = parseInt(dateParts[1], 10) - 1;
  const day = parseInt(dateParts[2], 10);

  const [timeString, period] = time.split(" ");
  const [hours, minutes] = timeString.split(":").map(Number);

  let convertedHours = hours;
  if (period === "PM" && convertedHours !== 12) convertedHours += 12;
  if (period === "AM" && convertedHours === 12) convertedHours = 0;

  const combinedDate = new Date(
    Date.UTC(year, month, day, convertedHours, minutes)
  );

  return combinedDate.toISOString();
};

export const parseTimeStamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  return [hours, minutes];
};
