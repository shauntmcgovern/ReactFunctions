// Import the stylesheet for the component tree rendered below; CSS imports are applied when this module loads.
import "./styles.css";
//First run the terminal command of 'npm install' to install the necessary NPM's and then inside the terminal bash
//run the 'npm start' command and it will display across the port of 'http://localhost:3000' this ReactAppProject 
//using Github'Codespaces while updating this index/app/html/styles codebase
// Import React and the hooks used below to store state, run effects, hold DOM references, memoize work, and group JSX.
import React, { useState, useEffect, useRef, Fragment, useMemo } from "react";
//React's internal engine creates the function mechanism when useState() runs.

// Import third-party components/providers used by the rest of the application bundle.
import Text from "react-text";
import { DictionaryProvider as BaseProvider } from "@codedazur/react-dictionary";
// Reuse shared utilities to identify leaders in headlines and strip markup from RSS descriptions.
import { findMentionedPresidents, getRssSummary } from "./presidentMatcher";

// This helper tests an article's combined title/description with a case-insensitive whole-word match.
const mentionsXi = (item) => /\bxi\b/i.test(`${item.title} ${item.description || ""}`);

// This constant list is the lookup data used when checking RSS headlines for U.S. state names.
const US_STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
];

// Build the list of state names found across the supplied RSS articles.
const findUsStates = (items) =>
  // filter keeps each state at most once, regardless of how many articles mention it.
  US_STATES.filter((state) => {
    // Escape spaces as flexible whitespace and use word boundaries to avoid partial-name matches.
    const statePattern = new RegExp(
      `\\b${state.replace(/ /g, "\\s+")}\\b`,
      "i"
    );
    // some stops at the first matching article; its result decides whether this state is kept.
    return items.some((item) =>
      statePattern.test(`${item.title} ${getRssSummary(item.description || "")}`)
    );
  });

function App() {
  // React state to store JSON data
  // This is where the decleration of variables, used and to be used, has been written in code
  // Each useState call returns the current value and a setter; calling a setter schedules this component to render again.
  // The initial values here let the JSX distinguish empty results, missing data, and requests that have not finished.
  const [data, setData] = useState([]);//data is a defining variable and is part of the JSON returning methods and here it is declared with React'State()
  const [weather, setWeather] = useState(null);
  const [dailyForecast, setDailyForecast] = useState(null);
  const [weatherError, setWeatherError] = useState("");
  const [weatherLoading, setWeatherLoading] = useState(true);
  
  const [patient, setPatient] = useState(null);
  //Here is the setGithubProfile method declared within the useState function when you imported React then the 'hooks' of useState became available
  // GitHub, RSS, and file-preview values each have separate state so one request can update without replacing another.
  const [githubProfile, setGithubProfile] = useState(null);
  //
  const [githubRepositories, setGithubRepositories] = useState([]);
  const [githubError, setGithubError] = useState("");
  const [githubLoading, setGithubLoading] = useState(true);
  const [rssItems, setRssItems] = useState([]);
  const [rssError, setRssError] = useState("");
  const [rssLoading, setRssLoading] = useState(true);

  // useMemo recalculates the ticker key only when rssItems changes; React uses it to remount the track for new headlines.
  // Declare a derived string whose value identifies the set of RSS headlines shown in the ticker.
  const rssTickerKey = useMemo(
    // Pass useMemo a function; React runs it to calculate the value and reuses the result between renders.
    () =>
      rssItems
        // Work only with the first eight articles, which are the ones this ticker displays.
        .slice(0, 8)
        // For each article, choose its first available identity: guid, then link, then title.
        .map((item) => item.guid || item.link || item.title)
        // Combine the identities into one string, using "|" to separate neighboring articles.
        .join("|"),
    // Recalculate the key when the RSS items array changes; otherwise reuse the previous value.
    [rssItems]
  );

  // These derived lists use only the eight headlines shown in the feed and are refreshed when the feed state changes.
  const rssUsStates = useMemo(
    () => findUsStates(rssItems.slice(0, 8)),
    [rssItems]
  );
  const rssPresidents = useMemo(
    () => findMentionedPresidents(rssItems.slice(0, 8)),
    [rssItems]
  );

  // Convert the matched country/name objects into a single string for display in the leader ticker and block.
  const rssPresidentsLabel = rssPresidents
    .map(({ country, names }) => `${country}: ${names.join(", ")}`)
    .join("; ");

  // Refs connect React to rendered ticker DOM elements; they are used later to measure widths without querying the page.
  const rssTickerTrackRef = useRef(null);
  const emojiHeavenTickerTrackRef = useRef(null);
  const presidentTickerTrackRef = useRef(null);
  const [emojiHeavenTickerDuration, setEmojiHeavenTickerDuration] = useState(90);
  const [presidentTickerDuration, setPresidentTickerDuration] = useState(90);

  // Store each GitHub file response, its visible error, and its loading status independently.
  const [repositoryExample, setRepositoryExample] = useState(null);
  const [repositoryExampleError, setRepositoryExampleError] = useState("");
  const [repositoryExampleLoading, setRepositoryExampleLoading] = useState(true);
  const [namespaceExample, setNamespaceExample] = useState(null);
  const [namespaceExampleError, setNamespaceExampleError] = useState("");
  const [namespaceExampleLoading, setNamespaceExampleLoading] = useState(true);
  // That is where the decleration of variables, for they will be used and have been written in code
  // Select the state-trigger code when a headline matches a state; otherwise select the random example.
  // Until the repository response arrives, null prevents JSX from reading fields that do not exist yet.

  // Declare a display-ready value that pairs the selected EmojiHeaven block's number with its source text.
  // `const` declares a block-scoped variable; `=` initializes it with the value of the expression on the right.
  const emojiHeavenDisplayBlock = repositoryExample
    // This `? :` pair is the ternary conditional operator: a truthy repositoryExample selects the next expression.
    // The outer condition checks that the GitHub file response has arrived before reading its fields.
    ? rssUsStates.length > 0
      // `.length` reads the array's item count (it is a property, not a method call); `> 0` tests for any matches.
      // When at least one visible headline names a state, choose the fixed state-trigger block.
      ? {
          // `{ ... }` creates an object; each `key: value` entry stores a label and its associated data.
          // Identify the displayed state-trigger example as block 20.
          number: 20,
          // Dot notation follows nested object properties: repositoryExample -> file -> stateTriggerBlock.
          // Read the state-specific code text from the validated repository response.
          source: repositoryExample.file.stateTriggerBlock,
        }
      // The inner `:` is the false/else branch of the nested ternary when no state matched.
      // When no state matched, choose the random example supplied by the same response.
      : {
          // These object properties form the same { number, source } shape as the state-match branch.
          // Use the random block number returned by the API rather than hard-coding it here.
          number: repositoryExample.file.randomTriggerBlockNumber,
          // Pair that number with its corresponding source text.
          source: repositoryExample.file.randomTriggerBlock,
        }
    // The outer `:` is the false/else branch: no repository data means the value is explicitly absent.
    // Before repository data exists, use null so render code can distinguish "not ready" from a chosen block.
    // The outer ternary needs a value after `:`; `null` means neither block can be selected yet.
    // The semicolon ends the complete `const` declaration after the nested conditional has produced its value.

    //So you include null as a default option, nothing to display...(')
    : null;

  // `useEffect` calls this arrow-function after rendering to synchronize ticker animation with real DOM sizes.
  useEffect(() => {
    // Effects run after React commits the JSX to the DOM, so the refs can now point at rendered ticker tracks.
    // `.current` reads the DOM element stored by useRef; assign each one a short local name for measurement.
    const rssTrack = rssTickerTrackRef.current;
    const emojiHeavenTrack = emojiHeavenTickerTrackRef.current;
    // This effect cannot measure the other ticker until both base tracks exist in the DOM.
    // `!` means "not" and `||` means "or"; if either ref is missing, exit before using it.
    // Returning `undefined` means this effect has no cleanup function for this early-exit case.
    if (!rssTrack || !emojiHeavenTrack) return undefined;
    // The president track is optional because its ticker only renders when leaders were matched.
    const presidentTrack = presidentTickerTrackRef.current;

    // Declare a function to measure the tracks and update their React-controlled animation durations.
    const updateTickerSpeed = () => {
      // The content is rendered twice for seamless scrolling, so half of scrollWidth is one animation cycle.
      // `scrollWidth` is the full content width in pixels; dividing by two measures one duplicated copy.
      const rssCycleWidth = rssTrack.scrollWidth / 2;
      const emojiHeavenCycleWidth = emojiHeavenTrack.scrollWidth / 2;
      // `>` compares each measured width with zero to prevent calculating a duration from an empty track.
      if (rssCycleWidth > 0 && emojiHeavenCycleWidth > 0) {
        // Call React's state setter with a duration scaled from the 90-second RSS ticker baseline.
        setEmojiHeavenTickerDuration(
          // A wider cycle gets proportionally more time, keeping its scrolling speed consistent.
          (90 * emojiHeavenCycleWidth) / rssCycleWidth
        );
      }
      // `?.` safely reads scrollWidth only if the optional president track exists; half is one cycle's width.
      const presidentCycleWidth = presidentTrack?.scrollWidth / 2;
      // Update the leader ticker only when both its own width and the RSS baseline width are measurable.
      if (rssCycleWidth > 0 && presidentCycleWidth > 0) {
        setPresidentTickerDuration(
          (90 * presidentCycleWidth) / rssCycleWidth
        );
      }
    };

    // Measure now, then keep the durations proportional as the rendered tracks change size.
    // Calling the function directly avoids waiting for the first resize event to set the initial speeds.
    updateTickerSpeed();
    // ResizeObserver is supported conditionally so the effect still works in environments without that API.
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        // If unsupported, store null; the optional method calls below then safely do nothing.
        ? null
        // Otherwise construct an observer that reruns the measurement function when observed elements resize.
        : new ResizeObserver(updateTickerSpeed);
    // `?.` is optional chaining; it calls observe only when resizeObserver is not null.
    resizeObserver?.observe(rssTrack);
    resizeObserver?.observe(emojiHeavenTrack);
    // Observe the president track only if its conditional JSX currently produced a DOM element.
    if (presidentTrack) resizeObserver?.observe(presidentTrack);
    // Also recalculate when the viewport changes, since that can change rendered ticker dimensions.
    window.addEventListener("resize", updateTickerSpeed);

    // React runs this cleanup before rerunning the effect and when App unmounts.
    // Returning a function registers cleanup; React calls it before disposing this effect.
    return () => {
      // Disconnect the observer to stop callbacks and release its element references.
      resizeObserver?.disconnect();
      // Remove the exact listener/function pair registered above to prevent stale callbacks.
      window.removeEventListener("resize", updateTickerSpeed);
    };
  // React reruns this effect when any listed input changes, then runs the previous cleanup first.
  }, [repositoryExample, rssPresidents, rssTickerKey, rssUsStates]);
	
  useEffect(() => {
    // One controller provides a cancellation signal to the requests started by this effect.
    const controller = new AbortController();
	{/*And this happens when the program is executed it sends a fetch call to MicrosoftGithub, with an async command*/}

    // This async function contains the ordered request/validation/state-update workflow.
    const fetchGithubProfile = async () => {
      try {
        // GitHub uses these headers to select its JSON API format and the API version.
		{/*try is a form of statement from the codebase to the communication between github and this App.js file it now declares the headers variable here*/}
		const headers = {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        };

    // Start profile and repository requests together; await waits until both HTTP responses arrive.
		{/*Inside of this command JavaScript coding languauge is setting the Array through a given await Promise.all() method, given the url address of shauntmcgovern
		it then will set the headers variable which you need inside the fetch method along with the signal and the signal has been declared as a new class and that is object
		of an if mistake, AbortController(), the Promise.all then has another fetch method passed on through the method itself making that two arguments. The difference here is
		the first resting api is an overall updated profile information and the next resting api is the recent updates to the repositories and recent GithubUserActivity*/}
		const [profileResponse, repositoriesResponse] = await Promise.all([
          fetch("https://api.github.com/users/shauntmcgovern", {
            headers,
            signal: controller.signal,
          }),
          fetch("https://api.github.com/users/shauntmcgovern/repos?type=owner&sort=updated&per_page=5", {
            headers,
            signal: controller.signal,
          }),
        ]);

      // fetch resolves even for HTTP errors, so check each response's ok flag explicitly.
		{/*This is for if any errors occur during the data receive of the GithubAPI*/}
        if (!profileResponse.ok) {
          throw new Error(`GitHub profile request failed (${profileResponse.status})`);
        }
        if (!repositoriesResponse.ok) {
          throw new Error(`GitHub repositories request failed (${repositoriesResponse.status})`);
        }

      // Decode the two response bodies concurrently; these calls yield the JSON values used by the UI.
		{/*This again sets the arrary with the Promise.all method and what it returns with these arguments injected was the complete GithubProfile in a json and declares it as
		profile and the GithubRepositories json and sets that to the const repositories variable*/}
        const [profile, repositories] = await Promise.all([
          profileResponse.json(),
          repositoriesResponse.json(),
        ]);

      // Reject an unexpected API shape before handing it to the repository-list renderer.
		{/*It will throw an Error if the GithubUserProfile does not have any repositories to speak of*/}
        if (!Array.isArray(repositories)) {
          throw new Error("GitHub response did not include a repository list");
        }

      // Save both successful results; each setter queues a render with the new profile/repository data.
		{/*Then in the very same try-statement you have these two methods which are setGithubProfile and setGithubRepositories these methods are given so the coder may use them here and 
		profile and the repositories variables are passed into them as the set arguements*/}
        setGithubProfile(profile);
		{/*First, you pull the useState hook out of the React library so your file can use React's built-in memory system, Inside your component function, you call useState([]).
		Passing [] (an empty array) tells React: "Start this piece of memory off as an empty list." useState([]) runs and returns a 2-item array: [ [], function() {...} ]
		setGithubRepositories: Holds the internal React function created specifically to update githubRepositories, the variable named 'repositories' containing your list of repos.
		You pass it as an argument into setGithubRepositories()*/}
        setGithubRepositories(repositories);
      } catch (error) {
        // Cancellation is expected during cleanup; other failures are saved for the JSX alert branch.
	        if (error.name !== "AbortError") {
	          setGithubError(error.message);
	        }
		} finally {
		        // Do not call a state setter after cleanup; otherwise mark the initial request as finished.
		        if (!controller.signal.aborted) {
		          setGithubLoading(false);
		        }
	    }
	  {/*That will conclude the try loop which fetched the necessary jsons to work with in our App.js file with the JavaScript coding'language and now usually to true computer science
	  form with every try statement, as it used if loops as well inside of it, you conclude the try statement with a catch control-flow block and this is used if there is Errors reported or is happening in real time
	  for instance it could and what this is is a precaution. Usually the try loop and json fetches always truly complete once again only in precaution*/}
    };

    // The empty dependency list makes this setup run on mount; cleanup aborts in-flight fetch calls.
    fetchGithubProfile();
    return () => controller.abort();
  }, []);

  //Now I have weather method call abilities for example weather.apparent_temperature
  useEffect(() => {
    // This request has its own controller, so unmounting cancels it independently of the GitHub request.
    const controller = new AbortController();

    // URLSearchParams safely encodes each query value when the forecast URL is assembled below.
    const params = new URLSearchParams({
      latitude: "41.8781",
      longitude: "-87.6298",
      current: "temperature_2m,apparent_temperature",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      forecast_days: "7",
      temperature_unit: "fahrenheit",
      timezone: "America/Chicago",
    });

    const fetchWeather = async () => {
      try {
        // Request current conditions and daily values for the fixed Chicago location.
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Weather request failed (${response.status})`);
        }

        // Convert the response to data, then guard fields that the component's render code expects.
        const result = await response.json();
        if (!result.current || !Array.isArray(result.daily?.time)) {
          throw new Error("Weather response did not include current conditions and daily forecast");
        }
        setWeather(result.current);
        setDailyForecast(result.daily);
      } catch (error) {
        // A cancelled request is not an error to show; other failures feed the weather error branch.
        if (error.name !== "AbortError") {
          setWeatherError(error.message);
        }
      } finally {
        // The flag controls the loading message and is changed only while this effect is still active.
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    };

    // Run once after mount; returning the abort callback lets React clean up on unmount.
    fetchWeather();
    return () => controller.abort();
  }, []);
  //The Copilot{'} CBS'{NEWS/:'}RSSFEED"-'Effect PullFetch(')
  useEffect(() => {
    // Keep an abort signal for this effect's first fetch and all of its later refreshes.
    const controller = new AbortController();
    // The external feed and refresh interval are inputs to the recurring RSS fetch workflow.
    const feedUrl = "https://www.cbsnews.com/latest/rss/main";
    const refreshInterval = 30_000;
    let refreshIntervalId;

    const fetchRssFeed = async () => {
      try {
        // Encode the RSS URL as a query parameter for the RSS-to-JSON conversion endpoint.
        const response = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`CBS News feed request failed (${response.status})`);
        }

        // Parse and validate the service's response before updating the feed shown on screen.
        const result = await response.json();
        if (result.status !== "ok" || !Array.isArray(result.items)) {
          throw new Error(result.message || "CBS News feed response was invalid");
        }
        setRssItems(result.items);
        // Clear an older refresh error only after a new successful result has been stored.
        setRssError("");
      } catch (error) {
        // Ignore aborts; keep any previously loaded items and show other refresh failures separately.
        if (error.name !== "AbortError") {
          setRssError(error.message);
        }
      } finally {
        // Once the first attempt settles, the render no longer needs to show its loading message.
        if (!controller.signal.aborted) {
          setRssLoading(false);
        }
      }
    };

    // Visibility changes trigger a refresh only when the page becomes visible.
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        fetchRssFeed();
      }
    };

    // Fetch immediately, then refresh on a timer, tab visibility, or window focus.
    fetchRssFeed();
    refreshIntervalId = window.setInterval(fetchRssFeed, refreshInterval);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);

    // Stop the timer, abort fetches, and remove listeners when React disposes of this effect.
    return () => {
      controller.abort();
      window.clearInterval(refreshIntervalId);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, []);

  useEffect(() => {
    // This controller belongs only to the namespace file and commit request.
    const controller = new AbortController();

    // Fetch the namespace file metadata and latest commit from the local endpoint.
    const fetchNamespaceExample = async () => {
      try {
        const response = await fetch("/api/github/nineteen-namespace-example", {
          signal: controller.signal,
        });
        // Check the response format before parsing so an HTML proxy error becomes a useful message.
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error(
            `GitHub file endpoint returned ${contentType || "non-JSON content"} instead of JSON. In development, restart npm start so src/setupProxy.js is loaded.`
          );
        }
        const result = await response.json();
        // HTTP errors may still contain JSON, so check response.ok after parsing the error body.
        if (!response.ok) {
          throw new Error(result.message || `GitHub file request failed (${response.status})`);
        }
        // Validate the response shape before saving it; JSX later reads each of these file properties.
        if (
          !result ||
          typeof result !== "object" ||
          Array.isArray(result) ||
          !result.file ||
          typeof result.file !== "object" ||
          Array.isArray(result.file) ||
          typeof result.file.path !== "string" ||
          typeof result.file.html_url !== "string" ||
          !result.latestCommit ||
          typeof result.latestCommit.sha !== "string" ||
          typeof result.latestCommit.html_url !== "string" ||
          typeof result.latestCommit.message !== "string" ||
          typeof result.latestCommit.author !== "string" ||
          typeof result.latestCommit.date !== "string" ||
          !result.latestCommit.change ||
          !Number.isInteger(result.latestCommit.change.additions) ||
          !Number.isInteger(result.latestCommit.change.deletions) ||
          typeof result.latestCommit.change.patch !== "string"
        ) {
          throw new Error("GitHub response did not include the file's latest commit.");
        }
        // Store the verified result; React will render the commit in the next pass.
        setNamespaceExample(result);
      } catch (error) {
        // Abort is normal cleanup; retain other messages so the commit panel can display an alert.
        if (error.name !== "AbortError") {
          setNamespaceExampleError(error.message);
        }
      } finally {
        // Only finish the loading state if the component still owns this request.
        if (!controller.signal.aborted) {
          setNamespaceExampleLoading(false);
        }
      }
    };

    // Start the request after mount and return its cancellation callback to React.
    fetchNamespaceExample();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    // Use a separate controller so this preview can be cancelled independently.
    const controller = new AbortController();

    // This endpoint returns both the source preview and the trigger blocks used by the page.
    // `const` names this function once; `async` lets its body use `await` for work that finishes later.
    // The `()` means this function takes no arguments, and `=> { ... }` starts its function body.
    // Read this function like a recipe: request the data, check it, parse it, validate it, then save it for the UI.
    const fetchRepositoryExample = async () => {
      // `try` marks code that may fail; any thrown or rejected error is handled by the `catch` below.
      try {
        // Declare `response` and send an HTTP request to the app's local GitHub-preview route.
        // `await` pauses this async function until fetch returns; it does not freeze the whole page.
        const response = await fetch("/api/github/emoji-heaven-example", {
          // Pass the abort signal so cleanup can cancel this request if App is removed.
          signal: controller.signal,
        });
        // Confirm JSON content before parsing to make proxy/configuration errors understandable.
        // `headers.get(...)` calls a method to read Content-Type; `|| ""` uses an empty string if it is absent.
        const contentType = response.headers.get("content-type") || "";
        // `.includes(...)` checks whether the header says JSON; `!` reverses the result for the error case.
        if (!contentType.includes("application/json")) {
          // `throw` creates a failure that jumps to `catch`; backticks make a template string with inserted values.
          throw new Error(
            `GitHub file endpoint returned ${contentType || "non-JSON content"} instead of JSON. In development, restart npm start so src/setupProxy.js is loaded.`
          );
        }
        // Ask the response object to parse its body as JSON; `await` waits for that parsing to finish.
        const result = await response.json();
        // Convert a non-2xx response into the API's message, if it supplied one.
        // `response.ok` is true for successful HTTP status codes and false for unsuccessful ones.
        if (!response.ok) {
          // Prefer the server's message; `||` falls back to a message containing the HTTP status code.
          throw new Error(result.message || `GitHub file request failed (${response.status})`);
        }
        // Ensure all preview and trigger fields exist with the expected types before rendering.
        // `if (...)` runs its body when the combined validation expression is true.
        // Each `||` means "or": any invalid/missing field makes the whole condition true.
        // `typeof` returns a type label, `!==` means "is not equal to," and Array.isArray(...) identifies arrays.
        // Think of this as a checklist asking "is anything wrong?"; JavaScript stops at the first true check.
        // The checks are ordered so missing parent objects are caught before their nested properties are read.
        if (
          // `!result` catches null/undefined; the next checks require a plain object rather than an array.
          !result ||
          typeof result !== "object" ||
          Array.isArray(result) ||
          !result.file ||
          typeof result.file !== "object" ||
          Array.isArray(result.file) ||
          // These checks protect the values the UI uses as the file link and size metadata.
          typeof result.file.path !== "string" ||
          typeof result.file.html_url !== "string" ||
          !Number.isInteger(result.file.size) ||
          !Number.isInteger(result.file.lineCount) ||
          // These strings are shown in the preview and state/leader/random source blocks.
          typeof result.file.preview !== "string" ||
          typeof result.file.stateTriggerBlock !== "string" ||
          typeof result.file.presidentTriggerBlock !== "string" ||
          typeof result.file.randomTriggerBlock !== "string" ||
          // The random block number must be a whole number; any failed check rejects the response.
          !Number.isInteger(result.file.randomTriggerBlockNumber)
        ) {
          // Throwing here uses the same catch path as network and HTTP errors.
          throw new Error(
            "GitHub response did not include the EmojiHeaven.js preview and requested trigger blocks."
          );
        }
        // Store only a validated response; this state also enables the source-driven JSX sections.
        // Calling this React state setter schedules a render with the newly loaded file data.
        setRepositoryExample(result);
      } catch (error) {
        // Suppress expected cancellation and expose genuine request/validation errors.
        // `catch (error)` receives failures from try; an AbortError means cleanup intentionally cancelled the fetch.
        // Any network, parsing, HTTP, or validation failure arrives here instead of stopping the whole component.
        if (error.name !== "AbortError") {
          // Save other error messages so the preview panel can display them to the user.
          setRepositoryExampleError(error.message);
        }
      } finally {
        // Avoid a state update after cleanup; otherwise mark this request as complete.
        // `finally` runs after either success or failure; this check avoids updating an unmounted component.
        // This is the shared wrap-up step: once the request is over, stop showing the initial loading state.
        if (!controller.signal.aborted) {
          // Turn off the loading state so JSX can show the result or error instead of its spinner/message.
          setRepositoryExampleLoading(false);
        }
      }
      // The `}` closes the async function body; `;` ends the assignment to fetchRepositoryExample.
    };

    // Fetch on mount and abort during cleanup if the component is removed.
    fetchRepositoryExample();
    return () => controller.abort();
  }, []);

  //substantiation equiping formally attaching the weather ""data to the forecastDays variable for use in the JSX rendering below"Copilot{'}
  // useMemo transforms the API's parallel daily arrays into the per-day objects consumed by the forecast JSX.
  const forecastDays = useMemo(() => {
    // Before data arrives, return an empty list so the render can select its unavailable state.
    if (!dailyForecast) return [];

    // map runs once per API date; the index pairs that date with the matching values in the other arrays.
    return dailyForecast.time.map((date, index) => ({
      // Parse at midday UTC to prevent the displayed calendar day shifting in local timezones.
      date: new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      high: dailyForecast.temperature_2m_max?.[index],
      low: dailyForecast.temperature_2m_min?.[index],
      precipitationChance: dailyForecast.precipitation_probability_max?.[index],
    }));
    // Rebuild these display objects only when the forecast response changes.
  }, [dailyForecast]);

  // A render returns this JSX tree; later state updates rerun App and produce an updated tree.
  return (
    // Fragment groups the page's sibling elements without inserting an extra DOM wrapper.
    <Fragment>
      {/* The row is the outer layout; each column below assembles one dashboard area. */}
      <div class="row">
        <div class="column">
          &nbsp;&nbsp;&nbsp;
          <div class="rectangle-containerWebsites">
            <h2 className="h2 patients-header">
              Websites
              <img
                src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`}
                alt="Search patients"
                className="patients-search-button"
              />
            </h2>
            {/* The ternary selects exactly one profile state: loading, error, loaded data, or no output. */}
            <section className="github-profile" aria-label="GitHub profile">
              <h3 className="github-profile-title">GitHub</h3>
              {githubLoading ? (
                <p>Loading GitHub profile...</p>
              ) : githubError ? (
                <p role="alert">Unable to load GitHub profile: {githubError}</p>
              ) : githubProfile ? (
                <>
                  <a
                    className="github-profile-link"
                    href={githubProfile.html_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {githubProfile.login}
                  </a>
                  <p>{githubProfile.public_repos} public repositories</p>
                  <ul className="github-repository-list">
                    {/* map converts each repository object into one keyed list row. */}
                    {githubRepositories.map((repository) => (
                      <li key={repository.id}>
                        <a href={repository.html_url} target="_blank" rel="noreferrer">
                          {repository.name}
                        </a>
                        <span>{repository.stargazers_count} stars</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>
            {/* This panel follows the same loading/error/data pattern for the EmojiHeaven file preview. */}
            <section
              className="github-file-section"
              aria-label="EmojiHeaven.js source example"
            >
              <h3>EmojiHeaven.js from GitHub</h3>
              {repositoryExampleLoading ? (
                <p>Loading file preview...</p>
              ) : repositoryExampleError ? (
                <p role="alert">Unable to load EmojiHeaven.js: {repositoryExampleError}</p>
              ) : repositoryExample ? (
                <div className="github-file-example">
                  <a
                    href={repositoryExample.file.html_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {repositoryExample.file.path}
                  </a>
                  <pre className="github-file-preview">
                    {repositoryExample.file.preview}
                    {repositoryExample.file.previewTruncated ? "\n…" : ""}
                  </pre>
                </div>
              ) : null}
            </section>
            {/* This panel independently renders the namespace file's latest commit. */}
            <section
              className="github-file-section"
              aria-label="Latest commit to NineteenNameSpaceNineteen.txt"
            >
              <h3>Latest commit to NineteenNameSpaceNineteen.txt</h3>
              {namespaceExampleLoading ? (
                <p>Loading latest commit...</p>
              ) : namespaceExampleError ? (
                <p role="alert">Unable to load the latest commit: {namespaceExampleError}</p>
              ) : namespaceExample ? (
                <div className="github-file-example">
                  <a
                    href={namespaceExample.file.html_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {namespaceExample.file.path}
                  </a>
                  <p className="github-file-commit-message">
                    <a
                      href={namespaceExample.latestCommit.html_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      # Commit {namespaceExample.latestCommit.sha.slice(0, 7)}
                    </a>
                  </p>
                  <p>{namespaceExample.latestCommit.message}</p>
                  <p>
                    {namespaceExample.latestCommit.author} ·{" "}
                    <time dateTime={namespaceExample.latestCommit.date}>
                      {new Date(namespaceExample.latestCommit.date).toLocaleString()}
                    </time>
                  </p>
                  <p className="github-file-change-stats">
                    +{namespaceExample.latestCommit.change.additions} additions, {namespaceExample.latestCommit.change.deletions} deletions
                  </p>
                  {namespaceExample.latestCommit.change.patch ? (
                    <pre className="github-file-preview github-file-diff">
                      {namespaceExample.latestCommit.change.patch}
                    </pre>
                  ) : (
                    <p>GitHub did not provide a text patch for this change.</p>
                  )}
                </div>
              ) : null}
            </section>
          </div>
        </div>

        <div class="column">

          {/* This column assembles current weather, the forecast, and the RSS feed. */}
          <div class="rectangled-containerWeatherBox">
            &ensp;
            <p aria-live="polite">
              &ensp;
              {/* A nested conditional selects loading text, an error, or the formatted current conditions. */}
              {weatherLoading
                ? "Loading Chicago weather..."
                : weatherError
                  ? `Unable to load Chicago weather: ${weatherError}`
                  : `Chicago weather: ${weather.temperature_2m}°F (feels like ${weather.apparent_temperature}°F)`}
                  {/*.::/'d'---::P---'---::P---*/}
             </p>
            <section className="weather-forecast" aria-label="7-day weather forecast">
              <h3 className="weather-forecast-title">7-day forecast</h3>
              {/* map turns each prepared forecast object into one day card; nullish values use placeholders. */}
              {weatherLoading ? (
                <p>Loading forecast...</p>
              ) : forecastDays.length > 0 ? (
                <div className="weather-forecast-days">
                  {forecastDays.map((day) => (
                    <article className="weather-forecast-day" key={day.date}>
                      <h4>{day.date}</h4>
                      <p>High {day.high ?? "--"}°F</p>
                      <p>Low {day.low ?? "--"}°F</p>
                      <p>Rain {day.precipitationChance ?? "--"}%</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p>Forecast unavailable.</p>
              )}
            </section>
            
          </div>
          <div class="rectangle-containerRSSFEED">
            {/*TONEFACE DISPLAY AND LIST-GITHUB API VISUAL DATA FETCH-INSTAGRAM TONE LINK APPROVAL-LIVE TONE FACE UPDATE DISPLAY
            https://www.cbsnews.com/latest/rss/main DISPLAYING IN ACCORDANCE WITH SHAUNS GITHUB AND INTELLECTUAL PROPERTY HERO 
            AND iNSiGNiA, fetchGithubAPI, I would like a live toggle like they do at the bottom of the LocalNews so if this 
            than this if this title is displayed could it then do this, if a title is displayed it could display'display'display
			      a 'something' from my Github repositories as well. Just what titles where displayed which '**REALiiT'::){Y}
            Marco(VERPTICKWILLIAMS:09):-; said his current capability is displaying the RSS FEED and the GITHUB API==PersonWants++'*/}
            <div className="rss-feed-heading">
              <img
                className="rss-feed-logo"
                src={`${process.env.PUBLIC_URL}/Assets/CBSNewsLogo.png`}
                alt="CBS News"
              />
              <h2 className="rss-feed-title">CBS RSS Feed News Headlines</h2>
            </div>
            <a
              className="rss-feed-source"
              href="https://www.cbsnews.com/latest/rss/main"
              target="_blank"
              rel="noreferrer"
            >
              Open source feed
            </a>
            {/* Keep old headlines visible during failed refreshes; show loading/error only if there are no items. */}
            {rssLoading && rssItems.length === 0 ? (
              <p>Loading CBS News headlines...</p>
            ) : rssError && rssItems.length === 0 ? (
              <p role="alert">Unable to load CBS News headlines: {rssError}</p>
            ) : rssItems.length > 0 ? (
              <>
                {rssError ? (
                  <p role="alert">
                    Unable to refresh CBS News headlines: {rssError}. Showing the latest
                    loaded headlines.
                  </p>
                ) : null}
                <ul className="rss-feed-list">
                  {/* Limit the list to eight items and build each row from its title, summary, matches, and date. */}
                  {rssItems.slice(0, 8).map((item) => {
                    // Prepare derived values once for this item so the JSX can decide which details to show.
                    const itemMentionsXi = mentionsXi(item);
                    const summary = getRssSummary(item.description || "");

                    return (
                      <li className="rss-feed-item" key={item.guid || item.link}>
                        <div className="rss-feed-copy">
                          <a href={item.link} target="_blank" rel="noreferrer">
                            {item.title}
                          </a>
                          {itemMentionsXi ? (
                            <p className="rss-feed-person">
                              Full name: Xi Jinping | Country: China
                            </p>
                          ) : null}
                          {summary ? (
                            <p className="rss-feed-summary">
                              {/* Keep long descriptions compact and add an ellipsis only when text was truncated. */}
                              {summary.slice(0, 220)}
                              {summary.length > 220 ? "…" : ""}
                            </p>
                          ) : null}
                        </div>
                        <time>
                          {new Date(item.pubDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <p>No CBS News headlines are available.</p>
            )}
          </div>
        </div>

        <div class="column">
          {/* This third column is static profile/contact presentation rather than fetched API data. */}
          <div class="rectangle-containerShaunInformation">
            &nbsp;
            <img
              src={`${process.env.PUBLIC_URL}/Assets/{Github'Github'Profile}.jpg`}
              alt="PatientPicture"
              className="circle-imageShaunInformation"
            />
          <p className="name-textPatientInformation">PersonalInformation</p>
          
          <div>
          <img src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`} alt="DateOfBirthIcon" className="MicrosoftLogo" />
          <span class ="textShaunInformation">N/A**'
          </span>
          </div>
          
          <div>
          <img src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`} alt="GenderIcon" className="iconPatientInformation" />
          <span className="textShaunInformation">N/A**'
          </span>
          </div>
        
          <div>
          <img src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`} alt="PhoneIcon" className="iconPatientInformation" />
          <span className="textShaunInformation">N/A**'
          </span>
          </div>
          
          <div>
          <img src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`} alt="EmergencyPhoneIcon" className="iconPatientInformation" />
          <span className="textShaunInformation">N/A**'
          </span>
          </div>

          <div>
          <img src={`${process.env.PUBLIC_URL}/Assets/{MicrosoftBabyLogo}.png`} alt="InsuranceIcon" className="iconPatientInformation" />
          <span className="textShaunInformation">N/A**'
          </span>
          </div>

          </div>


          <div class="rectangle-containerLabResults">
            <h2>LiveInstagram &&(||'((OR))) RozesXAccount, Facebook:{0}9;</h2>
          </div>
        </div>
      </div>
      {/* These lower-page blocks appear only when their corresponding RSS match and GitHub source exist. */}
      {rssUsStates.length > 0 && repositoryExample ? (
        <section
          className="emoji-heaven-state-block"
          aria-label="EmojiHeaven.js block triggered by CBS state headlines"
          aria-live="polite"
        >
          <h2>EmojiHeaven.js block for CBS state headlines</h2>
          <p>
            Detected U.S. {rssUsStates.length === 1 ? "state" : "states"}:{" "}
            {rssUsStates.join(", ")}
          </p>
          <pre>{repositoryExample.file.stateTriggerBlock}</pre>
        </section>
      ) : null}
      {rssPresidents.length > 0 && repositoryExample ? (
        <section
          className="emoji-heaven-state-block emoji-heaven-president-block"
          aria-label="EmojiHeaven.js block triggered by current leaders in CBS headlines"
          aria-live="polite"
        >
          <h2>EmojiHeaven.js block for current leaders in CBS headlines</h2>
          <p>
          Detected Presidents, Prime Ministers, and Chancellors by country:{" "}
          {rssPresidentsLabel}
          </p>
          <pre>{repositoryExample.file.presidentTriggerBlock}</pre>
        </section>
      ) : null}
      {/* The ticker is conditional because its text reads fields from the fetched repository example. */}
      {repositoryExample ? (
        <>
          {rssUsStates.length > 0 ? (
            <div
              className={`emoji-heaven-state-label${
                rssPresidents.length > 0
                  ? " emoji-heaven-state-label-with-president"
                  : ""
              }`}
              aria-live="polite"
            >
              Detected U.S.{" "}
              {rssUsStates.length === 1 ? "state" : "states"}:{" "}
              {rssUsStates.join(", ")}
            </div>
          ) : (
            <div
              className={`emoji-heaven-random-label${
                rssPresidents.length > 0
                  ? " emoji-heaven-random-label-with-president"
                  : ""
              }`}
              aria-live="polite"
            >
              Randomly selected Block {emojiHeavenDisplayBlock.number}
            </div>
          )}
          <footer
            className={`emoji-heaven-ticker${
              rssPresidents.length > 0
                ? " emoji-heaven-ticker-with-president"
                : ""
            }`}
            aria-label="EmojiHeaven.js source ticker"
          >
            <div
              ref={emojiHeavenTickerTrackRef}
              className="emoji-heaven-ticker-track"
              style={{ "--ticker-duration": `${emojiHeavenTickerDuration}s` }}
            >
              <div className="emoji-heaven-ticker-content">
                <span>
                  {repositoryExample.file.path} —{" "}
                  {rssUsStates.length > 0
                    ? `${rssUsStates.join(", ")} — `
                    : ""}
                  Block {emojiHeavenDisplayBlock.number} —{" "}
                  {emojiHeavenDisplayBlock.source}
                </span>
              </div>
              {/* The repeated copy follows the first so the CSS animation can loop without an empty gap. */}
              <div
                className="emoji-heaven-ticker-content"
                aria-hidden="true"
              >
                <span>
                  {repositoryExample.file.path} —{" "}
                  {rssUsStates.length > 0
                    ? `${rssUsStates.join(", ")} — `
                    : ""}
                  Block {emojiHeavenDisplayBlock.number} —{" "}
                  {emojiHeavenDisplayBlock.source}
                </span>
              </div>
            </div>
          </footer>
        </>
      ) : null}
      {/* The bottom RSS ticker is omitted until feed items exist. */}
      {rssItems.length > 0 ? (
        <footer className="rss-ticker" aria-label="Latest CBS News headlines">
          {rssPresidents.length > 0 && repositoryExample ? (
            <>
              <div
                className="emoji-heaven-president-label"
                aria-live="polite"
              >
                Detected Presidents, Prime Ministers, and Chancellors by country:{" "}
                {rssPresidentsLabel}
              </div>
              <div
                className="emoji-heaven-ticker emoji-heaven-president-ticker"
                aria-label="EmojiHeaven.js current-leader-trigger block ticker"
              >
                <div
                  ref={presidentTickerTrackRef}
                  className="emoji-heaven-ticker-track"
                  style={{ "--ticker-duration": `${presidentTickerDuration}s` }}
                >
                  <div className="emoji-heaven-ticker-content">
                    <span>
                      {repositoryExample.file.path} — {rssPresidentsLabel} —{" "}
                      {repositoryExample.file.presidentTriggerBlock}
                    </span>
                  </div>
                  <div
                    className="emoji-heaven-ticker-content"
                    aria-hidden="true"
                  >
                    <span>
                      {repositoryExample.file.path} — {rssPresidentsLabel} —{" "}
                      {repositoryExample.file.presidentTriggerBlock}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : null}
          <div
            className="rss-ticker-heading-label"
            aria-label="CBS RSS Feed News Headlines"
          >
            <img
              src={`${process.env.PUBLIC_URL}/Assets/CBSNewsLogo.png`}
              alt=""
              aria-hidden="true"
            />
            <span>CBS RSS Feed News Headlines</span>
          </div>
          <div
            ref={rssTickerTrackRef}
            key={rssTickerKey}
            className="rss-ticker-track"
          >
            <div className="rss-ticker-content">
              {/* Render linked headlines and separators in the visible half of the ticker. */}
              {rssItems.slice(0, 8).map((item) => (
                <Fragment key={item.guid || item.link || item.title}>
                  <a
                    className="rss-ticker-headline"
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.title}
                  </a>
                  <span className="rss-ticker-separator" aria-hidden="true">
                    •
                  </span>
                </Fragment>
              ))}
            </div>
            {/* This matching, non-interactive copy completes the ticker loop without duplicate announcements. */}
            <div
              className="rss-ticker-content rss-ticker-content-duplicate"
              aria-hidden="true"
            >
              {rssItems.slice(0, 8).map((item) => (
                <Fragment key={item.guid || item.link || item.title}>
                  <span className="rss-ticker-headline">{item.title}</span>
                  <span className="rss-ticker-separator">•</span>
                </Fragment>
              ))}
            </div>
          </div>
        </footer>
      ) : null}
    </Fragment>
  );
}
export default App;
