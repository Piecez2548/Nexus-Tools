import CloudNumber from "./CloudNumber";
import DocumentBook from "./DocumentBook";
import { suggestNumber, storeDocument, type DocumentKind } from "../services/documentBook";
import type { Invoice } from "../services/invoice";
import { useMemo, useState, useRef, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLanguageStore } from "@/shared/languageStore";
import { invoiceTotals, type InvoiceItem } from "../services/calculations";
import { createInvoicePdf } from "../services/invoicePdf";
import { downloadFile, markWorkSaved } from "@/shared/download";
import { useToolRunner } from "../hooks/useToolRunner";
import ResultPanel from "./ResultPanel";
import { readDraft, saveLocal, removeLocal } from "../services/localData";
import { prepareLogo } from "../services/logo";

function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** A home page shortcut opens the form on receipts with `?type=receipt`. */
function initialKind(): DocumentKind {
  return new URLSearchParams(location.search).get("type") === "receipt" ? "receipt" : "invoice";
}

export default function InvoiceTool() {
  const { language } = useLanguageStore();
  const t = (en: string, th: string) => (language === "th" ? th : en);
  const runner = useToolRunner();
  const logoController = useRef<AbortController | null>(null);
  useEffect(() => () => logoController.current?.abort(), []);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [kind, setKind] = useState<DocumentKind>(initialKind), [sourceNumber, setSourceNumber] = useState("");
  const [paidConfirmed, setPaidConfirmed] = useState(false), [promptPayPhone, setPromptPayPhone] = useState(""), [promptPayConfirmed, setPromptPayConfirmed] = useState(false);
  const [details, setDetails] = useState({ title: "", payment: "", notes: "", approver: "", recipient: "" });
  const [watermark, setWatermark] = useState("");
  const [cloudBusy, setCloudBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [logo, setLogo] = useState(""),
    [draftMessage, setDraftMessage] = useState("");

  // The date is required; start from today (local time) so preview works at once.
  const [date, setDate] = useState(localToday);
  const [seller, setSeller] = useState(""),
    [customer, setCustomer] = useState(""),
    [number, setNumber] = useState(() => suggestNumber(initialKind(), date));
  const [currency, setCurrency] = useState("THB"),
    [tax, setTax] = useState("0");
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: "", quantity: "1", price: "0" },
  ]);
  const totals = useMemo(() => {
    try {
      return invoiceTotals(items, tax);
    } catch {
      return null;
    }
  }, [items, tax]);
  const updateItem = (index: number, key: keyof InvoiceItem, value: string) => {
    setItems(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
    runner.reset();
  };
  const current: Invoice = { logo, watermark, ...details, seller, customer, number, date, currency, tax, items, language, kind, sourceNumber, paidConfirmed, promptPayPhone, promptPayConfirmed };
  const loadDocument = (v: Invoice) => {
    setSeller(v.seller); setCustomer(v.customer); setNumber(v.number); setDate(v.date); setCurrency(v.currency); setTax(v.tax); setItems(v.items.map(i=>({...i})));
    setLogo(v.logo ?? ""); setWatermark(v.watermark ?? ""); setKind(v.kind ?? "invoice"); setSourceNumber(v.sourceNumber ?? ""); setPaidConfirmed(false); setPromptPayPhone(v.promptPayPhone ?? ""); setPromptPayConfirmed(false);
    setDetails({title:v.title??"",payment:v.payment??"",notes:v.notes??"",approver:v.approver??"",recipient:v.recipient??""}); runner.reset();
  };
  return (
    <>
      <form
        onChange={runner.reset}
        onSubmit={(event) => {
          event.preventDefault();
          void runner.run(async (signal) => {
            const previewOnly = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "preview";
            setPreviewOnly(previewOnly);
            const result = await createInvoicePdf(current, signal);
            if (!signal.aborted && !previewOnly) {
              await storeDocument(current);
              downloadFile(result.filename, result.blob, "application/pdf");
            }
            return result;
          });
        }}
      >
        <fieldset disabled={runner.busy || logoBusy || cloudBusy} className="tool-fields">
          <DocumentBook invoice={current} onLoad={loadDocument} />
          <label className="field">{t("Document type", "ประเภทเอกสาร")}<select value={kind} onChange={e=>{const next=e.target.value as DocumentKind; setSourceNumber(""); setKind(next); setNumber(suggestNumber(next,date)); setPaidConfirmed(false);}}><option value="quotation">{t("Quotation","ใบเสนอราคา")}</option><option value="invoice">{t("Invoice","ใบแจ้งหนี้")}</option><option value="receipt">{t("Receipt","ใบเสร็จรับเงิน")}</option></select></label>
          <button type="button" className="button secondary" onClick={()=>{setNumber(suggestNumber(kind,date));runner.reset();}}>{t("Use next document number","ใช้เลขเอกสารถัดไป")}</button>
          <CloudNumber kind={kind} date={date} onNumber={setNumber} onBusy={setCloudBusy} th={language === "th"} />
          {sourceNumber && <p>{t("Based on", "อ้างอิง")}: {sourceNumber}</p>}
          {kind === "receipt" && <label><input type="checkbox" checked={paidConfirmed} onChange={e=>setPaidConfirmed(e.target.checked)} /> {t("I verified that payment has been received. This is a manual record, not bank verification.","ฉันตรวจสอบว่าได้รับเงินแล้ว เป็นการบันทึกด้วยตนเอง ไม่ใช่การยืนยันจากธนาคาร")}</label>}

          <div className="settings-history">
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                const ok = saveLocal("invoice-draft", {
                  kind, sourceNumber, paidConfirmed, promptPayPhone, promptPayConfirmed,
                  seller,
                  customer,
                  number,
                  date,
                  currency,
                  tax,
                  items,
                  language,
                  logo,
              watermark,
              ...details,
                });
                if (ok) markWorkSaved();
                setDraftMessage(
                  ok
                    ? t(
                        "Draft saved on this device.",
                        "บันทึกแบบร่างบนอุปกรณ์แล้ว",
                      )
                    : t("Storage unavailable.", "พื้นที่จัดเก็บไม่พร้อม"),
                );
              }}
            >
              {t("Save draft", "บันทึกแบบร่าง")}
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                const v = readDraft();
                if (!v) {
                  setDraftMessage(
                    t("No valid saved draft.", "ไม่มีแบบร่างที่ใช้ได้"),
                  );
                  return;
                }
                loadDocument(v);
                setSeller(v.seller);
                setCustomer(v.customer);
                setNumber(v.number);
                setDate(v.date);
                setCurrency(v.currency);
                setTax(v.tax);
                setItems(v.items);
                setLogo(v.logo ?? "");
                setWatermark(v.watermark ?? "");
                setDetails({ title: v.title ?? "", payment: v.payment ?? "", notes: v.notes ?? "", approver: v.approver ?? "", recipient: v.recipient ?? "" });
                runner.reset();
                setDraftMessage(t("Draft restored.", "เรียกคืนแบบร่างแล้ว"));
              }}
            >
              {t("Load draft / reuse items", "โหลดแบบร่าง / ใช้รายการเดิม")}
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setDraftMessage(
                  removeLocal("invoice-draft")
                    ? t("Saved draft deleted.", "ลบแบบร่างที่บันทึกแล้ว")
                    : t("Storage unavailable.", "พื้นที่จัดเก็บไม่พร้อม"),
                );
              }}
            >
              {t("Delete saved draft", "ลบแบบร่างที่บันทึก")}
            </button>
          </div>
          <p role="status">{draftMessage}</p>
          <label className="field">
            {t("Business logo (optional)", "โลโก้ธุรกิจ (ไม่บังคับ)")}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                logoController.current?.abort();
                const current = new AbortController();
                logoController.current = current;
                setLogoBusy(true);
                try {
                  const url = await prepareLogo(file, current.signal);
                  if (current.signal.aborted) return;
                  setLogo(url);
                  runner.reset();
                } catch {
                  if (current.signal.aborted) return;
                  setDraftMessage(
                    t(
                      "Cannot load logo. Use a smaller valid image.",
                      "อ่านโลโก้ไม่ได้ ลองภาพที่มีขนาดเล็กลง",
                    ),
                  );
                } finally {
                  if (!current.signal.aborted) setLogoBusy(false);
                }
              }}
            />
          </label>
          {logo && (
            <div>
              <img
                src={logo}
                alt={t("Invoice logo", "โลโก้ใบแจ้งหนี้")}
                style={{ maxWidth: 180, maxHeight: 100 }}
              />
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setLogo("");
                  runner.reset();
                }}
              >
                {t("Remove logo", "ลบโลโก้")}
              </button>
            </div>
          )}
          <div className="field-row">
            <label className="field">
              {t("Seller / business", "ผู้ขาย / ธุรกิจ")}
              <textarea
                required
                maxLength={2000}
                rows={3}
                value={seller}
                onChange={(event) => setSeller(event.target.value)}
              />
            </label>
            <label className="field">
              {t("Customer", "ลูกค้า")}
              <textarea
                required
                maxLength={2000}
                rows={3}
                value={customer}
                onChange={(event) => setCustomer(event.target.value)}
              />
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              {t("Invoice number", "เลขที่เอกสาร")}
              <input
                required
                maxLength={100}
                value={number}
                onChange={(event) => setNumber(event.target.value)}
              />
            </label>
            <label className="field">
              {t("Date", "วันที่")}
              <input
                required
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
          </div>
          <div className="invoice-items">
            {items.map((item, index) => (
              <div className="invoice-item" key={index}>
                <label className="field">
                  {t("Description", "รายการ")} {index + 1}
                  <input
                    required
                    maxLength={500}
                    value={item.description}
                    onChange={(event) =>
                      updateItem(index, "description", event.target.value)
                    }
                  />
                </label>
                <label className="field">
                  {t("Qty", "จำนวน")}
                  <input
                    required
                    type="number"
                    min={1}
                    max={100000}
                    step={1}
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(index, "quantity", event.target.value)
                    }
                  />
                </label>
                <label className="field">
                  {t("Unit price", "ราคาต่อหน่วย")}
                  <input
                    required
                    type="number"
                    min={0}
                    max={10000000}
                    step={0.01}
                    value={item.price}
                    onChange={(event) =>
                      updateItem(index, "price", event.target.value)
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={items.length === 1}
                  className="icon-button"
                  aria-label={`${t("Remove item", "ลบรายการ")} ${index + 1}`}
                  onClick={() => {
                    setItems(items.filter((_, i) => i !== index));
                    runner.reset();
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="button secondary"
            disabled={items.length >= 30}
            onClick={() => {
              setItems([
                ...items,
                { description: "", quantity: "1", price: "0" },
              ]);
              runner.reset();
            }}
          >
            <Plus size={16} />
            {t("Add item", "เพิ่มรายการ")}
          </button>
          <div className="field-row">
            <label className="field">
              {t("Currency", "สกุลเงิน")}
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
              >
                <option>THB</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
            </label>
            <label className="field">
              {t("Tax (%)", "ภาษี (%)")}
              <input
                required
                type="number"
                min={0}
                max={100}
                step={0.01}
                value={tax}
                onChange={(event) => setTax(event.target.value)}
              />
            </label>
          </div>
          <p className="field-hint">{t("Seller/customer fields accept multiple lines: name, tax ID, phone and address. Signature lines are left blank for actual signing.", "ช่องผู้ขาย/ลูกค้าใส่ได้หลายบรรทัด เช่น ชื่อ เลขผู้เสียภาษี โทรศัพท์ และที่อยู่ ช่องลายเซ็นใน PDF เว้นไว้สำหรับลงนามจริง")}</p>
          {([ ["title", "Project / package", "ชื่อโครงการ / แพ็กเกจ"], ["payment", "Payment details", "ช่องทางการชำระเงิน"], ["notes", "Notes", "หมายเหตุ"], ["approver", "Approver name", "ชื่อผู้อนุมัติ"], ["recipient", "Recipient name", "ชื่อผู้รับใบแจ้งหนี้"] ] as const).map(([key, en, thLabel]) => <label className="field" key={key}>{t(en, thLabel)}<textarea rows={key === "payment" || key === "notes" ? 3 : 1} maxLength={1000} value={details[key]} onChange={(e) => setDetails({ ...details, [key]: e.target.value })} /></label>)}
          <label className="field">
            {t("Invoice watermark (optional)", "ลายน้ำใบแจ้งหนี้ (ไม่บังคับ)")}
            <input maxLength={100} value={watermark} placeholder={t("COPY / For this customer only", "สำเนา / ใช้สำหรับลูกค้ารายนี้เท่านั้น")} onChange={(event) => setWatermark(event.target.value)} />
          </label>
          <p className="field-hint">{t("A faint diagonal watermark appears on every PDF page. Leave empty to omit. It identifies the document but does not encrypt it or prevent editing.", "ลายน้ำพาดเฉียงจาง 18% ทุกหน้า PDF เว้นว่างเพื่อไม่ใส่ลายน้ำ ช่วยระบุการใช้งานเอกสาร แต่ไม่ใช่การเข้ารหัสหรือป้องกันการแก้ไข")}</p>
          <label className="field">{t("PromptPay phone (optional, THB only)","เบอร์พร้อมเพย์ (ไม่บังคับ เฉพาะ THB)")}<input inputMode="tel" maxLength={20} value={promptPayPhone} onChange={e=>{setPromptPayPhone(e.target.value);setPromptPayConfirmed(false);}} /></label>
          {promptPayPhone && <label><input type="checkbox" checked={promptPayConfirmed} onChange={e=>setPromptPayConfirmed(e.target.checked)} /> {t("I verified this registered PromptPay number. The payer must check the recipient name and amount in their banking app.","ฉันตรวจสอบเบอร์ที่ลงทะเบียนพร้อมเพย์แล้ว ผู้จ่ายต้องตรวจชื่อผู้รับและยอดในแอปธนาคารก่อนโอน")}</label>}
          <div className="invoice-total" aria-live="polite">
            <span>{t("Total including tax", "รวมสุทธิหลังภาษี")}</span>
            <strong>
              {totals
                ? new Intl.NumberFormat(language, {
                    style: "currency",
                    currency,
                  }).format(totals.total / 100)
                : "—"}
            </strong>
          </div>
          <p className="field-hint">
            {t(
              "Preview before downloading, or create and download an A4 PDF directly. Created documents are saved in local history. Text is rendered as high-resolution images to preserve Thai appearance. This is not a certified tax invoice; document data is stored when you create a document or save a draft. It remains on this device until you delete it.",
              "พรีวิวก่อนดาวน์โหลด หรือสร้าง PDF ขนาด A4 โดยตรง เอกสารที่สร้างจะเก็บในประวัติบนเครื่อง ข้อความเป็นภาพความละเอียดสูงเพื่อรักษารูปแบบภาษาไทย เอกสารนี้ไม่ใช่ใบกำกับภาษีที่ได้รับการรับรอง ข้อมูลจะบันทึกบนอุปกรณ์เฉพาะเมื่อกดบันทึกแบบร่าง และคงอยู่จนกว่าจะลบ",
            )}
          </p>
          <button className="button secondary" type="submit" value="preview">{t("Preview document", "พรีวิวก่อนดาวน์โหลด")}</button>
          <button className="button" type="submit" value="download">
            {kind === "invoice" ? t("Create invoice", "สร้างใบแจ้งหนี้") : kind === "quotation" ? t("Create quotation", "สร้างใบเสนอราคา") : t("Create receipt", "สร้างใบเสร็จ")}
          </button>
        </fieldset>
      </form>
      <ResultPanel runner={runner} hideDownload={previewOnly} />
    </>
  );
}
