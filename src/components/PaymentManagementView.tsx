import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { 
  CreditCard, 
  Search, 
  DollarSign, 
  Printer, 
  CheckCircle, 
  QrCode, 
  Barcode, 
  X, 
  Calendar, 
  User, 
  Activity,
  FileText,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { Fine, Payment, UserRole } from '../types';

interface PaymentManagementViewProps {
  payments: Payment[];
  fines: Fine[];
  onAddPayment: (newPayment: Payment) => void;
  currentUserRole: UserRole;
  currentUserName: string;
  selectedFineIdForQuickPayment?: string;
  onClearQuickPaymentSelection?: () => void;
}

export default function PaymentManagementView({
  payments,
  fines,
  onAddPayment,
  currentUserRole,
  currentUserName,
  selectedFineIdForQuickPayment,
  onClearQuickPaymentSelection
}: PaymentManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Payment Form States
  const [isProcessing, setIsProcessing] = useState(!!selectedFineIdForQuickPayment);
  const [targetFineId, setTargetFineId] = useState(selectedFineIdForQuickPayment || '');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank' | 'Mobile Money'>('Bank');
  const [referenceNumber, setReferenceNumber] = useState('');

  // Active Receipt Printing State
  const [activeReceipt, setActiveReceipt] = useState<Payment | null>(null);
  const [receiptQrSource, setReceiptQrSource] = useState('');

  useEffect(() => {
    if (!activeReceipt) {
      setReceiptQrSource('');
      return;
    }

    const linkedFine = fines.find(fine => fine.id === activeReceipt.fineId);
    // Keep this deliberately short: fewer QR modules make phone-camera scans
    // faster and more reliable, especially on a printed receipt.
    const qrText = [
      'PORT PAYMENT - PAID & CLEARED',
      `Name: ${activeReceipt.violatorName}`,
      linkedFine?.violatorId ? `ID: ${linkedFine.violatorId}` : '',
      `Receipt: ${activeReceipt.receiptNumber}`,
      `Fine: ${activeReceipt.fineId}`,
      `Paid: ${linkedFine?.currency || 'USD'} ${activeReceipt.amount}`,
      `Date: ${activeReceipt.paymentDate}`,
      `Ref: ${activeReceipt.referenceNumber}`
    ].filter(Boolean).join('\n');

    let cancelled = false;
    QRCode.toDataURL(qrText, {
      width: 720,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#FFFFFF' }
    })
      .then(source => { if (!cancelled) setReceiptQrSource(source); })
      .catch(() => { if (!cancelled) setReceiptQrSource(''); });

    return () => { cancelled = true; };
  }, [activeReceipt, fines]);

  // If a quick payment is triggered from another tab
  React.useEffect(() => {
    if (selectedFineIdForQuickPayment) {
      setTargetFineId(selectedFineIdForQuickPayment);
      setIsProcessing(true);
    }
  }, [selectedFineIdForQuickPayment]);

  const generateReceiptNumber = () => {
    const randomSuffix = String(payments.length + 1).padStart(3, '0');
    return `REC-${new Date().getFullYear()}-${randomSuffix}`;
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const fineObj = fines.find(f => f.id === targetFineId);
    if (!fineObj) {
      alert('Selected fine code does not exist.');
      return;
    }

    if (fineObj.status === 'Paid') {
      alert('This fine has already been paid and cleared.');
      return;
    }

    const newPayment: Payment = {
      receiptNumber: generateReceiptNumber(),
      fineId: fineObj.id,
      violatorName: fineObj.violatorName,
      amount: fineObj.amount,
      paymentMethod,
      referenceNumber: referenceNumber || `REF-${Math.floor(10000000 + Math.random() * 90000000)}`,
      paymentDate: new Date().toISOString().split('T')[0],
      receivedBy: `${currentUserName} (Finance Operations)`
    };

    onAddPayment(newPayment);
    setIsProcessing(false);
    setActiveReceipt(newPayment); // Immediately open receipt for review/printing!
    setReferenceNumber('');
    if (onClearQuickPaymentSelection) {
      onClearQuickPaymentSelection();
    }
  };

  // Filter payments list
  const filteredPayments = payments.filter(p => {
    const matchesSearch = 
      p.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.fineId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const activeFineForForm = fines.find(f => f.id === targetFineId);

  // Function to print receipt
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <CreditCard className="text-port-orange-500 w-6 h-6" />
            Port Fine Payments & Revenue Center
          </h2>
          <p className="text-xs text-gray-500 mt-1">Receive payments from drivers or employees, generate barcode/QR cleared passes, and audit cash ledger receipts.</p>
        </div>

        {/* Action (Finance and Admin only) */}
        {(currentUserRole === 'FINANCE' || currentUserRole === 'ADMINISTRATOR') && (
          <button
            id="open_process_payment_btn"
            onClick={() => {
              // Pre-select first pending fine if available
              const firstPending = fines.find(f => f.status === 'Pending' || f.status === 'Overdue');
              setTargetFineId(firstPending ? firstPending.id : '');
              setIsProcessing(true);
            }}
            className="bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-colors flex items-center gap-2 shrink-0"
          >
            <DollarSign className="w-3.5 h-3.5" />
            Receive Custom Payment
          </button>
        )}
      </div>

      {/* Revenue brief info card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase font-display">Total Revenue Collected</div>
            <div className="text-xl font-bold text-green-600 font-mono mt-1">
              ${payments.reduce((acc, p) => acc + p.amount, 0).toLocaleString()} USD
            </div>
          </div>
          <div className="p-2.5 bg-green-50 text-green-500 rounded-lg">
            <DollarSign className="w-5 h-5 animate-bounce" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase font-display">Active Pending Invoices</div>
            <div className="text-xl font-bold text-amber-600 font-mono mt-1">
              {fines.filter(f => f.status === 'Pending').length} citations
            </div>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-500 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[10px] text-gray-500 font-bold uppercase font-display">Overdue Port Citations</div>
            <div className="text-xl font-bold text-red-600 font-mono mt-1">
              {fines.filter(f => f.status === 'Overdue').length} violations
            </div>
          </div>
          <div className="p-2.5 bg-red-50 text-red-500 rounded-lg">
            <Barcode className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Payment receipts table list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="text-sm font-display font-bold text-gray-900">Cleared Invoices Ledger</h3>
          
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="payment_search"
              type="text"
              placeholder="Search cleared receipts, fine IDs, name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 w-full rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Receipt Number</th>
                <th className="px-6 py-4">Fine Invoice ID</th>
                <th className="px-6 py-4">Payer / Violator Name</th>
                <th className="px-6 py-4">Amount Cleared</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Transaction Code</th>
                <th className="px-6 py-4">Clearance Date</th>
                <th className="px-6 py-4 text-right">Receipt Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    No clearance receipts in database matching query.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-800">
                      {p.receiptNumber}
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">
                      {p.fineId}
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {p.violatorName}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-green-600 text-sm">
                      ${p.amount}.00
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-gray-100 px-2 py-0.5 rounded font-medium text-gray-700">{p.paymentMethod}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500 text-[11px]">
                      {p.referenceNumber}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {p.paymentDate}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setActiveReceipt(p)}
                        className="p-1.5 hover:bg-port-blue-50 text-port-blue-600 hover:text-port-blue-800 rounded-lg cursor-pointer transition-colors inline-flex items-center gap-1.5"
                        title="Open Physical Receipt"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Receipt
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DIALOG 1: PROCESS NEW INCOMING PAYMENT */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-sm font-display font-bold text-gray-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-port-orange-500" />
                  Collect Fine Payment
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Assigned Receipt Code: {generateReceiptNumber()}</p>
              </div>
              <button
                onClick={() => {
                  setIsProcessing(false);
                  if (onClearQuickPaymentSelection) onClearQuickPaymentSelection();
                }}
                className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProcessPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Fine Citation to Clear *</label>
                <select
                  value={targetFineId}
                  onChange={(e) => setTargetFineId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold cursor-pointer"
                  required
                >
                  <option value="">-- Choose outstanding fine --</option>
                  {fines.filter(f => f.status !== 'Paid' && f.status !== 'Cancelled').map((f, idx) => (
                    <option key={idx} value={f.id}>{f.id} - {f.violatorName} (${f.amount} for {f.violationType})</option>
                  ))}
                </select>
              </div>

              {/* Dynamic summary of chosen fine */}
              {activeFineForForm && (
                <div className="p-3.5 bg-green-50/50 rounded-xl border border-green-100 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payer Name:</span>
                    <span className="font-bold text-gray-900">{activeFineForForm.violatorName} ({activeFineForForm.violatorId})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Fine Amount:</span>
                    <span className="font-bold text-green-700 text-sm font-mono">${activeFineForForm.amount}.00 USD</span>
                  </div>
                  <div className="flex justify-between text-[11px] border-t border-dashed border-green-200 pt-1">
                    <span className="text-gray-400">Department:</span>
                    <span className="text-gray-600">{activeFineForForm.department}</span>
                  </div>
                </div>
              )}

              {/* Row 2: Method and ref number */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Payment Method *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-semibold cursor-pointer"
                  >
                    <option value="Cash">Cash Ledger</option>
                    <option value="Bank">Bank Wire Transfer</option>
                    <option value="Mobile Money">Mobile Money (EvcPlus/SomNet)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Reference Number</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if empty"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* Bottom Warning Alert */}
              <div className="p-3 bg-port-blue-50 rounded-lg text-[10px] text-port-blue-800 leading-relaxed">
                By clicking "Record Receipt", the fine invoice state is immediately set to PAID. This emits automated system signals to clear port security barrier pass blockages for the person/vehicle.
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsProcessing(false);
                    if (onClearQuickPaymentSelection) onClearQuickPaymentSelection();
                  }}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!targetFineId}
                  className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-sm cursor-pointer disabled:opacity-50"
                >
                  Record Receipt & Clear Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG 2: BEAUTIFUL PRINTABLE RECEIPT */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] my-auto shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 overflow-y-auto overscroll-contain">
            
            {/* Header toolbar no-print */}
            <div className="sticky top-0 z-10 p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center no-print">
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-gray-600 hover:text-port-blue-700 hover:bg-port-blue-50 rounded-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Payments
              </button>
              <div className="flex gap-1.5">
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 bg-port-blue-600 hover:bg-port-blue-700 text-white font-bold text-[10px] rounded-lg cursor-pointer flex items-center gap-1 shadow-sm transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Paper Receipt
                </button>
                <button
                  onClick={() => setActiveReceipt(null)}
                  className="p-1 hover:bg-gray-200 rounded text-gray-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Receipt layout container (Print-ready) */}
            <div className="p-8 space-y-6 text-gray-900 bg-white" id="printable-receipt-card">
              {/* Header */}
              <div className="text-center space-y-1">
                <h2 className="font-display font-bold text-lg text-port-blue-900 tracking-tight flex justify-center items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-port-orange-500" />
                  MOGADISHU PORT AUTHORITY
                </h2>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Security & Safety Clearance Pass</p>
                <div className="text-[9px] text-gray-400 font-mono">Operations Road, Mogadishu • HSE Office</div>
              </div>

              {/* Success Badge */}
              <div className="flex flex-col items-center gap-1 bg-green-50 p-2.5 rounded-xl border border-green-100">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-[11px] font-bold text-green-800 uppercase tracking-wider">FINE PAID & CLEARED</span>
                <span className="text-[9px] text-green-600 font-semibold">Barrier Pass Re-activated</span>
              </div>

              {/* Receipt Body Fields */}
              <div className="space-y-2 text-xs border-t border-b border-dashed border-gray-200 py-4 font-mono">
                <div className="flex justify-between">
                  <span className="text-gray-400">Pass Code:</span>
                  <span className="font-bold text-gray-900">{activeReceipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Fine Ref ID:</span>
                  <span className="font-bold text-gray-900">{activeReceipt.fineId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Issued To:</span>
                  <span className="font-bold text-gray-950">{activeReceipt.violatorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Method:</span>
                  <span className="font-bold text-gray-900">{activeReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Trans Ref:</span>
                  <span className="font-bold text-gray-900 truncate max-w-[150px]">{activeReceipt.referenceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Cleared On:</span>
                  <span className="font-bold text-gray-900">{activeReceipt.paymentDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Authorized:</span>
                  <span className="font-bold text-gray-700 text-[10px]">{activeReceipt.receivedBy}</span>
                </div>
                
                <div className="border-t border-dashed border-gray-100 pt-3 flex justify-between text-sm">
                  <span className="font-bold text-gray-800">Total Cleared:</span>
                  <span className="font-bold text-gray-950">${activeReceipt.amount}.00 USD</span>
                </div>
              </div>

              {/* Scannable payment record QR */}
              <div className="flex flex-col items-center gap-3">
                <div className="p-2.5 bg-gray-50 border border-gray-100 rounded-lg flex items-center justify-center">
                  {receiptQrSource ? (
                    <img
                      src={receiptQrSource}
                      width={184}
                      height={184}
                      className="block bg-white"
                      alt={`Scannable payment details for ${activeReceipt.violatorName}`}
                    />
                  ) : (
                    <QrCode className="w-24 h-24 text-gray-300 animate-pulse" />
                  )}
                </div>
                <p className="text-[9px] text-gray-500 text-center max-w-56">
                  Scan to view the saved payer and payment clearance details.
                </p>
                <div className="flex flex-col items-center gap-1 w-full">
                  <Barcode className="w-52 h-10 text-gray-800" />
                  <div className="text-[9px] text-gray-400 font-mono tracking-widest">{activeReceipt.receiptNumber}</div>
                </div>
              </div>

              {/* Footer pass */}
              <div className="text-center text-[10px] text-gray-400 border-t border-gray-100 pt-4 leading-relaxed font-light">
                This pass certifies that the driver/worker has paid all outstanding HSE citations. Port security gates are authorized to permit normal yard entry.
              </div>
            </div>

            {/* Footer buttons no-print */}
            <div className="sticky bottom-0 z-10 p-4 bg-gray-50 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-2 no-print">
              <button
                onClick={() => setActiveReceipt(null)}
                className="px-4 py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 font-semibold text-xs rounded-xl cursor-pointer inline-flex justify-center items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Payments
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl cursor-pointer inline-flex justify-center items-center gap-2 shadow-sm transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print Paper Receipt
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
