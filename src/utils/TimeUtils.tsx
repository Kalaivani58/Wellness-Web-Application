import dayjs, { Dayjs } from "dayjs";

export const convertTimeToDate = (time: string): Date => {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
};

export const formatTimeFromDate = (date: Date): string => {
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const meridian = date.getHours() >= 12 ? "PM" : "AM";
  return `${hours}:${minutes} ${meridian}`;
};

export const formatTimeFromValues = (hours: number, minutes: number) => {
  const timePeriod = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;
  return `${formattedHours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")} ${timePeriod}`;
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
  date: string | Dayjs | null,
  time: string
): number => {
  const parsedDate = dayjs(date);
  console.log(date);
  console.log(parsedDate);


  const parsedTime = dayjs(time, "h:mm A");

  console.log(time);
  console.log(parsedTime);

  const combinedDateTime = parsedDate
    .set("hour", parsedTime.hour())
    .set("minute", parsedTime.minute());
  const timestamp = combinedDateTime
    .add(combinedDateTime.utcOffset(), "minute")
    .utc()
    .unix();

  return timestamp;
};

export const getStartOfDayTimestamp  = (date: Dayjs): number => {
  const startOfDayInUtc = date
    .add(date.utcOffset(), "minute")
    .utc()
    .startOf("day");
  const timestamp = startOfDayInUtc.unix();
  return timestamp;
};

export const convertDayjsToTimestamp = (date: Dayjs | null): number => {
  const timestamp = date.utc(true).valueOf() / 1000;
  return timestamp;
};

export const parseTimeStamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  return [hours, minutes];
};

export const parseAndFormatUTCDateTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000); 
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0"); 
  const year = date.getUTCFullYear();
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return {
    date: `${day}/${month}/${year}`,
    time: `${hours}:${minutes}`, 
  };
};

