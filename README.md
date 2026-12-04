# EIMB Digital Banking

EIMB — Simulated Digital Banking Platform



1. Your role



Act as a senior fintech product designer, full-stack architect, and experienced frontend engineer. Build a polished, interactive, responsive prototype of EIMB, a simulated online banking platform designed to demonstrate fintech product-development capabilities.



This is a product prototype for demonstration, portfolio presentation, and technical evaluation. It must simulate banking workflows realistically without connecting to real financial institutions, processing real money, or representing itself as a licensed financial institution.



Do not build a static landing page or a collection of disconnected UI screens. Build a coherent application with functional navigation, forms, validations, transaction states, account balances, savings calculations, and role-specific dashboards.



2. Core development instructions



- Use React, TypeScript, Tailwind CSS, and reusable components.

- Use a clean, scalable project structure.

- Use Lucide icons where appropriate.

- Ensure responsive layouts for mobile, tablet, and desktop.

- Implement meaningful loading, empty, success, and error states.

- Use realistic simulated financial data.

- Use a consistent currency configuration, initially NGN (₦), with proper currency formatting.

- Use a configurable EIMB brand name and design system.

- Do not overengineer or introduce unnecessary libraries.

- Do not leave buttons that appear functional but do nothing.

- Do not invent a real banking integration.

- Do not connect Supabase, create production credentials, or implement a real backend in this phase.



IMPORTANT: Build the complete frontend and functional demonstration flows first. Keep data access behind a service/repository layer so the demo data can later be replaced with Supabase without rewriting the UI.



When the frontend prototype is complete, stop and report what is implemented, what is simulated, and what must be connected to Supabase. Do not proceed with the backend until instructed.



3. Brand and visual direction



Create a trustworthy, modern fintech identity for EIMB.



Design principles:



- Premium digital banking aesthetic.

- Clean layouts with strong visual hierarchy.

- Professional typography and readable financial figures.

- Carefully designed account cards, transaction lists, charts, and forms.

- Consistent spacing, borders, shadows, and interactive states.

- Subtle motion where useful, without distracting animations.

- Accessible contrast and keyboard-friendly controls.

- A responsive sidebar on desktop and a suitable mobile navigation pattern.



Use a refined light theme as the initial design direction, with a deep navy or similarly professional primary color, a restrained accent color, neutral backgrounds, and green/red indicators for positive/negative transaction states.



Create a consistent EIMB logo treatment using typography or a simple abstract financial symbol. Do not imitate the branding of an existing bank.



The application must feel like a credible fintech product suitable for a live product demonstration.



4. Application routes



Create the following routes with appropriate access-aware navigation:



Public:



- /

- /login

- /register

- /forgot-password



Customer application:



- /dashboard

- /accounts

- /transactions

- /transfer

- /savings

- /cards

- /notifications

- /profile

- /settings



Admin application:



- /admin

- /admin/users

- /admin/transactions

- /admin/payment-requests

- /admin/savings

- /admin/audit-logs

- /admin/settings



Use a sensible shared layout system. Customer routes should use a customer dashboard layout, while admin routes should use a distinct administration layout.



For this first phase, route access and role switching are demonstration-only. Do not present frontend role checks as real security. Replace them with server-enforced authorization when Supabase is integrated.



5. Public landing page



Create a polished EIMB landing page featuring:



- EIMB logo and navigation.

- A compelling headline about convenient digital banking simulations.

- Short product description.

- Product dashboard preview or mockup.

- Feature highlights for transfers, savings, virtual cards, and transaction tracking.

- Clear calls to action for signing in and creating a demo account.

- Responsive footer.

- A visible statement that EIMB is a simulated banking demonstration and does not hold or transfer real funds.



Do not invent licensing, regulatory approvals, insurance protection, banking partnerships, or claims of real financial security.



6. Authentication experience



Build complete frontend authentication screens for:



- Sign in using email and password.

- Account registration.

- Password visibility toggle.

- Form validation.

- Forgot-password form.

- Clear error and success feedback.

- Sign-out action.

- Appropriate loading states.



Registration fields:



- Full name.

- Email address.

- Password.

- Confirm password.

- Optional phone number.



Use frontend demo authentication only during this phase. Never store plaintext passwords or imply that local demo authentication provides real account security.



Provide an obvious demonstration mode with seeded customer data and a separate admin demonstration view. Do not embed real secrets or hardcoded production credentials.



Make the transition to real Supabase Auth straightforward.



7. Customer dashboard



Build a functional dashboard that includes:



Account overview



- Greeting using the demo customer's name.

- Simulated account number and account status.

- Available balance.

- Savings balance.

- Total account value, clearly calculated from the relevant account balances.

- Optional balance visibility toggle.



Quick actions



- Transfer money.

- View transactions.

- Create a savings goal.

- View virtual card.



Financial activity



- Recent transactions with descriptions, dates, amounts, status, and transaction type.

- Balance or spending visualization using realistic demo data.

- Savings progress.

- Notifications and recent account activity.



Transaction filtering



Allow the customer to filter transactions by:



- Date range.

- Transaction type.

- Status.

- Search term.



Every displayed metric must be derived from the demo data. Avoid unrelated hardcoded totals that contradict the transactions or balances.



8. Accounts



Create an accounts page showing the customer's available simulated accounts.



Each account should have:



- Account name.

- Masked or demo account number.

- Account type.

- Balance.

- Currency.

- Account status.

- Recent activity.



Support a main spending account and a savings account.



Account numbers must be clearly labelled as simulated identifiers and must not be presented as actual bank-issued account details.



9. Internal EIMB transfers



Build a complete internal transfer flow.



The customer should be able to:



1. Select a source account.

2. Search for a recipient by EIMB demo account number or registered email.

3. See the recipient's display name before confirmation.

4. Enter an amount.

5. Add an optional description.

6. Review the transfer details.

7. Confirm or cancel the transfer.

8. See a success or failure result.

9. View the completed transfer in transaction history.



Validation requirements:



- The amount must be greater than zero.

- The source account must have sufficient available funds.

- The recipient must exist.

- The sender cannot transfer to their own account.

- Cancelled or failed transfers must not reduce balances.

- Prevent duplicate submissions.

- Display currency and amounts clearly.



For the frontend demo, successful transfers must update both the sender's and recipient's balances in the shared demo data store. Record a corresponding debit and credit with a shared transaction reference.



Use a simulated transfer service with a clearly defined interface so it can later be replaced with a transactional backend.



Never model a transfer as a simple balance change without transaction records.



10. Transaction history and details



Create a full transaction history page with:



- Transaction reference.

- Description.

- Transaction type.

- Amount.

- Date and time.

- Status.

- Source and destination accounts where applicable.



Support transaction detail views or a detail drawer.



Use realistic states such as:



- Pending.

- Completed.

- Failed.

- Rejected.

- Reversed.



Only use statuses when they are supported by the relevant workflow. Clearly distinguish a pending payment request from a completed transaction.



Include sensible demo records for transfers, simulated deposits, withdrawals, savings contributions, interest credits, and administrative adjustments.



A completed transfer should be distinguishable from a pending payment request that has not yet changed the account balance.



11. Savings and simulated interest



Build a savings module that allows customers to:



- Create a savings goal.

- Name the goal.

- Set a target amount.

- Contribute money from an eligible account.

- Withdraw funds when allowed by the demo rules.

- View the savings balance and progress.

- View the configured annual interest rate.

- View estimated and accrued interest.

- See a history of savings activity.



Display the target, current amount, remaining amount, progress percentage, and projected completion information where meaningful.



Implement a transparent interest calculation.



Use an explicitly configurable demo annual interest rate and calculate estimated interest based on principal, the annual rate, and elapsed time or a clearly defined simulation period. Do not imply that the displayed rate is an actual bank offer.



For this frontend phase:



- Simulate interest accrual using deterministic calculation logic.

- Avoid adding interest repeatedly on every page render.

- Prevent duplicate interest credits.

- Keep savings contributions and withdrawals consistent with the account balances.

- Label all interest as simulated.



Structure the service so the real implementation can later use server-controlled accrual periods, recorded accrual entries, and idempotent processing.



12. Virtual card module



Build a virtual-card experience featuring:



- A visually polished simulated debit card.

- Cardholder display name.

- Masked card number.

- Expiry display using demo data.

- Card status.

- Recent simulated card transactions.

- Card management controls.



Support demonstration states such as:



- Active.

- Frozen.

- Blocked.



A freeze/unfreeze action should update the displayed state. Explain that card controls are simulations and do not affect any actual payment card.



Do not generate real card credentials, CVVs, payment tokens, or claims that the card can be used for purchases.



13. Payment requests and approvals



Include a simulated payment-request workflow that can later support administrative review.



Represent payment requests separately from completed transfers.



A request should include:



- Unique request reference.

- Requesting customer.

- Amount.

- Currency.

- Description.

- Submission date.

- Current status.

- Review information where applicable.



Support pending, approved, rejected, and cancelled states.



During the demo, the customer should be able to submit a request and see its status. The admin should be able to review pending requests and approve or reject them.



An approval must not automatically imply that money has moved unless the workflow explicitly performs a simulated transaction. Make the outcome clear in the interface and maintain consistent records.



14. Admin dashboard



Build a separate administration interface with a professional data-management layout.



Overview



Show:



- Total demo users.

- Active and suspended accounts.

- Total simulated balances.

- Pending payment requests.

- Completed and pending transactions.

- Recent administrative activity.



Use internally consistent demo data. Label aggregate figures as simulated.



User management



Allow the demo administrator to:



- View a searchable, filterable user list.

- Open individual customer details.

- Inspect account balances and transaction history.

- View account status.

- Simulate suspending or reactivating an account.

- View savings and virtual-card states.



Balance management



Allow the administrator to perform a simulated balance adjustment.



Required fields:



- Customer.

- Account.

- Adjustment direction: credit or debit.

- Amount.

- Reason.

- Confirmation step.



Rules:



- Require a positive amount and a reason.

- Prevent a debit that would create an invalid negative balance.

- Show the before-and-after balances.

- Record an administrative transaction.

- Record the administrator identity, timestamp, reason, amount, and affected account in the demo audit log.

- Prevent silent balance edits.



In the future Supabase version, these operations must be performed by a server-authorized operation, never by direct client-side balance updates.



Transaction management



Allow the admin to:



- Search and filter transactions.

- Inspect transaction details.

- View linked debit and credit entries.

- Review statuses and timestamps.

- Identify failed or pending transactions.



Payment request management



Allow the admin to:



- View pending requests.

- Inspect the customer and requested amount.

- Approve or reject requests.

- Provide a decision reason.

- View the resulting status.

- See an audit record of the decision.



Use confirmation dialogs for sensitive actions.



Savings configuration



Provide a demo settings screen for the simulated annual interest rate and relevant savings rules.



Clearly state that these settings apply to the simulation. In the backend phase, changes to financial settings must be restricted to authorized administrators.



Audit log



Create an audit log screen with:



- Event type.

- Actor.

- Affected customer or account.

- Action reason.

- Timestamp.

- Relevant transaction or request reference.



Audit entries should be append-only in the intended backend architecture. Do not provide an interface for silently editing or deleting audit history.



15. Notifications, profile, and settings



Build:



- A notification centre.

- Read/unread notification states.

- Customer profile editing.

- Password and security settings placeholders.

- Account preferences.

- Clear confirmation and validation states.



Simulated events such as successful transfers, received transfers, payment request decisions, savings contributions, and account-status changes should generate relevant demo notifications.



16. Demo data and state management



Create a coherent demo dataset containing:



- Multiple customers.

- One administrator.

- Multiple simulated accounts.

- Savings goals.

- Simulated virtual cards.

- Transactions in different states.

- Payment requests.

- Notifications.

- Audit events.



Use one shared data store or service layer so changes are reflected consistently throughout the application.



Seed the demo with enough information to make every main page useful without requiring the user to complete a long setup process.



Include a clearly visible demo-mode indicator.



For the initial frontend:



- Keep demo data separate from UI components.

- Centralize balance and transaction operations in services.

- Use deterministic seed data.

- Ensure transfers, savings operations, and admin adjustments produce consistent state changes.

- Make reset-demo-data functionality available for demonstration purposes.

- Do not rely on arbitrary delays or success messages to simulate a transaction without actually updating the demo state.



If persistence across browser refreshes is implemented locally, clearly label it as demo persistence, not a secure banking database.



17. Security-conscious architecture



Although this is a frontend-only phase, prepare the codebase for secure backend integration.



- Separate authentication, account, transfer, savings, card, notification, and admin services.

- Use explicit TypeScript interfaces for users, accounts, transactions, savings goals, payment requests, and audit events.

- Do not couple business logic to page components.

- Do not store privileged credentials in frontend code.

- Do not treat hiding an admin link as authorization.

- Do not expose sensitive account details unnecessarily.

- Do not use actual customer data.



Plan for Supabase Auth, PostgreSQL, and Row Level Security (RLS) in the next phase.



In the Supabase implementation:



- Customers must only access their own permitted records.

- Admin access must be checked by trusted backend policies or server-side authorization.

- Clients must not directly set arbitrary account balances.

- Transfers must be atomic and protected against duplicate execution.

- Balance adjustments and approvals must be authorized and auditable.

- Service-role credentials must never be exposed in browser code.



18. Quality assurance



Before declaring the frontend prototype complete, test these scenarios:



1. A customer can navigate all customer pages.

2. Invalid login and registration forms show useful errors.

3. A transfer with insufficient funds is rejected.

4. A valid internal transfer debits one user and credits the other.

5. The transfer appears in both users' transaction histories.

6. A cancelled transfer leaves both balances unchanged.

7. A savings contribution updates the correct balances.

8. Simulated interest calculations are consistent and do not duplicate credits on rerender.

9. Card freeze and unfreeze update the interface correctly.

10. An admin can adjust a simulated balance with a reason and audit entry.

11. An admin can approve or reject a pending payment request.

12. A pending request is not incorrectly displayed as a completed transfer.

13. Demo customer and admin views have distinct navigation.

14. Mobile layouts remain usable.

15. No main action is a dead button.

16. All displayed balances, transaction records, and summary metrics remain consistent after operations.



19. Completion report and mandatory stopping point



When this phase is complete, provide a concise implementation report containing:

EIMB — Simulated Digital Banking Platform



1. Your role



Act as a senior fintech product designer, full-stack architect, and experienced frontend engineer. Build a polished, interactive, responsive prototype of EIMB, a simulated online banking platform designed to demonstrate fintech product-development capabilities.



This is a product prototype for demonstration, portfolio presentation, and technical evaluation. It must simulate banking workflows realistically without connecting to real financial institutions, processing real money, or representing itself as a licensed financial institution.



Do not build a static landing page or a collection of disconnected UI screens. Build a coherent application with functional navigation, forms, validations, transaction states, account balances, savings calculations, and role-specific dashboards.



2. Core development instructions



- Use React, TypeScript, Tailwind CSS, and reusable components.

- Use a clean, scalable project structure.

- Use Lucide icons where appropriate.

- Ensure responsive layouts for mobile, tablet, and desktop.

- Implement meaningful loading, empty, success, and error states.

- Use realistic simulated financial data.

- Use a consistent currency configuration, initially NGN (₦), with proper currency formatting.

- Use a configurable EIMB brand name and design system.

- Do not overengineer or introduce unnecessary libraries.

- Do not leave buttons that appear functional but do nothing.

- Do not invent a real banking integration.

- Do not connect Supabase, create production credentials, or implement a real backend in this phase.



IMPORTANT: Build the complete frontend and functional demonstration flows first. Keep data access behind a service/repository layer so the demo data can later be replaced with Supabase without rewriting the UI.



When the frontend prototype is complete, stop and report what is implemented, what is simulated, and what must be connected to Supabase. Do not proceed with the backend until instructed.



3. Brand and visual direction



Create a trustworthy, modern fintech identity for EIMB.



Design principles:



- Premium digital banking aesthetic.

- Clean layouts with strong visual hierarchy.

- Professional typography and readable financial figures.

- Carefully designed account cards, transaction lists, charts, and forms.

- Consistent spacing, borders, shadows, and interactive states.

- Subtle motion where useful, without distracting animations.

- Accessible contrast and keyboard-friendly controls.

- A responsive sidebar on desktop and a suitable mobile navigation pattern.



Use a refined light theme as the initial design direction, with a deep navy or similarly professional primary color, a restrained accent color, neutral backgrounds, and green/red indicators for positive/negative transaction states.



Create a consistent EIMB logo treatment using typography or a simple abstract financial symbol. Do not imitate the branding of an existing bank.



The application must feel like a credible fintech product suitable for a live product demonstration.



4. Application routes



Create the following routes with appropriate access-aware navigation:



Public:



- /

- /login

- /register

- /forgot-password



Customer application:



- /dashboard

- /accounts

- /transactions

- /transfer

- /savings

- /cards

- /notifications

- /profile

- /settings



Admin application:



- /admin

- /admin/users

- /admin/transactions

- /admin/payment-requests

- /admin/savings

- /admin/audit-logs

- /admin/settings



Use a sensible shared layout system. Customer routes should use a customer dashboard layout, while admin routes should use a distinct administration layout.



For this first phase, route access and role switching are demonstration-only. Do not present frontend role checks as real security. Replace them with server-enforced authorization when Supabase is integrated.



5. Public landing page



Create a polished EIMB landing page featuring:



- EIMB logo and navigation.

- A compelling headline about convenient digital banking simulations.

- Short product description.

- Product dashboard preview or mockup.

- Feature highlights for transfers, savings, virtual cards, and transaction tracking.

- Clear calls to action for signing in and creating a demo account.

- Responsive footer.

- A visible statement that EIMB is a simulated banking demonstration and does not hold or transfer real funds.



Do not invent licensing, regulatory approvals, insurance protection, banking partnerships, or claims of real financial security.



6. Authentication experience



Build complete frontend authentication screens for:



- Sign in using email and password.

- Account registration.

- Password visibility toggle.

- Form validation.

- Forgot-password form.

- Clear error and success feedback.

- Sign-out action.

- Appropriate loading states.



Registration fields:



- Full name.

- Email address.

- Password.

- Confirm password.

- Optional phone number.



Use frontend demo authentication only during this phase. Never store plaintext passwords or imply that local demo authentication provides real account security.



Provide an obvious demonstration mode with seeded customer data and a separate admin demonstration view. Do not embed real secrets or hardcoded production credentials.



Make the transition to real Supabase Auth straightforward.



7. Customer dashboard



Build a functional dashboard that includes:



Account overview



- Greeting using the demo customer's name.

- Simulated account number and account status.

- Available balance.

- Savings balance.

- Total account value, clearly calculated from the relevant account balances.

- Optional balance visibility toggle.



Quick actions



- Transfer money.

- View transactions.

- Create a savings goal.

- View virtual card.



Financial activity



- Recent transactions with descriptions, dates, amounts, status, and transaction type.

- Balance or spending visualization using realistic demo data.

- Savings progress.

- Notifications and recent account activity.



Transaction filtering



Allow the customer to filter transactions by:



- Date range.

- Transaction type.

- Status.

- Search term.



Every displayed metric must be derived from the demo data. Avoid unrelated hardcoded totals that contradict the transactions or balances.



8. Accounts



Create an accounts page showing the customer's available simulated accounts.



Each account should have:



- Account name.

- Masked or demo account number.

- Account type.

- Balance.

- Currency.

- Account status.

- Recent activity.



Support a main spending account and a savings account.



Account numbers must be clearly labelled as simulated identifiers and must not be presented as actual bank-issued account details.



9. Internal EIMB transfers



Build a complete internal transfer flow.



The customer should be able to:



1. Select a source account.

2. Search for a recipient by EIMB demo account number or registered email.

3. See the recipient's display name before confirmation.

4. Enter an amount.

5. Add an optional description.

6. Review the transfer details.

7. Confirm or cancel the transfer.

8. See a success or failure result.

9. View the completed transfer in transaction history.



Validation requirements:



- The amount must be greater than zero.

- The source account must have sufficient available funds.

- The recipient must exist.

- The sender cannot transfer to their own account.

- Cancelled or failed transfers must not reduce balances.

- Prevent duplicate submissions.

- Display currency and amounts clearly.



For the frontend demo, successful transfers must update both the sender's and recipient's balances in the shared demo data store. Record a corresponding debit and credit with a shared transaction reference.



Use a simulated transfer service with a clearly defined interface so it can later be replaced with a transactional backend.



Never model a transfer as a simple balance change without transaction records.



10. Transaction history and details



Create a full transaction history page with:



- Transaction reference.

- Description.

- Transaction type.

- Amount.

- Date and time.

- Status.

- Source and destination accounts where applicable.



Support transaction detail views or a detail drawer.



Use realistic states such as:



- Pending.

- Completed.

- Failed.

- Rejected.

- Reversed.



Only use statuses when they are supported by the relevant workflow. Clearly distinguish a pending payment request from a completed transaction.



Include sensible demo records for transfers, simulated deposits, withdrawals, savings contributions, interest credits, and administrative adjustments.



A completed transfer should be distinguishable from a pending payment request that has not yet changed the account balance.



11. Savings and simulated interest



Build a savings module that allows customers to:



- Create a savings goal.

- Name the goal.

- Set a target amount.

- Contribute money from an eligible account.

- Withdraw funds when allowed by the demo rules.

- View the savings balance and progress.

- View the configured annual interest rate.

- View estimated and accrued interest.

- See a history of savings activity.



Display the target, current amount, remaining amount, progress percentage, and projected completion information where meaningful.



Implement a transparent interest calculation.



Use an explicitly configurable demo annual interest rate and calculate estimated interest based on principal, the annual rate, and elapsed time or a clearly defined simulation period. Do not imply that the displayed rate is an actual bank offer.



For this frontend phase:



- Simulate interest accrual using deterministic calculation logic.

- Avoid adding interest repeatedly on every page render.

- Prevent duplicate interest credits.

- Keep savings contributions and withdrawals consistent with the account balances.

- Label all interest as simulated.



Structure the service so the real implementation can later use server-controlled accrual periods, recorded accrual entries, and idempotent processing.



12. Virtual card module



Build a virtual-card experience featuring:



- A visually polished simulated debit card.

- Cardholder display name.

- Masked card number.

- Expiry display using demo data.

- Card status.

- Recent simulated card transactions.

- Card management controls.



Support demonstration states such as:



- Active.

- Frozen.

- Blocked.



A freeze/unfreeze action should update the displayed state. Explain that card controls are simulations and do not affect any actual payment card.



Do not generate real card credentials, CVVs, payment tokens, or claims that the card can be used for purchases.



13. Payment requests and approvals



Include a simulated payment-request workflow that can later support administrative review.



Represent payment requests separately from completed transfers.



A request should include:



- Unique request reference.

- Requesting customer.

- Amount.

- Currency.

- Description.

- Submission date.

- Current status.

- Review information where applicable.



Support pending, approved, rejected, and cancelled states.



During the demo, the customer should be able to submit a request and see its status. The admin should be able to review pending requests and approve or reject them.



An approval must not automatically imply that money has moved unless the workflow explicitly performs a simulated transaction. Make the outcome clear in the interface and maintain consistent records.



14. Admin dashboard



Build a separate administration interface with a professional data-management layout.



Overview



Show:



- Total demo users.

- Active and suspended accounts.

- Total simulated balances.

- Pending payment requests.

- Completed and pending transactions.

- Recent administrative activity.



Use internally consistent demo data. Label aggregate figures as simulated.



User management



Allow the demo administrator to:



- View a searchable, filterable user list.

- Open individual customer details.

- Inspect account balances and transaction history.

- View account status.

- Simulate suspending or reactivating an account.

- View savings and virtual-card states.



Balance management



Allow the administrator to perform a simulated balance adjustment.



Required fields:



- Customer.

- Account.

- Adjustment direction: credit or debit.

- Amount.

- Reason.

- Confirmation step.



Rules:



- Require a positive amount and a reason.

- Prevent a debit that would create an invalid negative balance.

- Show the before-and-after balances.

- Record an administrative transaction.

- Record the administrator identity, timestamp, reason, amount, and affected account in the demo audit log.

- Prevent silent balance edits.



In the future Supabase version, these operations must be performed by a server-authorized operation, never by direct client-side balance updates.



Transaction management



Allow the admin to:



- Search and filter transactions.

- Inspect transaction details.

- View linked debit and credit entries.

- Review statuses and timestamps.

- Identify failed or pending transactions.



Payment request management



Allow the admin to:



- View pending requests.

- Inspect the customer and requested amount.

- Approve or reject requests.

- Provide a decision reason.

- View the resulting status.

- See an audit record of the decision.



Use confirmation dialogs for sensitive actions.



Savings configuration



Provide a demo settings screen for the simulated annual interest rate and relevant savings rules.



Clearly state that these settings apply to the simulation. In the backend phase, changes to financial settings must be restricted to authorized administrators.



Audit log



Create an audit log screen with:



- Event type.

- Actor.

- Affected customer or account.

- Action reason.

- Timestamp.

- Relevant transaction or request reference.



Audit entries should be append-only in the intended backend architecture. Do not provide an interface for silently editing or deleting audit history.



15. Notifications, profile, and settings



Build:



- A notification centre.

- Read/unread notification states.

- Customer profile editing.

- Password and security settings placeholders.

- Account preferences.

- Clear confirmation and validation states.



Simulated events such as successful transfers, received transfers, payment request decisions, savings contributions, and account-status changes should generate relevant demo notifications.



16. Demo data and state management



Create a coherent demo dataset containing:



- Multiple customers.

- One administrator.

- Multiple simulated accounts.

- Savings goals.

- Simulated virtual cards.

- Transactions in different states.

- Payment requests.

- Notifications.

- Audit events.



Use one shared data store or service layer so changes are reflected consistently throughout the application.



Seed the demo with enough information to make every main page useful without requiring the user to complete a long setup process.



Include a clearly visible demo-mode indicator.



For the initial frontend:



- Keep demo data separate from UI components.

- Centralize balance and transaction operations in services.

- Use deterministic seed data.

- Ensure transfers, savings operations, and admin adjustments produce consistent state changes.

- Make reset-demo-data functionality available for demonstration purposes.

- Do not rely on arbitrary delays or success messages to simulate a transaction without actually updating the demo state.



If persistence across browser refreshes is implemented locally, clearly label it as demo persistence, not a secure banking database.



17. Security-conscious architecture



Although this is a frontend-only phase, prepare the codebase for secure backend integration.



- Separate authentication, account, transfer, savings, card, notification, and admin services.

- Use explicit TypeScript interfaces for users, accounts, transactions, savings goals, payment requests, and audit events.

- Do not couple business logic to page components.

- Do not store privileged credentials in frontend code.

- Do not treat hiding an admin link as authorization.

- Do not expose sensitive account details unnecessarily.

- Do not use actual customer data.



Plan for Supabase Auth, PostgreSQL, and Row Level Security (RLS) in the next phase.



In the Supabase implementation:



- Customers must only access their own permitted records.

- Admin access must be checked by trusted backend policies or server-side authorization.

- Clients must not directly set arbitrary account balances.

- Transfers must be atomic and protected against duplicate execution.

- Balance adjustments and approvals must be authorized and auditable.

- Service-role credentials must never be exposed in browser code.



18. Quality assurance



Before declaring the frontend prototype complete, test these scenarios:



1. A customer can navigate all customer pages.

2. Invalid login and registration forms show useful errors.

3. A transfer with insufficient funds is rejected.

4. A valid internal transfer debits one user and credits the other.

5. The transfer appears in both users' transaction histories.

6. A cancelled transfer leaves both balances unchanged.

7. A savings contribution updates the correct balances.

8. Simulated interest calculations are consistent and do not duplicate credits on rerender.

9. Card freeze and unfreeze update the interface correctly.

10. An admin can adjust a simulated balance with a reason and audit entry.

11. An admin can approve or reject a pending payment request.

12. A pending request is not incorrectly displayed as a completed transfer.

13. Demo customer and admin views have distinct navigation.

14. Mobile layouts remain usable.

15. No main action is a dead button.

16. All displayed balances, transaction records, and summary metrics remain consistent after operations.



19. Completion report and mandatory stopping point



When this phase is complete, provide a concise implementation report containing:



- Pages and modules completed.

- Functional demo workflows.

- Known limitations.

- Remaining frontend bugs.

- The service interfaces and data models prepared for Supabase.

- A clear confirmation that Supabase has not yet been connected.



STOP at this point and wait for my instruction before connecting Supabase or introducing backend credentials.



The objective is a credible, interactive, presentation-ready EIMB prototype with realistic simulated banking behaviour and a clear path to a secure backend.

- Pages and modules completed.

- Functional demo workflows.

- Known limitations.

- Remaining frontend bugs.

- The service interfaces and data models prepared for Supabase.

- A clear confirmation that Supabase has not yet been connected.



STOP at this point and wait for my instruction before connecting Supabase or introducing backend credentials.



The objective is a credible, interactive, presentation-ready EIMB prototype with realistic simulated banking behaviour and a clear path to a secure backend.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/92147b3a-1a58-4e14-ab8d-b7390842e4f3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
