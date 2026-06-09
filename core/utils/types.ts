export const isDefined = <T>(value: T): value is Exclude<T, null | undefined> => {
  return value !== undefined && value !== null;
};

export const hasOwnProperty = <T extends object>(obj: T, key: PropertyKey): key is keyof T => {
  return key in obj;
};
