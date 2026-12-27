async function gql(query, variables) {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10000),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`LeetCode returned ${res.status}: ${body.slice(0, 500)}`);
  return JSON.parse(body);
}

const PROFILE = `query ($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username githubUrl twitterUrl linkedinUrl
    profile { realName userAvatar ranking countryName company school }
    submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
    submitStats { totalSubmissionNum { difficulty submissions } }
    badges { displayName icon }
    languageProblemCount { languageName problemsSolved }
    tagProblemCounts {
      fundamental { tagName problemsSolved }
      intermediate { tagName problemsSolved }
      advanced { tagName problemsSolved }
    }
    userCalendar { activeYears }
  }
  userContestRanking(username: $username) {
    rating globalRanking totalParticipants attendedContestsCount topPercentage
  }
  userContestRankingHistory(username: $username) {
    attended rating contest { title }
  }
}`;

async function fetchProfile(username) {
  const { data, errors } = await gql(PROFILE, { username });
  if (!data) throw new Error(JSON.stringify(errors));
  if (!data.matchedUser) return null;

  const years = data.matchedUser.userCalendar.activeYears;
  const calendars = {};
  if (years.length) {
    const fields = years
      .map((y) => `y${y}: userCalendar(year: ${y}) { submissionCalendar }`)
      .join(" ");
    const cal = await gql(
      `query ($username: String!) { matchedUser(username: $username) { ${fields} } }`,
      { username }
    );
    if (!cal.data?.matchedUser) throw new Error(JSON.stringify(cal.errors));
    for (const y of years)
      calendars[y] = JSON.parse(cal.data.matchedUser[`y${y}`].submissionCalendar);
  }
  return { ...data, calendars };
}

module.exports = { fetchProfile };