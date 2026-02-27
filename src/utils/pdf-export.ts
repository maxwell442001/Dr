import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const CLINIC_INFO = {
    name: 'دكتور محمد الحمادي',
    title: 'اخصائي الاصابات والتاهيل',
    degree: 'دكتوراه الاصابات والتاهيل',
    member: 'عضو الاتحاد الدولي للطب الرياضي',
};

export interface PDFFootprint {
    patientName?: string;
    patientId?: string;
    injuryType?: string;
    sessionsCount?: number;
    invoicesCount?: number;
    totalPaid?: number;
    totalPending?: number;
    exportDate?: string;
}

/**
 * Creates a header element for PDF export
 */
const createPDFHeader = (): HTMLElement => {
    const header = document.createElement('div');
    header.id = 'pdf-header';
    header.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 30px 40px;
        background: linear-gradient(135deg, #080C16 0%, #0F1624 100%);
        border-bottom: 2px solid #C8A84B;
        margin-bottom: 20px;
    `;

    const logoImg = document.createElement('img');
    logoImg.src = '/logo.png';
    logoImg.alt = 'Logo';
    logoImg.style.cssText = `
        width: 80px;
        height: 80px;
        object-fit: contain;
        border-radius: 50%;
        background: white;
    `;

    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
        text-align: center;
        color: #EEF2FF;
        font-family: 'Cairo', sans-serif;
    `;

    infoDiv.innerHTML = `
        <div style="font-size: 28px; font-weight: 900; color: #C8A84B; margin-bottom: 8px;">${CLINIC_INFO.name}</div>
        <div style="font-size: 16px; font-weight: 600; margin-bottom: 4px;">${CLINIC_INFO.title}</div>
        <div style="font-size: 14px; font-weight: 500; color: #A78BFA; margin-bottom: 4px;">${CLINIC_INFO.degree}</div>
        <div style="font-size: 12px; font-weight: 400; color: #6B7A99;">${CLINIC_INFO.member}</div>
    `;

    header.appendChild(logoImg);
    header.appendChild(infoDiv);

    return header;
};

/**
 * Creates a summary footer for PDF with patient data
 */
const createPDFFooter = (data?: PDFFootprint): HTMLElement => {
    const footer = document.createElement('div');
    footer.id = 'pdf-footer';
    footer.style.cssText = `
        margin-top: 30px;
        padding: 20px 30px;
        background: linear-gradient(135deg, #0F1624 0%, #080C16 100%);
        border-top: 2px solid #C8A84B;
        border-radius: 12px;
    `;

    const now = new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    let content = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px;">
    `;

    if (data?.patientName) {
        content += `
            <div style="background: rgba(216,210,200,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(216,210,200,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">اسم المصاب</div>
                <div style="font-size: 14px; font-weight: 700; color: #d8d2c8; font-family: 'Cairo', sans-serif;">${data.patientName}</div>
            </div>
        `;
    }

    if (data?.injuryType) {
        content += `
            <div style="background: rgba(248,113,113,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(248,113,113,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">نوع الإصابة</div>
                <div style="font-size: 14px; font-weight: 700; color: #F87171; font-family: 'Cairo', sans-serif;">${data.injuryType}</div>
            </div>
        `;
    }

    if (data?.sessionsCount !== undefined) {
        content += `
            <div style="background: rgba(216,210,200,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(216,210,200,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">عدد الجلسات</div>
                <div style="font-size: 14px; font-weight: 700; color: #d8d2c8; font-family: 'Cairo', sans-serif;">${data.sessionsCount} جلسة</div>
            </div>
        `;
    }

    if (data?.invoicesCount !== undefined) {
        content += `
            <div style="background: rgba(251,191,36,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(251,191,36,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">عدد الفواتير</div>
                <div style="font-size: 14px; font-weight: 700; color: #FBBF24; font-family: 'Cairo', sans-serif;">${data.invoicesCount} فاتورة</div>
            </div>
        `;
    }

    if (data?.totalPaid !== undefined) {
        content += `
            <div style="background: rgba(52,211,153,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(52,211,153,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">إجمالي المدفوع</div>
                <div style="font-size: 14px; font-weight: 700; color: #34D399; font-family: 'Cairo', sans-serif;">${data.totalPaid.toLocaleString()} ج.م</div>
            </div>
        `;
    }

    if (data?.totalPending !== undefined) {
        content += `
            <div style="background: rgba(248,113,113,0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(248,113,113,0.2);">
                <div style="font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; margin-bottom: 4px;">إجمالي المستحق</div>
                <div style="font-size: 14px; font-weight: 700; color: #F87171; font-family: 'Cairo', sans-serif;">${data.totalPending.toLocaleString()} ج.م</div>
            </div>
        `;
    }

    content += `</div>
        <div style="text-align: left; font-size: 11px; color: #6B7A99; font-family: 'Tajawal', sans-serif; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; margin-top: 12px;">
            تم استخراج هذا التقرير بتاريخ: ${now}
        </div>
    `;

    footer.innerHTML = content;
    return footer;
};

/**
 * Exports a DOM element to PDF
 * @param elementId The ID of the element to capture
 * @param fileName The name of the resulting PDF file
 * @param pdfData Optional data to include in the PDF footer (patient info, sessions, invoices, etc.)
 */
export const exportElementToPDF = async (
    elementId: string,
    fileName: string,
    pdfData?: PDFFootprint
) => {
    const element = document.getElementById(elementId);
    if (!element) {
        console.error(`Element with id ${elementId} not found`);
        return;
    }

    try {
        // Hide buttons or elements that shouldn't be in the PDF
        const actionButtons = element.querySelectorAll('button, .no-print');
        actionButtons.forEach((btn: any) => {
            btn.style.visibility = 'hidden';
        });

        // Create and insert header
        const header = createPDFHeader();
        element.insertBefore(header, element.firstChild);

        // Create and insert footer with data summary if provided
        let footer: HTMLElement | null = null;
        if (pdfData) {
            footer = createPDFFooter(pdfData);
            element.appendChild(footer);
        }

        // Force reflow and wait for fonts to load
        element.offsetHeight;
        await document.fonts.ready;

        // Wait a bit more for everything to render
        await new Promise(resolve => setTimeout(resolve, 300));

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#080C16',
            logging: false,
            imageTimeout: 0,
            removeContainer: true,
            windowWidth: element.scrollWidth,
            windowHeight: element.scrollHeight,
            scrollX: 0,
            scrollY: 0,
        });

        // Remove header after capture
        element.removeChild(header);

        // Remove footer after capture
        if (footer) {
            element.removeChild(footer);
        }

        // Restore buttons
        actionButtons.forEach((btn: any) => {
            btn.style.visibility = 'visible';
        });

        const imgData = canvas.toDataURL('image/png');
        
        // Create multi-page PDF if needed
        const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? 'l' : 'p',
            unit: 'px',
            format: 'a4'
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        const scaledWidth = pdfWidth;
        const scaledHeight = pdfWidth / ratio;

        let heightLeft = scaledHeight;
        let position = 0;

        // First page
        pdf.addImage(imgData, 'PNG', 0, position, scaledWidth, scaledHeight);
        heightLeft -= pdfHeight;

        // Add additional pages if needed
        while (heightLeft > 0) {
            position = heightLeft - scaledHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, scaledWidth, scaledHeight);
            heightLeft -= pdfHeight;
        }

        pdf.save(`${fileName}.pdf`);
    } catch (error) {
        console.error('Error generating PDF:', error);
    }
};
