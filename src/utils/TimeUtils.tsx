import dayjs, { Dayjs } from "dayjs";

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

export const convertToTimestamp = (
  date: string | Dayjs,
  time: string
): number => {
  const dayjsDate = dayjs(date);

  const parsedTime = dayjs(time, "h:mm A");

  const adjustedDate = dayjsDate
    .set("hour", parsedTime.hour())
    .set("minute", parsedTime.minute());
  const timestamp = adjustedDate
    .add(adjustedDate.utcOffset(), "minute")
    .utc()
    .unix();

  return timestamp;
};

export const convertDayjsToTimestamp = (date: Dayjs): number => {
  const adjustedDate = date
    .add(date.utcOffset(), "minute")
    .utc()
    .startOf("day");
  const timestamp = adjustedDate.unix();
  return timestamp;
};

export const parseTimeStamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  return [hours, minutes];
};
