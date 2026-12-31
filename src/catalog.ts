import {
  Blocks,
  Files,
  Scissors,
  ImageDown,
  Image,
  ArrowLeftRight,
  Calculator,
  BriefcaseBusiness,
  TextCursorInput,
  QrCode,
  ReceiptText,
  ScanText,
  Banknote,
  CalendarDays,
  Percent,
  FileImage,
  ScanQrCode,
  BadgePercent,
  IdCard,
  Smartphone,
  FileDown,
  Landmark,
  FileImage as PhotoFile,
  HandCoins,
  CalendarRange,
  Languages,
  KeyRound,
} from "lucide-react";
import type { Language } from "@/shared/languageStore";

export type Copy = { en: string; th: string };
export const copy = (en: string, th: string): Copy => ({ en, th });
export const categories = [
  {
    id: "all",
    name: copy("All tools", "ทั้งหมด"),
    icon: Blocks,
    color: "lime",
  },
  {
    id: "pdf",
    name: copy("PDF Tools", "เครื่องมือ PDF"),
    icon: Files,
    color: "coral",
  },
  {
    id: "image",
    name: copy("Image Tools", "เครื่องมือรูปภาพ"),
    icon: Image,
    color: "blue",
  },
  {
    id: "convert",
    name: copy("Converters", "แปลงข้อมูล"),
    icon: ArrowLeftRight,
    color: "amber",
  },
  {
    id: "calculate",
    name: copy("Calculators", "คำนวณ"),
    icon: Calculator,
    color: "green",
  },
  {
    id: "professional",
    name: copy("Professional", "งานธุรกิจ"),
    icon: BriefcaseBusiness,
    color: "purple",
  },
  {
    id: "text",
    name: copy("Text Tools", "เครื่องมือข้อความ"),
    icon: TextCursorInput,
    color: "rose",
  },
] as const;
export type CategoryId = (typeof categories)[number]["id"];
export const toolCatalog = [
  {
    id: "merge-pdf",
    category: "pdf",
    icon: Files,
    name: copy("Merge PDF", "รวมไฟล์ PDF"),
    description: copy(
      "Bring multiple PDFs together in one document.",
      "รวมเอกสาร PDF หลายไฟล์เป็นไฟล์เดียว",
    ),
  },
  {
    id: "split-pdf",
    category: "pdf",
    icon: Scissors,
    name: copy("Split PDF", "แยกหน้า PDF"),
    description: copy(
      "Extract exactly the pages you need.",
      "เลือกและแยกเฉพาะหน้าที่ต้องการ",
    ),
  },
  {
    id: "compress-image",
    category: "image",
    icon: ImageDown,
    name: copy("Image Compressor", "ย่อขนาดรูปภาพ"),
    description: copy(
      "Smaller images, with quality in your control.",
      "ลดขนาดไฟล์ พร้อมปรับคุณภาพด้วยตัวเอง",
    ),
  },
  {
    id: "convert-image",
    category: "image",
    icon: Image,
    name: copy("Image Converter", "แปลงไฟล์รูปภาพ"),
    description: copy(
      "Switch between PNG, JPEG and WebP.",
      "แปลงไฟล์ระหว่าง PNG, JPEG และ WebP",
    ),
  },
  {
    id: "qr-code",
    category: "convert",
    icon: QrCode,
    name: copy("QR Code Generator", "สร้าง QR Code"),
    description: copy(
      "Turn a link or text into a shareable code.",
      "เปลี่ยนลิงก์หรือข้อความเป็น QR Code",
    ),
  },
  {
    id: "unit-converter",
    category: "calculate",
    icon: ArrowLeftRight,
    name: copy("Unit Converter", "แปลงหน่วย"),
    description: copy(
      "Length, weight and temperature, simplified.",
      "แปลงหน่วยความยาว น้ำหนัก และอุณหภูมิ",
    ),
  },
  {
    id: "invoice",
    category: "professional",
    icon: ReceiptText,
    name: copy("Invoice Generator", "สร้างใบแจ้งหนี้"),
    description: copy(
      "Create quotations, invoices and receipts with PDF preview and local history.",
      "ใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จ พร้อมพรีวิว PDF และประวัติ",
    ),
  },
  {
    id: "word-counter",
    category: "text",
    icon: ScanText,
    name: copy("Word Counter", "นับคำและตัวอักษร"),
    description: copy(
      "A little clarity for everything you write.",
      "นับคำ ตัวอักษร และย่อหน้าของข้อความ",
    ),
  },
  {
    id: "pdf-studio",
    category: "pdf",
    icon: Files,
    name: copy("PDF Page Manager", "จัดการหน้า PDF"),
    description: copy(
      "Preview, reorder, rotate, delete and watermark pages.",
      "ดูตัวอย่าง จัดเรียง หมุน ลบหน้า และใส่ลายน้ำ",
    ),
  },
  {
    id: "pdf-text",
    category: "pdf",
    icon: TextCursorInput,
    name: copy("PDF Text Replacement", "แทนที่ข้อความ PDF"),
    description: copy(
      "Replace a region with text; edited pages become images.",
      "แทนที่บริเวณข้อความ โดยแปลงหน้าที่แก้เป็นภาพ",
    ),
  },
  {
    id: "images-pdf",
    category: "pdf",
    icon: Image,
    name: copy("Images to PDF", "รูปภาพเป็น PDF"),
    description: copy(
      "Combine photos into ordered A4 pages.",
      "รวมรูปภาพเป็น PDF ขนาด A4 ตามลำดับ",
    ),
  },
  {
    id: "image-studio",
    category: "image",
    icon: Image,
    name: copy("Image Crop & Watermark", "ครอปภาพและใส่ลายน้ำ"),
    description: copy(
      "Crop, resize and add a text watermark.",
      "ครอป ปรับขนาด และใส่ลายน้ำข้อความ",
    ),
  },
  {
    id: "batch-images",
    category: "image",
    icon: ImageDown,
    name: copy("Batch Images & ZIP", "จัดการรูปเป็นชุดและ ZIP"),
    description: copy(
      "Convert and resize multiple images into one ZIP.",
      "แปลงและปรับขนาดหลายรูปพร้อมดาวน์โหลด ZIP",
    ),
  },
  {
    id: "remove-background",
    category: "image",
    icon: Scissors,
    name: copy("Solid Background Remover", "ลบพื้นหลังสีเรียบ"),
    description: copy(
      "Remove edge-connected background color to transparent PNG.",
      "ลบสีพื้นหลังที่ติดขอบภาพเป็น PNG โปร่งใส",
    ),
  },
  {
    id: "ocr",
    category: "professional",
    icon: ScanText,
    name: copy("OCR \u2014 Thai & English", "OCR อ่านไทยและอังกฤษ"),
    description: copy(
      "Extract text from images or scanned PDFs on your device.",
      "อ่านข้อความจากรูปหรือ PDF สแกนบนอุปกรณ์ของคุณ",
    ),
  },
  {
    id: "text-studio",
    category: "text",
    icon: TextCursorInput,
    name: copy("Text Utilities", "จัดการข้อความ"),
    description: copy(
      "Change case, clean spaces, remove duplicates and compare.",
      "เปลี่ยนตัวพิมพ์ ล้างช่องว่าง ลบซ้ำ และเปรียบเทียบ",
    ),
  },
  {
    id: "developer-tools",
    category: "convert",
    icon: Blocks,
    name: copy("Developer Utilities", "เครื่องมือนักพัฒนา"),
    description: copy(
      "JSON formatting, URL and UTF-8 Base64 encoding.",
      "จัดรูปแบบ JSON และเข้ารหัส URL / Base64 UTF-8",
    ),
  },
  {
    id: "baht-text",
    category: "convert",
    icon: Banknote,
    name: copy("Baht Text", "บาทเป็นตัวอักษร"),
    description: copy(
      "Write an amount in Thai words for cheques and invoices.",
      "เขียนจำนวนเงินเป็นตัวอักษรไทย สำหรับเช็คและใบแจ้งหนี้",
    ),
  },
  {
    id: "buddhist-year",
    category: "convert",
    icon: CalendarDays,
    name: copy("B.E. / C.E. Converter", "แปลงปี พ.ศ. / ค.ศ."),
    description: copy(
      "Convert Buddhist and Christian years and write dates in Thai.",
      "แปลงปี พ.ศ. และ ค.ศ. พร้อมเขียนวันที่แบบไทย",
    ),
  },
  {
    id: "withholding-tax",
    category: "calculate",
    icon: Percent,
    name: copy("Withholding Tax", "ภาษีหัก ณ ที่จ่าย"),
    description: copy(
      "Work out the tax to withhold, VAT and the amount to pay.",
      "คำนวณภาษีที่ต้องหัก VAT และยอดที่ต้องโอนจ่าย",
    ),
  },
  {
    id: "pdf-to-images",
    category: "pdf",
    icon: FileImage,
    name: copy("PDF to Images", "PDF เป็นรูปภาพ"),
    description: copy(
      "Save PDF pages as PNG or JPEG images.",
      "บันทึกหน้า PDF เป็นรูป PNG หรือ JPEG",
    ),
  },
  {
    id: "qr-reader",
    category: "convert",
    icon: ScanQrCode,
    name: copy("QR Code Reader", "อ่าน QR Code จากรูป"),
    description: copy(
      "Read the text or link inside a QR code image.",
      "อ่านข้อความหรือลิงก์จากรูป QR Code",
    ),
  },
  {
    id: "vat-calculator",
    category: "calculate",
    icon: BadgePercent,
    name: copy("VAT 7% Calculator", "คำนวณ VAT 7%"),
    description: copy(
      "Add VAT to a price, or take it out of a VAT-inclusive price.",
      "บวก VAT เข้ากับราคา หรือแยก VAT ออกจากราคารวม",
    ),
  },
  {
    id: "thai-id",
    category: "professional",
    icon: IdCard,
    name: copy("Thai ID Number Check", "ตรวจเลขบัตรประชาชน"),
    description: copy(
      "Check the format and check digit of a 13-digit Thai ID number.",
      "ตรวจรูปแบบและเลขตรวจสอบของเลขบัตรประชาชน 13 หลัก",
    ),
  },
  {
    id: "promptpay-qr",
    category: "convert",
    icon: Smartphone,
    name: copy("PromptPay QR", "สร้าง QR พร้อมเพย์"),
    description: copy(
      "Make a PromptPay QR for a mobile number and an amount.",
      "สร้าง QR พร้อมเพย์จากเบอร์มือถือและจำนวนเงิน",
    ),
  },
  {
    id: "pdf-compress",
    category: "pdf",
    icon: FileDown,
    name: copy("PDF Compressor", "บีบอัด PDF"),
    description: copy(
      "Shrink scanned or image-heavy PDFs by rebuilding pages as images.",
      "ลดขนาด PDF สแกนหรือไฟล์ที่เป็นภาพ โดยรวมหน้าใหม่เป็นภาพ",
    ),
  },
  {
    id: "income-tax",
    category: "calculate",
    icon: Landmark,
    name: copy("Income Tax Calculator", "คำนวณภาษีเงินได้บุคคลธรรมดา"),
    description: copy(
      "Work out personal income tax from net income using the progressive rates.",
      "คำนวณภาษีจากเงินได้สุทธิตามอัตราก้าวหน้า",
    ),
  },
  {
    id: "heic-to-jpg",
    category: "image",
    icon: PhotoFile,
    name: copy("HEIC to JPG", "แปลง HEIC เป็น JPG"),
    description: copy(
      "Turn iPhone HEIC photos into JPG files that open anywhere.",
      "แปลงภาพ HEIC จาก iPhone เป็น JPG ที่เปิดได้ทุกที่",
    ),
  },
  {
    id: "loan-calculator",
    category: "calculate",
    icon: HandCoins,
    name: copy("Loan Instalment Calculator", "คำนวณค่างวดผ่อนชำระ"),
    description: copy(
      "Monthly payment for home and car loans, and the real rate behind a flat rate.",
      "ค่างวดผ่อนบ้านและรถ พร้อมดูอัตราดอกเบี้ยที่แท้จริงของ Flat rate",
    ),
  },
  {
    id: "date-calculator",
    category: "calculate",
    icon: CalendarRange,
    name: copy("Age & Date Difference", "คำนวณอายุและระยะห่างวันที่"),
    description: copy(
      "Years, months and days between two dates, with the next birthday.",
      "นับปี เดือน วัน ระหว่างสองวันที่ พร้อมวันเกิดครั้งถัดไป",
    ),
  },
  {
    id: "thai-digits",
    category: "text",
    icon: Languages,
    name: copy("Thai / Arabic Digits", "แปลงเลขไทย ↔ เลขอารบิก"),
    description: copy(
      "Switch ๑๒๓ and 123 in any text, for official documents.",
      "สลับ ๑๒๓ กับ 123 ในข้อความ สำหรับเอกสารราชการ",
    ),
  },
  {
    id: "password-generator",
    category: "text",
    icon: KeyRound,
    name: copy("Password Generator", "สร้างรหัสผ่านแบบสุ่ม"),
    description: copy(
      "Strong random passwords made in your browser.",
      "รหัสผ่านสุ่มที่แข็งแรง สร้างในเบราว์เซอร์ของคุณ",
    ),
  },
] as const;
export type Tool = (typeof toolCatalog)[number];
export type ToolId = Tool["id"];
/** Shortcuts shown first on the home page: the everyday money and paperwork jobs in Thailand. */
export const popularTools: { id: ToolId; name: Copy; hint: Copy; search?: string }[] = [
  { id: "promptpay-qr", name: copy("PromptPay QR", "QR พร้อมเพย์"), hint: copy("Get paid with a fixed amount", "รับเงินตามยอดที่กำหนด") },
  { id: "invoice", search: "?type=receipt", name: copy("Receipt", "ออกใบเสร็จ"), hint: copy("A4 PDF with Thai text", "ไฟล์ PDF ขนาด A4") },
  { id: "income-tax", name: copy("Income tax", "ภาษีเงินได้บุคคลธรรมดา"), hint: copy("Progressive rates on net income", "คิดตามขั้นบันไดจากเงินได้สุทธิ") },
  { id: "withholding-tax", name: copy("Withholding tax", "ภาษีหัก ณ ที่จ่าย"), hint: copy("Tax withheld and amount to pay", "ยอดหักและยอดโอนจ่าย") },
  { id: "vat-calculator", name: copy("VAT 7%", "คำนวณ VAT 7%"), hint: copy("Add VAT or take it out", "บวกหรือแยก VAT") },
  { id: "baht-text", name: copy("Baht text", "บาทเป็นตัวอักษร"), hint: copy("Amounts in Thai words", "สำหรับเช็คและเอกสาร") },
];
// `/ocr/` is the runtime asset folder, so the OCR tool needs a different address.
const slugOverrides: Partial<Record<ToolId, string>> = { ocr: "ocr-thai-english" };
export const toolPath = (id: ToolId) => `/${slugOverrides[id] ?? id}`;
export const toolFromPath = (pathname: string): Tool | null => {
  const path = pathname.replace(/\/+$/, "");
  return toolCatalog.find((tool) => toolPath(tool.id) === path) ?? null;
};
export function filterTools(
  query: string,
  category: CategoryId,
  favorites: string[],
  favoritesOnly: boolean,
  sort: string,
  language: Language,
) {
  const term = query.trim().toLocaleLowerCase();
  const tools = toolCatalog.filter(
    (tool) =>
      (category === "all" || tool.category === category) &&
      (!favoritesOnly || favorites.includes(tool.id)) &&
      `${tool.name.en} ${tool.name.th} ${tool.description.en} ${tool.description.th} ${tool.category}`
        .toLocaleLowerCase()
        .includes(term),
  );
  return sort === "az"
    ? [...tools].sort((a, b) =>
        a.name[language].localeCompare(b.name[language], language),
      )
    : tools;
}
