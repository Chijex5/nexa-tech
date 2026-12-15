"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { updatePurchaseItem } from "@/lib/api";
import MoneyInput from "@/app/components/MoneyInput";
import type { PurchaseItemOut } from "@/types";

/**
 * One phone on a purchase, with a small "Edit" control to correct its IMEI,
 * device, colour or price without re-entering the whole purchase.
 */
export default function PurchaseItemEditor({
  purchaseId,
  index,
  item,
  children,
  price,
}: {
  purchaseId: string;
  index: number;
  item: PurchaseItemOut;
  children: ReactNode;
  price: ReactNode;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [description, setDescription] = useState(item.description);
  const [serial, setSerial] = useState(item.serial);
  const [colour, setColour] = useState(item.colour);
  const [costPrice, setCostPrice] = useState(item.cost_price);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sold = Boolean(item.sold);
  const key = `${index}`;

  const open = () => {
    setDescription(item.description);
    setSerial(item.serial);
    setColour(item.colour);
    setCostPrice(item.cost_price);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    if (!description.trim()) return setError("Enter the phone / device.");
    if (!(costPrice > 0)) return setError("Enter the price paid.");
    setBusy(true);
    setError("");
    try {
      await updatePurchaseItem(purchaseId, index, {
        description: description.trim(),
        serial: serial.trim(),
        colour: colour.trim(),
        cost_price: costPrice,
      });
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the changes.");
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <div className="p-item">
        <div className="p-item-main">{children}</div>
        <div className="p-item-side">
          {price}
          <button type="button" className="p-item-edit" onClick={open} aria-label={`Edit ${item.description}`}>
            Edit
          </button>
        </div>
        <style>{styles}</style>
      </div>
    );
  }

  return (
    <div className="p-item p-item--editing">
      <div className="p-edit-grid">
        <div>
          <label className="field-label" htmlFor={`edit_desc_${key}`}>Phone / Device</label>
          <input
            id={`edit_desc_${key}`}
            className="field-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={busy}
            autoFocus
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`edit_serial_${key}`}>IMEI / Serial</label>
          <input
            id={`edit_serial_${key}`}
            className="field-input mono"
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            disabled={busy || sold}
            autoComplete="off"
          />
          {sold && <span className="cell-sub">Already linked to a sale, so the IMEI is locked.</span>}
        </div>
        <div>
          <label className="field-label" htmlFor={`edit_colour_${key}`}>Colour</label>
          <input
            id={`edit_colour_${key}`}
            className="field-input"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            disabled={busy}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`edit_price_${key}`}>Price Paid (₦)</label>
          <MoneyInput
            id={`edit_price_${key}`}
            className="field-input mono"
            value={costPrice}
            onChange={setCostPrice}
          />
        </div>
      </div>
      {error && <span className="field-error">{error}</span>}
      <div className="p-edit-actions">
        <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} disabled={busy}>
          Cancel
        </button>
      </div>
      <style>{styles}</style>
    </div>
  );
}

const styles = `
  .p-item-side { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
  .p-item-edit {
    background: none; border: 1px solid var(--navy-border); border-radius: var(--radius-sm);
    color: var(--accent); font-family: inherit; font-size: 12px; font-weight: 600;
    padding: 4px 10px; min-height: 30px; cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .p-item-edit:hover { background: var(--accent-dim); border-color: var(--accent); }
  .p-item--editing { flex-direction: column; gap: 10px; }
  .p-edit-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
  .p-edit-grid > div { display: flex; flex-direction: column; gap: 4px; }
  .p-edit-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  @media (max-width: 520px) {
    .p-item-side { flex-direction: row; align-items: center; justify-content: space-between; }
    .p-edit-actions .btn { flex: 1; }
  }
`;
