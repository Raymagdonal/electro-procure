export interface VendorQuote {
  vendorName: string;
  price: number;
  image?: string;
}

export interface PurchaseItem {
  id: string;
  name: string;
  specifications: string;
  quantity: number;
  isSelected: boolean;
  selectedVendorIndex: number;
  vendors: [VendorQuote, VendorQuote, VendorQuote];
}