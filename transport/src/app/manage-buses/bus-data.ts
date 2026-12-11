export type Bus = {
  id: number;
  vehicleNumber: string;
  name: string;
  model: string;
  type: string;
  capacity: number;
  registrationDate: string;
  insuranceExpiry: string;
  fcExpiryDate: string;
  driverName: string;
  driverMobile: string;
  transportCoordinatorName: string;
  transportCoordinatorMobile: string;
  image: string;
};

export type BusInput = Omit<Bus, "id">;

export const BUS_STORAGE_KEY = "transport-buses";

export const initialBuses: Bus[] = [
  {
    id: 1,
    vehicleNumber: "BUS No 1",
    name: "BUS No 1",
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
  },
];

type BusStoreSnapshot = { buses: Bus[]; error: string };
const serverSnapshot: BusStoreSnapshot = { buses: initialBuses, error: "" };
let clientSnapshot: BusStoreSnapshot | null = null;
const busStoreListeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readBuses(): Bus[] {
  const stored = window.localStorage.getItem(BUS_STORAGE_KEY);
  if (stored === null) return initialBuses;

  let data: unknown;
  try {
    data = JSON.parse(stored);
  } catch {
    throw new Error("Saved bus data is invalid. Clear the browser's saved bus data to continue.");
  }
  if (!Array.isArray(data)) {
    throw new Error("Saved bus data is invalid. Expected a list of buses.");
  }

  return data.map((item, index) => {
    if (
      !isRecord(item) ||
      typeof item.id !== "number" ||
      !Number.isSafeInteger(item.id) ||
      typeof item.vehicleNumber !== "string" ||
      typeof item.name !== "string" ||
      typeof item.model !== "string" ||
      typeof item.type !== "string" ||
      typeof item.capacity !== "number" ||
      !Number.isFinite(item.capacity) ||
      item.capacity < 0
    ) {
      throw new Error(`Saved bus data contains an invalid entry at row ${index + 1}.`);
    }

    const optionalTextFields = [
      "registrationDate",
      "insuranceExpiry",
      "fcExpiryDate",
      "driverName",
      "driverMobile",
      "transportCoordinatorName",
      "transportCoordinatorMobile",
      "image",
    ] as const;
    for (const field of optionalTextFields) {
      if (item[field] !== undefined && typeof item[field] !== "string") {
        throw new Error(`Saved bus data has an invalid ${field} at row ${index + 1}.`);
      }
    }
    const textField = (field: (typeof optionalTextFields)[number]) => {
      const value = item[field];
      return typeof value === "string" ? value : "";
    };

    return {
      id: item.id,
      vehicleNumber: item.vehicleNumber,
      name: item.name,
      model: item.model,
      type: item.type,
      capacity: item.capacity,
      registrationDate: textField("registrationDate"),
      insuranceExpiry: textField("insuranceExpiry"),
      fcExpiryDate: textField("fcExpiryDate"),
      driverName: textField("driverName"),
      driverMobile: textField("driverMobile"),
      transportCoordinatorName: textField("transportCoordinatorName"),
      transportCoordinatorMobile: textField("transportCoordinatorMobile"),
      image: textField("image"),
    };
  });
}

export function toBusInput(bus: Bus): BusInput {
  return {
    vehicleNumber: bus.vehicleNumber,
    name: bus.name,
    model: bus.model,
    type: bus.type,
    capacity: bus.capacity,
    registrationDate: bus.registrationDate,
    insuranceExpiry: bus.insuranceExpiry,
    fcExpiryDate: bus.fcExpiryDate,
    driverName: bus.driverName,
    driverMobile: bus.driverMobile,
    transportCoordinatorName: bus.transportCoordinatorName,
    transportCoordinatorMobile: bus.transportCoordinatorMobile,
    image: bus.image,
  };
}

export function writeBuses(buses: Bus[]): void {
  window.localStorage.setItem(BUS_STORAGE_KEY, JSON.stringify(buses));
  clientSnapshot = { buses, error: "" };
  busStoreListeners.forEach((listener) => listener());
}

function refreshBusSnapshot(): void {
  try {
    clientSnapshot = { buses: readBuses(), error: "" };
  } catch (error) {
    clientSnapshot = {
      buses: [],
      error: error instanceof Error ? error.message : "Unable to load saved bus details.",
    };
  }
  busStoreListeners.forEach((listener) => listener());
}

export function subscribeToBuses(listener: () => void): () => void {
  busStoreListeners.add(listener);
  window.addEventListener("storage", handleStorageChange);
  return () => {
    busStoreListeners.delete(listener);
    if (busStoreListeners.size === 0) {
      window.removeEventListener("storage", handleStorageChange);
    }
  };
}

function handleStorageChange(event: StorageEvent): void {
  if (event.key === BUS_STORAGE_KEY || event.key === null) refreshBusSnapshot();
}

export function getBusSnapshot(): BusStoreSnapshot {
  if (clientSnapshot === null) refreshBusSnapshot();
  return clientSnapshot ?? serverSnapshot;
}

export function getServerBusSnapshot(): BusStoreSnapshot {
  return serverSnapshot;
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (quoted) throw new Error("The CSV file contains an unclosed quoted value.");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function parseBusCsv(text: string): BusInput[] {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) {
    throw new Error("The CSV file needs a header row and at least one bus.");
  }

  const headers = rows[0].map((header) => header.toLowerCase().replace(/[^a-z]/g, ""));
  const indexes = {
    vehicleNumber: headers.indexOf("vehiclenumber"),
    name: headers.indexOf("name"),
    model: headers.indexOf("model"),
    type: headers.indexOf("type"),
    capacity: headers.indexOf("capacity"),
    registrationDate: headers.findIndex((header) => header === "regdate" || header === "registrationdate"),
    insuranceExpiry: headers.indexOf("insuranceexpiry"),
    fcExpiryDate: headers.indexOf("fcexpirydate"),
    driverName: headers.indexOf("drivername"),
    driverMobile: headers.indexOf("drivermobile"),
    transportCoordinatorName: headers.indexOf("transportcoordinatorname"),
    transportCoordinatorMobile: headers.indexOf("transportcoordinatormobile"),
  };
  if (indexes.vehicleNumber === -1 || indexes.name === -1) {
    throw new Error("CSV headers must include Vehicle Number and Name.");
  }

  return rows.slice(1).map((row, rowIndex) => {
    const getValue = (index: number) => (index === -1 ? "" : row[index]?.trim() ?? "");
    const vehicleNumber = getValue(indexes.vehicleNumber);
    const name = getValue(indexes.name);
    const capacityText = getValue(indexes.capacity);
    const capacity = capacityText === "" ? 0 : Number(capacityText);

    if (!vehicleNumber || !name) {
      throw new Error(`CSV row ${rowIndex + 2} needs a vehicle number and name.`);
    }
    if (!Number.isSafeInteger(capacity) || capacity < 0) {
      throw new Error(`CSV row ${rowIndex + 2} has an invalid capacity.`);
    }

    return {
      vehicleNumber,
      name,
      model: getValue(indexes.model),
      type: getValue(indexes.type),
      capacity,
      registrationDate: getValue(indexes.registrationDate),
      insuranceExpiry: getValue(indexes.insuranceExpiry),
      fcExpiryDate: getValue(indexes.fcExpiryDate),
      driverName: getValue(indexes.driverName),
      driverMobile: getValue(indexes.driverMobile),
      transportCoordinatorName: getValue(indexes.transportCoordinatorName),
      transportCoordinatorMobile: getValue(indexes.transportCoordinatorMobile),
      image: "",
    };
  });
}
