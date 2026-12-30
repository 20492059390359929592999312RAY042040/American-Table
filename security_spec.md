# American Table Security Specification

## 1. Data Invariants
1. **PII Isolation**: User emails and private preferences reside strictly in `/users/{userId}` and can only be read or modified by `userId` or an admin. Public displays use `/public_profiles/{userId}`.
2. **Owner-Only Personal Data**: Saved recipes, cookbook collections, meal plans, grocery lists, and grocery list items strictly require `request.auth.uid == userId`. Cross-user reads, listings, and writes are mathematically impossible.
3. **One Review Per User Per Recipe**: Reviews live at `/recipes/{recipeId}/reviews/{userId}` where the document ID must match `request.auth.uid` on create/update/delete. Duplicate ratings from the same account are structurally impossible.
4. **Author & Moderation Control on Recipes**: Visitors can read only `published` recipes. Authors can read, edit, and delete their own recipes, but cannot self-set `isFeatured: true` or overwrite `moderationNotes`. Only admins can approve, flag, reject, or feature recipes.
5. **Strict Timestamps & Immutable Ownership**: `createdAt` equals `request.time` on create and is immutable on update. `updatedAt` equals `request.time` on update. `authorId`, `userId`, `recipeId`, `listId`, and `uid` are immutable.
6. **Master Gate on Subcollections**: `/users/{userId}/grocery_lists/{listId}/items/{itemId}` verifies via `get()` that the parent grocery list belongs to `userId`. Reviews and recipe photos verify via `exists()` that the parent recipe exists.

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-user grocery list read**: User B attempts `get(/users/userA/grocery_lists/list1)` -> `PERMISSION_DENIED`.
2. **Cross-user meal plan write**: User B attempts `create(/users/userA/meal_plans/m1)` -> `PERMISSION_DENIED`.
3. **PII email scrape**: Unauthenticated or User B attempts `list(/users)` or `get(/users/userA)` -> `PERMISSION_DENIED`.
4. **Duplicate review spoofing**: User A attempts `create(/recipes/r1/reviews/userB)` with `userId: userA` -> `PERMISSION_DENIED`.
5. **Self-assigned featured recipe**: Non-admin author attempts `create(/recipes/r1)` with `isFeatured: true` -> `PERMISSION_DENIED`.
6. **Shadow field injection**: User attempts `update(/users/userA)` adding `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Other user's recipe edit**: User B attempts `update(/recipes/r1)` where `authorId == userA` -> `PERMISSION_DENIED`.
8. **Other user's review delete**: User B attempts `delete(/recipes/r1/reviews/userA)` -> `PERMISSION_DENIED`.
9. **ID poisoning**: User attempts `create(/users/userA/collections/<1500 chars>)` -> `PERMISSION_DENIED`.
10. **Invalid timestamp forgery**: User attempts `create(/recipes/r1)` with `createdAt: "2020-01-01"` instead of server timestamp -> `PERMISSION_DENIED`.
11. **Moderation report hijack**: User A attempts `list(/recipe_reports)` to read other users' reports -> `PERMISSION_DENIED`.
12. **Out-of-range rating**: User A attempts `create(/recipes/r1/reviews/userA)` with `rating: 99` -> `PERMISSION_DENIED`.
