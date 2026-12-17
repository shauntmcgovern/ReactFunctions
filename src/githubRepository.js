const repositoryName =
  "shauntmcgovern/GATTEYENTERPRiSESXATTEYECOMPLEXXENTERPRiSESSHAUNiNTELLECTUALSPROPERTYSHEROiNSiGNiASHASBANGSGAMEiNCC";
const githubRaw = "https://raw.githubusercontent.com";
const githubApi = "https://api.github.com";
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
      `GitHub EmojiHeaven.js did not include block ${blockNumber}.`
    );
  }
  return source.slice(blockStart, blockEnd + emojiHeavenBlockEnd.length);
}

function getRandomEmojiHeavenBlock(source) {
  const blockStartPattern = /\{:\{G\{S\}DT\}'\{x\}'\((\d+)\)/g;
  const blockStarts = Array.from(source.matchAll(blockStartPattern));
  if (blockStarts.length === 0) {
    throw new Error("GitHub EmojiHeaven.js did not include any blocks.");
  }
  const blocks = blockStarts.map((match) => {
    const blockEnd = source.indexOf(
      emojiHeavenBlockEnd,
      match.index + match[0].length
    );
    if (blockEnd < 0) {
      throw new Error(`GitHub block ${match[1]} did not include an end marker.`);
    }
    return {
      number: Number(match[1]),
      block: source.slice(
        match.index,
        blockEnd + emojiHeavenBlockEnd.length
      ),
    };
  });
  return blocks[Math.floor(Math.random() * blocks.length)];
}

async function fetchGitHubText(filePath, signal) {
  const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(
    `${githubRaw}/${repositoryName}/HEAD/${encodedPath}`,
    { signal }
  );
  if (!response.ok) {
    throw new Error(`GitHub file download failed (${response.status}).`);
  }
  return response.text();
}

function createFileResult(filePath, source) {
  const previewLength = 1200;
  return {
    path: filePath,
    html_url: `https://github.com/${repositoryName}/blob/HEAD/${filePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    size: new Blob([source]).size,
    lineCount: source.split(/\r?\n/).length,
    preview: source.slice(0, previewLength),
    previewTruncated: source.length > previewLength,
  };
}

export async function fetchEmojiHeavenExample(signal) {
  const filePath = "TONEFacce/EmojiHeaven.js";
  const source = await fetchGitHubText(filePath, signal);
  const randomBlock = getRandomEmojiHeavenBlock(source);
  return {
    file: {
      ...createFileResult(filePath, source),
      stateTriggerBlock: getEmojiHeavenBlock(source, 20),
      presidentTriggerBlock: getEmojiHeavenBlock(source, 19),
      randomTriggerBlock: randomBlock.block,
      randomTriggerBlockNumber: randomBlock.number,
    },
  };
}

export async function fetchNamespaceExample(signal) {
  const filePath =
    "TONEFacce/{M{X}}{CG'CG'CG'CG'CG'CG'CG}ccurrent'''NameSpace[][][][19{9'99}--19'99]partN{i}neteenNameSpaceNineteen.txt";
  const encodedPath = encodeURIComponent(filePath);
  const [source, commitsResponse] = await Promise.all([
    fetchGitHubText(filePath, signal),
    fetch(
      `${githubApi}/repos/${repositoryName}/commits?path=${encodedPath}&per_page=1`,
      {
        signal,
        headers: { Accept: "application/vnd.github+json" },
      }
    ),
  ]);
  if (!commitsResponse.ok) {
    throw new Error(`GitHub commit request failed (${commitsResponse.status}).`);
  }
  const commits = await commitsResponse.json();
  if (!Array.isArray(commits) || commits.length === 0) {
    throw new Error("GitHub did not return a latest commit for the namespace file.");
  }
  const commitResponse = await fetch(
    `${githubApi}/repos/${repositoryName}/commits/${commits[0].sha}`,
    {
      signal,
      headers: { Accept: "application/vnd.github+json" },
    }
  );
  if (!commitResponse.ok) {
    throw new Error(`GitHub commit details failed (${commitResponse.status}).`);
  }
  const commit = await commitResponse.json();
  const file = commit.files?.find((item) => item.filename === filePath);
  if (!file) {
    throw new Error("GitHub commit details did not include the namespace file.");
  }
  return {
    file: createFileResult(filePath, source),
    latestCommit: {
      sha: commits[0].sha,
      html_url: commits[0].html_url,
      message: commit.commit.message,
      author: commit.commit.author?.name || "Unknown author",
      date: commit.commit.committer?.date || "",
      change: {
        additions: file.additions,
        deletions: file.deletions,
        patch: file.patch || "",
      },
    },
  };
}
