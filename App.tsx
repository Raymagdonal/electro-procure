import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ShoppingCart, Printer, Plus, Building2, CircuitBoard, FileText, FileJson } from 'lucide-react';
import { PurchaseItem } from './src/types';
import { INITIAL_ITEMS } from './src/constants';
import PurchaseRow from './components/PurchaseRow';
import SignatureSection from './components/SignatureSection';

// Updated storage key to version 3 for Thai localization changes
const STORAGE_KEY = 'electro_procure_data_v3';

const App: React.FC = () => {
  // Initialize state with lazy loading from localStorage if available
  const [items, setItems] = useState<PurchaseItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.items || INITIAL_ITEMS;
      } catch (e) {
        return INITIAL_ITEMS;
      }
    }
    return INITIAL_ITEMS;
  });

  const [department, setDepartment] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).department : 'ฝ่ายไอทีและโครงสร้างพื้นฐาน';
  });

  const [requestDate, setRequestDate] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).requestDate : new Date().toISOString().split('T')[0];
  });

  // Form ID Logic: IT - 0001 - YYYY
  const [formId, setFormId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const year = new Date().getFullYear();
    const defaultId = `IT - 0001 - ${year}`;
    
    if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.formId || defaultId;
    }
    return defaultId;
  });

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-save to LocalStorage whenever data changes
  useEffect(() => {
    const dataToSave = {
      items,
      department,
      requestDate,
      formId,
      lastModified: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [items, department, requestDate, formId]);

  // Handle updates to specific fields in the items
  const handleItemUpdate = (
    id: string, 
    field: keyof PurchaseItem | 'vendor', 
    value: any, 
    vendorIndex?: number, 
    vendorField?: string
  ) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id !== id) return item;

      if (field === 'vendor' && typeof vendorIndex === 'number' && vendorField) {
        const newVendors = [...item.vendors];
        newVendors[vendorIndex] = {
          ...newVendors[vendorIndex],
          [vendorField]: value
        };
        return { ...item, vendors: newVendors as any };
      }

      return { ...item, [field]: value };
    }));
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm('คุณแน่ใจหรือไม่ที่จะลบรายการนี้?')) {
        setItems(items.filter(item => item.id !== id));
    }
  };

  const handleClearVendor = (itemId: string, vendorIndex: number) => {
    if (window.confirm(`ต้องการล้างข้อมูลของร้านค้าที่ ${vendorIndex + 1} หรือไม่?`)) {
      setItems(prevItems => prevItems.map(item => {
        if (item.id !== itemId) return item;
        const newVendors = [...item.vendors];
        newVendors[vendorIndex] = { vendorName: '', price: 0, image: '' };
        return { ...item, vendors: newVendors as any };
      }));
    }
  };

  const addNewItem = () => {
    const newItem: PurchaseItem = {
      id: Date.now().toString(),
      name: '',
      specifications: '',
      quantity: 1,
      isSelected: true,
      selectedVendorIndex: 0,
      vendors: [
        { vendorName: '', price: 0, image: '' },
        { vendorName: '', price: 0, image: '' },
        { vendorName: '', price: 0, image: '' },
      ],
    };
    setItems([...items, newItem]);
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    const element = document.getElementById('pdf-content');
    if (!element || !(window as any).html2pdf) {
        setIsGeneratingPdf(false);
        alert('กำลังเตรียมระบบ PDF กรุณาลองใหม่อีกครั้งในสักครู่');
        return;
    }

    const opt = {
      margin: [5, 10, 5, 10], // Top, Left, Bottom, Right (mm)
      filename: `PR_${formId.replace(/\s+/g, '')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        scrollY: 0
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, // Changed to Portrait
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] } // Try to keep elements together
    };

    try {
        await (window as any).html2pdf().set(opt).from(element).save();
    } catch (error) {
        console.error('PDF Generation failed', error);
        alert('ไม่สามารถสร้าง PDF ได้ กรุณาลองใช้ปุ่มพิมพ์ (Print) แทน');
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  const totals = useMemo(() => {
    let totalCost = 0;
    let selectedCount = 0;

    items.forEach(item => {
      if (item.isSelected) {
        selectedCount++;
        const selectedVendor = item.vendors[item.selectedVendorIndex];
        totalCost += selectedVendor.price * item.quantity;
      }
    });

    return { totalCost, selectedCount };
  }, [items]);

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 font-sans">
      <div 
        id="pdf-content" 
        className="max-w-7xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden print:shadow-none print:rounded-none"
      >
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-8 print:bg-white print:text-black print:border-b-2 print:border-black">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-lg print:hidden">
                <CircuitBoard size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">ใบเสนอขออนุมัติจัดซื้อ</h1>
                <p className="text-blue-200 mt-1 print:text-gray-600">Purchase Request & Comparison Form</p>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <div className="inline-flex items-center gap-2 text-sm font-medium bg-slate-800 px-3 py-1 rounded-full text-blue-300 border border-slate-700 print:hidden">
                <Building2 size={14} /> สำหรับใช้ภายในบริษัท
              </div>
              <div className="mt-2 flex items-center justify-end gap-2 text-slate-400 text-sm">
                <span className="print:text-gray-600 font-medium">เลขที่เอกสาร (Form ID):</span>
                <input 
                    type="text" 
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    className="bg-transparent border-b border-transparent hover:border-slate-600 focus:border-blue-400 focus:outline-none text-slate-300 font-mono w-40 text-right print:text-black print:border-none font-bold"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700 print:bg-transparent print:border-none print:p-0 print:mt-4 print:text-black">
             <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold print:text-gray-600">แผนก / ฝ่าย</label>
                <input 
                    type="text" 
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="bg-transparent border-b border-slate-600 text-white w-full py-1 focus:outline-none focus:border-blue-400 print:text-black print:border-gray-300"
                    placeholder="ระบุชื่อแผนก"
                />
             </div>
             <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold print:text-gray-600">วันที่ขอซื้อ</label>
                <input 
                    type="date" 
                    value={requestDate}
                    onChange={(e) => setRequestDate(e.target.value)}
                    className="bg-transparent border-b border-slate-600 text-white w-full py-1 focus:outline-none focus:border-blue-400 print:text-black print:border-gray-300" 
                />
             </div>
             <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1 font-semibold print:text-gray-600">รหัสโครงการ (ถ้ามี)</label>
                <input 
                    type="text" 
                    placeholder="เช่น IT-PROJECT-2025"
                    className="bg-transparent border-b border-slate-600 text-white w-full py-1 focus:outline-none focus:border-blue-400 placeholder-slate-600 print:text-black print:border-gray-300"
                />
             </div>
          </div>
        </div>

        {/* Action Toolbar - Excluded from PDF via data-html2canvas-ignore */}
        <div 
            className="bg-gray-50 border-b border-gray-200 p-4 flex flex-col md:flex-row justify-end items-center gap-4 sticky top-0 z-10 print:hidden"
            data-html2canvas-ignore="true"
        >
            <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                 <div className="flex flex-col items-end mr-4">
                    <span className="text-xs text-gray-500 font-medium uppercase">ยอดรวมโดยประมาณ</span>
                    <span className="text-xl font-bold text-blue-700">
                        {totals.totalCost.toLocaleString('th-TH', { style: 'currency', currency: 'THB' })}
                    </span>
                 </div>
                 
                 <div className="flex gap-2">
                    <button 
                        onClick={handleDownloadPDF}
                        disabled={isGeneratingPdf}
                        className={`flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg shadow-md hover:bg-red-700 transition-all text-sm font-medium ${isGeneratingPdf ? 'opacity-70 cursor-wait' : ''}`}
                    >
                        {isGeneratingPdf ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <FileText size={18} />
                        )}
                        บันทึก PDF
                    </button>
                    <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2.5 rounded-lg shadow-md hover:bg-gray-900 transition-all text-sm font-medium"
                    >
                        <Printer size={18} /> พิมพ์
                    </button>
                 </div>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="p-8 print:p-0">
          
          <div 
            className="mb-4 flex items-center justify-between text-sm bg-amber-50 p-3 rounded-lg border border-amber-200 print:hidden"
            data-html2canvas-ignore="true"
          >
            <div className="flex items-center gap-2 text-amber-800">
                <ShoppingCart size={16} />
                <span><strong>หมายเหตุ:</strong> ระบบบันทึกข้อมูลอัตโนมัติ กดปุ่ม "บันทึก PDF" เพื่อดาวน์โหลดเอกสาร</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-amber-700 font-mono bg-amber-100 px-2 py-1 rounded">
                <FileJson size={12} />
                <span>Auto-save active</span>
            </div>
          </div>

          {/* Table Header - Custom Grid to match Row */}
          <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-100 rounded-t-lg border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider print:bg-gray-100 print:text-black">
            <div className="col-span-3">รายละเอียดสินค้า</div>
            <div className="col-span-9 grid grid-cols-3 gap-4 text-center">
                <div>ตัวเลือกที่ 1</div>
                <div>ตัวเลือกที่ 2</div>
                <div>ตัวเลือกที่ 3</div>
            </div>
          </div>

          {/* Items List */}
          <div className="border border-t-0 border-gray-200 rounded-b-lg mb-8 bg-white">
            {items.map((item, index) => (
              <PurchaseRow 
                key={item.id} 
                item={item} 
                index={index} 
                onUpdate={handleItemUpdate}
                onDelete={handleDeleteItem}
                onClearVendor={handleClearVendor}
              />
            ))}
            
            {/* NEW ADD BUTTON at bottom of list - Excluded from PDF */}
            <div 
                className="p-4 bg-gray-50 border-t border-gray-100 print:hidden"
                data-html2canvas-ignore="true"
            >
              <button 
                onClick={addNewItem}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-medium hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group"
              >
                <div className="bg-gray-200 rounded-full p-1 group-hover:bg-blue-200 transition-colors">
                  <Plus size={16} />
                </div>
                เพิ่มรายการสินค้าใหม่
              </button>
            </div>
            
            {items.length === 0 && (
                <div className="p-8 text-center text-gray-400 border-t border-gray-100">
                    <p>ยังไม่มีรายการสินค้า</p>
                </div>
            )}
          </div>

          {/* Summary Footer */}
          <div className="flex justify-end mb-12">
            <div className="w-full md:w-1/3 bg-gray-50 rounded-xl p-6 border border-gray-200 print:border-black print:bg-transparent">
                <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-200 pb-2">สรุปงบประมาณ (Budget Summary)</h3>
                <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>จำนวนรายการที่เลือก:</span>
                        <span className="font-medium">{totals.selectedCount} รายการ</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>ภาษีมูลค่าเพิ่ม (7%):</span>
                        <span className="font-medium">{(totals.totalCost * 0.07).toLocaleString('th-TH', { style: 'currency', currency: 'THB' })}</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold text-blue-900 pt-2 border-t border-gray-200 mt-2">
                        <span>ยอดรวมสุทธิ:</span>
                        <span>{(totals.totalCost * 1.07).toLocaleString('th-TH', { style: 'currency', currency: 'THB' })}</span>
                    </div>
                </div>
            </div>
          </div>

          <SignatureSection />

          <div 
            className="text-center text-xs text-gray-400 mt-12 print:hidden"
            data-html2canvas-ignore="true"
          >
            <p>ElectroProcure System v3.0 • Secure Purchase Request Generator</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;