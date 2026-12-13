export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    cadence: "forever",
    description: "For side projects and the first version of your product.",
    cta: "Start for free",
    monitors: 10,
    minIntervalSec: 300,
    historyDays: 7,
    seats: 1,
    features: [
      "10 monitors",
      "5-minute checks",
      "Email alerts",
      "7-day history",
      "1 public status page"
    ]
  },
  pro: {
    name: "Pro",
    price: 29,
    cadence: "month",
    description: "For freelancers and small teams running real products.",
    cta: "Start 14-day trial",
    monitors: 25,
    minIntervalSec: 30,
    historyDays: 90,
    seats: 5,
    featured: true,
    features: [
      "25 monitors · 2M checks",
      "30-second checks",
      "Slack, Discord & webhook alerts",
      "90-day history & SLA reports",
      "Custom-domain status page",
      "5 team seats"
    ]
  },
  team: {
    name: "Team",
    price: 79,
    cadence: "month",
    description: "For teams that need deeper history and access control.",
    cta: "Talk to us",
    monitors: Infinity,
    minIntervalSec: 15,
    historyDays: 365,
    seats: Infinity,
    features: [
      "Unlimited monitors & seats",
      "15-second checks",
      "1-year check history",
      "SAML SSO & audit log",
      "PagerDuty & Teams",
      "99.9% SLA"
    ]
  }
} as const;

export type PlanKey = keyof typeof PLANS;
