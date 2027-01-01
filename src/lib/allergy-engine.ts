import { Language, MenuItem } from "@/types/database";

export interface AllergyWarning {
  allergenCode: string;
  allergenName: string;
  severity: "low" | "medium" | "high";
  message: string;
}

export interface RecommendationResult {
  warnings: AllergyWarning[];
  drinkRecommendations: string[];
  hasHighRiskAllergy: boolean;
}

export function evaluateMenuItemForCustomer(
  item: MenuItem,
  customerAllergies: string[],
  dietaryRestrictions: string[],
  lang: Language
): RecommendationResult {
  const warnings: AllergyWarning[] = [];
  const drinkRecommendations: string[] = [];

  const normalizedAllergies = customerAllergies.map((a) => a.toLowerCase());
  const normalizedRestrictions = dietaryRestrictions.map((d) => d.toLowerCase());

  // Check explicit food allergens
  for (const allergen of item.allergens || []) {
    const code = allergen.code.toLowerCase();
    if (normalizedAllergies.includes(code) || normalizedRestrictions.includes(code)) {
      const name = lang === "so" ? allergen.name_so : allergen.name_en;
      warnings.push({
        allergenCode: allergen.code,
        allergenName: name,
        severity: allergen.severity_level,
        message:
          lang === "so"
            ? `Digniin: Cuntadani waxay ka kooban tahay ${name}.`
            : `Warning: This dish contains ${name}.`,
      });
    }
  }

  // Check ingredient-level flags (peanut, dairy, gluten)
  for (const ing of item.ingredients || []) {
    const ingName = lang === "so" ? ing.name_so : ing.name_en;
    if (ing.is_peanut && normalizedAllergies.includes("peanuts")) {
      if (!warnings.some((w) => w.allergenCode === "peanuts")) {
        warnings.push({
          allergenCode: "peanuts",
          allergenName: lang === "so" ? "Lawska" : "Peanuts",
          severity: "high",
          message:
            lang === "so"
              ? `Digniin: Waxaa ku jira ${ingName} (Lawska).`
              : `Warning: Contains ${ingName} (Peanut-based).`,
        });
      }
    }
    if (ing.is_dairy && (normalizedAllergies.includes("dairy") || normalizedRestrictions.includes("dairy-free"))) {
      if (!warnings.some((w) => w.allergenCode === "dairy")) {
        warnings.push({
          allergenCode: "dairy",
          allergenName: lang === "so" ? "Caano" : "Dairy",
          severity: "high",
          message:
            lang === "so"
              ? `Digniin: Waxaa ku jira ${ingName} (Caano).`
              : `Warning: Contains ${ingName} (Dairy).`,
        });
      }
    }
    if (ing.is_gluten && (normalizedAllergies.includes("gluten") || normalizedRestrictions.includes("gluten-free"))) {
      if (!warnings.some((w) => w.allergenCode === "gluten")) {
        warnings.push({
          allergenCode: "gluten",
          allergenName: lang === "so" ? "Gluten" : "Gluten",
          severity: "medium",
          message:
            lang === "so"
              ? `Digniin: Waxaa ku jira ${ingName} (Gluten).`
              : `Warning: Contains ${ingName} (Gluten).`,
        });
      }
    }
  }

  // Rule-based drink recommendations
  if (item.is_spicy) {
    drinkRecommendations.push(
      lang === "so"
        ? "Waxaa lagula talinayaa Mango Lassi qabow ama Liin Dhanaan si uu u dejiyo basbaaska."
        : "Recommended: Cooling Mango Lassi or Fresh Mint Lemonade to balance the spice."
    );
  }

  if (item.is_dry_or_chewy) {
    drinkRecommendations.push(
      lang === "so"
        ? "Waxaa lagula talinayaa Cabitaan Tamarind ama Shaah Soomaali si uu u fududeeyo cunista."
        : "Recommended: Fresh Tamarind Juice or Somali Spiced Tea to pair with this dish."
    );
  }

  return {
    warnings,
    drinkRecommendations,
    hasHighRiskAllergy: warnings.some((w) => w.severity === "high"),
  };
}
