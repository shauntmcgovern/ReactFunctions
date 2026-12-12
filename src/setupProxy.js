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
      res.json(
        await fetchRepositoryExample(
          "TONEFacce/{M{X}}{CG'CG'CG'CG'CG'CG'CG}ccurrent'''NameSpace[][][][19{9'99}--19'99]partN{i}neteenNameSpaceNineteen.txt"
        )
      );
    } catch (error) {
      res.status(502).json({ message: error.message });
    }
  });
};

module.exports.getRandomEmojiHeavenBlock = getRandomEmojiHeavenBlock;
