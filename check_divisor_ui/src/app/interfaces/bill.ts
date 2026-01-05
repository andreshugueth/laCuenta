export interface BillItem {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  emoji: string;
  payers: (number | null)[];
}
