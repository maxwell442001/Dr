// ... داخل وظيفة التصدير
const handleExportCSV = (invoices: any[]) => {
  const headers = "ID,Date,Type,Amount,Paid,Method\n";
  const rows = invoices.map(i => 
    `${i.id},${i.date},${i.type},${i.amount},${i.paid},${i.paymentMethod || 'N/A'}`
  ).join("\n");
  // ... بقية الكود
};

// ... داخل الجدول
<TableCell>{inv.paymentMethod === 'cash' ? 'كاش' : 'تحويل'}</TableCell>