import React from 'react';
import { Check, Upload, X, ImageIcon, Trash2 } from 'lucide-react';
import { PurchaseItem } from '../types';

interface PurchaseRowProps {
  item: PurchaseItem;
  index: number;
  onUpdate: (id: string, field: keyof PurchaseItem | 'vendor', value: any, vendorIndex?: number, vendorField?: string) => void;
  onDelete: (id: string) => void;
  onClearVendor: (id: string, vendorIndex: number) => void;
}

const PurchaseRow: React.FC<PurchaseRowProps> = ({ item, index, onUpdate, onDelete, onClearVendor }) => {
  const prices = item.vendors.map(v => v.price).filter(p => p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

  const handleVendorImageUpload = (e: React.ChangeEvent<HTMLInputElement>, vIndex: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate(item.id, 'vendor', reader.result as string, vIndex, 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`grid grid-cols-12 gap-4 p-4 border-b border-gray-200 ${item.isSelected ? 'bg-blue-50/50' : 'bg-white'} hover:bg-gray-50 transition-colors items-start group`}>
      {/* Basic Info */}
      <div className="col-span-3 flex flex-col gap-3 border-r border-gray-100 pr-4 pt-2">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={item.isSelected}
            onChange={(e) => onUpdate(item.id, 'isSelected', e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer flex-shrink-0 mt-1"
          />
          <div className="w-full">
            <label className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">ชื่อสินค้า</label>
            <input
                type="text"
                value={item.name}
                onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
                className={`font-semibold text-sm text-gray-900 w-full bg-transparent border-b border-gray-200 focus:border-blue-500 focus:outline-none placeholder-gray-400 ${!item.isSelected && 'text-gray-500'}`}
                placeholder="ระบุชื่อสินค้า..."
            />
          </div>
        </div>
        
        <div>
            <label className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">คุณสมบัติ</label>
            <textarea
                value={item.specifications}
                onChange={(e) => onUpdate(item.id, 'specifications', e.target.value)}
                className="text-xs text-gray-600 w-full bg-gray-50 p-2 rounded border border-gray-200 focus:border-blue-500 focus:outline-none resize-none h-24 mt-1"
                placeholder="รายละเอียดสเปคสินค้า..."
            />
        </div>
        
        <div className="flex items-center justify-between mt-auto pt-2">
            <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500">จำนวน:</span>
                <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => onUpdate(item.id, 'quantity', parseInt(e.target.value) || 0)}
                    className="w-16 text-sm p-1 border border-gray-300 rounded text-center"
                />
            </div>
            <button 
                onClick={() => onDelete(item.id)}
                className="flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 px-2 py-1 rounded transition-colors opacity-0 group-hover:opacity-100"
            >
                <Trash2 size={12} /> ลบ
            </button>
        </div>
      </div>

      {/* Vendors */}
      <div className="col-span-9 grid grid-cols-3 gap-4 h-full">
        {[0, 1, 2].map((vIndex) => {
          const isLowest = item.vendors[vIndex].price === minPrice && item.vendors[vIndex].price > 0;
          const isSelected = item.selectedVendorIndex === vIndex;
          const price = item.vendors[vIndex].price;
          const total = price * item.quantity;
          const vendorImage = item.vendors[vIndex].image;
          const hasData = !!(item.vendors[vIndex].vendorName || item.vendors[vIndex].price > 0 || vendorImage);

          return (
            <div 
                key={vIndex} 
                className={`relative p-3 rounded-lg border ${isSelected && item.isSelected ? 'border-blue-500 ring-1 ring-blue-500 bg-white shadow-sm' : 'border-gray-200 bg-gray-50'} flex flex-col gap-2 group transition-all h-full`}
            >
              <div className="flex justify-between items-center mb-1 h-6">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">ร้านค้า {vIndex + 1}</span>
                <div className="flex items-center gap-1">
                    {isLowest && (
                        <span className="flex items-center gap-1 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium shadow-sm">
                            <Check size={10} /> ถูกสุด
                        </span>
                    )}
                    {hasData && (
                        <button
                            onClick={() => onClearVendor(item.id, vIndex)}
                            className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                        >
                            <Trash2 size={12} />
                        </button>
                    )}
                </div>
              </div>

              <div className="w-full aspect-[4/3] bg-white rounded border border-gray-200 overflow-hidden relative group/img mb-1">
                 {vendorImage ? (
                    <>
                        <img src={vendorImage} alt="Vendor" className="w-full h-full object-contain p-1" />
                        <button 
                            onClick={() => onUpdate(item.id, 'vendor', '', vIndex, 'image')}
                            className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full shadow-sm opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-red-50"
                        >
                            <X size={12} />
                        </button>
                    </>
                 ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors text-gray-300 hover:text-blue-400">
                        <ImageIcon size={20} className="mb-1 opacity-50" />
                        <span className="text-[10px] font-medium">เพิ่มรูป</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleVendorImageUpload(e, vIndex)} />
                    </label>
                 )}
              </div>

              <input
                type="text"
                value={item.vendors[vIndex].vendorName}
                onChange={(e) => onUpdate(item.id, 'vendor', e.target.value, vIndex, 'vendorName')}
                className="text-sm font-medium text-center text-gray-800 bg-transparent border-b border-gray-200 focus:border-blue-500 focus:outline-none w-full pb-1 placeholder-gray-400"
                placeholder="ชื่อร้านค้า"
              />
              
              <div className="relative mt-1">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400 text-sm">฿</span>
                <input
                    type="number"
                    value={item.vendors[vIndex].price === 0 ? '' : item.vendors[vIndex].price}
                    onChange={(e) => onUpdate(item.id, 'vendor', parseFloat(e.target.value) || 0, vIndex, 'price')}
                    className={`w-full pl-4 text-center text-lg font-semibold bg-transparent border-b border-gray-200 focus:outline-none py-1 ${isLowest ? 'text-green-600' : 'text-gray-700'}`}
                    placeholder="0.00"
                />
              </div>

              <div className="mt-auto pt-3 flex justify-between items-center border-t border-gray-200/50">
                <label className="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-gray-100">
                    <input 
                        type="radio" 
                        name={`vendor-select-${item.id}`}
                        checked={isSelected}
                        onChange={() => onUpdate(item.id, 'selectedVendorIndex', vIndex)}
                        disabled={!item.isSelected}
                        className="text-blue-600 focus:ring-blue-500 h-4 w-4 border-gray-300 cursor-pointer"
                    />
                    <span className={`text-xs font-medium ${isSelected ? 'text-blue-700' : 'text-gray-400'}`}>เลือก</span>
                </label>
                <div className="text-right">
                    <span className="block text-[10px] text-gray-400">รวม</span>
                    <span className="text-sm font-mono font-medium text-gray-600">
                        {(total).toLocaleString('th-TH', { style: 'currency', currency: 'THB' })}
                    </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PurchaseRow;