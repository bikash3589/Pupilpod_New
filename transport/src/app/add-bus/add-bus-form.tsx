"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  readBuses,
  toBusInput,
  writeBuses,
  type Bus,
  type BusInput,
} from "../manage-buses/bus-data";
import styles from "./add-bus.module.css";

type TextField = Exclude<keyof BusInput, "capacity" | "image">;

type FormField =
  | {
      key: TextField;
      label: string;
      type?: "text" | "date" | "tel";
      required?: boolean;
    }
  | { key: "capacity"; label: string }
  | { key: "image"; label: string };

const fields: FormField[] = [
  { key: "vehicleNumber", label: "Vehicle Number", required: true },
  { key: "name", label: "Name", required: true },
  { key: "model", label: "Model" },
  { key: "type", label: "Type" },
  { key: "capacity", label: "Capacity" },
  { key: "registrationDate", label: "Reg. Date", type: "date" },
  { key: "insuranceExpiry", label: "Insurance Expiry", type: "date" },
  { key: "fcExpiryDate", label: "FC Expiry Date", type: "date" },
  { key: "driverName", label: "Driver Name" },
  { key: "driverMobile", label: "Driver Mobile", type: "tel" },
  { key: "transportCoordinatorName", label: "Transport Coordinator Name" },
  { key: "transportCoordinatorMobile", label: "Transport Coordinator Mobile", type: "tel" },
  { key: "image", label: "Upload Bus Image" },
];

const emptyBus: BusInput = {
  vehicleNumber: "",
  name: "",
  model: "",
  type: "",
  capacity: 0,
  registrationDate: "",
  insuranceExpiry: "",
  fcExpiryDate: "",
  driverName: "",
  driverMobile: "",
  transportCoordinatorName: "",
  transportCoordinatorMobile: "",
  image: "",
};

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Unable to read the selected bus image."));
    };
    reader.onerror = () => reject(new Error("Unable to read the selected bus image."));
    reader.readAsDataURL(file);
  });
}

export default function AddBusForm({ busId }: { busId?: number }) {
  const router = useRouter();
  const [bus, setBus] = useState(emptyBus);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(busId !== undefined);

  useEffect(() => {
    if (busId === undefined) return;

    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const existing = readBuses().find((item) => item.id === busId);
        if (!existing) {
          setError("The requested bus could not be found.");
        } else {
          setBus(toBusInput(existing));
        }
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Unable to load bus details.",
        );
      } finally {
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [busId]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && !file.type.startsWith("image/")) {
      setError("Choose a valid image file.");
      event.target.value = "";
      setImageFile(null);
      return;
    }
    if (file && file.size > 1024 * 1024) {
      setError("The bus image must be 1 MB or smaller.");
      event.target.value = "";
      setImageFile(null);
      return;
    }
    setError("");
    setImageFile(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const buses = readBuses();
      const vehicleNumber = bus.vehicleNumber.trim();
      if (
        buses.some(
          (item) =>
            item.id !== busId &&
            item.vehicleNumber.toLocaleLowerCase() === vehicleNumber.toLocaleLowerCase(),
        )
      ) {
        throw new Error("A bus with this vehicle number already exists.");
      }

      const image = imageFile ? await readImage(imageFile) : bus.image;
      if (busId === undefined) {
        const id = Math.max(0, ...buses.map((item) => item.id)) + 1;
        const newBus: Bus = {
          ...bus,
          id,
          vehicleNumber,
          name: bus.name.trim(),
          image,
        };
        writeBuses([...buses, newBus]);
      } else {
        const existing = buses.find((item) => item.id === busId);
        if (!existing) throw new Error("The requested bus could not be found.");
        writeBuses(
          buses.map((item) =>
            item.id === busId
              ? { ...bus, id: busId, vehicleNumber, name: bus.name.trim(), image }
              : item,
          ),
        );
      }

      router.push("/");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save bus details in this browser.",
      );
      setSaving(false);
    }
  }

  return (
    <main className={styles.panel}>
      <h2>{busId === undefined ? "Add Bus Details" : "Edit Bus Details"}</h2>
      {loading ? (
        <p>Loading bus details...</p>
      ) : (
      <form className={styles.form} onSubmit={submit}>
        {fields.map((field) => {
          if (field.key === "capacity") {
            return (
              <label className={styles.field} key={field.key}>
                <span>{field.label}</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={bus.capacity}
                  onChange={(event) => setBus({ ...bus, capacity: Number(event.target.value) })}
                />
              </label>
            );
          }
          if (field.key === "image") {
            return (
              <label className={styles.field} key={field.key}>
                <span>{busId === undefined ? field.label : "Edit Bus Image"}</span>
                <input type="file" accept="image/*" onChange={chooseImage} />
              </label>
            );
          }
          const { key, label, type = "text", required } = field;
          return (
            <label className={styles.field} key={key}>
              <span>
                {label}
                {required && " *"}
              </span>
              <input
                type={type}
                required={required}
                value={bus[key]}
                onChange={(event) => setBus({ ...bus, [key]: event.target.value })}
              />
            </label>
          );
        })}

        <div className={styles.formFooter}>
          <p className={styles.requiredNote}>* denotes a required field</p>
          {error && <p className={styles.errorMessage} role="alert">{error}</p>}
          <div className={styles.buttons}>
            <Link className={styles.cancelButton} href="/">
              Cancel
            </Link>
            <button className={styles.submitButton} type="submit" disabled={saving || Boolean(error)}>
              {saving ? "Saving..." : "Submit"}
            </button>
          </div>
        </div>
      </form>
      )}
    </main>
  );
}
