const blinder = {
  protan: { x: 0.7465, y: 0.2535, m: 1.273463, yi: -0.073894 },
  deutan: { x: 1.4, y: -0.4, m: 0.968437, yi: 0.003331 },
  tritan: { x: 0.1748, y: 0.0, m: 0.062921, yi: 0.292119 },
  achroma: { x: 0.312713, y: 0.329016, m: 0.0, yi: 0.0 },
};

const deficiencies = {
  normal: {
    name: "Normal Vision",
    description: "This is natural color vision without any deficiency.",
  },

  protanomaly: {
    name: "Protanomaly (Red-Weak)",
    description: "Reduced sensitivity to red light.",
    blinder: blinder.protan,
    anomalize: true,
  },

  protanopia: {
    name: "Protanopia (Red-Blind)",
    description: "Red cones are missing; red and green may look similar.",
    blinder: blinder.protan,
  },

  deuteranomaly: {
    name: "Deuteranomaly (Green-Weak)",
    description: "Reduced sensitivity to green; the most common deficiency.",
    blinder: blinder.deutan,
    anomalize: true,
  },

  deuteranopia: {
    name: "Deuteranopia (Green-Blind)",
    description: "Green cones are missing; green-red confusion is common.",
    blinder: blinder.deutan,
  },

  tritanomaly: {
    name: "Tritanomaly (Blue-Weak)",
    description: "Difficulty distinguishing blue and green.",
    blinder: blinder.tritan,
    anomalize: true,
  },

  tritanopia: {
    name: "Tritanopia (Blue-Blind)",
    description: "Blue cones missing; blue and yellow confusion occurs.",
    blinder: blinder.tritan,
  },

  achromatomaly: {
    name: "Achromatomaly (Partial Monochromacy)",
    description: "Limited color vision; everything appears washed out.",
    blinder: blinder.achroma,
    anomalize: true,
    achroma: true,
  },

  achromatopsia: {
    name: "Achromatopsia (Total Monochromacy)",
    description: "Complete inability to see color; grayscale vision only.",
    blinder: blinder.achroma,
    achroma: true,
  },
};

export default deficiencies;
