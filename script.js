// ============================================================
//  UNIT DATA
//  Each unit's value = how many "base units" it equals.
//  e.g. 1 Kilometer = 1000 Meters, so Kilometer factor = 1000.
//  Temperature is handled separately with explicit formulas.
// ============================================================

const units = {
  Length: {
    Millimeter:  0.001,
    Centimeter:  0.01,
    Meter:       1,
    Kilometer:   1000,
    Inch:        0.0254,
    Foot:        0.3048,
    Yard:        0.9144,
    Mile:        1609.344,
  },

  Weight: {
    Milligram:   0.000001,
    Gram:        0.001,
    Kilogram:    1,
    "Metric Ton": 1000,
    Pound:       0.453592,
    Ounce:       0.0283495,
  },

  Temperature: {
    Celsius:    "special",
    Fahrenheit: "special",
    Kelvin:     "special",
  },

  Area: {
    "Sq. Millimeter": 0.000001,
    "Sq. Centimeter": 0.0001,
    "Sq. Meter":      1,
    "Sq. Kilometer":  1_000_000,
    "Sq. Inch":       0.00064516,
    "Sq. Foot":       0.092903,
    Acre:             4046.86,
    Hectare:          10_000,
  },

  Volume: {
    Milliliter:     0.001,
    Liter:          1,
    "Cubic Meter":  1000,
    "Gallon (US)":  3.78541,
    Quart:          0.946353,
    Pint:           0.473176,
    "Fluid Ounce":  0.0295735,
  },

  Time: {
    Millisecond:    0.001,
    Second:         1,
    Minute:         60,
    Hour:           3600,
    Day:            86_400,
    Week:           604_800,
    "Month (≈30d)": 2_592_000,
    "Year (≈365d)": 31_536_000,
  },
};


// ============================================================
//  DOM REFERENCES
// ============================================================

const categoryEl  = document.getElementById("category");
const inputEl     = document.getElementById("inputValue");
const fromUnitEl  = document.getElementById("fromUnit");
const toUnitEl    = document.getElementById("toUnit");
const swapBtn     = document.getElementById("swapBtn");
const resultValue = document.getElementById("resultValue");
const errorMsg    = document.getElementById("errorMsg");


// ============================================================
//  POPULATE UNIT DROPDOWNS
// ============================================================

function populateUnits(category) {
  const unitNames = Object.keys(units[category]);

  // Clear existing options
  fromUnitEl.innerHTML = "";
  toUnitEl.innerHTML   = "";

  unitNames.forEach((name) => {
    fromUnitEl.appendChild(new Option(name, name));
    toUnitEl.appendChild(new Option(name, name));
  });

  // Default: pick a different "to" unit than "from" (second item)
  if (unitNames.length > 1) {
    toUnitEl.selectedIndex = 1;
  }
}


// ============================================================
//  TEMPERATURE CONVERSION (special-case formulas)
// ============================================================

function convertTemperature(value, from, to) {
  if (from === to) return value;

  // First convert → Celsius as an intermediate
  let celsius;
  switch (from) {
    case "Celsius":    celsius = value;              break;
    case "Fahrenheit": celsius = (value - 32) * 5/9; break;
    case "Kelvin":     celsius = value - 273.15;     break;
  }

  // Then convert Celsius → target
  switch (to) {
    case "Celsius":    return celsius;
    case "Fahrenheit": return celsius * 9/5 + 32;
    case "Kelvin":     return celsius + 273.15;
  }
}


// ============================================================
//  VALIDATE INPUT
//  Returns an error string, or null if the input is valid.
// ============================================================

function validateInput(raw) {
  if (raw.trim() === "") {
    return "Please enter a numeric value.";
  }
  const num = Number(raw);
  if (isNaN(num)) {
    return "Invalid input — please enter a valid number.";
  }
  return null; // valid
}


// ============================================================
//  FORMAT RESULT
//  Strips unnecessary trailing zeros from a float.
// ============================================================

function formatResult(num) {
  if (!isFinite(num)) return "—";

  // Use up to 10 significant figures, then strip trailing zeros
  const str = parseFloat(num.toPrecision(10)).toString();
  return str;
}


// ============================================================
//  CONVERT & DISPLAY
// ============================================================

function convert() {
  const raw      = inputEl.value;
  const category = categoryEl.value;
  const from     = fromUnitEl.value;
  const to       = toUnitEl.value;

  // --- Validate ---
  const error = validateInput(raw);
  if (error) {
    showError(error);
    resultValue.textContent = "—";
    return;
  }

  clearError();

  const value = parseFloat(raw);
  let result;

  // --- Perform conversion ---
  if (category === "Temperature") {
    result = convertTemperature(value, from, to);
  } else {
    const fromFactor = units[category][from];
    const toFactor   = units[category][to];
    result = (value * fromFactor) / toFactor;
  }

  // --- Display result ---
  resultValue.textContent = `${formatResult(result)} ${to}`;
}


// ============================================================
//  SWAP UNITS
// ============================================================

function swapUnits() {
  const temp         = fromUnitEl.value;
  fromUnitEl.value   = toUnitEl.value;
  toUnitEl.value     = temp;
  convert();
}


// ============================================================
//  ERROR HELPERS
// ============================================================

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add("visible");
  inputEl.classList.add("invalid");
}

function clearError() {
  errorMsg.textContent = "";
  errorMsg.classList.remove("visible");
  inputEl.classList.remove("invalid");
}


// ============================================================
//  EVENT LISTENERS
// ============================================================

categoryEl.addEventListener("change", () => {
  populateUnits(categoryEl.value);
  convert();
});

inputEl.addEventListener("input", convert);

fromUnitEl.addEventListener("change", convert);
toUnitEl.addEventListener("change", convert);

swapBtn.addEventListener("click", swapUnits);


// ============================================================
//  INITIALISE ON PAGE LOAD
// ============================================================

populateUnits(categoryEl.value);   // fill dropdowns for default category
// Don't auto-convert until user enters a value
