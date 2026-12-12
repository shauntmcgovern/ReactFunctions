import { PRESIDENTS_BY_COUNTRY } from "./presidentsByCountry";

export const getRssSummary = (description = "") =>
  String(description)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const containsPhrase = (text, phrase) => {
  const escapedPhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    `(^|[^\\p{L}\\p{N}])${escapedPhrase}(?=$|[^\\p{L}\\p{N}])`,
    "iu"
  ).test(text);
};

export const findMentionedPresidents = (items) => {
  const leaderTitlePattern =
    /\b(?:President(?:-elect)?|Prime Minister|Chancellor)\s+((?:\p{Lu}[\p{L}'’.-]*)(?:\s+\p{Lu}[\p{L}'’.-]*){0,3})/gu;
  const leadersByCountry = new Map();
  const unknownCountryNames = new Set();

  items.forEach((item) => {
    const text = `${item.title} ${getRssSummary(item.description || "")}`;
    PRESIDENTS_BY_COUNTRY.forEach(({ country, leaders }) => {
      leaders.forEach((leader) => {
        if (!leader.aliases.some((alias) => containsPhrase(text, alias))) {
          return;
        }
        if (!leadersByCountry.has(country)) {
          leadersByCountry.set(country, new Set());
        }
        leadersByCountry.get(country).add(`${leader.title} ${leader.name}`);
      });
    });

    for (const match of text.matchAll(leaderTitlePattern)) {
      if (
        !/^of\b/i.test(match[1]) &&
        !PRESIDENTS_BY_COUNTRY.some(({ leaders }) =>
          leaders.some((leader) =>
            leader.aliases.some((alias) => containsPhrase(match[1], alias))
          )
        )
      ) {
        unknownCountryNames.add(match[1]);
      }
    }
  });

  const results = Array.from(leadersByCountry, ([country, names]) => ({
    country,
    names: Array.from(names),
  }));
  if (unknownCountryNames.size > 0) {
    results.push({
      country: "Country not identified",
      names: Array.from(unknownCountryNames),
    });
  }
  return results;
};
