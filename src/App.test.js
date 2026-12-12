import { findMentionedPresidents } from "./presidentMatcher";

const { getRandomEmojiHeavenBlock } = require("./setupProxy");

describe("findMentionedPresidents", () => {
  it("matches current leaders by name or title and groups them by country", () => {
    const results = findMentionedPresidents([
      { title: "President Trump and Putin meet" },
      { title: "Prime Minister Rama meets Chancellor Merz" },
    ]);

    expect(results).toEqual(
      expect.arrayContaining([
        { country: "United States", names: ["President Donald Trump"] },
        { country: "Russia", names: ["President Vladimir Putin"] },
        { country: "Albania", names: ["Prime Minister Edi Rama"] },
        { country: "Germany", names: ["Chancellor Friedrich Merz"] },
      ])
    );
    expect(results).toHaveLength(4);
  });
});

describe("getRandomEmojiHeavenBlock", () => {
  it("returns a complete numbered block selected at random", () => {
    const blockEnd = "{x}'{G{S}DT}:}";
    const source = [
      `{:{G{S}DT}'{x}'(3) First block ${blockEnd}`,
      `{:{G{S}DT}'{x}'(20) State block ${blockEnd}`,
    ].join("\n");

    expect(getRandomEmojiHeavenBlock(source, () => 0.99)).toEqual({
      number: 20,
      block: `{:{G{S}DT}'{x}'(20) State block ${blockEnd}`,
    });
  });
});
