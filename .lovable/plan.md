# Activity Record AI Summaries

## Outcome
Add a concise AI-generated summary to each paper-trading activity record on the Activity page. Use an explicit per-record action so page visits do not trigger inference or charges.

## Implementation
- Add an accessible “Summarize” action to each activity record, with per-record loading, success, and retryable error states; keep results in page state and leave ledger records unchanged.
- Add an authenticated server function that validates and limits the activity fields sent for summarization. Do not send profile data, credentials, or unrelated account data.
- Use the Lovable AI Gateway SDK on the server, discover and confirm the workspace default model and Responses support, generate its types, and consume a typed response stream to completion.
- Treat record text as untrusted data, constrain the model to a brief factual description, and return a safe error without changing the paper ledger if generation fails.

## Verification
- Run the existing relevant tests and verify the project build.
- Verify a signed-in user can generate a summary for a real activity record and can retry after a recoverable failure.

## Technical details
- Keep AI Gateway calls inside `createServerFn` with `requireSupabaseAuth`; use the existing client auth middleware.
- Use page state keyed by activity ID to avoid duplicate calls while the Activity page remains mounted.