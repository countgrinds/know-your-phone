
export function getIPRatingDescription(
  ipRating: string | null | undefined
): string {
  if (!ipRating) {
    return "Not water resistant";
  }

  const rating = ipRating.trim().toUpperCase().replace(/\s+/g, "");

  // Accept IP ratings with a first digit or X,
  // followed by a water-resistance digit and optional K.
  const match = rating.match(/^IP[0-6X]([1-9])K?$/);

  if (!match) {
    return "Not water resistant";
  }

  const waterDigit = Number(match[1]);

  if (waterDigit >= 1 && waterDigit <= 6) {
    return "Rain and Splash resistant";
  }

  if (waterDigit === 7 || waterDigit === 9) {
    return "Water resistant up to 30min";
  }

  if (waterDigit === 8) {
    return "Water resistant for more than 30min";
  }

  return "Not water resistant";
}




export function getPerformanceGrade(
  cpuName: string | null | undefined
): string {
  if (!cpuName) {
    return "Not Available";
  }

  const processor = cpuName.toLowerCase();

  // Qualcomm Snapdragon 8 series
  if (/snapdragon\s*8(?:\s|$)/i.test(processor)) {
    return "Flagships and High Ends";
  }

  // MediaTek Dimensity 9000 series
  if (/dimensity\s*9\d{3}/i.test(processor)) {
    return "Flagships and High Ends";
  }

  // Apple Bionic chips
  if (
    /apple\s*a\d+\s*bionic/i.test(processor) ||
    /\ba\d+\s*bionic\b/i.test(processor)
  ) {
    return "Flagships and High Ends";
  }

  // Qualcomm Snapdragon 7 series
  if (/snapdragon\s*7(?:\s|$)/i.test(processor)) {
    return "Midrange";
  }

  // MediaTek Dimensity 8000 and 7000 series
  if (/dimensity\s*(?:8\d{3}|7\d{3})/i.test(processor)) {
    return "Midrange";
  }

  // Google Tensor chips
  if (
    /google\s*tensor(?:\s*g\d+)?/i.test(processor) ||
    /\btensor\s*g\d+\b/i.test(processor)
  ) {
    return "Midrange";
  }

  // Samsung Exynos processors (supports suffixes like 2400s)
  const exynosMatch = processor.match(
    /\bexynos\s*(\d+)[a-z]*\b/i
  );

  if (exynosMatch) {
    const model = parseInt(exynosMatch[1], 10);

    // 2000 multiples = Flagship
    if (model % 2000 === 0) {
      return "Flagships and High Ends";
    }

    // 1000 multiples = Midrange
    if (model % 1000 === 0) {
      return "Midrange";
    }

    return "Budget";
  }

  return "Budget";
}


export function getDisplayGrade(
  displayType: string | null | undefined,
  ppi: number | string | null | undefined
): string {
  if (!displayType || ppi === null || ppi === undefined || ppi === "") {
    return "Not Available";
  }

  const hasOLED = displayType.toLowerCase().includes("oled");
  const displayPPI = Number(ppi);

  if (Number.isNaN(displayPPI)) {
    return "Not Available";
  }

  if (hasOLED && displayPPI >= 310) {
    return "Best";
  }

  if (hasOLED && displayPPI <= 310) {
    return "Good";
  }

  if (!hasOLED && displayPPI >= 310) {
    return "Good";
  }

  return "Average";
}


export function getBatteryGrade(
  manufacturerType: string | null | undefined,
  batteryCapacity: number | string | null | undefined
): string {
  if (
    !manufacturerType ||
    batteryCapacity === null ||
    batteryCapacity === undefined ||
    batteryCapacity === ""
  ) {
    return "Not Available";
  }

  const capacity = Number(batteryCapacity);

  if (Number.isNaN(capacity)) {
    return "Not Available";
  }

  if (manufacturerType.toLowerCase() === "apple") {
    if (capacity > 4100) return "Good";
    if (capacity >= 3500) return "Decent";
    return "Average";
  }

  if (capacity >= 7000) return "Best";
  if (capacity > 6000) return "Good";
  if (capacity >= 5000) return "Decent";
  return "Average";
}

export function getSelfieCameraGrade(
  autofocus: string | null | undefined
): string {
  return autofocus?.trim().toLowerCase() === "yes"
    ? "Good"
    : "Average";
}

export function getLargerSensorSize(
  sensor1: string | null | undefined,
  sensor2: string | null | undefined
): string {
  if (!sensor1) return sensor2 || "Not Available";
  if (!sensor2) return sensor1;

  const getDenominator = (value: string) => {
    const match = value.match(/1\s*\/\s*(\d+(?:\.\d+)?)/);
    return match ? Number(match[1]) : null;
  };

  const denominator1 = getDenominator(sensor1);
  const denominator2 = getDenominator(sensor2);

  if (denominator1 === null || denominator2 === null) {
    return sensor1;
  }

  return denominator1 <= denominator2 ? sensor1 : sensor2;
}



export function getCameraSetupGrade(
  main: string | null | undefined,
  ultrawide: string | null | undefined,
  telephoto: string | null | undefined,
  telephoto2: string | null | undefined
): string {

  // Treat N/A and empty values as unavailable
  const isAvailable = (value: string | null | undefined) => {
    if (!value || !value.trim()) return false;

    const normalized = value.trim().toLowerCase();

    return !["n/a", "na", "not available", "-", "null"].includes(normalized);
  };

  const hasMain = isAvailable(main);
  const hasUltrawide = isAvailable(ultrawide);

  const telephotoCount = [
    telephoto,
    telephoto2,
  ].filter(isAvailable).length;

  if (!hasMain) return "Not Available";

  if (hasUltrawide && telephotoCount >= 1) {
    return "Possibly Best camera setup";
  }

  if (!hasUltrawide && telephotoCount >= 1) {
    return "Better camera setup";
  }

  if (hasUltrawide) {
    return "Good camera setup";
  }

  return "This phone has single camera";
}


function getSensorDenominator(sensorSize: string): number | null {
  const match = sensorSize.match(/1\s*\/\s*(\d+(?:\.\d+)?)/);

  return match ? Number(match[1]) : null;
}

export function getMainCameraGrade(
  sensorSize: string | null | undefined
): string {
  if (!sensorSize?.trim()) return "N/A";

  const denominator = getSensorDenominator(sensorSize);

  if (denominator === null) return "N/A";

  if (denominator <= 1.35) return "Best";
  if (denominator <= 1.59) return "Good";
  if (denominator <= 2) return "Decent";

  return "Average";
}

export function getSecondaryCameraGrade(
  sensorSize: string | null | undefined
): string {
  if (!sensorSize?.trim()) return "N/A";

  const denominator = getSensorDenominator(sensorSize);

  if (denominator === null) return "N/A";

  if (denominator <= 1.59) return "Best";
  if (denominator <= 2) return "Good";
  if (denominator <= 2.9) return "Decent";

  return "Average";
}

