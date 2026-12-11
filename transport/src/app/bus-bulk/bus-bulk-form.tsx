"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  parseBusCsv,
  readBuses,
  writeBuses,
} from "../manage-buses/bus-data";
import styles from "./bus-bulk.module.css";

const template =
  "Vehicle Number,Name,Model,Type,Capacity,Reg. Date,Insurance Expiry,FC Expiry Date,Driver Name,Driver Mobile,Transport Coordinator Name,Transport Coordinator Mobile\r\n";

function downloadTemplate() {
  const file = new Blob([template], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "bus-bulk-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function BusBulkForm() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    setError("");
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!file) {
      setError("Choose a CSV file before submitting.");
      return;
    }

    setSaving(true);
    try {
      const imported = parseBusCsv(await file.text());
      const current = readBuses();
      const existingNumbers = new Set(
        current.map((bus) => bus.vehicleNumber.toLocaleLowerCase()),
      );
      const importedNumbers = new Set<string>();

      for (const bus of imported) {
        const number = bus.vehicleNumber.toLocaleLowerCase();
        if (existingNumbers.has(number) || importedNumbers.has(number)) {
          throw new Error(`Duplicate vehicle number: ${bus.vehicleNumber}.`);
        }
        importedNumbers.add(number);
      }

      let id = Math.max(0, ...current.map((bus) => bus.id));
      writeBuses([...current, ...imported.map((bus) => ({ ...bus, id: ++id }))]);
      setMessage(`${imported.length} bus${imported.length === 1 ? "" : "es"} uploaded.`);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload bus details.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className={styles.panel}>
      <h2>Bus Bulk Details</h2>
      <button
        className={styles.primaryButton}
        type="button"
        onClick={downloadTemplate}
      >
        Download Template
      </button>

      <form className={styles.form} onSubmit={submit}>
        <label className={styles.fileField}>
          <span>Bus Bulk Details(CSV File) *</span>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            required
            onChange={chooseFile}
          />
        </label>
        <p className={styles.requiredNote}>* denotes a required field</p>
        {error && <p className={styles.errorMessage} role="alert">{error}</p>}
        {message && <p className={styles.successMessage} role="status">{message}</p>}
        <div className={styles.submitCell}>
          <button className={styles.primaryButton} type="submit" disabled={saving}>
            {saving ? "Uploading..." : "Submit"}
          </button>
          <Link className={styles.cancelButton} href="/">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
