# Product Metrics

## North Star
Completed workload analyses that lead to a user-reviewed optimization decision. This is more meaningful than daily active users because the product is a utility used when a team evaluates spend.

## Input metrics
1. Workload analysis completion rate: completed analyses / started analyses.
2. Recommendation engagement: analyses where a user inspects or exports a recommendation / completed analyses.
3. Qualified review intent: users requesting a human review / completed analyses.

## Instrumentation plan
When analytics and backend persistence are added, record anonymized events for analysis_started, workload_added, analysis_completed, recommendation_viewed, report_shared, and review_requested. Avoid collecting prompt content or personal data unless necessary and consented to. The current prototype has no analytics instrumentation.

## Pivot trigger
If 30 qualified visitors produce fewer than 5 completed analyses, review onboarding and input friction. If users complete analyses but do not trust recommendations, prioritize pricing provenance and task-specific quality evidence over adding more acquisition channels.

Targets are proposed, not measured.
