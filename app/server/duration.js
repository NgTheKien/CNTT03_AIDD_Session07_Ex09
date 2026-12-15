export const MIN_MINUTES = 15;
export const MAX_MINUTES_DEFAULT = 120;
export const MAX_MINUTES_MAI = 240;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function checkDuration(startTime, endTime, roomName = '') {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  const isMai = roomName === 'Phòng Mai';
  const maxMinutes = isMai ? MAX_MINUTES_MAI : MAX_MINUTES_DEFAULT;
  if (length > maxMinutes) {
    return isMai ? 'Phòng Mai chỉ cho đặt tối đa 4 giờ' : 'Mỗi lịch dài tối đa 2 giờ';
  }
  return null;
}
