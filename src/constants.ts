import { PurchaseItem } from './types';

export const INITIAL_ITEMS: PurchaseItem[] = [
  {
    id: '1',
    name: 'อุปกรณ์อิเล็กทรอนิกส์ทั่วไป',
    specifications: '',
    quantity: 1,
    isSelected: true,
    selectedVendorIndex: 0,
    vendors: [
      { vendorName: '', price: 0, image: '' },
      { vendorName: '', price: 0, image: '' },
      { vendorName: '', price: 0, image: '' },
    ],
  }
];