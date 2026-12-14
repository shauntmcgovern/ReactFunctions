const https = require("https");

const repositoryName =
  "shauntmcgovern/GATTEYENTERPRiSESXATTEYECOMPLEXXENTERPRiSESSHAUNiNTELLECTUALSPROPERTYSHEROiNSiGNiASHASBANGSGAMEiNCC";
const githubRaw = "https://raw.githubusercontent.com";
const maxResponseBytes = 5 * 1024 * 1024;

const emojiHeavenBlockEnd = "{x}'{G{S}DT}:}";

function getEmojiHeavenBlock(source, blockNumber) {
  const blockStartMarker = `{:{G{S}DT}'{x}'(${blockNumber})`;
  const blockStart = source.indexOf(blockStartMarker);
  const blockEnd = source.indexOf(
    emojiHeavenBlockEnd,
    blockStart + blockStartMarker.length
  );
  if (blockStart < 0 || blockEnd < 0) {
    throw new Error(
      `GitHub EmojiHeaven.js did not include the requested block ${blockNumber} markers.`
    );
  }
  return source.slice(blockStart, blockEnd + emojiHeavenBlockEnd.length);
}

function getEmojiHeavenBlocks(source) {
  const blockStartPattern = /\{:\{G\{S\}DT\}'\{x\}'\((\d+)\)/g;
  const blockStarts = Array.from(source.matchAll(blockStartPattern));
  if (blockStarts.length === 0) {
    throw new Error("GitHub EmojiHeaven.js did not include any block markers.");
  }

  return blockStarts.map((match) => {
    const blockStart = match.index;
    const blockEnd = source.indexOf(
      emojiHeavenBlockEnd,
      blockStart + match[0].length
    );
    if (blockEnd < 0) {
      throw new Error(
        `GitHub EmojiHeaven.js block ${match[1]} did not include an end marker.`
      );
    }
    return {
      number: Number(match[1]),
      block: source.slice(blockStart, blockEnd + emojiHeavenBlockEnd.length),
    };
  });
}

function getRandomEmojiHeavenBlock(source, random = Math.random) {
  const blocks = getEmojiHeavenBlocks(source);
  return blocks[Math.floor(random() * blocks.length)];
}

function requestHttps(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      { headers: { "User-Agent": "ReactFunctions", ...headers } },
      (response) => {
        let body = "";
        let responseBytes = 0;
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          responseBytes += Buffer.byteLength(chunk);
          if (responseBytes > maxResponseBytes) {
            request.destroy(new Error("A GitHub file response exceeded the 5 MB limit."));
            return;
          }
          body += chunk;
        });
        response.on("end", () => {
          resolve({ statusCode: response.statusCode || 502, body });
        });
      }
    );

    request.setTimeout(15000, () => {
      request.destroy(new Error("GitHub file request timed out."));
    });
    request.on("error", reject);
  });
}

async function fetchRepositoryExample(filePath, includeEmojiHeavenBlocks = false) {
  const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
  const rawUrl = `${githubRaw}/${repositoryName}/HEAD/${encodedPath}`;
  const response = await requestHttps(rawUrl);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error(`GitHub file download failed (${response.statusCode}).`);
  }
  const source = response.body;

  const previewLength = 1200;
  const fileResult = {
    path: filePath,
    html_url: `https://github.com/${repositoryName}/blob/HEAD/${encodedPath}`,
    size: Buffer.byteLength(source),
    lineCount: source.split(/\r?\n/).length,
    preview: source.slice(0, previewLength),
    previewTruncated: source.length > previewLength,
  };
  if (includeEmojiHeavenBlocks) {
    const randomTriggerBlock = getRandomEmojiHeavenBlock(source);
    fileResult.stateTriggerBlock = getEmojiHeavenBlock(source, 20);
    fileResult.presidentTriggerBlock = getEmojiHeavenBlock(source, 19);
    fileResult.randomTriggerBlock = randomTriggerBlock.block;
    fileResult.randomTriggerBlockNumber = randomTriggerBlock.number;
  }

  return {
    file: fileResult,
  };
}

function decodeXmlText(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|#39);/gi, (entity, code) => {
    if (code[0] !== "#") {
      return {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: '"',
        apos: "'",
        "#39": "'",
      }[code.toLowerCase()];
    }
    const radix = code[1].toLowerCase() === "x" ? 16 : 10;
    return String.fromCodePoint(parseInt(code.slice(radix === 16 ? 2 : 1), radix));
  });
}

function getXmlText(xml, tagName) {
  const match = xml.match(
    new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, "i")
  );
  return match ? decodeXmlText(match[1].trim()) : "";
}

async function fetchLatestFileCommit(filePath) {
  const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
  const feedResponse = await requestHttps(
    `https://github.com/${repositoryName}/commits/HEAD/${encodedPath}.atom`,
    { Accept: "application/atom+xml" }
  );
  if (feedResponse.statusCode < 200 || feedResponse.statusCode >= 300) {
    throw new Error(`GitHub commit feed request failed (${feedResponse.statusCode}).`);
  }

  const entry = feedResponse.body.match(/<entry>([\s\S]*?)<\/entry>/i)?.[1];
  const shaMatch = entry && getXmlText(entry, "id").match(/Grit::Commit\/([a-f0-9]{40})/i);
  const message = entry && getXmlText(entry, "title");
  const author = entry && getXmlText(entry, "name");
  const date = entry && getXmlText(entry, "updated");
  if (!shaMatch || !message || !date) {
    throw new Error("GitHub commit feed did not include a latest commit for the requested file.");
  }

  const sha = shaMatch[1];
  const patchResponse = await requestHttps(
    `https://github.com/${repositoryName}/commit/${sha}.patch`,
    { Accept: "text/plain" }
  );
  if (patchResponse.statusCode < 200 || patchResponse.statusCode >= 300) {
    throw new Error(`GitHub commit patch request failed (${patchResponse.statusCode}).`);
  }

  const patchStart = patchResponse.body.indexOf("\n@@ ");
  if (patchStart < 0) {
    throw new Error("GitHub did not return a text patch for the latest commit.");
  }
  const patch = patchResponse.body.slice(patchStart + 1).trimEnd();
  const changeCounts = patch.split(/\r?\n/).reduce(
    (counts, line) => {
      if (line.startsWith("+") && !line.startsWith("+++")) counts.additions += 1;
      if (line.startsWith("-") && !line.startsWith("---")) counts.deletions += 1;
      return counts;
    },
    { additions: 0, deletions: 0 }
  );

  return {
    sha,
    html_url: `https://github.com/${repositoryName}/commit/${sha}`,
    message,
    author: author || "Unknown author",
    date,
    change: {
      ...changeCounts,
      patch,
    },
  };
}

module.exports = function setupProxy(app) {
  app.get("/api/github/emoji-heaven-example", async (req, res) => {
    try {
      res.json(
        await fetchRepositoryExample("TONEFacce/EmojiHeaven.js", true)
      );
    } catch (error) {
      res.status(502).json({ message: error.message });
    }
  });

  app.get("/api/github/nineteen-namespace-example", async (req, res) => {
    try {
      const filePath =
        "TONEFacce/{M{X}}{CG'CG'CG'CG'CG'CG'CG}ccurrent'''NameSpace[][][][19{9'99}--19'99]partN{i}neteenNameSpaceNineteen.txt";
      const [file, latestCommit] = await Promise.all([
        fetchRepositoryExample(filePath),
        fetchLatestFileCommit(filePath),
      ]);
      res.json({
        ...file,
        latestCommit,
      });
    } catch (error) {
      res.status(502).json({ message: error.message });
    }
  });
};

module.exports.getRandomEmojiHeavenBlock = getRandomEmojiHeavenBlock;
