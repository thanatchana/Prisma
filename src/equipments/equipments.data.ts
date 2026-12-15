export type EquipmentType = 'camera' | 'laptop' | 'sensor' | 'projector';
export type EquipmentStatus = 'available' | 'borrowed' | 'repair';

export type Equipment = {
  id: number;
  assetCode?: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Sony Alpha A7 IV', type: 'camera', status: 'available', pricePerDay: 800, year: 2566 },
  { id: 2, name: 'Canon EOS R5', type: 'camera', status: 'borrowed', pricePerDay: 950, year: 2565 },
  { id: 3, name: 'DJI Mavic 3', type: 'camera', status: 'available', pricePerDay: 700, year: 2566 },
  { id: 4, name: 'GoPro Hero 12', type: 'camera', status: 'available', pricePerDay: 300, year: 2567 },
  { id: 5, name: 'ThinkPad X1 Carbon', type: 'laptop', status: 'available', pricePerDay: 650, year: 2565 },
  { id: 6, name: 'MacBook Air M2', type: 'laptop', status: 'borrowed', pricePerDay: 850, year: 2566 },
  { id: 7, name: 'Dell Latitude 5440', type: 'laptop', status: 'available', pricePerDay: 550, year: 2566 },
  { id: 8, name: 'ASUS ProArt StudioBook', type: 'laptop', status: 'repair', pricePerDay: 0, year: 2567 },
  { id: 9, name: 'Arduino Uno Kit', type: 'sensor', status: 'available', pricePerDay: 120, year: 2564 },
  { id: 10, name: 'Epson EB-X51', type: 'projector', status: 'available', pricePerDay: 450, year: 2565 },
];
