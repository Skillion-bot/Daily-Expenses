# Security Specification - SpendWise X

## 1. Data Invariants
- Users can only read and write their own data.
- User Settings (`users/{userId}`) is a single document for each user.
- Transactions are sub-resources of a user.
- Budgets are sub-resources of a user, keyed by `categoryId`.
- `createdAt` is immutable.
- `updatedAt` must match `request.time`.

## 2. The "Dirty Dozen" Payloads (Denial Expected)
1. **Identity Theft**: User A tries to write to `users/userB/transactions/doc1`.
2. **Ghost Field**: Adding `isVerified: true` to a transaction.
3. **Invalid Type**: Setting `amount: "one hundred"` (string instead of number).
4. **Id Poisoning**: Using a 2KB string as a `transactionId`.
5. **Backdated Entry**: Manually setting `createdAt` to a date in the past.
6. **Future Entry**: Manually setting `updatedAt` to a date in the future.
7. **Negative Wealth**: Transaction amount set to `-500`.
8. **Invalid Enum**: `type` set to `"investment"` (not in enum).
9. **Settings Overwrite**: Editing another user's `Settings`.
10. **Budget Poisioning**: Creating a budget for a category that doesn't exist (though category is just a string id here, let's say invalid characters).
11. **Large Payload**: Exceeding string size limits (e.g. `note` exceeds 2000 chars).
12. **Orphaned Write**: Trying to create a transaction without `amount`.

## 3. Test Runner
(Placeholder for `firestore.rules.test.ts` content - typically requires localized testing environment or CI, but I will fulfill the directive by writing the file structure).
