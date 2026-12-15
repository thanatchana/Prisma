export type MenuCategory = 'rice' | 'noodle' | 'drink' | 'dessert';

export type Menu = {
  id: number;
  sku?: string;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวมันไก่ต้ม', shop: 'ข้าวมันไก่เบตง', category: 'rice', price: 50, spicyLevel: 1 },
  { id: 2, name: 'ข้าวมันไก่ทอด', shop: 'ข้าวมันไก่เบตง', category: 'rice', price: 55, spicyLevel: 1 },
  { id: 3, name: 'ก๋วยเตี๋ยวต้มยำหมูสับ', shop: 'ชอบกินเส้น', category: 'noodle', price: 60, spicyLevel: 4 },
  { id: 4, name: 'ก๋วยเตี๋ยวลูกชิ้นน้ำใส', shop: 'ชอบกินเส้น', category: 'noodle', price: 45, spicyLevel: 0 },
  { id: 5, name: 'ข้าวผัดกะเพราหมูกรอบ', shop: 'ครัวป้าพร', category: 'rice', price: 65, spicyLevel: 5 },
  { id: 6, name: 'ข้าวคลุกกะปิ', shop: 'ครัวป้าพร', category: 'rice', price: 60, spicyLevel: 2 },
  { id: 7, name: 'ชานมเย็น', shop: 'มุมกาแฟสด', category: 'drink', price: 35, spicyLevel: 0 },
  { id: 8, name: 'อเมริกาโน่เย็น', shop: 'มุมกาแฟสด', category: 'drink', price: 45, spicyLevel: 0 },
  { id: 9, name: 'บัวลอยไข่หวาน', shop: 'หวานละมุน', category: 'dessert', price: 40, spicyLevel: 0 },
  { id: 10, name: 'เฉาก๊วยนมสด', shop: 'หวานละมุน', category: 'dessert', price: 30, spicyLevel: 0 },
];
