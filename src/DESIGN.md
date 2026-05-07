# AuraPay Architecture Specification

## Project Overview
AuraPay is a high-fidelity UPI expense tracking application designed with the **Obsidian Glass** aesthetic. It focuses on real-time financial tracking, AI-driven insights, and secure transactions.

---

## Technical Stack Mapping

### Frontend: Flutter (Mobile/Web)
*   **State Management**: Bloc or Riverpod for handling transaction streams.
*   **Design Framework**: Custom Material 3 theme with glassmorphic overlay widgets.
*   **Animations**: Rive for complex micro-interactions or standard Flutter `ImplicitlyAnimatedWidget`.
*   **Charts**: `fl_chart` library customized with linear gradients and glowing strokes.
*   **Navigation**: GoRouter for deep-linking into specific transaction insights.

### Backend: Python FastAPI
*   **API Framework**: FastAPI with Pydantic models for structured outputs.
*   **Database**: PostgreSQL for transactional data, Redis for real-time aggregation.
*   **Auth**: Firebase Auth or custom JWT integration via FastAPI security module.
*   **AI Engine**: LangChain integration with Gemini 1.5 Pro to generate personalized "Loss Aversion" nudges.
*   **Security**: PII scrubbing middleware to mask UPI IDs and personal details before transmission.

---

## Data Schema (Bento Specification)

### Transaction Model (PII Masked)
```json
{
  "transaction_id": "uuid",
  "masked_ref": "string (****1234)",
  "merchant_name": "string",
  "category": "enum",
  "amount": "decimal",
  "timestamp": "iso8601",
  "type": "credit|debit"
}
```

### Insight Model (Nudge)
```json
{
  "insight_id": "uuid",
  "trigger_transaction_id": "uuid",
  "content": "string",
  "impact_amount": "decimal",
  "savings_potential": "decimal",
  "priority": "high|medium|low"
}
```

---

## UI/UX Flow
1. **Initial State**: User logs in -> Dashboard fetch (Total Balance, Burn Rate).
2. **Action**: Click Transaction -> Transition to `InsightView` using `Hero` tags.
3. **AI Trigger**: Backend analyzes last 30 days -> Pushes "Aura Coach" notification to the glassmorphic insight card.
