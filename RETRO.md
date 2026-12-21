# Retrospective

## 1. Hardest bug
The hardest engineering problem was keeping the optimization stages mathematically consistent. A workload can have repeated prompt prefixes and batch-eligible requests, but the same token traffic must not receive both discounts. The cost engine was separated into a deterministic module and the tests check the separation between real-time cache traffic and batch traffic. This made the calculation easier to reason about than embedding arithmetic directly in the React page. A remaining limitation is that the current catalogue and assumptions still need stronger provider-specific validation. The most important lesson was to test the arithmetic independently before trusting a dashboard total.

## 2. A decision I would reverse
I would avoid building the model catalogue around model names and rates before establishing a reliable source-verification process. A catalogue can make a prototype look complete while quietly containing stale or unsupported entries. I would first define the data contract, official source checklist, and evidence status for every model, then add only models whose current identifiers and prices can be verified. The current implementation is useful for exercising the calculation flow, but the catalogue must not be treated as authoritative until that audit is complete.

## 3. Prompt evolution and failure
The natural-language AI intake was not implemented in this version, so there is no honest prompt iteration or observed model failure to report. The intended design is to extract only facts explicitly stated by a user, return structured JSON, mark missing or inferred fields, and require review before calculation. Validation and manual fallback must be deterministic. The LLM should never invent token prices or savings. This is an acknowledged unfinished requirement rather than a feature that should be described as complete.

## 4. AI coding tools and one caught error
AI assistance was used during implementation and review. The main value was accelerating code navigation, test planning, and documentation structure. The important discipline is to verify generated changes rather than accept them blindly. One issue identified during review was that the headline workload total applied the user's cache and batch shares but did not pass the batch-specific prices into the calculation. That made the displayed baseline inconsistent with the optimization breakdown. The dashboard total was changed to represent the unoptimized current spend, so it can be compared against the combined optimization baseline. All AI-assisted changes still require local type-checking, tests, linting, and a browser check before release.

## 5. Ratings
- **Engineering quality: 5/10.** The calculation logic is separated and covered by unit tests, but the application remains client-side and lacks production persistence, API protections, and complete provider coverage.
- **Product completeness: 3/10.** The manual workload flow and core estimates exist. AI intake, report delivery, public sharing, and several required optimization/reporting features remain unfinished.
- **AI judgment: 5/10.** The design keeps cost calculations deterministic and documents that the LLM should only parse user descriptions. However, the actual AI intake and validation are not implemented.
- **Execution discipline: 6/10.** TypeScript, tests, lint, and production build were checked locally; the GitHub Actions workflow was confirmed green; the app was deployed to Render; and screenshots were added to the README. The six-day build log and commit history are documented, but should still be checked against the final repository history.
- **Overall: 4/10.** This is a functional prototype and a useful foundation, not a completed production MVP. The next iteration should prioritize source-verified prices and tiers, backend report persistence, validated AI intake, shareable reports, and genuine customer conversations.
