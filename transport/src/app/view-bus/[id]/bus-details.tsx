"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { readBuses, type Bus } from "../../manage-buses/bus-data";
import styles from "./bus-details.module.css";

const detailColumns: { key: keyof Bus; label: string }[] = [
  { key: "registrationDate", label: "REG.DATE" },
  { key: "insuranceExpiry", label: "INSURANCE EXPIRY" },
  { key: "fcExpiryDate", label: "F.C EXPIRY DATE" },
  { key: "driverName", label: "DRIVER NAME" },
  { key: "driverMobile", label: "DRIVER MOBILE" },
  { key: "transportCoordinatorName", label: "TRANSPORT COORDINATOR NAME" },
  { key: "transportCoordinatorMobile", label: "TRANSPORT COORDINATOR MOBILE" },
  { key: "image", label: "PHOTO" },
];

export default function BusDetails({ busId }: { busId: number }) {
  const router = useRouter();
  const [bus, setBus] = useState<Bus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const selectedBus = readBuses().find((item) => item.id === busId);
        if (selectedBus) setBus(selectedBus);
        else setError("Bus details could not be found.");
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

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") router.push("/");
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [router]);

  return (
    <main className={styles.page}>
      <div className={styles.topBar}>
        <Link href="/" aria-label="Close bus details">
          close
        </Link>
        <span>or Esc Key</span>
      </div>
      <section className={styles.content} aria-labelledby="bus-details-title">
        <h1 id="bus-details-title">
          {loading
            ? "Bus Details"
            : bus
              ? `Details of '${bus.vehicleNumber}'`
              : "Bus Details"}
        </h1>
        {error ? (
          <p className={styles.message} role="alert">
            {error}
          </p>
        ) : (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  {detailColumns.map((column) => (
                    <th scope="col" key={column.key}>
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {detailColumns.map((column) => (
                    <td key={column.key}>
                      {column.key === "image" && bus?.image ? (
                        <Image
                          className={styles.photo}
                          src={bus.image}
                          alt={`${bus.vehicleNumber} bus`}
                          width={90}
                          height={54}
                          unoptimized
                        />
                      ) : (
                        bus?.[column.key] || ""
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
