---
id: FRIDAY_RELEASE_APPROVAL
version: 1
owner: Engineering
status: active
---

# Northwind Release Policy

## Friday production release rule

All production releases performed on Friday require explicit approval from the on-call engineer.

A successful CI pipeline does not replace this approval.

## Standard release process

1. Changes must pass required CI checks.
2. Required code reviews must be completed.
3. Deployment must follow the release checklist.
4. Production changes must be recorded.

If the on-call engineer is unavailable, the engineering lead must determine the appropriate escalation path.
