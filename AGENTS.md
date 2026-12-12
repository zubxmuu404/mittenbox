# MittenBox agent protocol

Start every session by reading this file and docs/CHECKPOINT.md (if absent, recover from Git history). Read docs/handoff.md for original locked requirements; historical implementation status there is not current evidence. Read only task-relevant files and later approved decisions. Never invent missing requirements.

## Guardrails
Preserve approved Handcrafted Scrapbook design. No AI-generated photographic assets or synthetic substitutes for approved photographic motifs/lettering. Work on staging/sticker-preview only; no main merge, production deployment, or additional cost. Verify current branch HEAD before writes. Do not repeat completed work or request approval again for already approved scope. Do not commit secrets.

## Handoff protocol
At each verified work group, commit code and update docs/CHECKPOINT.md with the code commit SHA, completed and remaining tasks, blockers, file paths, actual tests/CI and staging evidence, and one next action. Distinguish unverified claims from observed results. Keep checkpoint concise; archive historical details in Git history or existing audit documents. Do not claim deployment or tests without evidence. Avoid loading full repository, raw logs or all prior chats. If interrupted, record partial progress and uncommitted work accurately. A checkpoint cannot contain its own commit SHA; record the implementation SHA and resolve current HEAD at session start.

Do not treat this protocol as authorization for new feature scope. Use existing approved requirements and ask only for unresolved decisions that block work.
