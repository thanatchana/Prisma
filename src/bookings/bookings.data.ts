export type RoomCode = 'R301' | 'R302' | 'R401' | 'R402';

export type Booking = {
  id: number;
  bookingCode?: string;
  room: RoomCode;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-12-05', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'สมหญิง รักเรียน', date: '2026-12-05', startHour: 10, hours: 3 },
  { id: 3, room: 'R401', bookedBy: 'วิชัย พัฒนา', date: '2026-12-06', startHour: 13, hours: 2 },
  { id: 4, room: 'R402', bookedBy: 'กมลชนก สุขใจ', date: '2026-12-06', startHour: 14, hours: 1 },
  { id: 5, room: 'R301', bookedBy: 'ณัฐพล เก่งงาน', date: '2026-12-07', startHour: 8, hours: 4 },
  { id: 6, room: 'R302', bookedBy: 'พิมพ์ชนก ยิ้มแย้ม', date: '2026-12-07', startHour: 15, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'ธนากร มั่นคง', date: '2026-12-08', startHour: 11, hours: 2 },
  { id: 8, room: 'R402', bookedBy: 'อารยา ตั้งใจ', date: '2026-12-08', startHour: 16, hours: 2 },
  { id: 9, room: 'R301', bookedBy: 'ประเสริฐ มีสุข', date: '2026-12-09', startHour: 13, hours: 3 },
  { id: 10, room: 'R302', bookedBy: 'ศิริพร สว่างใส', date: '2026-12-10', startHour: 9, hours: 2 },
];
