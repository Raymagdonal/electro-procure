import React, { useState } from 'react';
import { PenTool, CheckCircle } from 'lucide-react';

interface SignatureBlockProps {
  role: string;
  label: string;
}

const SignatureBlock: React.FC<SignatureBlockProps> = ({ role, label }) => {
  const [signed, setSigned] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <div className="flex-1 border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-white transition-colors">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">{role}</h3>
      
      {!signed ? (
        <div className="w-full flex flex-col items-center gap-4">
          <button 
            onClick={() => name && setSigned(true)}
            disabled={!name}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium shadow-sm transition-all ${
                name 
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md cursor-pointer' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <PenTool size={18} />
            คลิกเพื่อเซ็นชื่อ (Click to Sign)
          </button>
          <p className="text-xs text-gray-400">กรุณาระบุชื่อก่อนเซ็นเอกสาร</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 animate-fade-in">
          <div className="h-16 w-32 flex items-center justify-center">
            <span className="font-dancing-script text-3xl text-blue-900 font-bold rotate-[-5deg] opacity-90" style={{ fontFamily: 'cursive' }}>
                {name.split(' ')[0]}
            </span>
          </div>
          <div className="flex items-center gap-1 text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded-full">
            <CheckCircle size={12} />
            ลงนามแล้ว (Signed)
          </div>
        </div>
      )}

      <div className="w-full mt-6 space-y-3">
        <div className="relative">
             <label className="text-[10px] text-gray-400 absolute -top-2 left-2 bg-gray-50 px-1">ชื่อ-นามสกุล</label>
            <input
                type="text"
                value={name}
                onChange={(e) => !signed && setName(e.target.value)}
                disabled={signed}
                className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-center font-medium text-gray-800 focus:outline-none focus:border-blue-500 disabled:bg-transparent disabled:border-transparent disabled:text-gray-900"
                placeholder="ระบุชื่อ-นามสกุล"
            />
        </div>
        <div className="border-t border-gray-300 w-3/4 mx-auto"></div>
        <div className="flex justify-center items-center gap-2">
            <span className="text-xs text-gray-500">วันที่:</span>
            <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={signed}
                className="bg-transparent border-b border-gray-300 text-xs text-gray-600 focus:outline-none disabled:border-transparent text-center"
            />
        </div>
        <p className="text-xs text-gray-400 text-center">{label}</p>
      </div>
    </div>
  );
};

const SignatureSection: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row gap-8 mt-12 mb-8 print:break-inside-avoid">
      <SignatureBlock role="ผู้เสนอขอ" label="เจ้าหน้าที่จัดซื้อ / ผู้เสนอโครงการ" />
      <SignatureBlock role="ผู้อนุมัติ" label="ผู้จัดการแผนก / ผู้อำนวยการ" />
    </div>
  );
};

export default SignatureSection;