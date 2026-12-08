export const formatTimeToStation = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  return minutes <= 0 ? "Due" : `${minutes} min`;
};
