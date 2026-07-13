export interface Product {
  id: number;
  name: string;
  price: number | string;
  description: string;
  tag?: string;
  image: string;
  category?: string;
  section?: string;
  subCategory?: string;
}
