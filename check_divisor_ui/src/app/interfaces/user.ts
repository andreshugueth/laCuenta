export interface Person {
  id: number;
  name: string;
}

export interface PersonTotal {
  person: Person;
  subtotal: number;
  tip: number;
  total: number;
}
